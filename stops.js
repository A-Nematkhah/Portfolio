'use strict';

// A gesture owns its stream until release, even if inertia outlasts the scene.
function setupSceneStops(){
  let frame=0,bridge=null,steer=null,touch=null,destination=null;
  let previousWheel=-Infinity,amount=0,consumed=0;
  const allowed=()=>!document.hidden&&!document.querySelector('dialog[open]')&&!document.body.classList.contains('menu-open');
  function cleanup(){steer=null;bridge?.dispose();bridge=null}
  function land(){
    cleanup();frame=amount=0;destination=null;wake();
  }
  function reset(){
    cancelAnimationFrame(frame);land();
    touch=null;consumed=0;previousWheel=-Infinity;
  }
  function anchors(){
    const h=opening.offsetHeight,limit=root.scrollHeight-innerHeight;
    return [0,h,2*h,3*h,...sections.slice(1).map(el=>Math.min(limit,el.offsetTop)),limit];
  }
  function step(dir,onPaper=false){
    const points=anchors();
    const top=career.el.offsetTop,bottom=Math.max(top,top+career.el.offsetHeight-innerHeight);
    // Each job gets its own reading space on short screens.
    const edge=dir>0?bottom:top;
    if(Math.abs(scrollY-edge)<=12&&career.canStep(dir))return {job:dir};
    if(onPaper&&Math.abs(scrollY-chapters.certs.offsetTop)<12&&chapters.canStep(dir))return {certificate:dir};
    const stops=[];
    for(const [i,y] of points.entries()){
      if(i&&y-points[i-1]<3)continue;
      stops.push(y);
      const overflow=points[i+1]-y-innerHeight;
      if(overflow>(y===top?12:64)){
        const pages=Math.ceil(overflow/Math.max(100,innerHeight-head.offsetHeight-40));
        for(let j=1;j<=pages;j++)stops.push(y+overflow*j/pages);
      }
    }
    const end=(dir>0?stops:stops.reverse()).find(y=>(y-scrollY)*dir>12);
    return end===undefined?null:{end};
  }
  function advance(next){
    if(next.certificate){
      chapters.certStep(next.certificate);
      land();
      return;
    }
    if(!next.job)return glide(next.end);
    career.step(next.job);
    const y=career.el.offsetTop+(next.job<0?Math.max(0,career.el.offsetHeight-innerHeight):0);
    if(Math.abs(scrollY-y)>2)scrollTo({top:y,behavior:'instant'});
    land();
  }
  function glide(end){
    const y=scrollY;
    if(still){scrollTo({top:end,behavior:'instant'});land();return}
    destination=end;
    if(typeof sceneTransition==='function'){
      try{bridge=sceneTransition(y,end)}catch(error){console.warn('Scene unavailable',error)}
    }
    const startTime=performance.now();
    const duration=bridge?.duration??Math.min(820,300+520*Math.abs(end-y)/innerHeight);
    amount=0;
    let expected=y,last=startTime,t=0,target=1,speed=1,opposite=0;
    // Keep a single playhead when the user turns around. Filter out touchpad
    // recoil, then brake and accelerate along the original path.
    // Integrate velocity analytically so a slow frame doesn't stretch the ride.
    function integrate(now){
      const dt=Math.max(0,now-last);
      last+=dt;
      const before=speed;
      speed=target+(speed-target)*Math.exp(-dt/52);
      t=cap(t+(target*dt+52*(before-speed))/duration);
      if(t>1-1e-9)t=1;else if(t<1e-9)t=0;
      return dt;
    }
    steer=delta=>{
      if(Math.sign(delta)===Math.sign(end-y)*target){opposite=0;return}
      opposite+=Math.abs(delta);
      if(opposite>=36){integrate(performance.now());target=-target;destination=target>0?end:y;opposite=0}
    };
    function draw(now){
      if(!allowed()||Math.abs(scrollY-expected)>2)return reset();
      const dt=integrate(now);
      // Slightly faster pickup, longer coast. Keep both ends at zero velocity.
      const u=bridge?t+.48*t*t*(1-t)*(1-t):t;
      expected=y+(end-y)*u*u*u*(10+u*(6*u-15));
      scrollTo({top:expected,behavior:'instant'});
      if(bridge){
        try{bridge.paint(t,expected,dt)}catch(error){cleanup();console.warn('Scene transition skipped',error)}
      }
      wake();
      if(target>0?t<1:t>0)frame=requestAnimationFrame(draw);
      else land();
    }
    frame=requestAnimationFrame(draw);
  }
  addEventListener('wheel',e=>{
    if(!allowed()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>1.5*Math.abs(e.deltaY))return;
    if(e.cancelable)e.preventDefault();
    const now=performance.now(),delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1);
    const dir=Math.sign(delta);
    if(now-previousWheel>170){amount=consumed=0}
    previousWheel=now;
    if(consumed===null||consumed===dir){amount=0;return}
    if(Math.sign(amount)!==dir)amount=0;
    amount+=delta;
    if(Math.abs(amount)<40)return;
    consumed=dir;amount=0;
    if(steer)return steer(dir*100);
    const next=step(dir,!!e.target.closest('.cert-roll'));
    if(next)advance(next);
  },{passive:false});

  addEventListener('touchstart',e=>{
    touch=null;
    if(!allowed()||e.touches.length!==1)return;
    const p=e.touches[0];
    touch={x:p.clientX,y:p.clientY,onPaper:!!e.target.closest('.cert-roll')};
  },{passive:true});
  addEventListener('touchmove',e=>{
    if(!touch||!allowed()||e.touches.length!==1||!e.cancelable)return;
    const p=e.touches[0],dy=touch.y-p.clientY,dx=touch.x-p.clientX;
    if(!touch.vertical){
      if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
      if(Math.abs(dx)>1.5*Math.abs(dy)){touch=null;return}
      touch.vertical=true;
    }
    e.preventDefault();
    if(touch.used||Math.abs(dy)<42)return;
    touch.used=true;
    if(steer)return steer(dy);
    const next=step(Math.sign(dy),touch.onPaper);
    if(next)advance(next);
  },{passive:false});
  for(const type of ['touchend','touchcancel'])addEventListener(type,()=>touch=null,{passive:true});
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||!allowed())return;
    if(['Tab','Home','End','Escape'].includes(e.key)){reset();return}
    if(!['ArrowUp','ArrowDown','PageUp','PageDown',' '].includes(e.key)||e.target.closest('select,input,textarea,[contenteditable]')||
      (e.key===' '&&e.target.closest('summary,button,a')))return;
    const dir=e.key.endsWith('Up')||e.key===' '&&e.shiftKey?-1:1;
    e.preventDefault();
    if(e.repeat)return;
    if(steer)return steer(dir*100);
    const next=step(dir,!!e.target.closest('#certificates'));
    if(next)advance(next);
  });
  // Direct navigation and system accessibility settings take precedence.
  document.addEventListener('click',e=>{
    if(e.target.closest('a[href^="#"],.motion,summary,#language,#menu,.timeline button'))reset();
  },true);
  let previous=anchors();
  const observer=new ResizeObserver(()=>{previous=anchors()});
  observer.observe(document.body);
  addEventListener('resize',()=>{
    const y=destination??scrollY;
    const i=previous.findIndex(p=>Math.abs(p-y)<12);
    reset();previous=anchors();
    if(i>=0&&allowed())scrollTo({top:previous[i],behavior:'instant'});
  });
  // A scrollbar drag may land between two particle poses. Leave the
  // scrollbar itself native, then finish the closest pose on release.
  let scrollbar=false;
  addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&(e.clientX>=root.clientWidth||e.clientX<root.clientLeft)){
      scrollbar=true;reset();
    }
  });
  addEventListener('pointerup',()=>{
    if(!scrollbar)return;
    scrollbar=false;
    const h=opening.offsetHeight;
    if(!still&&allowed()&&scrollY<3*h)glide(h*Math.round(scrollY/h));
  });
  // Do not carry residual wheel input out of a project or the index.
  let modalWheel=-Infinity;
  document.addEventListener('wheel',e=>{
    if(e.target.closest('dialog[open]'))modalWheel=performance.now();
  },{passive:true,capture:true});
  document.addEventListener('close',()=>{
    reset();
    previousWheel=modalWheel;
    consumed=null;
  },true);
  addEventListener('popstate',reset);
  document.addEventListener('visibilitychange',reset);
  reduce.addEventListener('change',reset);
}
