// A ruled surface with a twisting elliptic section. Project subpixel samples
// into an additive luminance buffer so the piece works without WebGL.
function makeField(detail=1) {
  const {sin,cos,pow,PI,min}=Math, tau=2*PI;
  let seed=18375;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const cap01=x=>min(1,Math.max(0,x));
  const noise=()=>rand()+rand()+rand()-1.5;
  const steps=Math.floor(1100*detail), bands=175;
  const pts=new Float32Array(steps*bands*7);
  for(let i=0;i<bands;i++){
    const v=tau*(i/bands),jitter=rand();
    const bright=.28+rand()**5*2.15;
    for(let j=0;j<steps;j++){
      const u=tau*(j+jitter+noise()*.5)/steps;
      const debris=rand()<.29;
      const scatter=debris?pow(rand(),3)*.87:pow(rand(),5)*.009;
      const p=v+.24*sin(u*3+.4)+u+noise()*scatter;
      const t=1.5*u+.38*sin(2*u+.6)+.61;
      const a=.51*cos(p),b=.13*sin(p);
      const r=.85+.05*cos(u*3+.3)+a*cos(t)-b*sin(t);
      const x=r*cos(u)+scatter*noise(),y=r*sin(u)+scatter*noise(),z=.36*sin(3*u+.2)+a*sin(t)+b*cos(t)+scatter*noise();
      const f=bright*(debris?rand()**4*3:.31+rand()**3*1.35)*(.44+.6*(cos(p-.7)**2))*(.5+.6*(cos(2*u-.2)**2));
      const k=7*(i*steps+j);
      pts[k]=x;pts[k+1]=y;pts[k+2]=z;pts[k+3]=f;
      pts[k+4]=cos(u);pts[k+5]=sin(u);pts[k+6]=scatter;
    }
  }
  // Keep neighbours on each helical strand together as the orbit unrolls.
  let strands;
  function prepareStrands(){
    strands=new Float32Array(steps*bands*5);
    for(let row=0,k=0;row<bands;row++){
      const depth=row/bands-.5;
      const emphasis=.35+1.7*rand()**6;
      for(let j=0;j<steps;j++,k+=5){
        const u=(j+rand())/steps;
        const a=8.5*u+depth*3.1;
        const spread=rand()**12;
        strands[k]=u;
        strands[k+1]=sin(a)*.55+depth*.37+noise()*spread*.87;
        strands[k+2]=cos(a)*.66+sin(a*1.86)*.24;
        strands[k+3]=depth;
        strands[k+4]=emphasis*(.32+rand()**5*2)*(1-.63*spread);
      }
    }
  }
  const smooth=t=>{t=cap01(t);return t*t*(3-2*t)};
  let w,h,screen,level,ramp=new Uint32Array(4096);
  for(let i=0;i<4096;i++){
    const v=247*(1-Math.exp(-i*.0036));
    ramp[i]=0xff000000|((10+v*.99)<<16)|((9+v*.99)<<8)|(8+v*.985);
  }
  function resize(width,height,storage) {
    w=width;h=height;
    screen=storage||(screen?.length===w*h?screen:new Uint32Array(w*h));
    if(level?.length!==w*h+w+2)level=new Float32Array(w*h+w+2);
  }
  let target,arm,stacked=false,rtl=false,topGap=0;
  function prepare(cloud,isArm) {
    if(isArm){arm=cloud;if(!strands)prepareStrands()}else target=cloud;
  }
  function layout(vertical,reverse,headerRatio=0){
    stacked=vertical;rtl=reverse;topGap=headerRatio;
  }
  function assemble(time,p,px,py,m,sheetScale,sheetGain) {
    const [m1,m2,m3,n1,n2,n3,o1,o2,o3]=m;
    const side=rtl?-1:1;
    const span=min(w,h*2.15);
    const limit=h*((stacked?.57:.51)-topGap)/(stacked?465:246);
    const scale=min(limit,stacked?min(w*.00229,h*.00101):min(span*.00128,h*.001465));
    const centerX=stacked?w*.5:w*.5-span*.222*side;
    const centerY=stacked?Math.max(h*.353,h*topGap+scale*243):h*.51;
    const q=arm?Math.max(0,min(1,(p-1.10)/.79)):0;
    const robotScale=stacked?min(w*.00161,h*.00080,h*(.493-topGap)/500):min(span*.00083,h*.00131);
    const robotY=stacked?h*((.493+topGap)*.5):h*.506;
    const robotX=stacked?w*.5:w*.5-span*.235*side;
    const gain=144*scale**1.91/detail;
    const s0=sin(.68*time),s1=cos(.73*time);
    const turn=Math.max(0,1-p)*-.5*side+.125*px+.025*s0;
    const tilt=.095*py+.014*sin(time*.53);
    const cy=cos(turn),sy=sin(turn),cx=cos(tilt),sx=sin(tilt);
    const ct=cos(time*.45),st=sin(time*.45);
    const reach=min(w,h);
    const yaw=(q-1)*.46*side+.17*px+.055*s1;
    const ca=cos(yaw),sa=sin(yaw);
    const robotGain=174*robotScale**1.91/detail;
    const sweep=1.7*q-.88+sin(time*.3)*.12;
    const cc=cos(sweep),ss=sin(sweep);
    const lift=cos(time*.84);
    const endX=robotX+robotScale*113*side, endY=robotY+robotScale*172;
    const release=arm?cap01((p-2.065)/.89):0;
    const roll=smooth((release-.04)/.60),open=smooth((release-.40)/.59);
    const orbitX=endX+(w*.5-endX)*roll;
    const orbitY=endY+(h*.47-endY)*roll;
    const radius=robotScale*34+reach*.29*roll;
    const spin=roll*3.3+time*.18,co=cos(spin),si=sin(spin);
    const horizon=h*(stacked?.222:.259);
    const breadth=min(h*.135,w*.13);
    const waveGain=116*(w*breadth/190000)/detail;
    const phase=.6*sin(time*.63)+.26*px,ctw=cos(phase),stw=sin(phase);
    for(let i=0,k=0,j=0;i<pts.length;i+=7,k+=6,j+=5){
      const u=target[k],v=target[k+1],z=target[k+2],drift=target[k+4],seed=target[k+5];
      let x=0,y=0,light=0;
      const breeze=drift*(seed-.5);
      if(q<1){
        const tx=cy*u+sy*z;
        const tz=-sy*u+cy*z;
        const ty=cx*v-sx*tz;
        const r=scale/(1-(sx*v+cx*tz)*.00039);
        x=centerX+r*(tx+51*breeze*s0+drift*8*s1);
        y=centerY+r*(ty+35*breeze*s1-14*drift*s0);
        light=gain*target[k+3]*(1+breeze*(.85*s0+.4*s1));
      }
      if(q>0&&open<1){
        // The base materialises before the wrist and the gripper.
        const a=arm[k],b=arm[k+1],c=arm[k+2],dust=arm[k+4];

        const ax=(ca*a+sa*c)*side,az=ca*c-sa*a;
        const ay=cx*b-sx*az;
        const rr=robotScale/(1-(sx*b+cx*az)*.0005);
        const finalX=robotX+rr*(ax+76*breeze*dust+43*dust*lift);
        const finalY=robotY+rr*(ay+45*(arm[k+5]-.5)*dust*s1);
        const endLight=robotGain*arm[k+3]*(1+dust*.4*s1);
        if(q===1){x=finalX;y=finalY;light=endLight}
        else{
          // Bend each path around the same ruled bands as the opening.
          const phase=min(1,Math.max(0,(q-.10*seed-.39*cap01((a-b*.51+310)/545))/.51));
          const f=phase*phase*(3-2*phase);
          const curve=4*f*(1-f);
          const weight=curve*(2-curve);
          const length=robotScale*206;
          const pathX=robotX+length*(cc*pts[i]-ss*pts[i+1])*side;
          const pathY=robotY+length*(ss*pts[i]+cc*pts[i+1]+.51*pts[i+2]);
          x=(x+f*(finalX-x))*(1-weight)+weight*pathX;
          y=(y+f*(finalY-y))*(1-weight)+weight*pathY;
          light=(light+f*(endLight-light))*(1-weight)+weight*robotGain*pts[i+3]*.86;
        }
      }
      // Fully opened strands no longer depend on the arm or orbit.
      if(open===1){
        x=w*(1.04*strands[j]-.02);
        y=horizon+breadth*(ctw*strands[j+1]+stw*strands[j+2]+strands[j+3]*.10*s0);
        light=waveGain*strands[j+4];
      }else if(release>0){
        // Pull from the gripper to the base, trace the orange workplane,
        // then unfurl that orbit into the wave above the qualifications.
        const f=smooth((release-.17*cap01(.51-arm[k]/540)-.058*seed)/.35);
        const A=pts[i+4],B=pts[i+5],band=strands[j+3];
        const rx=(A*co-B*si)*side,ry=A*si+B*co;
        const rr=radius*(1+band*.51+.16*pts[i+2]+.36*pts[i+6]);
        const ox=orbitX+rr*rx;
        const oy=orbitY+rr*(ry*(.49-.22*roll)+.22*pts[i+2]+.12*rx);
        const arc=f*(1-f);
        const dx=ox-x,dy=oy-y;
        x+=dx*f+arc*dy*1.54*side;
        y+=dy*f-arc*dx*1.54*side;
        light+=(robotGain*(.075+roll*.19)*strands[j+4]-light)*f;
        if(open>0){
          const u=strands[j],blend=smooth((open-.18*Math.abs(2*u-1))/.82);
          const waveX=w*(1.04*u-.02);
          const waveY=horizon+breadth*(ctw*strands[j+1]+stw*strands[j+2]+band*.10*s0);
          x+=(waveX-x)*blend;
          y+=(waveY-y)*blend+blend*(1-blend)*band*h*.56;
          light+=(waveGain*strands[j+4]-light)*blend;
        }
      }
      if(p<1){
        // A wave follows the original bands, with the eyes settling first.
        const q=min(1,Math.max(0,(p-.091-.18*seed-.13*Math.abs(v)/300-.087*pts[i+4]-.085*drift)/.365));
        const f=q*q*(3-2*q);
        if(f<1){
          const warp=(pts[i+4]*ct+pts[i+5]*st)*(.07+pts[i+6]*.3);
          const X=pts[i]+warp*pts[i+4],Y=pts[i+1]+warp*pts[i+5],Z=pts[i+2]+warp;
          const dz=o1*X+o2*Y+o3*Z;
          const ratio=sheetScale/(1-dz*.11);
          const dx=w*.5+(m1*X+m2*Y+m3*Z)*ratio-x;
          const dy=h*.486+(n1*X+n2*Y+n3*Z)*ratio-y;
          const arc=f*(1-f);
          x+=(1-f)*dx-arc*(.83*dy+reach*pts[i+6]);
          y+=(1-f)*dy+arc*(.83*dx+reach*(seed-.5)*1.09);
          light=(light*f+(1-f)*sheetGain*pts[i+3]*(1+dz*.55))*(1-2.12*arc);
        }
      }
      if(x<0||x>w-2||y<0||y>h-2)continue;
      const a=x|0,b=y|0,t=b*w+a,dx=x-a,dy=y-b;
      const l=light*(1-dx),right=light*dx;
      level[t]+=l*(1-dy);level[t+1]+=right*(1-dy);
      level[t+w]+=l*dy;level[t+w+1]+=right*dy;
    }
    // Feather the light into adjacent pixels, keeping the points sharp
    // while the tiny features hold together on coarse displays.
    const bloom=min(.082,p*.137),core=1-bloom*3.6;
    screen.fill(ramp[0],0,w);
    screen.fill(ramp[0],screen.length-w);
    for(let i=w;i<screen.length-w;i++){
      const light=level[i]*core+bloom*(level[i-1]+level[i+1]+level[i-w]+level[i+w]);
      screen[i]=ramp[min(4095,light|0)];
    }
    if(q>.68&&release<.78){
      // The arm's tool centre projects onto its workplane.
      const alpha=min(1,(q-.68)/.30)*(1-smooth((release-.41)/.37));
      const ring=radius+robotScale*3*lift;
      const x0=Math.round(orbitX),y0=Math.round(orbitY);
      const aspect=.54-.23*roll;
      const limit=Math.ceil(ring*1.52)+2;
      // Only sample near the two arcs as the rings grow.
      function glow(x,y,amount){
        if(x<0||x>=w||y<0||y>=h||amount<=0)return;
        const at=y*w+x,pixel=screen[at],gain=alpha*amount;
        screen[at]=0xff000000|(min(255,((pixel>>>16)&255)+gain*40)<<16)|
          (min(255,((pixel>>>8)&255)+gain*83)<<8)|min(255,(pixel&255)+gain*245);
      }
      for(let dx=-limit;dx<=limit;dx++){
        for(let m=0;m<2;m++){
          const r=m?ring*1.49:ring;
          if(Math.abs(dx)>r)continue;
          const dy=Math.sqrt(r*r-dx*dx)*aspect;
          const width=m?.75:1.13;
          const center=y0+dx*roll*.12;
          for(const sign of [-1,1]){
            const row=center+dy*sign;
            for(let y=Math.floor(row)-1;y<=Math.ceil(row)+1;y++)glow(x0+dx,y,width-Math.abs(row-y));
          }
        }
      }
      const extent=Math.ceil(robotScale*32);
      for(let y=-extent;y<=extent;y++)for(let x=-extent;x<=extent;x++){
        const r=(x*x+y*y*3.42)/(robotScale*robotScale);
        glow(x0+x,y0+y,(1-roll)*(1.46*Math.exp(-r/55)+.16*Math.exp(-r/430)));
      }
    }
    return screen;
  }

  function draw(time=0,progress=0,px=0,py=0,closing=false){
    const scroll=progress;
    if(!closing)progress=min(.45,progress);
    const rx=.54+.12*cos(time*.41)+.23*py+progress*.93, ry=-.21+.20*px+.15*sin(time*.27)+.56*progress, rz=-.72+.18*sin(time*.21)+progress*1.3;
    const ax=cos(rx),bx=sin(rx),ay=cos(ry),by=sin(ry),az=cos(rz),bz=sin(rz);
    const m1=ay*az,m2=bx*by*az-ax*bz,m3=ax*by*az+bx*bz,
          n1=ay*bz,n2=bx*by*bz+ax*az,n3=ax*by*bz-bx*az,
          o1=-by,o2=bx*ay,o3=ax*ay;
    const scale=closing?min(w*.6,h*.535):min(w*.455,h*(w<h*.78?.275:.303))*(1+.25*progress);
    const gain=(closing?365:330)*(scale/340)**1.62/detail;
    const ct=cos(time*.45),st=sin(time*.45);
    level.fill(0);
    if(!closing&&scroll>0&&target)return assemble(time,scroll,px,py,[m1,m2,m3,n1,n2,n3,o1,o2,o3],scale,gain);
    for(let i=0;i<pts.length;i+=7){
      const warp=(pts[i+4]*ct+pts[i+5]*st)*(.07+pts[i+6]*.3);
      const X=pts[i]+warp*pts[i+4],Y=pts[i+1]+warp*pts[i+5],Z=pts[i+2]+warp;
      const z=o1*X+o2*Y+o3*Z;
      const s=scale/(1-z*.11);
      const iris=progress*progress;
      const x=w*.5+(m1*X+m2*Y+m3*Z)*s*(1+iris*1.65),y=h*(closing?.55:.486-.07*progress)+(n1*X+n2*Y+n3*Z)*s*(1-iris*.95);
      if(x<0||x>w-2||y<0||y>h-2)continue;
      const a=x|0,b=y|0,k=b*w+a,dx=x-a,dy=y-b;
      const light=gain*pts[i+3]*(1+z*.55);
      const right=light*dx,left=light-right;
      level[k]+=left*(1-dy);level[k+1]+=right*(1-dy);
      level[k+w]+=left*dy;level[k+w+1]+=right*dy;
    }
    for(let i=0;i<screen.length;i++)screen[i]=ramp[min(4095,level[i]|0)];
    return screen;
  }
  return {resize,draw,prepare,layout,count:pts.length/7}
}

// A single transferable pixel buffer travels between the worker and the page.
// Keep the original synchronous renderer available for browsers without workers.
if(typeof document==='undefined'){
  let field;
  self.onmessage=({data})=>{
    if(data.detail){field=makeField(data.detail);return}
    if(data.layout){field.layout(...data.layout);return}
    if(data.cloud){field.prepare(data.cloud,data.arm);return}
    field.resize(data.width,data.height,data.storage);
    const pixels=field.draw(...data.args);
    self.postMessage(pixels,[pixels.buffer]);
  };
}
