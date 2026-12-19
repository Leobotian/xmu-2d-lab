function createAtomicScene(stage) {
  const canvas = stage.querySelector('canvas');
  const cover = stage.parentElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let visible = true;
  let frame = 0;
  let last = 0;
  let time = 1.8;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let grip = null;
  let hover = null;
  const cursor = { x: 0, y: 0, strength: 0 };
  const movingSheets = new Set();

  const edge = 22;
  const layers = [
    { y: 70, angle: -.105, size: 12, colors: ['#7889da', '#b4c2f4'], bond: '#8fa0df', opacity: .19, phase: 3, ambient: true },
    { y: 93, angle: -.12, size: 6, colors: ['#6976ec', '#a8b9fc'], bond: '#8998e2', opacity: .69, phase: 2 },
    { y: 2, angle: .12, size: 7, colors: ['#3b4de7', '#7698f6'], bond: '#6472e7', opacity: .86, phase: 1 },
    { y: -82, angle: -.035, size: 8, colors: ['#2333c9', '#647df3'], bond: '#4e60d9', opacity: 1, phase: 0 }
  ];

  function sheet({size:radius, ambient, phase}) {
    const nodes = [];
    const bonds = [];
    const index = new Map();
    // Preserve the leading edge and extend the same honeycomb cells towards
    // both right-hand corners. The upper sheet reaches furthest into the back.
    const columns = ambient ? radius : 19;
    const rows = ambient ? radius : 15;
    for (let a = -radius; a <= columns; a++) {
      for (let b = -rows; b <= rows; b++) {
        const x = Math.sqrt(3) * edge * (a + b / 2);
        const z = 1.5 * edge * b;
        const hexDistance = Math.max(Math.abs(x) * .88 + Math.abs(z) * .5, Math.abs(z));
        const limit = radius * edge * 1.38;
        if (hexDistance > limit) {
          if (ambient || x > 590) continue;
          const back = limit + Math.min(235,x*.86) - phase*28;
          const front = limit + Math.min(200,(x+32)*1.25) + phase*55;
          if (x < (z < 0 ? 0 : -32)) continue;
          if (z < -back || z > front) continue;
        }
        index.set(a + ',' + b, nodes.length);
        nodes.push({ x, z: z - edge * .5, type: 0 }, { x, z: z + edge * .5, type: 1 });
      }
    }
    for (const [key, position] of index) {
      const [a, b] = key.split(',').map(Number);
      bonds.push([position, position + 1]);
      for (const other of [(a - 1) + ',' + (b + 1), a + ',' + (b + 1)]) {
        if (index.has(other)) bonds.push([position + 1, index.get(other)]);
      }
    }
    return { nodes, bonds };
  }

  const sheets = layers.map(layer => {
    const { nodes, bonds } = sheet(layer);
    for (const atom of nodes) Object.assign(atom, { dx: 0, dy: 0, vx: 0, vy: 0, light: 0, neighbors: [], exchange: null });
    for (const [i,j] of bonds) {
      nodes[i].neighbors.push(nodes[j]);
      nodes[j].neighbors.push(nodes[i]);
    }
    return { ...layer, nodes, bonds, depthOrder: [...nodes] };
  });
  const dots = Array.from({ length: 43 }, (_, i) => ({
    x: ((i * 137.51 + 28) % 300) / 300, y: ((i * 91.73 + 54) % 300) / 300,
    r: i % 8 === 0 ? 2.05 : i % 3 === 0 ? 1.25 : .7
  }));
  const sprites = new Map();

  function sphere(color, defocused) {
    const key = color + defocused;
    if (sprites.has(key)) return sprites.get(key);
    const sprite = document.createElement('canvas');
    sprite.width = 64;
    sprite.height = 64;
    const paint = sprite.getContext('2d');
    const light = paint.createRadialGradient(23, 19, 1, 31, 32, 24);
    light.addColorStop(0, '#f5f7ff');
    light.addColorStop(.24, color);
    light.addColorStop(.74, color);
    light.addColorStop(1, '#17246a');
    paint.fillStyle = light;
    if (defocused) paint.filter = 'blur(2.35px)';
    paint.beginPath();
    paint.arc(32, 32, 24, 0, 2 * Math.PI);
    paint.fill();
    sprites.set(key, sprite);
    return sprite;
  }

  const perspective = depth => 570 / (570 - Math.max(-440, Math.min(depth, 245)));

  function projectLayer(layer, { narrow, centerX, centerY, scale, tilt, floating, yaw }) {
    const spinCos = Math.cos(layer.angle + yaw);
    const spinSin = Math.sin(layer.angle + yaw);
    const sine = Math.sin(-.26);
    const cosine = Math.cos(-.26);
    const drift = layer.y + floating + 9 * Math.sin(time * .58 + layer.phase * 1.15);
    const baseX = layer.ambient ? width * (narrow ? .35 : .40) : centerX;
    const baseY = layer.ambient ? centerY - height * .05 : centerY;
    const layerScale = layer.ambient ? scale * 1.38 : scale;
    // On a portrait phone keep the top clear for the stacked title.
    const coverage = narrow ? Math.max(1,height/(scale*810)) : Math.max(1,height/(scale*397));
    for (const atom of layer.nodes) {
      const x = atom.x * spinCos - atom.z * spinSin;
      const z = atom.x * spinSin + atom.z * spinCos;
      const wave = 10 * Math.sin(x * .012 + time * .77 + layer.phase) * Math.cos(z * .009 - time * .51);
      const elevation = drift + wave;
      const vertical = z * Math.sin(tilt) + elevation * Math.cos(tilt);
      atom.depth = z * Math.cos(tilt) - elevation * Math.sin(tilt);
      const lens = perspective(atom.depth);
      atom.px = baseX + (x * cosine - vertical * sine) * lens * layerScale;
      const extend = layer.ambient ? 0 : smooth((x+8)/165);
      atom.py = baseY + (x * sine + vertical * cosine) * lens * layerScale *
        (1 + extend * (coverage-1));
      atom.radius = (3.5 + atom.type * .7 + (layer.phase === 0 ? .65 : 0)) * scale * lens;
    }
  }

  // One event owns one lattice site. The departing and arriving atoms use
  // distinct trajectories, but share that site's species and moving frame.
  const exchanges = [];
  const unit = x => Math.min(1, Math.max(0,x));
  const smooth = value => { const t = unit(value); return t*t*(3-2*t); };
  let nextExchange = 0;
  let sequence = 0;
  function beginExchange(view, age) {
    const {narrow,centerX,centerY,scale} = view;
    const i = sequence++;
    const layer = sheets[i % 4 === 3 ? 2 : 3];
    const [u,v] = [[-126,-116],[83,-108],[-165,6],[136,70],[0,-87],[-75,72],[151,-144],[-141,105]][i % 8];
    const targetX = centerX + u*scale;
    const targetY = centerY + v*scale;
    let site, best = Infinity;
    for (const a of layer.nodes) {
      if (a.exchange || a === grip?.atom || a.light > .05 || Math.abs(a.dx)+Math.abs(a.dy)>4) continue;
      if (a.px < width*(narrow ? .08 : .41) || a.px > width*.94 ||
          a.py < height*(narrow ? .56 : .10) || a.py > height*.9) continue;
      const d = Math.hypot(a.px-targetX,a.py-targetY) + a.neighbors.length * 11*scale;
      if (d >= best || exchanges.some(e => Math.hypot(a.px-e.site.px,a.py-e.site.py)<72*scale)) continue;
      site = a;
      best = d;
    }
    if (!site) return;
    const sign = site.py < centerY + scale*10 ? -1 : 1;
    // Give each leg its own clock without speeding up the sheet or pointer physics.
    const outSeconds = 6.4 + 4.8 * ((i*.618034 + .31) % 1);
    const inSeconds = 6.8 + 4.5 * ((i*.414214 + .68) % 1);
    const duration = outSeconds + 1.1 + inSeconds;
    const e = {site, layer, sign, start:time-age*duration/6.65, seed:i*2.39996,
      outSeconds, inSeconds, duration};
    exchanges.push(e);
    site.exchange = e;
  }

  function updateExchanges(view) {
    const {narrow,scale,tilt} = view;
    for (let i=exchanges.length-1;i>=0;i--) {
      const e = exchanges[i];
      if (reduced.matches || time-e.start >= e.duration+.75) {
        e.site.exchange = null;
        exchanges.splice(i,1);
      }
    }
    if (reduced.matches) { nextExchange = 0; return; }
    if (!nextExchange) {
      for (const age of (narrow ? [5.3,1.1] : [5.8,4.5,2.1,.7])) beginExchange(view,age);
      nextExchange = time + 1.5;
    }
    if (time >= nextExchange) {
      beginExchange(view,0);
      nextExchange = time + (narrow ? 4.65 : 3.15) + .51*Math.sin(sequence*3.7);
    }
    for (const e of exchanges) {
      const a = e.site;
      const age = time-e.start;
      const leaving = age < e.outSeconds + .55;
      const t = unit(leaving ? age/e.outSeconds : (e.duration-age)/e.inSeconds);
      // In the local camera frame, move mostly normal to the sheet and
      // slowly drift sideways. Perspective follows the host layer's tilt.
      const phase = e.seed + (leaving ? 0 : 2.7);
      const travel = (.48*t + .52*smooth(t)) * (narrow ? 128 : 168);
      const normal = travel*e.sign;
      const towardMargin = a.px < view.centerX && !narrow ? -.82 : 0;
      const side = travel*(towardMargin + Math.sin(phase)*.72 + .34*Math.sin(4.2*t+phase));
      const lift = normal*Math.cos(tilt);
      const depth = a.depth - normal*Math.sin(tilt) + travel*.38;
      const lens = perspective(depth);
      const expansion = lens/perspective(a.depth);
      e.x = view.centerX + (a.px-view.centerX)*expansion + (side*.966+lift*.257)*lens*scale + a.dx;
      e.y = view.centerY + (a.py-view.centerY)*expansion + (lift*.966-side*.257)*lens*scale + a.dy;
      e.radius = a.radius*expansion*(1+.72*Math.sin(t*2.7));
      const clearText = narrow ? smooth((e.y/height-.41)/.13) : smooth((e.x/width-.29)/.10);
      e.alpha = (1-smooth((t-.69)/.31)) * (1-smooth(t*3)*(1-clearText));
      e.bond = 1-smooth((t-.012)/.083);
      e.flash = Math.exp(-Math.pow((age-e.duration)/.37,2)) + .68*Math.exp(-Math.pow((age-.22)/.3,2));
      e.trail = Math.sin(t*Math.PI)*e.alpha;
      e.leaving = leaving;
    }
  }

  function drawExchange(e) {
    const {site:a,layer,x,y,radius:r,alpha,bond,flash,trail,leaving} = e;
    if (!alpha || x < -4*r || x > width+4*r || y < -4*r || y > height+4*r) return;
    const color = layer.colors[a.type];
    if (bond > 0) {
      ctx.lineWidth = Math.max(1, a.radius*.29)*bond;
      ctx.strokeStyle = layer.bond;
      ctx.globalAlpha = bond*layer.opacity*.8;
      ctx.beginPath();
      for (const b of a.neighbors) {
        ctx.moveTo(x,y);
        ctx.lineTo(b.px+b.dx,b.py+b.dy);
      }
      ctx.stroke();
    }
    // A short, soft wake distinguishes free atoms from the lattice below.
    if (trail > 0) {
      const dx = x-a.px-a.dx, dy = y-a.py-a.dy;
      const len = (leaving ? -1 : 1)*r*2.4/Math.max(1,Math.hypot(dx,dy));
      for (let i=1; i<=6; i++) {
        const s = r*(1-i*.12);
        ctx.globalAlpha = trail*(7-i)*.046;
        ctx.drawImage(sphere(color,true),x+dx*len*i/6-s,y+dy*len*i/6-s,s*2,s*2);
      }
    }
    const reach = r*(3.2+flash);
    const halo = ctx.createRadialGradient(x,y,r*.5,x,y,reach);
    halo.addColorStop(0,'#738fff');
    halo.addColorStop(1,'rgba(100,141,255,0)');
    ctx.globalAlpha = alpha*(.15+.48*flash+.18*trail);
    ctx.fillStyle = halo;
    ctx.fillRect(x-reach,y-reach,reach*2,reach*2);
    ctx.globalAlpha = alpha*layer.opacity;
    ctx.drawImage(sphere(color,false),x-r,y-r,r*2,r*2);
  }

  function cursorField(scale) {
    if (reduced.matches) return null;
    const target = grip ? null : hover;
    if (target && cursor.strength < .015) {
      cursor.x = target.x;
      cursor.y = target.y;
    }
    const dx = target ? target.x - cursor.x : 0;
    const dy = target ? target.y - cursor.y : 0;
    cursor.x += dx * .43;
    cursor.y += dy * .43;
    cursor.strength += ((target ? 1 : 0) - cursor.strength) * (target ? .26 : .17);
    if (cursor.strength < .015) return null;

    const radius = Math.max(80, Math.min(146, 101 * scale));
    return {
      x: cursor.x, y: cursor.y, strength: cursor.strength, radius, radiusSquared: radius * radius,
      sweepX: Math.max(-19, Math.min(19, dx * .29)),
      sweepY: Math.max(-16, Math.min(16, dy * .24))
    };
  }

  function influenceAt(dx, dy, field) {
    const falloff = Math.max(0, 1 - (dx * dx + dy * dy) / field.radiusSquared);
    return field.strength * falloff * falloff;
  }

  function releaseOffsets(layer) {
    for (const atom of layer.nodes) atom.dx = atom.dy = atom.vx = atom.vy = atom.light = 0;
    movingSheets.delete(layer);
  }

  function advanceLayer(layer, steps, field) {
    const anchor = grip?.layer === layer ? grip.atom : null;
    if (anchor) {
      anchor.dx = grip.x - anchor.px;
      anchor.dy = grip.y - anchor.py;
      anchor.vx = anchor.vy = 0;
    }

    for (const atom of layer.nodes) {
      if (!field) {
        atom.light = atom.fx = atom.fy = 0;
        continue;
      }
      const dx = atom.px - field.x;
      const dy = atom.py - field.y;
      atom.light = influenceAt(dx, dy, field);
      const weight = atom.light * .059 * (1 - layer.phase * .14);
      atom.fx = (field.sweepX - dx * .22) * weight;
      atom.fy = (field.sweepY - dy * .15 - 29) * weight;
    }

    let residual = 0;
    for (let step = 0; step < steps; step++) {
      for (const atom of layer.nodes) {
        atom.vx = (atom.vx - atom.dx * .033 + atom.fx) * .81;
        atom.vy = (atom.vy - atom.dy * .033 + atom.fy) * .81;
      }
      // Each bond transfers tension between its endpoints. Unconnected sheets keep floating independently.
      for (const [from, to] of layer.bonds) {
        const a = layer.nodes[from];
        const b = layer.nodes[to];
        if (a.exchange?.bond < .5 || b.exchange?.bond < .5) continue;
        const forceX = (b.dx - a.dx) * .275;
        const forceY = (b.dy - a.dy) * .275;
        a.vx += forceX;
        a.vy += forceY;
        b.vx -= forceX;
        b.vy -= forceY;
      }
      residual = 0;
      for (const atom of layer.nodes) {
        if (atom === anchor) continue;
        atom.dx += atom.vx;
        atom.dy += atom.vy;
        residual = Math.max(residual, Math.abs(atom.dx) + Math.abs(atom.dy) + Math.abs(atom.vx) + Math.abs(atom.vy));
      }
    }
    if (!anchor && !field && residual < .13) releaseOffsets(layer);
  }

  function hitTest(x, y, extra = 0) {
    let closest;
    let best = Infinity;
    for (const layer of sheets) {
      for (const atom of layer.nodes) {
        if (atom.exchange) continue;
        const distance = Math.hypot(atom.px + atom.dx - x, atom.py + atom.dy - y);
        const hitRadius = Math.max(7, atom.radius * .75 + 3) + extra;
        const score = distance / hitRadius + layer.phase * .053;
        if (distance > hitRadius || score >= best) continue;
        best = score;
        closest = { atom, layer };
      }
    }
    return closest;
  }

  function draw(steps = 1) {
    if (!width || !height) return;
    const narrow = width <= 700;
    const scale = narrow ? Math.min(width / 485, 1.15) : Math.min(width / 812, height / 402);
    const centerX = width * (narrow ? .53 : .715);
    const centerY = narrow ? height * .724 : height * .51;
    const projection = {
      narrow, scale, centerX, centerY,
      tilt: .49 + .04 * Math.sin(time * .42),
      floating: Math.sin(time * .54) * 10,
      yaw: -.22 + Math.sin(time * .24) * .12
    };
    const field = cursorField(scale);
    for (const layer of sheets) {
      projectLayer(layer, projection);
      if (field) movingSheets.add(layer);
    }
    updateExchanges(projection);
    for (const layer of movingSheets) advanceLayer(layer, steps, field);
    const hovered = hover && !grip ? hitTest(hover.x, hover.y) : null;
    stage.classList.toggle('can-grab', Boolean(hovered));

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(centerX, centerY, 20 * scale, centerX, centerY, 365 * scale);
    glow.addColorStop(0, 'rgba(150,167,255,.31)');
    glow.addColorStop(.58, 'rgba(180,194,255,.15)');
    glow.addColorStop(1, 'rgba(211,218,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    if (field) {
      const { x, y, radius, strength } = field;
      const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
      light.addColorStop(0, 'rgba(107,129,247,' + strength * .23 + ')');
      light.addColorStop(.48, 'rgba(135,152,253,' + strength * .1 + ')');
      light.addColorStop(1, 'rgba(156,168,255,0)');
      ctx.fillStyle = light;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    ctx.save();
    ctx.translate(centerX, centerY + 10 * scale);
    ctx.scale(scale, scale);
    ctx.lineWidth = .75;
    for (const [rx, ry, angle, alpha] of [[318, 130, -.36, .24], [314, 145, .43, .16], [202, 202, 0, .12]]) {
      ctx.strokeStyle = 'rgba(65,79,192,' + alpha + ')';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, angle, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(65,79,192,.12)';
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 245, 245, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    dots.forEach((dot, i) => {
      const x = dot.x * width;
      const y = height * (.075 + .85 * dot.y);
      const dx = field ? x - field.x : 0;
      const dy = field ? y - field.y : 0;
      const shift = field ? influenceAt(dx, dy, field) : 0;
      ctx.globalAlpha = .09 + .18 * (1 + Math.sin(time * .39 + i)) / 2 + shift * .44;
      ctx.fillStyle = i % 5 === 0 ? '#ca6c88' : '#4356e5';
      ctx.beginPath();
      ctx.arc(x + dx * shift * .18, y + dy * shift * .18 - shift * 17, dot.r * Math.max(.65, scale) * (1 + shift * .45), 0, 2 * Math.PI);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    for (const layer of sheets) {
      ctx.strokeStyle = layer.bond;
      ctx.lineWidth = (layer.ambient ? 1.1 : 1.6) * scale;
      for (const [minimum, maximum, alpha] of [[-Infinity, -75, .42], [-75, 70, .64], [70, Infinity, .86]]) {
        ctx.globalAlpha = layer.opacity * alpha;
        ctx.beginPath();
        for (const [from, to] of layer.bonds) {
          const start = layer.nodes[from];
          const end = layer.nodes[to];
          if (start.exchange || end.exchange) continue;
          if (start.px+start.dx > width+6 && end.px+end.dx > width+6) continue;
          const depth = (start.depth + end.depth) * .5;
          if (depth < minimum || depth >= maximum) continue;
          ctx.moveTo(start.px + start.dx, start.py + start.dy);
          ctx.lineTo(end.px + end.dx, end.py + end.dy);
        }
        ctx.stroke();
      }

      layer.depthOrder.sort((a, b) => a.depth - b.depth);
      for (const atom of layer.depthOrder) {
        if (atom.exchange) continue;
        const x = atom.px + atom.dx;
        const y = atom.py + atom.dy;
        const radius = atom.radius * (1 + atom.light * .20);
        if (x + radius < 0 || x - radius > width || y + radius < 0 || y - radius > height) continue;
        const defocused = atom.depth < -100 || layer.ambient;
        ctx.globalAlpha = Math.min(1, layer.opacity * Math.max(.46, 1 + Math.min(0, atom.depth) * .0025) + atom.light * .27);
        ctx.drawImage(sphere(layer.colors[atom.type], defocused), x - radius, y - radius, radius * 2, radius * 2);
      }
    }
    for (const e of exchanges) drawExchange(e);
    ctx.globalAlpha = 1;

    const selected = grip || hovered;
    if (selected) drawAtomMarker(selected, Boolean(grip));
  }

  function drawAtomMarker({ atom, layer }, held) {
    const x = atom.px + atom.dx;
    const y = atom.py + atom.dy;
    const radius = Math.max(7, atom.radius * .83 + 3);
    ctx.fillStyle = held ? 'rgba(86,101,234,.17)' : 'rgba(86,101,234,.08)';
    ctx.strokeStyle = held ? '#3545d7' : 'rgba(53,69,215,.58)';
    ctx.lineWidth = held ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.arc(x, y, radius + (held ? 3 : 0), 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    const size = Math.max(atom.radius, 5.5) * (held ? 1.26 : 1.1);
    ctx.drawImage(sphere(layer.colors[atom.type], false), x - size, y - size, size * 2, size * 2);
  }

  function queue() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    const elapsed = last ? Math.min(now - last, 50) : 16.67;
    if (!reduced.matches) time += elapsed / 1000;
    last = now;
    const steps = reduced.matches ? 8 : Math.max(1, Math.round(elapsed / 16.67));
    draw(steps);
    if (!reduced.matches) queue();
    else last = 0;
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    draw();
    queue();
  }

  function pointAt(event) {
    const box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) * width / box.width, y: (event.clientY - box.top) * height / box.height };
  }

  function pick(selection, pointerId, point) {
    const { atom, layer } = selection;
    const x = atom.px + atom.dx;
    const y = atom.py + atom.dy;
    grip = { atom, layer, pointerId, x, y, offsetX: x - point.x, offsetY: y - point.y };
    movingSheets.add(layer);
    stage.classList.add('is-dragging');
    queue();
  }

  function drop() {
    if (!grip) return;
    const { pointerId, layer } = grip;
    grip = null;
    stage.classList.remove('is-dragging');
    if (pointerId !== null && canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    if (reduced.matches) releaseOffsets(layer);
    queue();
  }

  reduced.addEventListener('change', () => {
    last = 0;
    if (reduced.matches) {
      cursor.strength = 0;
      for (const layer of movingSheets) {
        if (layer !== grip?.layer) releaseOffsets(layer);
      }
    }
    queue();
  }, options);
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || grip) return;
    const point = pointAt(event);
    const target = hitTest(point.x, point.y, event.pointerType === 'touch' ? 7 : 0);
    if (!target) return;
    hover = null;
    canvas.setPointerCapture(event.pointerId);
    pick(target, event.pointerId, point);
  }, options);
  cover.addEventListener('pointermove', event => {
    const point = pointAt(event);
    if (grip && event.pointerId === grip.pointerId) {
      grip.x = point.x + grip.offsetX;
      grip.y = point.y + grip.offsetY;
    } else if (event.pointerType === 'mouse') hover = point;
    queue();
  }, options);
  cover.addEventListener('pointerleave', () => {
    hover = null;
    queue();
  }, options);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, event => {
      if (grip?.pointerId !== event.pointerId) return;
      drop();
    }, options);
  }
  canvas.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (grip) {
        event.preventDefault();
        drop();
      }
      return;
    }
    if (event.key === ' ' && !event.repeat) {
      event.preventDefault();
      if (grip) drop();
      else {
        const point = width <= 700 ? { x: width * .55, y: height * .72 } : { x: width * .73, y: height * .51 };
        const target = hitTest(point.x, point.y, 100);
        if (target) pick(target, null, point);
      }
      return;
    }
    const keys = { ArrowUp: [0, -20], ArrowDown: [0, 20], ArrowLeft: [-20, 0], ArrowRight: [20, 0] };
    const amount = keys[event.key];
    if (!amount || grip?.pointerId !== null) return;
    event.preventDefault();
    grip.x = Math.max(0, Math.min(width, grip.x + amount[0]));
    grip.y = Math.max(0, Math.min(height, grip.y + amount[1]));
    queue();
  }, options);
  canvas.addEventListener('blur', () => {
    if (grip?.pointerId === null) drop();
  }, options);
  document.addEventListener('visibilitychange', () => {
    last = 0;
    queue();
  }, options);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    queue();
  });
  intersection.observe(stage);
  resize();

  return () => {
    listeners.abort();
    cancelAnimationFrame(frame);
    intersection.disconnect();
    resizeObserver.disconnect();
  };
}
