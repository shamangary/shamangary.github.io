const rows=JSON.parse(document.getElementById('teaser-data').textContent);
const ours=rows.findIndex(r=>r.name.startsWith("LPEGS"));
let selected=ours;
function choices(id,items,current,act){
 const group=document.getElementById(id);
 group.replaceChildren(...items.map(([key,label])=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.setAttribute('aria-pressed',String(key===current));
  b.onclick=()=>{act(key);document.getElementById(id).querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});};
  return b;
 }));
}
const colors=['#d16c77','#6b9b8e','#c5a15e','#6499be','#41a3ae','#dc9650','#9a84bd','#104f70'];
function drawChart(){
 const chart=document.getElementById('chart');
 const header=document.createElement('div');header.className='metric-row chart-head';
 for(const label of ['Method','Recall@1','Recall@5','Recall@10']){
  const cell=document.createElement('span');cell.textContent=label;header.append(cell);
 }
 chart.replaceChildren(header);
 for(const {r,i} of rows.map((r,i)=>({r,i})).sort((a,b)=>b.r.values[0]-a.r.values[0])){
  const button=document.createElement('button');button.type='button';
  button.className='metric-row result-row'+(i===ours?' ours':'');
  button.style.setProperty('--method-color',colors[i]);
  button.setAttribute('aria-pressed',String(i===selected));
  const name=document.createElement('span');name.textContent=r.name;button.append(name);
  r.values.forEach((v,k)=>{
   const cell=document.createElement('span'),value=document.createElement('span'),track=document.createElement('span'),ink=document.createElement('span');
   value.textContent=v.toFixed(2)+'%';track.className='track';ink.style.width=v+'%';
   track.append(ink);cell.append(value,track);button.append(cell);
  });
  button.setAttribute('aria-label',r.name+', '+r.values.map((v,k)=>'Recall at '+[1,5,10][k]+': '+v.toFixed(2)+' percent').join(', '));
  button.onclick=()=>{selected=i;drawChart();chart.querySelector('[aria-pressed="true"]').focus({preventScroll:true});};
  chart.append(button);
 }
 const detail=document.getElementById('bar-detail');
 detail.textContent=selected===ours?'':
  'LPEGS leads '+rows[selected].name+' by '+rows[ours].values.map((v,k)=>(v-rows[selected].values[k]).toFixed(2)).join(' / ')+' percentage points at Recall@1 / 5 / 10.';
}
drawChart();
for(const clip of document.querySelectorAll('video[autoplay]:not(#response)')){
 clip.muted=true;
 clip.play().catch(()=>{});
}
const cases={DROID:[['iliad','ILIAD · towel grasp'],['autolab','AUTOLab · towel packing'],['clvr','CLVR · button press']],RH20T:[['cfg1','Flexiv · task 62'],['cfg3','UR5 · task 4'],['cfg5','Franka · task 15']]};
const modes=[['gates','LPEGS · ReLU activation'],['change','Pretrained · token difference']];
const assets=window.galleryAssets||{};
const asset=path=>assets[path]||path;
let dataset='DROID',recording=0,mode='gates',generation=0;
function controls(){
 choices('datasets',Object.keys(cases).map(k=>[k,k]),dataset,k=>{if(k!==dataset){dataset=k;recording=0;show(false);}});
 choices('cases',cases[dataset].map((r,i)=>[i,r[1]]),recording,k=>{if(k!==recording){recording=k;show(false);}});
 choices('methods',modes,mode,k=>{if(k!==mode){mode=k;show(true);}});
}
const clips=new Map();
async function playable(path){
 if(assets[path]||location.protocol==='file:')return asset(path);
 if(!clips.has(path))clips.set(path,fetch(path).then(r=>{if(!r.ok)throw Error(r.status);return r.blob();}).then(blob=>URL.createObjectURL(blob)).catch(()=>{clips.delete(path);return path;}));
 return clips.get(path);
}
async function show(keepTime){
 const v=document.getElementById('response'),seq=++generation;
 const at=keepTime?v.currentTime:0;
 controls();
 const [key,name]=cases[dataset][recording],base='media/'+key+'-'+mode;
 v.dataset.wanted=String(seq);v.pause();
 const source=await playable(base+'.mp4');if(seq!==generation)return;
 v.onloadedmetadata=()=>{if(seq!==generation)return;v.dataset.ready=String(seq);if(at>0)v.currentTime=Math.min(at,Math.max(0,v.duration-.04));v.play().catch(()=>{});};
 v.poster=asset(base+'.jpg');v.src=source;v.load();
 v.setAttribute('aria-label',dataset+' '+name+' · '+modes.find(m=>m[0]===mode)[1]);
 document.getElementById('reading').textContent=mode==='gates'?'Brighter tokens have higher mean ReLU activation.':'Brighter tokens change more between frames.';
}
show(false);
function startDemo(frame){
 if(frame.classList.contains('comparison')){
  frame.addEventListener('load',()=>{
   const main=frame.contentDocument?.querySelector('main');
   if(main)new ResizeObserver(()=>{frame.style.height=Math.ceil(main.getBoundingClientRect().height+4)+'px';}).observe(main);
  },{once:true});
 }
 if(frame.hasAttribute('data-document')){frame.srcdoc=frame.dataset.document;frame.removeAttribute('data-document');}
 else frame.src=frame.dataset.source;
}
const demos=document.querySelectorAll('iframe[data-source],iframe[data-document]');
if('IntersectionObserver' in window){
 const watch=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){watch.unobserve(entry.target);startDemo(entry.target);}},{rootMargin:'150px'});
 demos.forEach(frame=>watch.observe(frame));
}else demos.forEach(startDemo);

