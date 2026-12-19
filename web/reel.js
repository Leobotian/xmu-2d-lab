// One automatic screening per document, including returns from other routes.
let reelSeen=false;

function attachReel(section,signal){
  const nav=document.querySelector('.header');
  const clip=section.querySelector('video');
  const play=section.querySelector('button');
  const hero=section.previousElementSibling;
  let previous=window.scrollY;
  let state='waiting';
  let alignment=0;

  function size(){
    const height=Math.max(1,innerHeight-nav.offsetHeight)+'px';
    section.style.setProperty('--screen',height);
    hero.style.setProperty('--screen',height);
  }
  function finish(){
    if(state==='finished')return;
    reelSeen=true;
    state='finished';
    clearTimeout(alignment);
    clip.pause();
    play.hidden=true;
    section.dataset.ended='';
  }
  function start(){
    if(state==='finished'||state==='playing')return;
    reelSeen=true;
    state='playing';
    play.hidden=true;
    clip.muted=true;
    clip.defaultPlaybackRate=2;
    clip.playbackRate=2;
    clip.play().catch(error=>{
      if(signal.aborted||state!=='playing')return;
      if(error.name!=='NotAllowedError'){finish();return}
      state='blocked';
      play.hidden=false;
    });
  }
  function position(){
    return section.getBoundingClientRect().top-nav.offsetHeight;
  }
  function scroll(){
    if(state==='finished')return;
    const current=window.scrollY;
    const down=current>previous;
    const up=current<previous;
    previous=current;
    const distance=position();
    const h=Math.max(1,innerHeight-nav.offsetHeight);
    if(up||distance<=0){clearTimeout(alignment);alignment=0}
    // A link to the lab, a jump past the film, or a return from below
    // must never pull the visitor back up to the film.
    if(location.hash==='#ai-lab'||distance<=-h||up&&distance< -2){
      finish();return;
    }
    if(state!=='waiting'){
      if(distance>=h)finish();
      return;
    }
    if(!down||alignment||distance>h*2/3)return;
    if(distance<=0){
      if(distance< -h*.25)finish();
      else start();
      return;
    }
    // Give the gesture a short reversal window without waiting for inertia
    // to end. Native scrolling remains interruptible throughout playback.
    alignment=setTimeout(()=>{
      alignment=0;
      if(signal.aborted||state!=='waiting'||document.hidden)return;
      const gap=position();
      if(gap<0||gap>(innerHeight-nav.offsetHeight)*2/3)return;
      window.scrollTo({top:window.scrollY+gap,behavior:reduceMotion.matches?'instant':'smooth'});
      start();
    },65);
  }
  size();
  const resize=new ResizeObserver(size);
  resize.observe(nav);
  window.addEventListener('resize',size,{signal});
  window.addEventListener('scroll',scroll,{passive:true,signal});
  clip.addEventListener('ended',finish,{signal});
  clip.addEventListener('error',finish,{signal});
  play.addEventListener('click',start,{signal});
  window.addEventListener('pagehide',()=>{if(reelSeen)finish()},{signal});
  signal.addEventListener('abort',()=>{
    clearTimeout(alignment);
    resize.disconnect();
    clip.pause();
  },{once:true});
  if(reelSeen||clip.error||position()< -2||location.hash==='#ai-lab')finish();
}
