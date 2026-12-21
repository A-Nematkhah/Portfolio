'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement;
const mobile=matchMedia('(max-width:760px)');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const getPref=k=>{try{return localStorage.getItem('an.'+k)}catch{return null}};
function savePref(k,v){try{localStorage.setItem('an.'+k,v)}catch{}}
let fa=getPref('lang')==='fa', still=reduce.matches||getPref('motion')==='off';
let words,d,category=0,list=[],index=0,slide=0;
const icon=(name,cl='')=>'<svg aria-hidden="true" class="icon '+cl+'"><use href="#'+name+'"/></svg>';
const plus=icon('plus','symbol');
const tr=(a,b)=>fa?b:a;
const nameOf=p=>d.projects.items[p.slug];
const detail=$('#detail'), sheet=$('.sheet');
const head=$('#head'), nav=$('#navigation'), menu=$('#menu');
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function tick(){ $('.location time').textContent=clock.format(new Date()) }
tick();setInterval(tick,1000);
function toggleMenu(open){
  document.body.classList.toggle('menu-open',open);
  menu.setAttribute('aria-expanded',open);
  wake();
  if(open)nav.querySelector('a')?.focus({preventScroll:true});
  menu.setAttribute('aria-label',open?d.nav.closeMenu:d.nav.openMenu);
  $('main').inert=$('footer').inert=open;
}
menu.onclick=()=>toggleMenu(!document.body.classList.contains('menu-open'));
head.addEventListener('click',ev=>{if(ev.target.closest('a'))toggleMenu(false)});
mobile.addEventListener('change',()=>toggleMenu(false));
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&document.body.classList.contains('menu-open')){toggleMenu(false);menu.focus()}
});
let chapters;
function render(){
  const lang=fa?'fa':'en';
  root.lang=lang;musicLabel();
  root.dir=fa?'rtl':'ltr';
  d=portfolio[lang];
  document.title=d.meta.title;
  $('meta[name=description]').content=d.meta.description;
  words={
    ...d.nav,education:tr('Education','تحصیلات'),skip:tr('Skip to projects','رفتن به پروژه‌ها'),scroll:tr('Scroll to explore','اسکرول کنید'),
    city:tr('Tehran, IR','تهران، ایران'),role:tr('Mechatronic Engineer',d.hero.eyebrow),cv:d.nav.downloadCv,
    hello:tr('Hello','سلام'),invitation:tr('Let’s dive into my mind','بیا به دنیای ذهنم سر بزنیم'),
    firstLine:tr('I’m ','من ')+d.hero.firstName,lastLine:d.hero.lastName+tr('',' هستم'),
    view:tr('View project','مشاهدهٔ پروژه'),top:tr('Back to top','بازگشت به بالا'),
    copy:tr('Copy email address','کپی آدرس ایمیل'),filter:tr('Filter projects','فیلتر پروژه‌ها'),
    grid:tr('Index','فهرست'),prev:d.common.prev,next:d.common.next,
    all:tr('All disciplines','همهٔ رشته‌ها'),expand:tr('Enlarge image','بزرگ‌نمایی تصویر')
  };
  document.querySelectorAll('[data-key]').forEach(n=>n.textContent=words[n.dataset.key]);
  $('#copy').setAttribute('aria-label',words.copy);
  $('#close').setAttribute('aria-label',d.common.close);
  $('#language').textContent=fa?'EN':'فارسی';
  $('#language').lang=fa?'en':'fa';
  $('#language').setAttribute('aria-label',fa?'Switch to English':'تغییر زبان به فارسی');
  nav.innerHTML=['about','projects','experience','skills','certificates','contact'].map((k,i)=>
    '<a href="#'+k+'" class="'+(['skills','certificates'].includes(k)?'menu-only':'')+'">'+words[k]+'</a>').join('')+
    '<a class="menu-only" href="cv.pdf" download="Amirhossein-Nematkhah-CV.pdf">'+words.cv+icon('download')+'</a>';
  toggleMenu(false);
  const a=d.about;
  $('.bio').innerHTML='<h2 id="bio-title" class="kicker">'+words.about+'</h2><p class="intro">'+
    tr('I’m a mechatronics engineer in Tehran. I design industrial machinery, build automation systems and research how mobile robots learn to navigate.',
    'مهندس مکاترونیک ساکن تهران هستم. ماشین‌آلات صنعتی طراحی می‌کنم، سیستم‌های اتوماسیون می‌سازم و دربارهٔ یادگیری مسیریابی در ربات‌های متحرک پژوهش می‌کنم.')+
    '</p>';
  $('.education').innerHTML='<dl><dt>'+a.eduMscTitle+'</dt><dd>'+a.eduMscSchool+'</dd><dt>'+a.eduBscTitle+'</dt><dd>'+a.eduBscSchool+
    '</dd></dl><a class="text-link" href="cv.pdf" download="Amirhossein-Nematkhah-CV.pdf">'+words.cv+icon('download')+'</a>';
  $('.stats')?.remove();
  const stats=d.hero.stats;
  $('.qualifications').insertAdjacentHTML('beforeend','<div class="stats">'+['projects','experience','technologies'].map(k=>
    '<div><strong dir="ltr">'+stats[k+'N']+'</strong><span>'+stats[k+'Label']+'</span></div>').join('')+'</div>');
  const title=k=>'<div class="block-title"><h2>'+words[k]+'</h2></div>';
  career=productionLine();
  $('#skills').innerHTML=title('skills')+
    '<div class="assembly"><canvas aria-hidden="true"></canvas><span class="skill-tag"></span></div>'+
    '<div class="skill-list"></div><div class="domains" role="group" aria-label="'+words.skills+'"></div>';
  chapters?.dispose();
  chapters=buildChapters();
  $('#credit').textContent='© '+new Date().getFullYear().toLocaleString(lang,{useGrouping:false})+' '+d.hero.firstName+' '+d.hero.lastName;
  $('#category').innerHTML=Object.values(d.projects.filters).map((f,i)=>'<option value="'+i+'">'+(i?f:words.all)+'</option>').join('');
  $('#category').value=category;
  $('#category').setAttribute('aria-label',words.filter);
  renderList();
  setMotion(still);
}
$('#language').onclick=()=>{
  const section=sections.find(el=>el.getBoundingClientRect().bottom>innerHeight*.28);
  const fraction=section?section.getBoundingClientRect().top/section.offsetHeight:0;
  fa=!fa;savePref('lang',fa?'fa':'en');render();
  if(section)scrollBy({top:section.getBoundingClientRect().top-fraction*section.offsetHeight,behavior:'instant'});
};
// Share the same sequence across the reel, index, filters and detail views.
const workOrder=[
  'legbelt','airintel','checkweigher-rejector','housingless-stand-motion',
  'iris-cap-mechanism','start-stop-shear','modular-conveyor','sliding-mode-manipulator','housingless-rolling-stand',
  'winch-assembly','plc-automation','ev-analysis','hydraulic-circuit-sim',
  'pneumatic-sequence-control','a-b-nonstop-cycle','production-line-project','honda-cub-ev-msp'
];
const rank=project=>{const i=workOrder.indexOf(project.slug);return i<0?workOrder.length:i};
const ordered=[...projects].sort((a,b)=>rank(a)-rank(b));
const gallery=createGallery();
function renderList(){
  $('.filter span').textContent=$('#category').selectedOptions[0].textContent;
  const current=list[gallery.current()];
  list=ordered.filter(p=>!category||p.cat===category);
  gallery.refresh(Math.max(0,list.indexOf(current)));
}
$('#category').onchange=ev=>{
  category=Number(ev.target.value);
  renderList();
};
function openSheet(i,cert,source=list){
  if(i<0)return;
  gallery.stopPreview();
  sheet.querySelector('video')?.pause();
  index=i;slide=0;
  const ref=cert?credentials[i]:source[i];
  const t=cert?d.certificates.items[ref.key]:nameOf(ref);
  const paths=cert?[ref.img]:ref.paths;
  const c=d.certificates;
  const postLink=ref.linkedin?
    '<a class="text-link project-source" href="'+ref.linkedin+'" target="_blank" rel="noopener noreferrer">'+
    tr('View post on LinkedIn','مشاهدهٔ پست در لینکدین')+'<span aria-hidden="true">↗</span></a>':'';
  const details=cert?
    '<p>'+c.instructedBy.replace('{name}',t.instructor)+'</p><p>'+t.issued+'</p><a class="text-link" target="_blank" rel="noopener" href="'+ref.url+'">'+c.verify+'</a>':
    '<p>'+t.desc+'</p>'+(ref.slug==='legbelt'?'<ul>'+d.features.map(f=>'<li>'+f+'</li>').join('')+'</ul>':'')+'<div class="tech"><h3 class="mono">'+tr('Tools & methods','ابزارها و روش‌ها')+'</h3><p>'+t.tool+'</p></div>'+postLink;
  const total=cert?credentials.length:source.length;
  detail.classList.toggle('case',!cert);
  if(!cert)gallery.select(i);else chapters.certSelect(i);
  const num=n=>n.toLocaleString(root.lang,{minimumIntegerDigits:2});
  const images=paths.filter(path=>!path.endsWith('.mp4')).length;
  const navButtons=total>1?'<div class="dialog-nav"><button>'+tr(cert?'Previous certificate':'Previous project',cert?'گواهینامهٔ قبلی':'پروژهٔ قبلی')+'</button>'+
    '<span class="mono" dir="ltr">'+num(i+1)+' / '+num(total)+'</span><button>'+tr(cert?'Next certificate':'Next project',cert?'گواهینامهٔ بعدی':'پروژهٔ بعدی')+'</button></div>':'';
  sheet.innerHTML='<div class="media"><div class="screen"></div>'+
    (paths.length<2?'':'<div class="bar'+(t.videoLabels?' chapters':'')+'" dir="ltr">'+paths.map((path,k)=>{
      const video=path.endsWith('.mp4');
      const movieLabel=t.videoLabels?.[k-images]||tr('Video','ویدیو')+(paths.length-images>1?' '+(k-images+1):'');
      const label=video?movieLabel:tr('Image ','تصویر ')+(k+1);
      return '<button class="'+(video?'movie':'photo')+'" aria-label="'+label+'">'+
        (video?'<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1L11 6L2 11Z"/></svg><span dir="auto">'+label+'</span>':'<img src="'+path+'" alt="">')+'</button>';
    }).join('')+'</div>')+'<p class="caption" aria-live="polite"></p></div>'+
    '<div class="copy"><span class="metadata">'+(cert?t.issuer:t.tag)+'</span><h2 id="detail-title">'+t.title.replace(' - ',' — ')+'</h2>'+details+navButtons+'</div>';
  function setMedia(k){
    slide=(k+paths.length)%paths.length;
    const url=paths[slide];
    const video=url.endsWith('.mp4');
    const screen=$('.screen');
    sheet.querySelector('video')?.pause();
    const poster=ref.videoPosters?.[slide-images];
    screen.innerHTML=video?'<video '+(poster?'poster="'+poster+'" ':'')+'src="'+url+'" playsinline controls preload="metadata"></video>':
      '<img alt="" src="'+url+'"><button class="zoom" aria-label="'+words.expand+'">'+icon('expand')+'</button>';
    if(!still&&!cert)screen.animate([{opacity:.45},{opacity:1}],{duration:230});
    const caption=t['media'+slide]||'';
    $('.caption').textContent=caption;
    $('.caption').hidden=!caption;
    $$('.bar button').forEach((el,k)=>{if(k===slide)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current')});
    if(!video){
      const img=screen.querySelector('img');
      img.alt=caption||t.title;
      img.onclick=()=>zoom(!detail.classList.contains('zoomed'));
      screen.querySelector('.zoom').onclick=()=>zoom(true);
    }else screen.querySelector('video').setAttribute('aria-label',caption||t.title);
  }
  $$('.bar button').forEach((el,k)=>el.onclick=()=>{
    if(k!==slide)setMedia(k);
    const video=$('.screen video');
    if(video)video.play().catch(()=>{});
  });
  let startPoint;
  const screen=$('.screen');
  screen.ontouchstart=e=>{
    startPoint=!detail.classList.contains('zoomed')&&paths.length>1&&e.touches.length===1&&!e.target.closest('video')?e.touches[0]:null;
  };
  screen.ontouchend=e=>{
    if(!startPoint||e.touches.length)return;
    const dx=startPoint.clientX-e.changedTouches[0].clientX, dy=startPoint.clientY-e.changedTouches[0].clientY;
    startPoint=null;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4){
      if(e.cancelable)e.preventDefault();
      setMedia(slide+Math.sign(dx));
    }
  };
  $$('.dialog-nav button').forEach((el,k)=>el.onclick=()=>openSheet((index+(k?1:-1)+total)%total,cert,source));
  detail.onkeydown=ev=>{
    if(ev.target.tagName==='VIDEO'||detail.classList.contains('zoomed'))return;
    if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){
      ev.preventDefault();
      const direction=ev.key==='ArrowRight'?1:-1;
      if(paths.length>1){setMedia(slide+direction);$('.bar button[aria-current]').focus({preventScroll:true});$('.media').scrollIntoView({block:'nearest',behavior:'instant'})}
      else if(total>1)openSheet((index+direction+total)%total,cert,source);
    }
  };
  setMedia(0);
  if(!detail.open)detail.showModal();
  wake();
  if(!cert&&!still)sheet.animate([
    {opacity:.12,translate:'0 22px'},{opacity:1,translate:'0 0'}
  ],{duration:370,easing:'cubic-bezier(.22,.69,.23,1)'});
  detail.scrollTop=0;$('#close').focus({preventScroll:true});
}
function zoom(on){
  if(on)detail.dataset.returnPosition=detail.scrollTop;
  detail.classList.toggle('zoomed',on);
  detail.scrollTop=on?0:Number(detail.dataset.returnPosition);
  $('#close').setAttribute('aria-label',on?tr('Exit zoom','خروج از بزرگ‌نمایی'):d.common.close);
  if(on){
    $('#close').focus({preventScroll:true});
    const area=$('.screen');
    area.scrollLeft=(fa?-1:1)*(area.scrollWidth-area.clientWidth)/2;
    area.scrollTop=(area.scrollHeight-area.clientHeight)/2;
  }
  else $('.zoom')?.focus({preventScroll:true});
}
function closeDetail(){
  if(detail.classList.contains('zoomed'))zoom(false);
  else detail.close();
}
detail.oncancel=ev=>{ev.preventDefault();closeDetail()};
detail.onclose=()=>{sheet.querySelector('video')?.pause();sheet.replaceChildren();wake()};
$('#close').onclick=closeDetail;
detail.onclick=ev=>{if(ev.target===detail)closeDetail()};
$('#copy').onclick=async()=>{
  let copied=false;
  try{await navigator.clipboard.writeText($('.email a').textContent);copied=true}
  catch{
    const range=document.createRange();
    range.selectNodeContents($('.email a'));
    getSelection().removeAllRanges();getSelection().addRange(range);
    try{copied=document.execCommand('copy')}catch{}
  }
  $('#feedback').textContent=copied?tr('Copied','کپی شد'):tr('Email selected','ایمیل انتخاب شد');
  clearTimeout($('#copy').timer);
  $('#copy').timer=setTimeout(()=>$('#feedback').textContent='',2500);
};
// The same surface closes the page. Only the visible canvas is rendered.
const sections=[$('#home'),...$$('main>.block'),$('#contact')];
const start=$('#home'),opening=$('.opening'),greeting=$('.greeting'),introduction=$('.framed'),edge=$('.edge'),end=$('#contact');
const qualifications=$('.qualifications');
const armScene=$('.arm-scene'),stillArm=$('#still-arm'),art=$('#field'),outro=$('#closing');
const detailLevel=innerWidth<680?.56:1;
const sampleCount=Math.floor(1100*detailLevel)*175;
let renderer,localField,layoutArgs,activeJob,storage;
const queued=new Map();
function useMainThread(){
  renderer?.terminate();
  renderer=null;
  queued.clear();
  activeJob=null;
  localField=makeField(detailLevel);
  if(layoutArgs)localField.layout(...layoutArgs);
}
try{
  renderer=new Worker('./field.js?v=34');
  renderer.onmessage=({data})=>{
    const {canvas,width,height}=activeJob;
    if(canvas.width===width&&canvas.height===height)present(canvas,data);
    storage=data;
    activeJob=null;
    pump();
  };
  renderer.onerror=()=>{
    useMainThread();
    // Clouds previously transferred to the failed worker must be rebuilt.
    if(hasPortrait){hasPortrait=false;loadSamples()}
    if(hasArm){hasArm=false;loadSamples(true)}
    scene=null;wake();
  };
  renderer.postMessage({detail:detailLevel});
}catch{useMainThread()}
function present(canvas,pixels){
  const image=new ImageData(new Uint8ClampedArray(pixels.buffer),canvas.width,canvas.height);
  canvas.getContext('2d',{alpha:false}).putImageData(image,0,0);
}
function pump(){
  if(activeJob||!queued.size)return;
  activeJob=queued.values().next().value;
  const {canvas,width,height,args}=activeJob;
  queued.delete(canvas);
  if(storage?.length!==width*height)storage=null;
  renderer.postMessage({width,height,args,storage},storage?[storage.buffer]:[]);
  storage=null;
}
const explore=$('.explore'),stillFace=$('#still-face');
let hasPortrait=false,hasArm=false;

