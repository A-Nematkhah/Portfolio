'use strict';

// Geometry is independent of locale and can survive a chapter rebuild.
let skillDomain=0, skillIndex=0, clouds;
function assemblySkills(section,canvas){
 const cv=canvas,c=cv.getContext('2d'),tau=Math.PI*2,{sin,cos}=Math;
 const groups=section.querySelector('.domains'),rows=section.querySelector('.skill-list');
 const tag=section.querySelector('.skill-tag'),skills=Object.values(d.skills);
 let group=skillDomain,selected=skillIndex,list,turn=selected*.125;
 let staticDrawn=false,W,H,small,visible=false,frame=0,prev=0,t=0,start=0,px=0,py=0,x=0,y=0;
 const num=j=>String(j+1).padStart(2,'0');
 groups.innerHTML=Object.values(d.domains).map((label,j)=>
   '<button><span>'+num(j)+'</span>'+label+'</button>').join('');
 Array.from(groups.children).forEach((button,j)=>button.onclick=()=>{
   if(group===j)return;
   skillDomain=group=j;skillIndex=selected=0;start=t;
   populate();wake();
 });
 function populate(){
   list=skills.slice([0,10,16][group],[10,16,19][group]);
   Array.from(groups.children).forEach((el,j)=>el.setAttribute('aria-pressed',j===group));
   rows.innerHTML=list.map((skill,j)=>'<div><button aria-controls="skill-desc-'+j+'"><span>'+num(j)+'</span><bdi>'+skill.name+'</bdi></button>'+
     '<p id="skill-desc-'+j+'">'+[skill.u0,skill.u1,skill.u2].filter(Boolean).map(v=>'<span>'+v+'</span>').join('')+'</p></div>').join('');
   Array.from(rows.children).forEach((row,j)=>row.firstChild.onclick=()=>choose(j===selected?-1:j));
   choose(selected);
 }
 function choose(j){
   skillIndex=selected=j;
   Array.from(rows.children).forEach((el,k)=>{
     el.firstChild.setAttribute('aria-expanded',k===j);el.lastChild.hidden=k!==j;
   });
   tag.textContent=list[j]?.categoryTag||'';tag.hidden=j<0;
   if(visible&&still){turn=Math.max(0,j)*.125;draw()}
   wake();
 }
 populate();
 canvas.onpointermove=e=>{
   if(e.pointerType!=='mouse')return;
   const box=cv.getBoundingClientRect();
   x=(e.clientX-box.left)/W-.5;y=(e.clientY-box.top)/H-.5;
 };
 canvas.onpointerleave=()=>x=y=0;
let preparing=false,locked=false;
function prepare(){
 if(clouds||preparing||still)return;
 preparing=true;
 const warm=()=>{if(!clouds&&canvas.isConnected)generate()};
 if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:950});
 else setTimeout(warm,120);
}
function generate(){
 clouds=[[],[],[]];
 let r=321,rand=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<41000;j++){
 let a=rand()*tau,b=rand(),d=rand(),k=rand(),R=.83+.13*Math.max(0,Math.min(1,1.65+2.7*cos(16*a))),u=Math.sqrt(.04+b*(R*R-.04)),z=.135*(d<.5?-1:1);
 if(k<.23){u=R;z=(d-.5)*.27}else if(k<.34){u=b<.5?.21:.36;z=(d-.5)*.49}else if(k<.44){u=.21+b*.15;z=Math.sign(z)*.245}
 if(Math.hypot(u*cos(a% (tau/8)-tau/16)-.581,u*sin(a%(tau/8)-tau/16))>.147)clouds[0].push([u*cos(a),u*sin(a),z,k<.044||k>.32&&k<.34]);
 let q=b*tau,v=.19+.025*cos(a*12),h=.52+.255*cos(3*q)+v*cos(a);
 clouds[2].push([h*cos(2*q),h*sin(2*q),.31*sin(3*q)+v*sin(a),a<.19]);
 }
 function rod(A,B,r,n,lit=false){
 let dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],h=Math.hypot(dx,dy)||1,L=Math.hypot(dx,dy,dz);
 for(let j=0;j<n;j++){let a=rand()*tau,b=rand(),u=r*cos(a),v=r*sin(a);
 clouds[1].push([A[0]+b*dx+(dz?u:-dy*u/h),A[1]+b*dy+(dz?v:dx*u/h),A[2]+b*dz+(dz?0:v),lit||b<.025])}}
 let p=[[-.32,.68,0],[-.63,-.06,0],[.04,-.7,0],[.59,-.33,0],[.59,-.09,0]];
 rod([-.32,.86,0],p[0],.35,5500);p.forEach(([X,Y,Z],j)=>{let r=.195-.025*j;rod([X,Y,-r],[X,Y,r],r,3500);rod([X,Y,r],[X,Y,r+.025],r*.74,650,true);if(j)rod(p[j-1],p[j],r*.73,4200)});
 for(let m of [-1,1])rod([.59+m*.08,-.1,0],[.59+m*.12,.12,0],.036,900,true)
}
function line(color,w=.8){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function draw(sample){
 c.clearRect(0,0,W,H);c.save();

 let X=W/2,Y=H/2,S=W*.442,a=.46+.19*sin(t*.52)+px*.8,b=.3+py*.6,g=group===1?0:t*.095+turn;
 let spread=still?0:Math.pow(Math.max(0,1-(t-start)*1.45),3);
 c.translate(X,Y);
 c.beginPath();c.arc(0,0,S*1.03,0,tau);line('#252729');
 for(let j=0;j<120;j++){c.rotate(tau/120);c.fillStyle=j%10?'#454647':'#a7a7a7';c.fillRect(0,S*1.03,.9,j%10?3:8)}
 c.rotate(tau*Math.max(0,selected)/list.length);c.fillStyle='#ff592f';c.fillRect(-2,-S*1.03-10,4,13);c.rotate(-tau*Math.max(0,selected)/list.length);
 let cloud=clouds[group],m=small?3:W<440?2:1;
 const cg=cos(g),sg=sin(g),ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
 for(let j=0;j<cloud.length;j+=m){
 let [u,v,w,o]=cloud[j],U=u*cg-v*sg,V=u*sg+v*cg,Z=w*ca-U*sa,scale=S*(1+spread*(j%31)/23),s=small?.92:Math.max(1,S*.005);
 c.fillStyle=o?'#ff592f':Z>.29?'#ffffffdb':Z>.06?'#ebeae8aa':Z>-.2?'#cbcfd277':'#94979749';
 const dx=(U*ca+w*sa)*scale,dy=(V*cb-Z*sb)*scale;
 if(sample&&(j/m)%5===0)sample.push([dx,dy,o]);
 c.fillRect(dx,dy,s,s)}

 c.restore();
 }
 function loop(now){
   frame=0;
   if(locked||!visible||still||document.hidden)return;
   if(now-prev>=16){
     t+=Math.min(.05,(now-prev)/1000);prev=now;
     px+=(x-px)*.1;py+=(y-py)*.1;turn+=(Math.max(0,selected)*.125-turn)*.14;
     draw();
   }
   frame=requestAnimationFrame(loop);
 }
 return {
   prepare,
   hold(value){locked=value;if(!locked&&visible&&!still&&!frame)frame=requestAnimationFrame(loop)},
   sample(width){
     const points=[];
     start=t-1; // Arrive assembled instead of playing a second expansion.
     this.show(true,width);
     draw(points);
     return points;
   },
   dispose(){visible=false;cancelAnimationFrame(frame)},
   show(active,width){
     visible=active&&width>0&&!!c;
     if(!visible||still){cancelAnimationFrame(frame);frame=0}
     if(!visible){staticDrawn=false;return}
     if(!clouds)generate();
     if(W!==width){
       staticDrawn=false;W=H=width;small=mobile.matches;
       const ratio=Math.min(devicePixelRatio,1.6);
       cv.width=cv.height=Math.round(W*ratio);c.setTransform(ratio,0,0,ratio,0,0);
     }
     if(still){if(!staticDrawn)draw();staticDrawn=true;return}
     staticDrawn=false;
     if(!locked&&!frame)frame=requestAnimationFrame(loop);
   }
 };
}

