// Preserve the supplied standalone model. Only the embedded view needs to
// report its changing height when the editor, backup panel or nav opens.
export function siteTour(source) {
  const bridge = `<script>
if (window.parent !== window && new URLSearchParams(location.search).has('embedded')) {
  const css = document.createElement('style');
  css.textContent = \`
    #physics-lab-tour{max-width:none;padding:16px}
    .lab-header{flex-flow:row wrap;align-items:center;gap:10px}
    .lab-title h1{font-size:20px;line-height:28px}
    .lab-title p{display:none}
    .lab-workspace{--stage-height:clamp(500px,46vw,680px)}
    @media(max-width:760px){
      .lab-workspace{--stage-height:390px}
      .lab-modes{width:100%;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
      #physics-lab-tour .lab-modes .btn{padding:6px 3px}
    }
    @media(max-width:480px){
      #physics-lab-tour{padding:12px}
      .lab-workspace{--stage-height:320px}
      .lab-modes{grid-template-columns:repeat(2,minmax(0,1fr))}
    }
  \`;
  document.head.append(css);
  const app = document.getElementById('physics-lab-tour');
  const report = () => {
    if (!document.fullscreenElement)
      window.parent.postMessage({type:'xmu-lab-size',height:Math.ceil(app.getBoundingClientRect().height)},'*');
  };
  new ResizeObserver(report).observe(app);
  document.addEventListener('fullscreenchange',report);
  report();
}
</script>`;
  if (!source.includes('</body>')) throw Error('Tour is missing its body');
  return source.replace('</body>',()=>bridge+'</body>');
}
