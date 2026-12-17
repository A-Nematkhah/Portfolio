'use strict';

// Each instrument uses the same sampling grid. Interpolating corresponding
// vertices keeps the strands intact even when the visitor changes rows quickly.
function wireInstrument(canvas){
  const ctx=canvas.getContext('2d');
  if(!ctx)return {show(){},select(){},dispose(){}};
  const tau=Math.PI*2, {sin,cos}=Math, rows=42, steps=144;
  function surface(mode){
    const points=new Float32Array(rows*(steps+1)*3);
    let n=0;
    for(let i=0;i<rows;i++){
      const v=i*tau/rows;
      for(let j=0;j<=steps;j++){
        const u=tau*j/steps;
        let x,y,z;
        if(!mode){
          const a=v+u*2, r=.66+.29*cos(a);
          x=r*cos(u);y=r*sin(u);z=.21*sin(a)+.21*cos(3*u);
        }else if(mode===1){
          const a=v+u, r=.56+.22*cos(3*u)+.18*cos(a);
          x=r*cos(2*u);y=r*sin(2*u);z=.34*sin(3*u)+.18*sin(a);
        }else{
          const r=.81+.115*sin(5*u+3*v)+.055*cos(7*u-2*v);
          x=r*cos(u)*cos(v/2);y=r*sin(u)*cos(v/2);z=r*sin(v/2);
        }
        points[n++]=x;points[n++]=y;points[n++]=z;
      }
    }
    return points;
  }
  let shapes,points;
  let selected=0,frame=0,last=0,phase=0,visible=false,progress=0;
  function request(){
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    if(!shapes){shapes=[0,1,2].map(surface);points=shapes[0].slice()}
    frame=0;
    if(!visible||document.hidden||detail.open||document.body.classList.contains('menu-open'))return;
    if(!still&&last&&now-last<31){request();return}
    const dt=last?Math.min(.07,(now-last)/1000):.033;
    last=now;
    if(!still)phase+=dt;
    const size=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2));
    if(!size)return;
    if(canvas.width!==size)canvas.width=canvas.height=size;
    const tilt=.84+.26*sin(.57*phase)+.35*(1-progress), spin=-.58+phase*.21+.86*progress;
    const ct=cos(tilt),st=sin(tilt),cr=cos(spin),sr=sin(spin);
    const scale=size*(.35+.108*progress);
    ctx.setTransform(scale,0,0,scale,size/2,size/2);
    ctx.clearRect(-2,-2,4,4);
    const dest=shapes[selected],blend=still?1:1-Math.exp(-dt*5.4);
    for(let i=0;i<points.length;i++)points[i]+=(dest[i]-points[i])*blend;
    const trace=still?7:Math.floor(phase*3.4)%rows;
    let n=0;
    for(let i=0;i<rows;i++){
      const lit=i===trace;
      let depth=0;
      ctx.beginPath();
      for(let j=0;j<=steps;j++){
        const x=points[n++],y=points[n++],z=points[n++];
        const a=x*cr-y*sr,b=x*sr+y*cr,h=b*st+z*ct;
        const k=1/(1-.18*h);
        depth+=h;
        ctx.lineTo(a*k,(b*ct-z*st)*k);
      }
      ctx.strokeStyle=lit?'#ff592f':'#e9ebee';
      ctx.globalAlpha=lit?1:.27+.22*cos(i*tau/rows)+.18*depth/(steps+1);
      ctx.lineWidth=(lit?1.55:.74)*size/(scale*canvas.clientWidth);
      ctx.stroke();
    }
    if(!still)request();
  }
  return {
    show(on,p){visible=on;progress=p;if(!on||still){last=0;phase=0}request()},
    select(i){selected=i;request()},
    dispose(){visible=false;cancelAnimationFrame(frame)}
  };
}

function buildChapters(){
  const skills=$('#skills'),certs=$('#certificates');
  const canvas=document.createElement('canvas');
  canvas.className='instrument';
  canvas.setAttribute('aria-hidden','true');
  skills.querySelector('.block-title').append(canvas);
  const wire=wireInstrument(canvas), rows=$$('#skills summary');
  const cards=$$('.cert'),folio=document.createElement('button');
  folio.type='button';
  folio.className='folio';
  folio.innerHTML=credentials.map(c=>'<img alt="" loading="lazy" decoding="async" draggable="false" src="'+c.img+'">').join('')+'<i aria-hidden="true"></i>';
  certs.querySelector('.block-title').append(folio);
  const sheets=Array.from(folio.querySelectorAll('img'));
  let current=-1,swipe=null,dragged=false;
  function chooseSkill(i){
    rows.forEach((row,k)=>row.classList.toggle('traced',k===i));
    wire.select(i);
  }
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
  bind(rows,chooseSkill);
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
      wire.show(box.bottom>0&&box.top<view,still?1:cap((view-box.top)/(.65*view)));
      const rect=folio.getBoundingClientRect();
      const p=still?1:cap((view-rect.top)/(.54*view));
      folio.style.setProperty('--spread',p.toFixed(3));
      folio.classList.toggle('unfolded',p>.46);
    }
  };
}
