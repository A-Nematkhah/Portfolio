'use strict';

// All four paths use forward time. A reverse gesture traverses the same geometry.
function sceneTransition(y,endY){
  const lo=Math.min(y,endY),hi=Math.max(y,endY),W=root.clientWidth,H=innerHeight;
  const last=root.scrollHeight-H;
  const i=sections.findIndex((s,k)=>k>1&&Math.abs(Math.min(last,s.offsetTop)-hi)<45);
  if(still||i<2||lo<sections[i-1].offsetTop-45||hi-lo<.35*H)return null;
  const a=sections[i-1],b=sections[i],small=mobile.matches;
  const layer=document.createElement('canvas'),c=layer.getContext('2d');
  if(!c)return null;
  const ratio=Math.min(devicePixelRatio||1,small?1.3:1.6,Math.sqrt(2100000/(W*H)));
  layer.width=Math.round(W*ratio);layer.height=Math.round(H*ratio);
  layer.setAttribute('aria-hidden','true');
  layer.id='scene-change';
  layer.style.cssText='position:fixed;inset:0;z-index:3;pointer-events:none;width:100%;height:'+H+'px';
  c.scale(ratio,ratio);
  const mix=(x,z,t)=>x+(z-x)*t;
  const ease=(v,start,stop)=>{const t=cap((v-start)/(stop-start));return t*t*(3-2*t)};
  const {sin,cos,PI,min,max}=Math;
  function bounds(el,stop){
    const r=el.getBoundingClientRect();
    return {x:r.left+r.width/2,y:r.top+r.height/2+scrollY-stop,w:r.width,h:r.height};
  }
  const belt=i<=3&&bounds($('#experience canvas'),i===2?hi:lo);
  const skill=(i===3||i===4)&&bounds($('.assembly canvas'),i===3?hi:lo);
  const paper=i>=4&&bounds($('.cert-roll'),i===4?hi:lo);
  const lip=paper&&(paper.h-$('.cert-focus').offsetHeight)/2;
  const film=$('.cert-film');
  const reel=i===2&&bounds($('.reel'),lo);
  const cards=reel&&gallery.frames();
  const shape=skill&&chapters.wire.sample(skill.w);
  if(shape&&!shape.length)return null;
  if(cards){
    const video=$('.reel-preview.playing video');
    if(video?.readyState>=2&&video.videoWidth){
      const frame=document.createElement('canvas');
      const w=frame.width=Math.round(cards.card*ratio),h=frame.height=Math.round(cards.base*ratio);
      const ctx=frame.getContext('2d');
      const fit=getComputedStyle(video).objectFit==='cover'?max:min;
      const f=fit(w/video.videoWidth,h/video.videoHeight);
      ctx.fillStyle=getComputedStyle(video).backgroundColor;
      ctx.fillRect(0,0,w,h);
      ctx.drawImage(video,(w-video.videoWidth*f)/2,(h-video.videoHeight*f)/2,video.videoWidth*f,video.videoHeight*f);
      cards.images[1]=frame;
    }
  }
  const center=H*.53;
  const accent='#ff592f';
  const scale=belt&&min(belt.w/720,belt.h/560);
  // Center the machinery while in transit, including on long mobile sections.
  const machine=belt&&document.createElement('canvas');
  if(machine){
    machine.width=Math.ceil(max(belt.w,min(W,H*1.2))*ratio);
    machine.height=Math.ceil(machine.width*560/720);
  }
  let previousPose='';
  function line(x,z,s,scan,ink,alpha){
    if(alpha<=0)return;
    const pose=scan+':'+ink;
    if(previousPose!==pose){
      const m=machine.getContext('2d'),w=machine.width,h=machine.height;
      m.clearRect(0,0,w,h);m.save();m.translate(w/2,h/2);
      career.render(m,w,h,scan,ink);m.restore();
      const shade=m.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.49);
      shade.addColorStop(.67,'white');shade.addColorStop(1,'transparent');
      m.save();m.globalCompositeOperation='destination-in';
      m.fillStyle=shade;m.fillRect(0,0,w,h);m.restore();
      previousPose=pose;
    }
    c.save();c.globalAlpha=alpha;
    c.drawImage(machine,x-360*s,z-280*s,720*s,560*s);c.restore();
  }
  function fold(t){
    const settle=ease(t,.52,.86),q=ease(t,.11,.7);
    const x=mix(W*.5,belt.x,settle),z=mix(center,belt.y,settle);
    const s=mix(min(W/750,H/650),scale,settle);
    line(x,z,s,0,ease(t,.64,.81),ease(t,.32,.66));
    if(t>.76)return;
    for(const j of [-1,1,0]){
      const image=cards.images[j+1];
      if(!image)continue;
      const offset=74+148*j;
      const w=mix(cards.card,118*s*.85,q),h=mix(cards.base,85*s,q);
      c.save();
      c.translate(mix(reel.x+j*cards.step,x+(.85*offset-.83*49.5)*s,q),
        mix(reel.y,z+((offset+49.5)*.39-19.5)*s,q)-sin(q*PI)*H*.075);
      c.transform(1,.39/.85*q,0,1,0,0);
      c.globalAlpha=1-ease(t,.58,.755);
      const depth=.83*99*s*q*q,rise=.39*99*s*q*q;
      c.fillStyle=j?'#383c40':'#ff6738';
      c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(depth-w/2,-rise-h/2);
      c.lineTo(depth+w/2,-rise-h/2);c.lineTo(w/2,-h/2);c.fill();
      c.fillStyle=j?'#191b1e':'#812609';
      c.beginPath();c.moveTo(w/2,-h/2);c.lineTo(w/2+depth,-rise-h/2);
      c.lineTo(w/2+depth,h/2-rise);c.lineTo(w/2,h/2);c.fill();
      c.drawImage(image,-w/2,-h/2,w,h);
      c.strokeStyle=j?'#ffffff66':'#ff906c';c.globalAlpha*=q;
      c.strokeRect(-w/2,-h/2,w,h);c.restore();
    }
  }
  // Reuse the projected skill points and the actual conveyor scanner position.
  const n=small?1800:5300;
  function scan(t){
    const push=ease(t,.07,.45),zoom=ease(t,.09,.41);
    const s=mix(scale,min(W/760,H/630),zoom);
    const x=mix(belt.x,W*.5,zoom),z=mix(belt.y,center,zoom);
    line(x,z,s,push,1,1-ease(t,.39,.66));
    const light=ease(t,.21,.37)*(1-ease(t,.4,.58));
    if(light){
      c.save();c.globalAlpha=light;c.strokeStyle=accent;c.lineWidth=2;
      c.shadowColor=accent;c.shadowBlur=14;c.beginPath();
      c.moveTo(x-17*s,z-40*s);c.lineTo(x-172*s,z+32*s);c.stroke();c.restore();
    }
    if(t<.24||t>.91)return;
    c.save();c.globalAlpha=ease(t,.24,.39)*(1-ease(t,.73,.91));
    for(let k=0;k<n;k++){
      const [u,v,hot]=shape[Math.floor(k*shape.length/n)],f=k%101/101;
      const q=ease(t,.245+.135*f,.7+.12*f),arc=sin(q*PI);
      const angle=(1-q)*(2.4+f*2),r=.04+q*.96;
      const px=mix(x-s*(18+154*f),skill.x,q);
      const py=mix(z+s*(32-72*f-(k%67)),skill.y,q);
      c.fillStyle=hot||q<.38&&k%4===0?accent:'#f3f3f2bc';
      const size=small?1.2:1.55;
      c.fillRect(px+(u*cos(angle)-v*sin(angle))*r+arc*sin(k*7)*W*.072,
        py+(u*sin(angle)+v*cos(angle))*r-arc*H*(.11+.16*f),size,size);
    }
    c.restore();
  }
  function sheet(amount){
    if(!amount||!film.width)return;
    const {w,h,x,y}=paper;
    c.save();c.translate(x,y);

    c.beginPath();c.moveTo(-w*.395,-h/2);
    c.lineTo(w*.395,-h/2);c.quadraticCurveTo(w/2,-h/2+.19*lip,w/2,-h/2+lip);
    c.lineTo(w/2,h/2-lip);c.quadraticCurveTo(w/2,h/2-.19*lip,w*.395,h/2);
    c.lineTo(-w*.395,h/2);c.quadraticCurveTo(-w/2,h/2-.19*lip,-w/2,h/2-lip);
    c.lineTo(-w/2,-h/2+lip);c.quadraticCurveTo(-w/2,-h/2+.19*lip,-w*.395,-h/2);
    c.clip();c.beginPath();c.rect(-w/2,-h*amount/2,w,h*amount);c.clip();
    c.drawImage(film,-w/2,-h/2,w,h);c.restore();
  }
  function unroll(t){
    const q=ease(t,.08,.46),open=ease(t,.44,.865),flat=ease(t,.25,.54);
    const x=mix(skill.x,paper.x,q),z=mix(skill.y,paper.y,q);
    const radius=skill.w*.455*(1+.34*sin(q*PI));
    sheet(open);
    if(t<.46){
      c.save();c.translate(x,z);c.rotate(q*1.6);
      c.scale(1,1-.93*flat);c.globalAlpha=1-ease(t,.24,.46);
      c.drawImage($('.assembly canvas'),-radius*1.1,-radius*1.1,radius*2.2,radius*2.2);
      c.restore();
    }
    // Each half of the graduated ring straightens into one knurled roller.
    for(const side of [-1,1]){
      const width=mix(radius*2,paper.w*1.025,flat);
      const thick=mix(1,small?11:17,flat);
      const cy=z+side*(paper.h*open/2+thick*.5);
      c.save();c.globalAlpha=ease(t,.1,.27)*(1-ease(t,.76,.91));
      c.translate(x,cy);
      const metal=c.createLinearGradient(0,-thick/2,0,thick/2);
      ['#303337','#ccc','#65686a','#17191b','#484a4c'].forEach((v,k)=>metal.addColorStop(k/4,v));
      c.strokeStyle=metal;c.lineWidth=thick;c.beginPath();
      for(let k=0;k<=64;k++){
        const f=k/64;
        c.lineTo(mix(-radius*cos(PI*f),width*(f-.5),flat),side*radius*sin(PI*f)*(1-flat));
      }
      c.stroke();
      if(flat>.84){
        c.fillStyle=accent;
        for(const sign of [-1,1])c.fillRect(sign*(width/2-6)-1,-thick/2,3,thick);
        c.fillStyle='#ffffff45';c.fillRect(-width/2,(open*6%1-.5)*thick,width,1);
      }
      c.restore();
    }
  }
  // Sample a small copy of the real closing field once the worker paints it.
  let orbit;
  if(i===5&&y<endY)draw(outro,.5);
  function sampleField(){
    const target=document.createElement('canvas');
    target.width=260;target.height=180;
    const ctx=target.getContext('2d');
    ctx.drawImage(outro,0,0,260,180);
    const pixels=ctx.getImageData(0,0,260,180).data;
    const r=bounds(outro,hi),points=[];
    for(let k=0;k<pixels.length;k+=4){
      if(pixels[k]<24)continue;
      points.push([r.x+((k/4%260)/260-.5)*r.w,r.y+(Math.floor(k/1040)/180-.5)*r.h]);
    }
    return points.length>30?points:null;
  }
  function dissolve(t){
    const amount=1-ease(t,.08,.56);
    c.save();c.globalAlpha=1-ease(t,.3,.56);sheet(amount);c.restore();
    if(t<.09||t>.94)return;
    if(!orbit&&t>.13)orbit=sampleField();
    c.save();c.globalAlpha=ease(t,.09,.21)*(1-ease(t,.68,.94));
    const size=small?1:1.45;
    for(let k=0;k<n;k++){
      const delay=k%113/113,side=k%2?1:-1,angle=k*2.39996;
      const begin=.09+.36*delay;
      if(t<begin)continue;
      const q=ease(t,begin,.72+.13*delay),arc=sin(PI*q);
      const sx=paper.x+((k*37%257)/257-.5)*paper.w*.94;
      const sy=paper.y+side*paper.h*.5*(1-ease(begin,.08,.56));
      const [tx,ty]=orbit?orbit[(k*7919)%orbit.length]:
        [W*(.5+.38*cos(angle)),center+H*.32*sin(angle*2)];
      c.fillStyle=k%23===0?'#ff6738':'#f0f1f2b0';
      c.fillRect(mix(sx,tx,q)+arc*W*.1*sin(angle),mix(sy,ty,q)+side*arc*H*(.16+.13*cos(angle)),size,size);
    }
    c.restore();
  }
  const render=[fold,scan,unroll,dissolve][i-2];
  const oldA=a.style.opacity,oldB=b.style.opacity;
  document.body.append(layer);
  return {
    duration:[1010,1190,1100,1170][i-2]*(small?.9:1),
    paint(time){
      const t=y<endY?time:1-time;
      const out=ease(t,0,.18),enter=ease(t,.765,1);
      a.style.opacity=1-out;b.style.opacity=enter;
      layer.style.opacity=ease(t,0,.115)*(1-ease(t,.835,1));
      c.clearRect(0,0,W,H);
      render(t);
    },
    dispose(){
      layer.remove();a.style.opacity=oldA;b.style.opacity=oldB;
    }
  };
}
