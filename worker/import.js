const textOnly = (s='') => String(s).replace(/<[^>]*>/g,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;/gi,"'").replace(/\s+/g,' ').trim();
function parseReference(raw) {
  let url;
  try {url=new URL(raw)} catch {}
  let key=raw;
  if(url && url.protocol==='https:') {
    try {key=decodeURIComponent(url.pathname)} catch {key=url.pathname}
    const nature = /^(?:www\.)?nature\.com$/.test(url.hostname) && key.match(/^\/articles\/(s[\w.-]+)/);
    if(nature) key='10.1038/'+nature[1];
  }
  return key.match(/10\.\d{4,9}\/[-._;()/:a-z0-9+]+/i)?.[0].replace(/\.pdf$|\/$/i,'') || '';
}
const articleHosts=['nature.com','sciencedirect.com','cell.com','pubmed.ncbi.nlm.nih.gov','pmc.ncbi.nlm.nih.gov','arxiv.org','science.org','springer.com','wiley.com','acs.org','aps.org','rsc.org','mdpi.com','aip.org','iop.org','ieee.org','pnas.org','tandfonline.com','oup.com','frontiersin.org'];
async function metadataPage(url) {
  for(let i=0;i<3;i++){
    if(url.protocol!=='https:' || url.port || url.username || url.password || !articleHosts.some(h=>url.hostname===h||url.hostname.endsWith('.'+h))) break;
    const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(8500),headers:{Accept:'text/html'}});
    if(response.status>=300&&response.status<400&&response.headers.get('location')){
      url=new URL(response.headers.get('location'),url);continue;
    }
    if(!response.ok||!response.body)break;
    const reader=response.body.getReader(),decoder=new TextDecoder();
    let head='';
    try{
      while(head.length<380000&&!/<\/head>/i.test(head)){
        const {done,value}=await reader.read();if(done)break;
        head+=decoder.decode(value,{stream:true});
      }
    } finally {await reader.cancel().catch(()=>{})}
    const meta=new Map();
    for(const tag of head.match(/<meta\s+[^>]+>/gi)||[]){
      const props=Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1].toLowerCase(),m[2]??m[3]]));
      const k=(props.name||props.property||'').toLowerCase();
      if(k&&props.content)meta.set(k,[...(meta.get(k)||[]),textOnly(props.content)]);
    }
    const get=k=>meta.get(k)?.[0]||'';
    return {doi:get('citation_doi')||get('dc.identifier'), title:get('citation_title')||get('dc.title'), journal:get('citation_journal_title')||(url.hostname.endsWith('arxiv.org')?'arXiv':''),authors:meta.get('citation_author')?.join(', ')||'', year:(get('citation_publication_date')||get('citation_date')).match(/\d{4}/)?.[0]||'',volume:get('citation_volume'),summary:get('citation_abstract')||get('description'),publisher:url.href};
  }
  return {};
}
async function importPaper(raw){
  let doi=parseReference(raw), paper={};
  if(!doi&&/^https:\/\//i.test(raw)){
    try {paper=await metadataPage(new URL(raw));doi=parseReference(paper.doi||'')}catch{}
  }
  if(doi){
    try {
      const response=await fetch('https://api.crossref.org/works/'+encodeURIComponent(doi),{headers:{Accept:'application/json','User-Agent':'XMU2DLab-Publications/1.0'},signal:AbortSignal.timeout(9500)});
      if(response.ok) {
        const {message:m}=await response.json();
        const title=textOnly(m.title?.[0]);
        if(title)paper={title,authors:(m.author||[]).map(a=>a.name||[a.given,a.family].filter(Boolean).join(' ')).join(', '),
          year:(m['published-print']||m.published||m.issued)?.['date-parts']?.[0]?.[0]||'',journal:textOnly(m['container-title']?.[0]),
          volume:[(m.volume||'')+(m.issue?'('+m.issue+')':''),m.page||m['article-number']].filter(Boolean).join(', '),
          summary:textOnly(m.abstract||paper.summary),doi:m.DOI||doi,publisher:'https://doi.org/'+(m.DOI||doi)};
      }
    }catch{}
    if(!paper.title && /^https:\/\//i.test(raw))try{paper=await metadataPage(new URL(raw))}catch{}
    paper.doi=doi;
    paper.publisher ||= 'https://doi.org/'+doi;
  }
  if(!paper.title)fail(422,'没有读取到论文信息。请尝试粘贴 DOI，或手动填写下方字段。');
  const title=paper.title.toLowerCase();
  paper.topics=Object.entries({'hBN':/h-?bn|boron nitride/,'石墨烯':/graphene/,'单晶生长':/single.crystal/,'形貌调控':/morphology|shape control/,'晶圆级制备':/wafer.scale/,'异质结构':/heterostructure/,'衬底工程':/substrate|cu\(111\)/,'TMD':/wse2|mose2|mos2|ws2|dichalcogenide/,'AI for Science':/machine learning|autonomous lab/}).filter(([,r])=>r.test(title)).map(([k])=>k);
  return paper;
}