async function loadSamples(arm=false) {
  const photo=new Image();
  photo.fetchPriority='low';
  photo.src=arm?'projects/proj-robot.webp':'assets/portrait.webp';
  const canvas=document.createElement('canvas');
  canvas.width=arm?1024:765;canvas.height=arm?768:765;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  if(!context)return;
  try{await photo.decode()}catch{return}
  context.drawImage(photo,0,0,canvas.width,canvas.height);
  function pixels(){return context.getImageData(0,0,canvas.width,canvas.height).data}
  function ready(cloud){
    if(renderer)renderer.postMessage({cloud,arm},[cloud.buffer]);
    else localField.prepare(cloud,arm);
    canvas.width=canvas.height=0;
    if(arm)hasArm=true;else hasPortrait=true;
    scene=null;wake();
  }
  let worker;
  function fallback(){
    worker?.terminate();
    ready((arm?armSamples:portraitSamples)(pixels(),sampleCount));
  }
  try{
    worker=new Worker('./portrait.js');
    worker.onmessage=e=>{worker.terminate();ready(e.data)};
    worker.onerror=fallback;
    const data=pixels();
    worker.postMessage({arm,pixels:data,count:sampleCount},[data.buffer]);
  }catch{fallback()}
}

function easeInOut(t){
  t=cap(t);return t*t*(3-2*t);
}
function layoutOpening(){
  const vertical=opening.offsetWidth/opening.offsetHeight<.94;
  const header=opening.offsetHeight<=520&&!vertical?65:vertical?85:91;
  layoutArgs=[vertical,fa,header/opening.offsetHeight];
  if(renderer)renderer.postMessage({layout:layoutArgs});
  else localField.layout(...layoutArgs);
  opening.classList.toggle('vertical',vertical);
}
function placeText(p){
  const exit=still?0:easeInOut((p-.055)/.27);
  const arrive=still?1:easeInOut((p-.335)/.32);
  const leave=still?0:easeInOut((p-1.11)/.29);
  const enter=arrive*(1-leave);
  const depart=still?0:easeInOut((p-2.10)/.31);
  const about=still?1:easeInOut((p-1.37)/.34)*(1-depart);
  armScene.style.visibility=about>0?'visible':'hidden';
  armScene.style.opacity=about;
  armScene.style.translate='0 '+(4*(1-about)-12*depart)+'%';
  greeting.style.opacity=1-exit;
  greeting.style.translate='0 '+(-22*exit)+'%';
  greeting.style.visibility=exit===1?'hidden':'';
  introduction.style.opacity=enter;
  introduction.style.translate='0 '+(15*(1-arrive)-14*leave)+'%';
  introduction.style.visibility=enter===0?'hidden':'visible';
}
// One indexed conveyor pitch per career milestone.
let career,jobIndex=0;
function productionLine(){
 const el=$('#experience'), jobs=Object.values(d.experience),accent='#ff592f';
 el.innerHTML='<h2>'+words.experience+'</h2><div class="posts" aria-live="polite">'+jobs.map(job=>
   '<article><time>'+job.year+'</time><h3>'+job.role+'</h3><p>'+job.co+'</p>'+
   (job.dept?'<small>'+job.dept+'</small>':'')+'<ul>'+
   Object.keys(job).filter(k=>/^b\d/.test(k)).map(k=>'<li>'+job[k]+'</li>').join('')+'</ul></article>'
 ).join('')+'</div><canvas aria-hidden="true"></canvas><div class="timeline" dir="ltr">'+
 jobs.map((job,j)=>'<button data-job="'+j+'">'+job.year+'</button>').join('<i></i>')+
 '<div><button aria-label="'+tr('Older job','سابقه قدیمی‌تر')+'">←</button><button aria-label="'+tr('Newer job','سابقه جدیدتر')+'">→</button></div></div>';
 const posts=$$('#experience article'),buttons=$$('#experience [data-job]'),[older,newer]=$$('.timeline div button');
 const canvas=el.querySelector('canvas'),c=canvas.getContext('2d');
 let idx=jobIndex,w,h,visible=false,invalid=true;
 const pitch=148,period=jobs.length*pitch;
 let position=idx,from=idx,started=0;
 function travel(now){
   if(still||from===idx)return idx;
   const t=cap((now-started)/560);
   return from+(idx-from)*t*t*t*(10+t*(6*t-15));
 }
 function select(j){
   if(j<0||j>=jobs.length)return;
   const changed=j!==idx;
   if(changed){started=performance.now();from=position}
   idx=jobIndex=j;
   posts.forEach((p,k)=>{
     p.setAttribute('aria-hidden',k!==idx);
     buttons[k].setAttribute('aria-pressed',k===idx);
   });
   older.disabled=j===0;newer.disabled=j===jobs.length-1;
   if(changed&&!still)posts[j].animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:410,easing:'ease-out'});
   invalid=true;if(changed)wake();
 }
 buttons.forEach((b,j)=>b.onclick=()=>select(j));
 older.onclick=()=>select(idx-1);newer.onclick=()=>select(idx+1);
 let start;
 canvas.onpointerdown=e=>start=[e.clientX,e.clientY];
 canvas.onpointercancel=()=>start=null;
 canvas.onpointerup=e=>{
   if(start&&Math.abs(e.clientX-start[0])>55&&Math.abs(e.clientY-start[1])<40)select(idx+(e.clientX<start[0]?1:-1));
   start=null;
 };
 select(idx);
 document.fonts.ready.then(()=>{if(canvas.isConnected){invalid=true;wake()}});