let certIndex=0;
function buildChapters(){
  const skills=$('#skills'),certs=$('#certificates');
  const canvas=skills.querySelector('canvas');
  const wire=assemblySkills(skills,canvas);
  const count=credentials.length, num=n=>n.toLocaleString(root.lang,{minimumIntegerDigits:2});
  const info=j=>d.certificates.items[credentials[j].key];
  certs.innerHTML=`
    <div class="work-top">
      <h2>${words.certificates}</h2><span class="cert-count mono" dir="ltr"></span>
      <a class="verify" target="_blank" rel="noopener">${tr('Verify certificate','اعتبارسنجی مدرک')} <span>↗</span></a>
    </div>
    <div class="cert-reel">
      <svg aria-hidden="true" width="0" height="0"><defs><clipPath id="paper-edge" clipPathUnits="objectBoundingBox">
        <path d="M0 0 H1 Q.97 .5 1 1 H0 Q.03 .5 0 0"/>
      </clipPath></defs></svg>
      <div class="cert-roll"><canvas class="cert-film" aria-hidden="true"></canvas>
      <button class="cert-above" aria-label="${words.next}"></button>
      <button class="cert-focus" aria-haspopup="dialog"></button>
      <button class="cert-below" aria-label="${words.prev}"></button></div>
    </div>
    <div class="work-line">
      <div class="work-intro" aria-live="polite" aria-atomic="true">
        <div class="project-meta mono"><span></span></div>
        <button class="cert-title" aria-haspopup="dialog"></button>
      </div>
      <button class="work-open" aria-haspopup="dialog">${tr('View certificate','نمایش مدرک')}${plus}</button>
      <div class="reel-nav">
        <button class="cert-prev">${words.prev}</button><div class="track"><i></i></div>
        <button class="cert-next">${words.next}</button>
      </div>
    </div>`;
  const find=sel=>certs.querySelector(sel),film=find('.cert-film'),reel=find('.cert-roll');
  const focus=find('.cert-focus'),ctx=film.getContext('2d'),edge=find('#paper-edge path');
  const wrap=n=>(n%count+count)%count;
  let position=certIndex,from=position,to=position,start=0,raf=0,disposed=false;
  let w=0,h=0,paper=0,lip=0,ready=false;
  const images=credentials.map(()=>new Image());
  const observer=new ResizeObserver(layout);
  observer.observe(reel);
  function layout(){
    const ratio=Math.min(devicePixelRatio,2);
    w=film.width=Math.round(reel.clientWidth*ratio);
    h=film.height=Math.round(reel.clientHeight*ratio);
    paper=Math.round(focus.clientHeight*ratio);
    lip=Math.round((h-paper)/2);paper=h-2*lip;
    if(w&&lip>0){
      const v=lip/h;
      // Both the image and hit area follow the projected cylinder.
      edge.setAttribute('d',`M.105 0 H.895 Q1 ${v*.19} 1 ${v} V${1-v} Q1 ${1-v*.19} .895 1 H.105 Q0 ${1-v*.19} 0 ${1-v} V${v} Q0 ${v*.19} .105 0Z`);
      drawRoll();
    }
  }
  function drawRoll(){
    if(!ctx||!ready||disposed||!w||!paper||lip<=0)return;
    // Map a horizontal strip of the continuous paper to the display.
    function strip(y,rows,x,width,source,depth){
      ctx.fillStyle='#fff';
      ctx.fillRect(x,y,width,rows);
      let j=Math.floor(source/paper),end=source+depth;
      while(j*paper<end){
        const image=images[wrap(-j)],top=j*paper;
        const a=Math.max(source,top),b=Math.min(end,top+paper);
        const dy=y+(a-source)*rows/depth,dh=(b-a)*rows/depth;
        if(image.naturalWidth&&dh>0){
          const iw=Math.min(.978,image.naturalWidth/image.naturalHeight/1.46)*width;
          ctx.drawImage(image,0,(a-top)*image.naturalHeight/paper,image.naturalWidth,(b-a)*image.naturalHeight/paper,
            x+(width-iw)/2,dy,iw,dh);
        }
        j++;
      }
    }
    const offset=-position*paper;
    strip(lip,paper,0,w,offset,paper);
    // At the tangent, the scale is 1. Compress more paper into each
    // row as the surface turns away; keep the middle document flat.
    const arc=t=>Math.asin(.995*t)*lip/.995;
    const inset=t=>{
      const u=(Math.sqrt(.19*.19+.62*t)-.19)/.62;
      return .105*w*u*u;
    };
    for(let y=0;y<lip;y++){
      const b=Math.min(lip,y+1),a=y/lip,t=b/lip;
      const x=Math.max(0,inset(a)-1),width=w-2*x;
      strip(lip-b,b-y,x,width,offset-arc(t),arc(t)-arc(a));
      strip(h-lip+y,b-y,x,width,offset+paper+arc(a),arc(t)-arc(a));
    }
    for(const side of [0,1]){
      const grad=ctx.createLinearGradient(0,side?h:0,0,side?h-lip:lip);
      grad.addColorStop(0,'#050608ed');
      grad.addColorStop(.22,'#0b0d11a6');
      grad.addColorStop(.62,'#191b2044');
      grad.addColorStop(.84,'#ffffff24');
      grad.addColorStop(1,'#ffffff00');
      ctx.fillStyle=grad;ctx.fillRect(0,side?h-lip:0,w,lip);
    }
  }
  function animate(now){
    raf=0;
    const t=still?1:cap((now-start)/560);
    position=t===1?to:from+(to-from)*t*t*(3-2*t);
    drawRoll();
    if(t<1)raf=requestAnimationFrame(animate);
  }
  function certSelect(j){
    const delta=wrap(j-certIndex+2)-2;
    certIndex=wrap(j);
    const item=info(certIndex);
    if(delta){
      from=position;to+=delta;start=performance.now();
      cancelAnimationFrame(raf);animate(start);
    }
    find('.cert-count').textContent=num(certIndex+1)+' / '+num(count);
    find('.project-meta span').textContent=item.issuer+' · '+item.issued;
    find('.cert-title').textContent=item.title;
    find('.verify').href=credentials[certIndex].url;
    focus.setAttribute('aria-label',words.expand+' — '+item.title);
    find('.track i').style.width=(certIndex+1)*100/count+'%';
  }
  const certStep=dir=>certSelect(certIndex+dir);
  find('.cert-next').onclick=find('.cert-above').onclick=()=>certStep(1);
  find('.cert-prev').onclick=find('.cert-below').onclick=()=>certStep(-1);
  focus.onclick=find('.cert-title').onclick=find('.work-open').onclick=()=>openSheet(certIndex,true);
  // Mouse drag follows the film. Touch scrolling is owned by the scene stops.
  let drag=null,suppress=false;
  reel.onpointerdown=e=>{
    suppress=false;
    if(e.button!==0||e.pointerType!=='mouse')return;
    drag=e.clientY;
  };
  reel.onpointermove=e=>{
    if(drag===null||!(e.buttons&1))return;
    if(Math.abs(e.clientY-drag)>6&&!suppress){suppress=true;reel.setPointerCapture(e.pointerId)}
    if(suppress&&!still){cancelAnimationFrame(raf);raf=0;position=to+Math.max(-.34,Math.min(.34,(e.clientY-drag)/focus.clientHeight));drawRoll()}
  };
  reel.onpointerup=e=>{
    if(drag!==null&&Math.abs(e.clientY-drag)>38)certStep(Math.sign(e.clientY-drag));
    else if(suppress){from=position;start=performance.now();cancelAnimationFrame(raf);animate(start)}
    drag=null;
  };
  reel.onpointercancel=()=>{drag=null;position=to;drawRoll()};
  reel.addEventListener('click',e=>{if(suppress&&e.detail)e.stopPropagation();suppress=false},true);
  certSelect(certIndex);
  return {
    wire,certs,certSelect,certStep,canStep:dir=>certIndex+dir>=0&&certIndex+dir<count,
    dispose(){disposed=true;observer.disconnect();cancelAnimationFrame(raf);wire.dispose()},
    measure(view){
      const box=canvas.getBoundingClientRect();
      if(box.top<view*2.4&&box.bottom>0)wire.prepare();
      wire.show(box.bottom>0&&box.top<view&&!detail.open&&!$('#index-grid').open&&!document.body.classList.contains('menu-open'),box.width);
      const rect=certs.getBoundingClientRect();
      if(!ready&&rect.top<view*2){
        ready=true;
        images.forEach((image,i)=>{
          image.decoding='async';
          image.fetchPriority=i===certIndex?'high':'low';
          image.onload=()=>{
            if(!disposed&&!raf)raf=requestAnimationFrame(()=>{raf=0;drawRoll()});
          };
          image.src=credentials[i].img;
        });
        layout();
      }
      if(rect.bottom<0||rect.top>view)return;
      const p=still?0:Math.max(-1,Math.min(1,rect.top/view));
      reel.style.transform='scale('+(1-.19*Math.abs(p))+')';
      certs.style.setProperty('--drift',p*24+'%');
    }
  };
}
