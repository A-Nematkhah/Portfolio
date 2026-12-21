'use strict';

function createGallery(){
  const section=$('#projects'), reel=$('.reel'), canvas=reel.querySelector('canvas');
  const ctx=canvas.getContext('2d'), title=$('#work-title'), jump=$('#jump');
  const previous=$('#preceding'), inspect=$('#inspect'), next=$('#following');
  const grid=$('#index-grid'), tiles=$('.tiles'), before=$('#work-prev'), after=$('#work-next');
  const gridFilter=$('#grid-category');
  const textures=new Map();
  const wrap=n=>(n%list.length+list.length)%list.length;
  const current=()=>list.length?wrap(Math.round(position)):0;
  const direction=()=>fa?-1:1;
  let position=0,goal=0,announced=-1,drag=null,swiped=false,animation=0,dragFrame=0;
  let W,H,card,base,step,ratio,ready=false;

  // Keep the original media order and captions intact in each project.
  // Choose the thumbnail separately, using a matched poster/clip for motion.
  const choices={
    'legbelt':[0,'cover'],
    'modular-conveyor':['conveyor-product','conveyor','#090a0b'],
    'checkweigher-rejector':[0,'render','#191919'],
    'airintel':[1,'cover'],
    'housingless-stand-motion':['mill','mill'],
    'iris-cap-mechanism':['iris','iris'],
    'start-stop-shear':['shear','shear'],
    'sliding-mode-manipulator':['arm','arm','#999'],
    'housingless-rolling-stand':[0,'drawing'],
    'winch-assembly':[0,'drawing'],
    'plc-automation':['plc','cover'],
    'ev-analysis':[4,'diagram'],
    'hydraulic-circuit-sim':['hydraulic','circuit'],
    'pneumatic-sequence-control':['pneumatic','circuit'],
    'a-b-nonstop-cycle':['ab','circuit'],
    'production-line-project':[0,'schedule'],
    'honda-cub-ev-msp':[1,'drawing']
  };
  const covers=new Map(projects.map(p=>{
    const [key,kind,matte='#fff']=choices[p.slug]||[0,'drawing'];
    const file=typeof key==='string'?'videos/preview-'+key:null;
    return [p,{kind,matte,poster:file?file+'.webp':p.paths[key],clip:file&&file+'.mp4'}];
  }));
  // Only one muted decoder runs, whether the visitor is in the index or the reel.
  const touch=matchMedia('(hover: none) and (pointer: coarse)');
  const screen=document.createElement('div');
  screen.className='reel-preview';
  screen.setAttribute('aria-hidden','true');
  reel.append(screen);
  let live=null,pending=0,reviewFrame=0,highlight=null,held=null;
  function videoBadge(){
    const badge=document.createElement('span');
    badge.className='has-video';
    badge.setAttribute('role','img');
    badge.setAttribute('aria-label',tr('Includes video','دارای ویدیو'));
    badge.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1L15 8L3 15Z" fill="white"/></svg>';
    return badge;
  }
  function stopPreview(){
    clearTimeout(pending);
    if(!live)return;
    const {host,video}=live;
    live=null;
    host.classList.remove('playing');
    if(video){
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
  }
  // Carry the visible frame into the moving canvas instead of flashing the poster.
  function liftPreview(){
    const video=live?.video;
    if(video&&live.host===screen&&video.readyState>=2&&screen.classList.contains('playing')){
      const flat=document.createElement('canvas');
      flat.width=Math.round(card*ratio);flat.height=Math.round(base*ratio);
      const brush=flat.getContext('2d'),cover=covers.get(highlight);
      const fit=cover.kind==='cover'?Math.max:Math.min;
      const scale=fit(flat.width/video.videoWidth,flat.height/video.videoHeight);
      const w=video.videoWidth*scale,h=video.videoHeight*scale;
      brush.fillStyle=cover.matte;
      brush.fillRect(0,0,flat.width,flat.height);
      brush.drawImage(video,(flat.width-w)/2,(flat.height-h)/2,w,h);
      held={project:highlight,flat};
    }
    stopPreview();
  }
  function showPreview(host,p){
    const src=p&&covers.get(p).clip;
    if(!src||!host)return stopPreview();
    if(live?.host===host&&live.src===src)return;
    stopPreview();
    const run=live={host,src};
    // A new center selection always starts at frame zero.
    function start(){
      if(live!==run||!host.isConnected)return;
      const video=run.video=document.createElement('video');
      video.defaultMuted=true;
      video.muted=true;
      video.playsInline=true;
      video.loop=true;
      video.disablePictureInPicture=true;
      video.className='preview-clip';
      video.setAttribute('aria-hidden','true');
      video.addEventListener('playing',()=>{
        if(live===run)host.classList.add('playing');
      },{once:true});
      host.append(video);
      video.src=src;
      video.play().catch(()=>{if(live===run)stopPreview()});
    }
    if(host===screen)start();
    else pending=setTimeout(start,touch.matches?260:90);
  }
  let inTransit=false;
  function hold(value){
    inTransit=value;
    if(value&&live?.host===screen)live.video?.pause();
    if(!value){
      if(live?.host===screen){
        const rect=screen.getBoundingClientRect();
        if(rect.bottom<=head.offsetHeight||rect.top>=innerHeight)stopPreview();
        else live.video?.play().catch(()=>{});
      }
      queueReview();
    }
  }
  function review(){
    if(inTransit){reviewFrame=0;return}
    reviewFrame=0;
    if(still||document.hidden||detail.open||document.body.classList.contains('menu-open'))return stopPreview();
    if(touch.matches&&navigator.connection?.saveData)return stopPreview();
    const top=head.offsetHeight;
    if(grid.open){
      // A focused or pointed-at tile can override the automatic index pick.
      const preferred=tiles.querySelector('.with-video:focus-visible')||
        (!touch.matches&&tiles.querySelector('.with-video:hover'));
      let best=Infinity, tile=null;
      for(const candidate of tiles.querySelectorAll('.with-video')){
        const box=candidate.querySelector('.print').getBoundingClientRect();
        if(box.bottom<=top||box.top>=innerHeight)continue;
        if(candidate===preferred){tile=candidate;break}
        if(box.top<top||box.bottom>innerHeight)continue;
        const distance=Math.hypot(box.left+box.width/2-innerWidth/2,box.top+box.height/2-(top+innerHeight)/2);
        if(distance<best){best=distance;tile=candidate}
      }
      if(tile)return showPreview(tile.querySelector('.print'),list[+tile.dataset.index]);
    }else if(!animation&&!(drag&&swiped)&&highlight){
      // Wait until the horizontal slide settles and the project is in view.
      const rect=screen.getBoundingClientRect();
      const visible=Math.min(innerHeight,rect.bottom)-Math.max(top,rect.top);
      if(visible>=rect.height*.7&&visible>0)return showPreview(screen,highlight);
    }
    stopPreview();
  }
  function queueReview(){
    if(!reviewFrame)reviewFrame=requestAnimationFrame(review);
  }
  function watch(target){
    for(const event of ['pointerenter','pointerleave','focus','blur'])target.addEventListener(event,queueReview);
  }
  grid.addEventListener('scroll',queueReview,{passive:true});
  document.addEventListener('visibilitychange',()=>document.hidden?stopPreview():queueReview());
  document.addEventListener('close',queueReview,true);
  addEventListener('pagehide',stopPreview);
  addEventListener('pageshow',queueReview);
  function setHighlight(p){
    stopPreview();
    const cover=covers.get(p);
    highlight=cover.clip?p:null;
    screen.replaceChildren();
    screen.hidden=!highlight;
    if(highlight){
      screen.className='reel-preview '+cover.kind;
      screen.style.setProperty('--matte',cover.matte);
      screen.append(videoBadge());
    }
    queueReview();
  }
  // Match the silhouette of the centered canvas panel using a native video layer.
  function fitScreen(){
    const lift=.41*base*(card/(2*W))**2;
    const h=base+2*lift, r=Math.min(9,card*.02);
    screen.style.height=h+'px';
    screen.style.clipPath='path("M0 '+r+' Q0 0 '+r+' 0 Q'+card/2+' '+2*lift+' '+(card-r)+' 0 Q'+card+' 0 '+card+' '+r+
      ' V'+(h-r)+' Q'+card+' '+h+' '+(card-r)+' '+h+' Q'+card/2+' '+(h-2*lift)+' '+r+' '+h+' Q0 '+h+' 0 '+(h-r)+' Z")';
  }

  // Cache the sharp and defocused versions of only nearby projects.
  function texture(p){
    if(textures.has(p))return textures.get(p);
    const tex={};
    textures.set(p,tex);
    const img=new Image();
    img.decoding='async';
    img.onload=()=>{
      if(textures.get(p)!==tex)return;
      const coverInfo=covers.get(p), photo=coverInfo.kind==='cover', w=Math.round(card*ratio), h=Math.round(base*ratio);
      const flat=document.createElement('canvas');
      flat.width=w;flat.height=h;
      const brush=flat.getContext('2d');
      const cover=Math.max(w/img.width,h/img.height),contain=Math.min(w/img.width,h/img.height);
      const limit=['legbelt','airintel'].includes(p.slug)?1.84:1.48;
      const fit=photo&&cover/contain<limit?cover:contain;
      const width=img.width*fit,height=img.height*fit;
      brush.fillStyle=coverInfo.matte;
      brush.fillRect(0,0,w,h);
      if(photo&&fit!==cover){
        brush.save();
        brush.filter='blur(28px) brightness(.64)';
        brush.drawImage(img,-.24*w,-.24*h,1.48*w,1.48*h);
        brush.restore();
      }
      brush.imageSmoothingQuality='high';
      brush.drawImage(img,(w-width)/2,(h-height)/2,width,height);
      const soft=document.createElement('canvas');
      soft.width=Math.ceil(card/4);soft.height=Math.ceil(base/4);
      const blur=soft.getContext('2d');
      blur.fillStyle='#111';blur.fillRect(0,0,soft.width,soft.height);
      blur.filter=photo?'blur(.85px) brightness(.58)':'blur(1.5px) brightness(.34)';
      // Fill the dim peripheral preview even for tall technical sheets.
      // The focused drawing keeps its complete aspect ratio.
      const fill=Math.max((soft.width+8)/img.width,(soft.height+8)/img.height);
      blur.drawImage(img,(soft.width-img.width*fill)/2,(soft.height-img.height*fill)/2,img.width*fill,img.height*fill);
      tex.flat=flat;tex.soft=soft;tex.cover=photo;tex.matte=coverInfo.matte;
      paint();
    };
    img.fetchPriority=p===list[current()]?'high':'low';
    img.src=covers.get(p).poster;
    return tex;
  }
  // All panels share a cylindrical projection. Recompute the silhouette
  // in screen space so the curvature stays continuous while dragging.
  function panel(left,tex,distance){
    const right=left+card;
    const edge=x=>H/2-base*.5*(1+.82*(x/W-.5)**2);
    const r=Math.min(9,card*.02),a=left+r,b=right-r;
    const control=2*edge((a+b)/2)-(edge(a)+edge(b))/2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(a,edge(a));ctx.quadraticCurveTo((a+b)/2,control,b,edge(b));
    ctx.quadraticCurveTo(right,edge(right),right,edge(right)+r);
    ctx.lineTo(right,H-edge(right)-r);
    ctx.quadraticCurveTo(right,H-edge(right),b,H-edge(b));
    ctx.quadraticCurveTo((a+b)/2,H-control,a,H-edge(a));
    ctx.quadraticCurveTo(left,H-edge(left),left,H-edge(left)-r);
    ctx.lineTo(left,edge(left)+r);
    ctx.quadraticCurveTo(left,edge(left),a,edge(a));
    ctx.closePath();ctx.clip();
    if(tex.flat){
      const fade=cap((distance-.16)/.77);
      // Clip once per panel. Drawing hundreds of narrow strips can stall
      // software renderers, especially when two cards overlap the focus zone.
      const y=Math.min(edge(Math.max(0,left)),edge(Math.min(W,right)))-1;
      if(fade<1){
        if(tex.cover){
          ctx.drawImage(tex.flat,left,y,card,H-2*y);
        }else{
          ctx.fillStyle=tex.matte;
          ctx.fillRect(left,y,card,H-2*y);
          ctx.drawImage(tex.flat,left,(H-base)/2,card,base);
        }
      }
      if(fade>0){
        ctx.globalAlpha=fade;
        ctx.drawImage(tex.soft,left,y,card,H-2*y);
      }
    }else{ctx.fillStyle='#1b1c1d';ctx.fill()}
    ctx.restore();
  }
  function label(){
    const i=current();
    if(i===announced)return;
    announced=i;
    setHighlight(list[i]);
    const item=nameOf(list[i]);
    title.textContent=item.title.replace(' - ',' — ');
    $('#work-tag').textContent=item.tag;
    $('.track i').style.width=((i+1)*100/list.length)+'%';
    inspect.setAttribute('aria-label',words.view+' — '+title.textContent);
    const num=n=>n.toLocaleString(root.lang,{minimumIntegerDigits:2});
    $$('.work-number').forEach(el=>el.textContent=num(i+1)+' / '+num(list.length));
    for(const tile of tiles.children){
      if(+tile.dataset.index===i)tile.setAttribute('aria-current','true');
      else tile.removeAttribute('aria-current');
    }
  }
  function paint(){
    if(!list.length)return;
    label();
    if(!ready||!W)return;
    ctx.clearRect(0,0,W,H);
    const mid=Math.round(position), keep=new Set();
    const count=list.length===1?0:2;
    for(let k=mid-count;k<=mid+count;k++){
      const p=list[wrap(k)],x=Math.round(((W-card)/2+(k-position)*step*direction())*ratio)/ratio;
      keep.add(p);
      if(x<W&&x+card>0){
        const tex=texture(p);
        panel(x,held?.project===p&&tex.soft?{...tex,flat:held.flat}:tex,Math.abs(k-position));
      }
    }
    for(const p of textures.keys())if(!keep.has(p))textures.delete(p);
    if(count&&!drag&&!animation){
      texture(list[wrap(mid+2)]);texture(list[wrap(mid-2)]);
    }
  }
  function layout(){
    const width=reel.clientWidth,height=reel.clientHeight;
    if(W===width&&H===height)return;
    W=width;H=height;
    ratio=Math.min(devicePixelRatio||1,2,2200/W);
    canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const narrow=W<760||W<H;
    card=Math.min(W*(narrow ? .79 : .625),Math.max(.43*W,1.28*H));
    base=Math.min(H*.81,card*(narrow ? 1.01 : .66));
    step=card+W*(narrow?.025:.033);
    reel.style.setProperty('--span',card+'px');
    reel.style.setProperty('--frame',base+'px');
    fitScreen();held=null;textures.clear();paint();queueReview();
  }
  function select(i){
    cancelAnimationFrame(animation);animation=0;
    cancelAnimationFrame(dragFrame);dragFrame=0;
    position=goal=i;held=null;drag=null;reel.classList.remove("dragging","moving");paint();queueReview();
  }
  function settle(target){
    liftPreview();
    cancelAnimationFrame(animation);
    if(still||Math.abs(target-position)<.003)return select(wrap(target));
    reel.classList.add("moving");
    const from=position;
    goal=target;
    const duration=220+260*Math.abs(target-from);
    const start=performance.now();
    let last=start,elapsed=0;
    function animate(now){
      // Smooth a dropped frame, but never let delays accumulate and lock input.
      elapsed=Math.max(now-start-90,elapsed+Math.max(0,Math.min(55,now-last)));
      last=now;
      const t=cap(elapsed/duration);
      position=from+(target-from)*t*t*(3-2*t);
      if(t<1&&!still){paint();animation=requestAnimationFrame(animate)}
      else select(wrap(target));
    }
    animation=requestAnimationFrame(animate);
  }
  function move(n){
    if(list.length<2||drag||animation)return;
    settle(goal+n);
  }
  previous.onclick=before.onclick=()=>move(-1);next.onclick=after.onclick=()=>move(1);
  inspect.onclick=$('.work-open').onclick=title.onclick=()=>openSheet(current(),false);
  function showTiles(){
    stopPreview();
    tiles.replaceChildren(...list.map((project,j)=>{
      const tile=document.createElement('button'),item=nameOf(project);
      tile.dataset.index=j;
      tile.setAttribute('aria-haspopup','dialog');
      const cover=covers.get(project);
      tile.innerHTML='<div class="print '+cover.kind+'"><img loading="lazy" decoding="async" alt="" src="'+cover.poster+'"></div>'+
        '<span>'+item.title.replace(' - ',' — ')+'</span><small>'+item.tag+'</small>';
      const print=tile.querySelector('.print');
      print.style.setProperty('--matte',cover.matte);
      if(cover.clip){
        tile.className='with-video';
        print.append(videoBadge());
        watch(tile);
      }
      tile.onclick=()=>openSheet(j,false);
      if(current()===j)tile.setAttribute('aria-current','true');
      return tile;
    }));
  }
  gridFilter.onchange=()=>{
    category=Number(gridFilter.value);
    $('#category').value=category;
    renderList();
    grid.scrollTop=0;
  };
  jump.onclick=()=>{
    showTiles();
    grid.showModal();queueReview();
    grid.scrollTop=0;
    if(!still)tiles.animate([{opacity:0,translate:'0 20px'},{opacity:1,translate:'0 0'}],{duration:320,easing:'ease-out'});
  };
  $('#exit-grid').onclick=()=>grid.close();
  grid.onclose=()=>{tiles.replaceChildren();wake()};
  function refresh(i){
    gridFilter.innerHTML=$('#category').innerHTML;
    gridFilter.value=category;
    gridFilter.setAttribute('aria-label',words.filter);
    $('.grid-top .filter span').textContent=$('.work-top .filter span').textContent;
    $('#exit-grid').setAttribute('aria-label',d.common.close);
    $('.reel-nav').hidden=list.length<2;
    previous.setAttribute('aria-label',tr('Previous project','پروژهٔ قبلی'));
    next.setAttribute('aria-label',tr('Next project','پروژهٔ بعدی'));
    previous.hidden=next.hidden=list.length<2;
    announced=-1;select(i);if(grid.open)showTiles();queueReview();
  }
  document.addEventListener('keydown',ev=>{
    if(grid.open||detail.open||document.body.classList.contains('menu-open')||ev.target.tagName==='SELECT'||ev.altKey||ev.metaKey||ev.ctrlKey)return;
    if(!['ArrowLeft','ArrowRight'].includes(ev.key))return;
    const box=section.getBoundingClientRect();
    if(box.top>innerHeight*.24||box.bottom<innerHeight*.75)return;
    ev.preventDefault();
    if(!ev.repeat)move(direction()*(ev.key==='ArrowRight'?1:-1));
  });
  reel.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||list.length<2)return;
    swiped=false;
    e.target.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  reel.onpointermove=e=>{
    if(e.pointerId!==drag?.id||drag.vertical)return;
    const dx=drag.x-e.clientX;
    if(!swiped){
      const dy=Math.abs(e.clientY-drag.y);
      if(Math.max(Math.abs(dx),dy)<6)return;
      if(Math.abs(dx)<=1.5*dy){drag.vertical=true;return}
      liftPreview();
      swiped=true;reel.setPointerCapture(e.pointerId);
      cancelAnimationFrame(animation);animation=0;
      drag.origin=position;drag.anchor=Math.round(position);
      reel.classList.add('dragging');
    }
    if(!still){
      const offset=drag.origin-drag.anchor+dx*direction()/step;
      position=drag.anchor+Math.max(-1,Math.min(1,offset));
      if(!dragFrame)dragFrame=requestAnimationFrame(()=>{dragFrame=0;paint()});
    }
  };
  function release(e){
    if(e.pointerId!==drag?.id)return;
    cancelAnimationFrame(dragFrame);dragFrame=0;
    const dx=(drag.x-e.clientX)*direction();
    const anchor=drag.anchor;
    drag=null;reel.classList.remove('dragging');
    if(!swiped){queueReview();return}
    const advance=e.type==='pointerup'&&Math.abs(dx)>Math.min(55,step*.16);
    settle(anchor+(advance?Math.sign(dx):0));
  }
  reel.onpointerup=reel.onpointercancel=release;
  reel.addEventListener('click',e=>{if(swiped&&e.detail){e.stopPropagation();e.preventDefault()}swiped=false},true);
  // A vertical wheel gesture always leaves this section normally.
  let wheel=0,last=0,locked=false;
  reel.addEventListener('wheel',e=>{
    const x=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;
    if(e.ctrlKey||(!e.shiftKey&&Math.abs(x)<=1.5*Math.abs(e.deltaY))||list.length<2)return;
    e.preventDefault();
    if(e.timeStamp-last>170||Math.sign(x)!==Math.sign(wheel)){wheel=0;locked=false}
    last=e.timeStamp;
    if(locked)return;
    if(Math.sign(x)!==Math.sign(wheel))wheel=0;
    wheel+=x*(e.deltaMode?16:1);
    if(Math.abs(wheel)>30){move(Math.sign(wheel)*direction());locked=true}
  },{passive:false});
  function enter(view){
    const box=section.getBoundingClientRect();
    if(!ready&&box.top<view*1.9){ready=true;layout();paint()}
    if(live||grid.open||highlight)queueReview();
    if(box.bottom<0||box.top>view)return;
    const progress=still?0:Math.max(-1,Math.min(1,box.top/view));
    canvas.style.transform='scale('+(1-.19*Math.abs(progress))+')';
    screen.style.transform=canvas.style.transform;
    section.style.setProperty('--drift',progress*24+'%');
  }
  new ResizeObserver(layout).observe(reel);
  function frames(){
    const mid=Math.round(position);
    return {card,base,step,images:[-1,0,1].map(k=>{
      const tex=textures.get(list[wrap(mid+k*direction())]);
      return k?tex?.soft:tex?.flat;
    })};
  }
  return {refresh,current,select,enter,stopPreview,frames,hold};
}