for (const panel of document.querySelectorAll('.roc-panel')) {
  const buttons = [...panel.querySelectorAll('button[data-method]')];
  const lines = [...panel.querySelectorAll('polyline[data-method]')];
  const overlay = panel.querySelector('.roc-active');
  let pinned = null, hovered = null, focused = null;
  function paint() {
    const active = hovered || focused || pinned;
    for (const line of lines) {
      line.style.opacity = active && line.dataset.method !== active ? '.16' : '1';
    }
    const selected = lines.find(line => line.dataset.method === active);
    if (selected) overlay.setAttribute('href', '#' + selected.id);
    else overlay.removeAttribute('href');
    for (const button of buttons) {
      button.classList.toggle('highlighted', button.dataset.method === active);
      button.setAttribute('aria-pressed', String(button.dataset.method === pinned));
    }
  }
  for (const target of [...buttons, ...lines]) {
    const method = target.dataset.method;
    target.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') { hovered = method; paint(); }
    });
    target.addEventListener('pointerleave', () => { hovered = null; paint(); });
    target.addEventListener('click', () => {
      pinned = pinned === method ? null : method;
      hovered = focused = null;
      paint();
    });
  }
  for (const button of buttons) {
    button.addEventListener('focus', () => { focused = button.dataset.method; paint(); });
    button.addEventListener('blur', () => { focused = null; paint(); });
  }
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') { pinned = hovered = focused = null; paint(); }
  });
}

const architecture = document.getElementById('architecture');
const stageButtons = [...architecture.querySelectorAll('.arch-stages button')];
const playButton = architecture.querySelector('.arch-play');
const focusBox = architecture.querySelector('.arch-focus');
const zoom = architecture.querySelector('.arch-zoom');
const captions = [
  'Pair the query view with one candidate view.',
  'Frozen VGGT-Ω encodes both images together.',
  'Additive, sigmoid, and ReLU branches transform the tokens.',
  'Each head scores the pooled differences between views.',
  'Average the three scores to rank the candidate.'
];
let stage = 0;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let visible = false;
let timer;
function scheduleStage() {
  clearTimeout(timer);
  playButton.textContent = playing ? 'Pause' : 'Play';
  if (playing && visible && !document.hidden)
    timer = setTimeout(() => selectStage((stage + 1) % stageButtons.length), 3200);
}
function selectStage(index) {
  stage = index;
  const region = architecture.querySelector('.arch-region[data-stage="' + stage + '"]');
  for (const prop of ['left','top','width','height']) focusBox.style[prop] = region.style[prop];
  // Fit the active paper block into the detail window (2:1), with a small margin.
  const [x,y,w,h] = ['left','top','width','height'].map(prop => parseFloat(region.style[prop]) / 100);
  const aspect = 1260 / 791;
  const scale = 0.90 / Math.max(w, h * 2 / aspect);
  zoom.style.width = scale * 100 + '%';
  zoom.style.left = (0.5 - (x + w/2)*scale)*100 + '%';
  zoom.style.top = (0.5 - (y + h/2)*scale*2/aspect)*100 + '%';
  architecture.classList.toggle('show-input', stage === 0);
  stageButtons.forEach((button,i) => button.setAttribute('aria-pressed',String(i===stage)));
  architecture.querySelector('.arch-caption').textContent = captions[stage];
  scheduleStage();
}
architecture.querySelectorAll('[data-stage]').forEach(button => {
  button.addEventListener('click', () => { playing = false; selectStage(Number(button.dataset.stage)); });
});
playButton.addEventListener('click', () => { playing = !playing; scheduleStage(); });
new IntersectionObserver(entries => {
  visible = entries[0].isIntersecting;
  scheduleStage();
}, {threshold:0.25}).observe(architecture);
document.addEventListener('visibilitychange',scheduleStage);
selectStage(0);

document.getElementById('copy-citation').addEventListener('click', async () => {
  const entry = document.getElementById('citation-entry');
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(entry.textContent);
    status.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(entry);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = document.execCommand('copy') ? 'Copied' : 'Citation selected. Use your copy shortcut.';
  }
});
