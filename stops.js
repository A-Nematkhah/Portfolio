'use strict';

// One intentional gesture per scene. An expanded section can be read
// continuously until its last line, even on short screens.
function setupSceneStops(){
  const pause=350, quiet=125;
  let bridge=null,steer=null;
  function cleanup(){steer=null;bridge?.dispose();bridge=null}
  let frame=0, releaseAt=0, previousWheel=-Infinity, lastDelta=0, amount=0, touch=null, nativeLimit=null;
  const allowed=()=>!still&&!document.hidden&&!document.querySelector('dialog[open]')&&!document.body.classList.contains('menu-open');
  const atWork=()=>Math.abs(scrollY-sections[1].offsetTop)<innerHeight*.35;
  const threshold=()=>atWork()?Math.min(68,Math.max(44,opening.offsetHeight*.08)):Math.min(96,Math.max(56,opening.offsetHeight*.12));
  const paused=()=>frame||performance.now()<releaseAt;
  function reset(){
    cleanup();cancelAnimationFrame(frame);
    frame=releaseAt=amount=0;
    previousWheel=-Infinity;lastDelta=0;
    touch=nativeLimit=null;
  }
  function land(){
    const rest=bridge?pause:620;
    cleanup();frame=amount=0;
    releaseAt=performance.now()+rest;
    nativeLimit=null;
  }
  function stops(){
    const h=opening.offsetHeight;
    const limit=root.scrollHeight-innerHeight;
    const blocks=sections.slice(1).map(el=>Math.min(limit,el.offsetTop));
    return [0,h,2*h,3*h,...blocks,limit].filter((y,i,a)=>!i||y-a[i-1]>2);
  }
  function step(dir,onPaper=false){
    // Restoring focus after a dialog can shift the gallery by a few
    // pixels. Treat those offsets as the same page, in both directions.
    // Read tall job descriptions before advancing. Share the same gesture
    // threshold and cooldown as the neighbouring chapters.
    const top=career.el.offsetTop,jobBottom=Math.max(top,top+career.el.offsetHeight-innerHeight);
    if(scrollY>=top-42&&scrollY<=jobBottom+42){
      const edge=dir>0?jobBottom:top;
      if(jobBottom-top>16&&(edge-scrollY)*dir>2)return {native:true,end:edge,dir};
      if(career.canStep(dir))return {job:dir};
      return {end:dir>0?sections[sections.indexOf(career.el)+1].offsetTop:sections[1].offsetTop};
    }
    // A vertical gesture advances one document before leaving the section.
    const reelTop=chapters.certs.offsetTop;
    if(onPaper&&Math.abs(scrollY-reelTop)<42&&chapters.canStep(dir))return {certificate:dir};
    const points=stops();
    const y=points.find(p=>Math.abs(p-scrollY)<Math.min(42,innerHeight*.05))??scrollY;
    const i=points.findIndex(p=>p>y+2);
    const lo=points[i<0?points.length-1:i-1]??0;
    const hi=points[i]??lo;
    const end=dir>0?hi:[...points].reverse().find(p=>p<y-2);
    if(end===undefined||Math.abs(y-end)<2)return null;
    // For tall chapters, use native scrolling between the top and bottom.
    // The final viewport gets its own reading pause.
    const bottom=hi-innerHeight;
    if(hi-lo>innerHeight+85 && y>=lo-2){
      if(dir>0&&y<bottom-2)return {native:true,end:bottom,dir};
      if(dir<0&&y>lo+2&&y<=bottom+2)return {native:true,end:lo,dir};
      if(dir<0&&y>bottom+2)return {end:bottom};
    }
    if(dir<0){
      const last=points[points.indexOf(end)+1];
      if(last-end>innerHeight+85&&y>=last-2)return {end:last-innerHeight};
    }
    return {end};
  }
  function advance(next){
    if(next.certificate){
      chapters.certStep(next.certificate);
      land();
      return;
    }
    if(!next.job)return glide(next.end);
    career.step(next.job);
    const y=career.el.offsetTop;
    if(Math.abs(scrollY-y)>2)scrollTo({top:y,behavior:'instant'});
    land();
  }
  function glide(end){
    const y=scrollY;
    if(typeof sceneTransition==='function'){
      try{bridge=sceneTransition(y,end)}catch(error){console.warn('Scene unavailable',error)}
    }
    const startTime=performance.now();
    const duration=bridge?.duration??(Math.min(y,end)<3*opening.offsetHeight?990:720);
    amount=0;nativeLimit=null;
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
    if(bridge)steer=delta=>{
      if(Math.sign(delta)===Math.sign(end-y)*target){opposite=0;return}
      opposite+=Math.abs(delta);
      if(opposite>=36){integrate(performance.now());target=-target;opposite=0}
    };
    function draw(now){
      if(!allowed()||Math.abs(scrollY-expected)>2)return reset();
      const dt=bridge?integrate(now):0;
      if(!bridge)t=cap((now-startTime)/duration);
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
    if(!allowed()||e.defaultPrevented||e.ctrlKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>1.5*Math.abs(e.deltaY))return;
    const now=performance.now(),gap=now-previousWheel;
    const delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1);
    // A new push or reversal can follow a trackpad tail without any silence.
    // Always bound the wait, even on devices emitting one continuous stream.
    const renewed=Math.sign(delta)!==Math.sign(lastDelta)||
      Math.abs(delta)>Math.max(10,1.55*Math.abs(lastDelta));
    const tail=releaseAt && gap<quiet && !renewed &&
      now-releaseAt<(atWork()&&Math.abs(delta)>=15?600:1000);
    previousWheel=now;lastDelta=delta;
    if(steer)steer(delta);
    if(paused()||tail){
      if(e.cancelable)e.preventDefault();
      return;
    }
    releaseAt=0;
    if(gap>480)amount=0;
    const next=step(Math.sign(delta),!!e.target.closest('.cert-roll'));
    if(!next)return;
    if(next.native){
      nativeLimit=next;
      amount=0;
      if(Math.abs(next.end-scrollY)>Math.abs(delta))return;
      e.preventDefault();
      scrollTo({top:next.end,behavior:'instant'});land();
      return;
    }
    e.preventDefault();
    if(Math.sign(delta)!==Math.sign(amount))amount=0;
    amount+=delta;
    if(Math.abs(amount)>=threshold())advance(next);
  },{passive:false});

  addEventListener('touchstart',e=>{
    touch=null;
    if(!allowed()||e.touches.length!==1)return;
    const p=e.touches[0];
    touch={x:p.clientX,y:p.clientY,blocked:!!frame,onPaper:!!e.target.closest('.cert-roll'),reel:!!e.target.closest('.reel')};
  },{passive:true});
  addEventListener('touchmove',e=>{
    if(!touch||!allowed()||e.touches.length!==1||!e.cancelable)return;
    const p=e.touches[0],dy=touch.y-p.clientY,dx=touch.x-p.clientX;
    if(steer&&Math.abs(dx)<=1.5*Math.abs(dy)){
      e.preventDefault();
      if(Math.abs(dy)>=40){steer(dy);touch.y=p.clientY;touch.x=p.clientX;touch.blocked=true}
      return;
    }
    if(!touch.axis){
      // Wait for the same direction threshold as the project drag handler.
      if(touch.reel&&Math.max(Math.abs(dx),Math.abs(dy))<6)return;
      if(Math.abs(dx)>1.5*Math.abs(dy)){touch=null;return}
      if(!dy)return;
      touch.axis=step(Math.sign(dy),touch.onPaper);
    }
    if(touch.blocked||paused()){e.preventDefault();return}
    if(!touch.axis)return;
    if(touch.axis.native){nativeLimit=touch.axis;return}
    e.preventDefault();
    if(Math.abs(dy)>=threshold()){
      const next=step(Math.sign(dy),touch.onPaper);
      if(next&&!next.native){touch.blocked=true;advance(next)}
    }
  },{passive:false});
  for(const type of ['touchend','touchcancel'])addEventListener(type,()=>touch=null,{passive:true});
  addEventListener('scroll',()=>{
    if(!nativeLimit||!allowed())return;
    const {dir,end}=nativeLimit;
    if((scrollY-end)*dir>=-1){
      land();
      scrollTo({top:end,behavior:'instant'});
    }
  },{passive:true});
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||!allowed())return;
    if(['Tab','Home','End','Escape'].includes(e.key)){reset();return}
    if(!['ArrowUp','ArrowDown','PageUp','PageDown',' '].includes(e.key)||e.target.closest('select,input,textarea,[contenteditable]')||
      (e.key===' '&&e.target.closest('summary,button,a')))return;
    const dir=e.key.endsWith('Up')||e.key===' '&&e.shiftKey?-1:1;
    if(steer&&!e.repeat)steer(dir*100);
    if(paused()||e.repeat){e.preventDefault();return}
    const next=step(dir,!!e.target.closest('#certificates'));
    if(!next)return;
    if(next.native){nativeLimit=next;return}
    e.preventDefault();advance(next);
  });
  // Direct navigation and system accessibility settings take precedence.
  document.addEventListener('click',e=>{
    if(e.target.closest('a[href^="#"],.motion,summary,#language,#menu,.timeline button'))reset();
  },true);
  let width=innerWidth,height=opening.offsetHeight;
  addEventListener('resize',()=>{
    if(width!==innerWidth||height!==opening.offsetHeight){
      reset();width=innerWidth;height=opening.offsetHeight;
    }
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
    if(allowed()&&scrollY<3*h)glide(h*Math.round(scrollY/h));
  });
  // Do not carry residual wheel input out of a project or the index.
  document.addEventListener('close',reset,true);
  addEventListener('popstate',reset);
  document.addEventListener('visibilitychange',reset);
  reduce.addEventListener('change',reset);
}