// Draw the same conveyor into the transition layer, in its own coordinates.
function conveyor(c,w,h,distance,scan=0,ink=1){
function stroke(col,width=1){c.strokeStyle=col;c.lineWidth=width;c.stroke()}
function path(pts,col,width=1,fill){
 c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill()}stroke(col,width)
}

 const scale=Math.min(w/720,h/560);c.scale(scale,scale);
 const P=(x,y,z)=>[x*.85-y*.83,(x+y)*.39-z+30];
 function box(x,y,z,a,b,f,colors,edge='#929697'){
 let p=P(x,y,z+f),q=P(x+a,y,z+f),r=P(x+a,y+b,z+f),s=P(x,y+b,z+f);
 path([s,r,P(x+a,y+b,z),P(x,y+b,z)],edge,.85,colors[0]);
 path([q,r,P(x+a,y+b,z),P(x+a,y,z)],edge,.85,colors[1]);
 path([p,q,r,s],edge,.9,colors[2]);
 }
 let steel=['#25282a','#141517','#45494e'],dark=['#161718','#0e1011','#292c2f'],hot=['#cd431c','#812609','#ff6738'];
 for(let x=-600;x<=600;x+=40){
 path([P(x,-450,-85),P(x,450,-85)],'#26282b',.65);path([P(-600,x,-85),P(600,x,-85)],'#26282b',.65)
 }
 for(let y of [-78,62])for(let x of [-260,-8,245]){
 box(x-6,y-6,-85,28,28,6,dark);box(x,y,-79,16,16,75,steel);
 }
 box(-294,-84,-22,588,168,21,dark);box(-294,-84,-5,588,8,20,steel);
 for(let j=0;j<42;j++){
 let x=-294+j*14;box(x,-74,0,12,148,7,steel,'#777c80');
 path([P(x+6,-74,7),P(x+6,74,7)],'#c8cacc',1.3)
 }
 box(-294,76,-9,588,8,24,steel);
 for(let x=-280;x<294;x+=17){let [X,Y]=P(x,84,3);c.fillStyle='#c2c6c8';c.fillRect(X,Y,2,2)}
 // The scanner sits between two resting positions, clear of the dates.
 const gate=-110;
 box(gate-11,-95,0,22,16,148,steel);box(gate-16,-104,0,7,18,144,dark);
 distance-=184*scan;
 const parcels=jobs.map((job,j)=>({
   year:job.year,j,x:((distance-j*pitch+period*1.5+pitch/2)%period)-period/2
 })).sort((a,b)=>a.x-b.x);
 for(const {year,j,x} of parcels){
   const f=Math.min(1,(period/2-Math.abs(x))/62),a=118*f,b=99*f,z=85*f;
   const active=j===idx;
   c.save();
   if(active&&scan>.46){
     // Slice the moving parcel at the scanner plane, from its leading edge.
     const cut=cap((scan-.46)/.54);
     const left=x-a/2+cut*a;
     c.beginPath();
     for(const corner of [P(left,-b/2,z+8),P(x+a,-b/2,z+8),P(x+a,b/2,5),P(left,b/2,5),P(left,b/2,z+8)])c.lineTo(...corner);
     c.clip();c.globalAlpha*=1-cut*cut;
   }
   box(x-a/2,-b/2,7,a,b,z,active?hot:dark,active?'#ff9674':'#ccd0d2');
   for(const k of [-.42,.42])path([P(x+a*k,b/2,7),P(x+a*k,b/2,z+7),P(x+a*k,-b/2,z+7)],active?'#ffa486':'#919395',1.4);
   // Project the text in the local coordinates of the long front face.
   if(f>.03){
     const [u,v]=P(x,b/2,7+z*.55);
     c.save();c.transform(.85*f,.39*f,0,f,u,v);
     c.textAlign='center';c.textBaseline='middle';c.direction=fa?'rtl':'ltr';
     // Recessed lettering: lit lower lip, shaded upper edge and a cut face.
     c.globalAlpha*=ink;
     c.font='bold 31px Fa,Inter,sans-serif';
     const mark=(color,dy)=>{
       c.fillStyle=color;
       c.fillText(year,0,dy,84);
     };
     mark(active?'#ff9b67':'#ccced0',1.25);
     mark(active?'#5c1607':'#030405',-.85);
     const cut=c.createLinearGradient(0,-12,0,12);
     cut.addColorStop(0,active?'#421308':'#65686c');
     cut.addColorStop(.52,active?'#641f0d':'#acafb1');
     cut.addColorStop(1,active?'#7f2911':'#929698');
     mark(cut,0);
     c.restore();
   }
   c.restore();
 }
 path([P(gate,-75,140),P(gate,75,140),P(gate,75,8),P(gate,-75,8)],'#ff592f88',1,'#ff592f20');
 box(gate-11,79,0,22,17,148,steel);box(gate-15,-96,136,30,193,18,steel);box(gate-12,-93,154,24,187,3,dark);
 box(gate-12,30,157,20,30,8,hot,accent);
 path([P(gate-14,97,124),P(gate+13,97,124)],accent,4);
 for(let k=0;k<4;k++){let x=-235+k*145;path([P(x,120,-85),P(x+106,120,-85)],k===idx?accent:'#8b8e8f',2)}
}

 function measure(view){
   const rect=canvas.getBoundingClientRect();
   visible=!!c&&rect.bottom>0&&rect.top<view&&rect.width>0;
   if(!visible){invalid=true;return}
   if(w!==rect.width||h!==rect.height){
     w=rect.width;h=rect.height;
     const ratio=Math.min(devicePixelRatio,2);
     canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0);
     invalid=true;
   }
 }
 function paint(now){
   if(!visible)return false;
   if(!invalid&&position===idx)return false;
   position=travel(now);invalid=false;
   c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);
   c.save();conveyor(c,w,h,position*pitch);c.restore();
   const grad=c.createRadialGradient(0,0,0,0,0,w*.56);
   grad.addColorStop(0,'white');grad.addColorStop(.68,'white');grad.addColorStop(1,'transparent');
   c.globalCompositeOperation='destination-in';c.fillStyle=grad;c.fillRect(-w,-h,w*2,h*2);
   c.restore();return position!==idx;
 }
 return {el,select,measure,paint,render:(ctx,W,H,scan,ink)=>conveyor(ctx,W,H,idx*pitch,scan,ink),canStep:dir=>idx+dir>=0&&idx+dir<jobs.length,step:dir=>select(idx+dir)};
}
const cap=x=>Math.min(1,Math.max(0,x));
let nextDraw=0;
let frame,scene,lastDraw=0,elapsed=0,dirty=true;
let pointerX=0,pointerY=0,x=0,y=0;
let topVisible=true,footVisible=false,scrub=0,goal=0,closingProgress=0;
let lastTick=0,refreshPose=true;
function pose(){
  placeText(scrub);
  const destination=scrub>1.62?'#education':scrub>.68?'#about':'#portrait';
  if(explore.hash!==destination)explore.href=destination;
  const cue=destination==='#portrait'?words.scroll:destination==='#about'?words.about:words.education;
  if(explore.textContent!==cue)explore.textContent=cue;
  const shown=still?1:1-easeInOut((scrub-2.08)/.16);
  edge.style.opacity=shown;
  edge.style.visibility=shown?'':'hidden';
  const reveal=still?1:easeInOut((scrub-2.52)/.40);
  qualifications.style.opacity=reveal;
  qualifications.style.translate=still?'':'0 '+((1-reveal)*4)+'svh';
  const stats=qualifications.querySelector('.stats');
  const countIn=still?1:easeInOut((scrub-2.68)/.31);
  stats.style.opacity=countIn;
  stats.style.translate=still?'':'0 '+((1-countIn)*4)+'svh';
}
function wake(){
  dirty=true;
  if(!frame&&!document.hidden)frame=requestAnimationFrame(update);
}
function setMotion(value){
  const moving=still!==value;
  const position=scrollY/opening.offsetHeight;
  const anchor=moving&&sections.slice(1).reverse().find(el=>el.offsetTop<=scrollY+2);
  const localOffset=anchor?scrollY-anchor.offsetTop:0;
  still=value;
  root.classList.toggle('still',value);
  root.classList.toggle('opt-in',!value);
  if(moving&&position>=.48){
    const offset=position<3?Math.round(position):position;
    scrollTo({top:anchor?anchor.offsetTop+localOffset:opening.offsetHeight*offset,behavior:'instant'});
  }
  refreshPose=true;
  layoutOpening();
  $('.motion').setAttribute('aria-pressed',String(!value));
  $('.motion').setAttribute('aria-label',value?tr('Enable motion','فعال کردن حرکت'):tr('Pause motion','توقف حرکت'));
  $('.motion span').textContent=value?tr('Motion off','حرکت خاموش'):tr('Motion on','حرکت روشن');
  if(value){elapsed=x=y=pointerX=pointerY=0;lastDraw=0}
  scene=null;
  wake();
}
$('.motion').onclick=()=>{setMotion(!still);savePref('motion',still?'off':'on')};
reduce.addEventListener('change',()=>setMotion(reduce.matches||getPref('motion')==='off'));
function measure(){
  const view=innerHeight,first=start.getBoundingClientRect(),last=end.getBoundingClientRect();
  topVisible=first.bottom>0;
  footVisible=last.top<view;
  closingProgress=cap((view-last.top)/last.height);
  const height=opening.offsetHeight;
  const delta=Math.max(0,-first.top/height);
  goal=still?0:Math.min(3,delta);
  if(!topVisible||still||Math.abs(goal-scrub)>1.15){scrub=goal;refreshPose=true}
  let section=closingProgress>.55?end:sections.filter(s=>s.getBoundingClientRect().top<view*.39).pop()||start;
  if(section===start&&delta>1.54)section=$('#about');
  head.classList.toggle('solid',scrollY>45);
  nav.querySelectorAll('a').forEach(el=>{
    const active=el.hash==='#'+section.id;
    if(active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current');
  });
  career.measure(view);
  gallery.enter(view);
  chapters?.measure(view);
}
function draw(next,progress){
  if(scene!==next){
    scene=next;
    const w=next.clientWidth,h=next.clientHeight;
    const dpr=Math.min(devicePixelRatio||1,w<650?2:1.55,Math.sqrt(2190000/(w*h)));
    const width=Math.max(1,Math.round(w*dpr)),height=Math.max(1,Math.round(h*dpr));
    if(next.width!==width)next.width=width;
    if(next.height!==height)next.height=height;
    if(localField)localField.resize(width,height);
  }
  const a=next!==outro;
  const args=[elapsed+(a?0:5),progress,a?x:-.84,a?y:.92,!a];
  if(localField){present(next,localField.draw(...args));return}
  // Replace obsolete frames instead of accumulating scroll input.
  queued.set(next,{canvas:next,width:next.width,height:next.height,args});
  pump();
}
function update(now){
  frame=null;
  // Both sections are fully covered here. Skip offscreen layout, video
  // checks and the closing field until the handoff actually needs them.
  if(document.querySelector('#scene-change.travelling'))return;
  if(dirty){measure();dirty=false}
  if(document.hidden||detail.open||$('#index-grid').open||document.body.classList.contains('menu-open'))return;
  // Apply a time-based filter so text and particles move together.
  const changing=Math.abs(goal-scrub)>.0001;
  if(changing||refreshPose){
    const ms=lastTick?Math.min(68,now-lastTick):16;
    scrub+=(goal-scrub)*(1-Math.exp(-ms/58));
    if(Math.abs(goal-scrub)<.001)scrub=goal;
    pose();
    refreshPose=false;
  }
  lastTick=now;
  const atTop=topVisible;
  if(!atTop&&!footVisible){lastDraw=0;if(career.paint(now))frame=requestAnimationFrame(update);return}
  const dt=now-lastDraw;
  if(!scene||(!still&&now>=nextDraw-.5)||(atTop?art:outro)!==scene){
    // Carry fractional frame time across 60, 90, 120 and 144 Hz displays.
    nextDraw=Math.max(nextDraw,now-12)+1000/60;
    if(!still&&lastDraw)elapsed+=Math.min(.08,dt/1000)*.62;
    lastDraw=now;
    x+=(pointerX-x)*.065;y+=(pointerY-y)*.065;
    if(atTop){
      if(still&&hasPortrait)draw(stillFace,1);
      if(still&&hasArm)draw(stillArm,2);
      draw(art,scrub);
    }
    else draw(outro,still?.5:.84-closingProgress*.34);
  }
  if(!still)frame=requestAnimationFrame(update);
}
addEventListener('pointermove',ev=>{
  if(!still&&topVisible&&ev.pointerType==='mouse'){
    pointerX=ev.clientX/innerWidth-.5;pointerY=ev.clientY/innerHeight-.5;
  }
},{passive:true});
addEventListener('scroll',wake,{passive:true});
addEventListener('resize',()=>{scene=null;layoutOpening();wake()},{passive:true});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)sheet.querySelector('video')?.pause();
  wake();
});
new ResizeObserver(wake).observe(document.body);
document.addEventListener('toggle',wake,true);

render();
setupSceneStops();
if(["#experience","#skills","#certificates"].includes(location.hash))$(location.hash).scrollIntoView({behavior:"instant",block:"start"});
// Keep the first view light. Prepare the arm in idle time or when scrolling begins.
let armRequested=false;
function requestArm(){
  if(armRequested)return;
  armRequested=true;
  loadSamples(true);
}
loadSamples();
if(still||scrollY>0||location.hash==='#about')requestArm();
else{
  addEventListener('scroll',requestArm,{once:true,passive:true});
  if(!navigator.connection?.saveData)setTimeout(requestArm,1800);
}

// Scatter the opening's pale points across the empty space between scenes.
// Staggered rows keep both the first 72 and the full set evenly distributed.
{
  const dust=$('#dust');
  for(let i=0;i<180;i++){
    const point=document.createElement('i');
    const period=13+Math.random()*14;
    const x=(i%4+Math.random())*25;
    const y=((Math.floor(i/4)+i%4)%4+Math.random())*25;
    point.style.cssText=`left:${x}%;top:${y}%;--size:${1.2+Math.random()**2*1.4}px;
      --period:${period}s;--phase:-${Math.random()*period*2}s;--sway:${Math.random()*160-80}px`;
    dust.append(point);
  }
}
