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
    view:tr('View project','مشاهدهٔ پروژه'),top:tr('Back to top','بازگشت به بالا'),research:tr('Research','پژوهش'),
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
  nav.innerHTML=['about','projects','experience','skills','research','certificates','contact'].map((k,i)=>
    '<a href="#'+k+'" class="'+(i>2&&i<6?'menu-only':'')+'">'+words[k]+'</a>').join('')+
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
  $('#experience').innerHTML=title('experience')+'<div>'+Object.values(d.experience).reverse().map((job,i)=>
    '<details class="job" '+(i?'':'open')+'><summary><time>'+job.year+'</time><span>'+job.role+'<small>'+job.co+'</small></span>'+plus+
    '</summary><div class="description">'+(job.dept?'<p>'+job.dept+'</p>':'')+'<ul>'+
    Object.keys(job).filter(k=>/^b\d/.test(k)).map(k=>'<li>'+job[k]+'</li>').join('')+'</ul></div></details>').join('')+'</div>';
  $('#experience .block-title').insertAdjacentHTML('beforeend',aperture());
  aperturePose(-1);
  $('#skills').innerHTML=title('skills')+'<div>'+Object.values(d.domains).map((group,i)=>{
    const part=Object.values(d.skills).slice([0,10,16][i],[10,16,19][i]);
    return '<details><summary>'+group+plus+'</summary><dl class="tools">'+part.map(t=>
      '<div><dt>'+t.name+'</dt><dd>'+[t.u0,t.u1,t.u2].filter(Boolean).join(tr(' · ','، '))+'</dd></div>').join('')+'</dl></details>'
  }).join('')+'</div>';
  $('#research').innerHTML=title('research')+'<dl>'+Object.values(d.research).map(r=>
    '<div><dt>'+r.t+'</dt><dd>'+r.d+'</dd></div>').join('')+'</dl>';
  $('#certificates').innerHTML=title('certificates')+'<div>'+credentials.map((v,i)=>{
    const c=d.certificates.items[v.key];
    return '<button class="cert" data-cert="'+i+'"><span><strong>'+c.title+'</strong><small>'+c.issuer+' · '+c.issued+'</small></span>'+plus+'</button>'
  }).join('')+'</div>';
  $$('.cert').forEach(el=>el.onclick=()=>openSheet(+el.dataset.cert,true));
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
  if(!cert)gallery.select(i);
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
  renderer=new Worker('./field.js?v=19');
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
// Concentric registration circles and radial leaves recall the iris cap.
// Change the common tangency radius as the career entries pass through view.
let irisStep=null;
function aperture(){
  return '<svg class="aperture" aria-hidden="true" viewBox="-110 -110 220 220"><circle r="104"/><circle r="98"/><g class="blade">'+Array.from({length:88},(_,i)=>
    '<path transform="rotate('+(360*i/88)+')" opacity="'+(.25+.7*(.5+.5*Math.cos(i*Math.PI/11)))+'"/>').join('')+
    '</g><circle class="lip" r="42"/></svg>';
}
function aperturePose(p){
  if(p<0){irisStep=null;return}
  const step=Math.round(175*p);
  if(irisStep===step)return;
  irisStep=step;
  const r=16+44*(.5-.5*Math.cos(Math.PI*p));
  const line='M0 -98 Q'+r+' -66 '+r+' 0 Q'+r+' 27 '+(r+14)+' 52';
  const blades=$('.blade');
  blades.setAttribute('transform','rotate('+(p*135)+')');
  blades.querySelectorAll('path').forEach(path=>path.setAttribute('d',line));
  $('.lip').setAttribute('r',r-3);
}
const cap=x=>Math.min(1,Math.max(0,x));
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
  still=value;
  root.classList.toggle('still',value);
  root.classList.toggle('opt-in',!value);
  if(moving&&position>=.48){
    const offset=position<3?Math.round(position):position;
    scrollTo({top:opening.offsetHeight*offset,behavior:'instant'});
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
  const career=$('#experience').getBoundingClientRect();
  if(career.top<view&&career.bottom>0)aperturePose(still?.5:cap((view-career.top)/(view+career.height)));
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
  if(dirty){measure();dirty=false}
  if(document.hidden||detail.open||$('#index-grid').open||document.body.classList.contains('menu-open'))return;
  // Apply a time-based filter so text and particles move together.
  const changing=Math.abs(goal-scrub)>.0001;
  if(changing||refreshPose){
    const ms=lastTick?Math.min(68,now-lastTick):16;
    scrub+=(goal-scrub)*(1-Math.exp(-ms/90));
    if(Math.abs(goal-scrub)<.001)scrub=goal;
    pose();
    refreshPose=false;
  }
  lastTick=now;
  const atTop=topVisible;
  if(!atTop&&!footVisible){lastDraw=0;return}
  const dt=now-lastDraw;
  if(!scene||(!still&&dt>(changing?14:31))||(atTop?art:outro)!==scene){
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
document.addEventListener('visibilitychange',wake);
new ResizeObserver(wake).observe(document.body);
document.addEventListener('toggle',wake,true);

render();
setupSceneStops();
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
  setTimeout(requestArm,1400);
}
