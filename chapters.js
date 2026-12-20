'use strict';

let skillDomain=0, skillIndex=0;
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
let clouds;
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
function draw(){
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
 c.fillRect((U*ca+w*sa)*scale,(V*cb-Z*sb)*scale,s,s)}

 c.restore();
 }
 function loop(now){
   frame=0;
   if(!visible||still||document.hidden)return;
   if(now-prev>=32){
     t+=Math.min(.05,(now-prev)/1000);prev=now;
     px+=(x-px)*.1;py+=(y-py)*.1;turn+=(Math.max(0,selected)*.125-turn)*.14;
     draw();
   }
   frame=requestAnimationFrame(loop);
 }
 return {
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
     if(!frame)frame=requestAnimationFrame(loop);
   }
 };
}

function buildChapters(){
  const skills=$('#skills'),certs=$('#certificates');
  const canvas=skills.querySelector('canvas');
  const wire=assemblySkills(skills,canvas);
  const cards=$$('.cert'),folio=document.createElement('button');
  folio.type='button';
  folio.className='folio';
  folio.innerHTML=credentials.map(c=>'<img alt="" loading="lazy" decoding="async" draggable="false" src="'+c.img+'">').join('')+'<i aria-hidden="true"></i>';
  certs.querySelector('.block-title').append(folio);
  const sheets=Array.from(folio.querySelectorAll('img'));
  let current=-1,swipe=null,dragged=false;
  function chooseCard(i){
    if(i===current)return;
    current=i;
    cards.forEach((row,k)=>row.classList.toggle('traced',k===i));
    sheets.forEach((img,k)=>{
      const level=(k-i+cards.length)%cards.length;
      const shift=level%2?-(level+1)/2:level/2;
      img.classList.toggle("front",level===0);
      img.style.setProperty('--shift',shift);
      img.style.setProperty('--level',level);
      img.style.zIndex=String(cards.length-level);
    });
    folio.setAttribute('aria-label',words.expand+' — '+cards[i].querySelector('strong').textContent);
  }
  function bind(items,select){
    items.forEach((item,i)=>{
      item.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse')select(i)});
      item.addEventListener('focus',()=>select(i));
      item.addEventListener('click',()=>select(i));
    });
    select(0);
  }

  bind(cards,chooseCard);
  folio.addEventListener('pointerdown',e=>{
    dragged=false;
    swipe=e.clientX;
    folio.setPointerCapture(e.pointerId);
  });
  folio.addEventListener('pointercancel',()=>swipe=null);
  folio.addEventListener('pointerup',e=>{
    if(swipe===null)return;
    const dx=e.clientX-swipe;
    swipe=null;
    if(Math.abs(dx)>30){
      dragged=true;
      chooseCard((current+cards.length+(fa?1:-1)*Math.sign(dx))%cards.length);
    }
  });
  folio.onclick=e=>{if(!dragged||!e.detail)openSheet(current,true)};
  folio.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    chooseCard((current+cards.length+((e.key==='ArrowRight')!==fa?1:-1))%cards.length);
  };
  return {
    dispose:wire.dispose,
    measure(view){
      const box=canvas.getBoundingClientRect();
      wire.show(box.bottom>0&&box.top<view,box.width);
      const rect=folio.getBoundingClientRect();
      const p=still?1:cap((view-rect.top)/(.54*view));
      folio.style.setProperty('--spread',p.toFixed(3));
      folio.classList.toggle('unfolded',p>.46);
    }
  };
}
