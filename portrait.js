// Portrait landmarks are in the original 765 × 765 photograph. Only a cloud
// of samples is drawn. The original photograph is never displayed.
function portraitSamples(rgba, count) {
  const size=765;
  let seed=1130581;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const noise=()=>random()+random()+random()-1.5;
  const clamp=v=>Math.max(0,Math.min(1,v));
  function ease(v){v=clamp(v);return v*v*(3-2*v)}
  // Horizontal spans keep the glasses, ears, neckline and upper jacket.
  const spans=[
    [46,347,416],[68,320,455],[87,278,491],[120,256,508],
    [158,236,527],[217,236,523],[258,245,516],[295,256,500],
    [299,239,499],[305,238,496],[309,239,511],[314,242,513],
    [330,247,505],[344,249,501],[356,253,499],[365,263,495],
    [374,267,487],[389,271,481],[415,280,471],[431,288,465],
    [454,288,466],[471,280,480],[496,252,511],[552,130,633],[626,77,702]
  ];
  const left=new Float32Array(size),right=new Float32Array(size);
  for(let i=1;i<spans.length;i++){
    const [t,x1,x2]=spans[i-1],[b,u1,u2]=spans[i];
    for(let y=t;y<b;y++){
      const f=(y-t)/(b-t);
      left[y]=x1+(u1-x1)*f;right[y]=x2+(u2-x2)*f;
    }
  }
  const luma=new Float32Array(size*size);
  for(let i=0;i<luma.length;i++)luma[i]=(.27*rgba[i*4]+.63*rgba[i*4+1]+.1*rgba[i*4+2])/255;
  const cloud=new Float32Array(count*6);
  const oval=(x,y)=>Math.exp(-x*x-y*y);
  // A rounded relief for small changes of view. The nose, eye sockets,
  // cheeks, chin and curls each sit on a different plane.
  function depth(x,y,b){
    const u=(x-378)/141,v=(y-277)/228;
    const dome=Math.sqrt(Math.max(0,1-u*u-v*v));
    let z=dome*123-88;
    z+=45*oval((x-378)/22,(y-362)/37)+19*oval((x-378)/18,(y-319)/53);
    z+=16*oval((x-376)/61,(y-418)/29)+28*oval((x-376)/49,(y-466)/26);
    z+=16*oval((Math.abs(x-377)-80)/38,(y-355)/48);
    z-=16*oval((Math.abs(x-377)-52)/38,(y-300)/25);
    z+=14*oval((x-378)/110,(y-143)/79)+(b-.42)*9;
    return z;
  }
  let i=0;
  while(i<count){
    let x=96+random()*570,y=46+random()*554;
    const row=y|0,col=x|0,idx=row*size+col;
    const edge=Math.min(x-left[row],right[row]-x);
    if(edge<0)continue;
    const l=luma[idx],red=rgba[4*idx],blue=rgba[4*idx+2];
    const hair=y<235&&(y<193||Math.abs(x-377)>98);
    if(hair&&l>.32&&red-blue<27)continue;
    if(y>226&&y<464&&edge<6&&l>.39&&red-blue<17)continue;
    if(y>455&&Math.abs(x-376)>101&&l>.4)continue;
    const local=(luma[idx-3]+luma[idx+3]+luma[idx-3*size]+luma[idx+3*size])*.25;
    const detail=l-local;
    const rim=1-ease(edge/10);
    const fiber=clamp((local-l)*6)+clamp(detail*10);
    const curls=hair||y<255&&l<.16;
    const garment=y>459&&Math.abs(x-377)>96;
    const lower=ease((y-417)/162);
    const fade=(1-ease((y-488)/110))*(1-ease((Math.abs(x-377)-140)/145));
    let tone=clamp((l-.065)*1.04+detail*1.8);
    if(curls||garment)tone=clamp(.029+l*.56+fiber*.46+rim*.065);
    else tone=clamp(tone+rim*.12);
    if(garment)tone*=.73;
    tone*=1-.66*lower;
    const density=fade*(.085+.89*tone+.09*fiber);
    if(random()>density)continue;

    const loose=random()<(.073+.13*lower+.14*rim+.07*(curls?1:0));
    let drift=loose?.12+random()**2:0;
    const fray=lower**2;
    let z=depth(x,y,l);
    const offset=drift*98+fray*27;
    const side=x<377?-1:1;
    x+=offset*(noise()*1.62+side*.65);
    y+=offset*(noise()*.89+.04)+fray*8;
    z+=offset*noise()*2.6;
    const glint=random()**9;
    const power=(.19+.69*tone+.26*fiber)*(.51+random()*.58+glint*2.66);
    const k=i*6;
    cloud[k]=x-377;cloud[k+1]=y-297;cloud[k+2]=z;
    cloud[k+3]=power*(1-drift*.68)*(1-.33*lower);
    cloud[k+4]=drift;
    cloud[k+5]=random();
    i++;
  }
  return cloud;
}

// Sample the industrial arm and articulated gripper from Robot Path Planning.
// The joint centres give each link a curved cross-section for parallax.
function armSamples(pixels,count){
  const width=1024,cloud=new Float32Array(count*6);
  let state=5417717;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const normal=()=>rand()+rand()+rand()-1.5;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const lum=i=>(pixels[i]*.27+pixels[i+1]*.63+pixels[i+2]*.1)/255;
  const links=[
    [289,531,75,284,408,46,22,15],[249,402,49,306,361,44,30,-8],
    [291,396,49,310,223,31,8,-14],[286,218,28,383,142,35,10,32],
    [396,136,37,567,194,29,22,14],[568,188,27,622,223,17,14,38],
    [620,221,15,643,292,19,38,45],[644,292,23,625,341,16,45,51]
  ];
  const samples=[];
  for(let y=95;y<575;y++){
    for(let x=193;x<668;x++){
      const i=(y*width+x)*4;
      const v=lum(i);
      const gripper=x>596&&y>207&&y<349;
      const darkBase=y>397&&y<571&&Math.abs(x-287)<(y<451?37:72)&&v<.12;
      if(v<(gripper?.49:.51)&&!darkBase)continue;
      if(x<218&&y>382||x<233&&y>402&&y<448||x>404&&x<560&&y>177+.36*(x-404))continue;
      if((x>375&&y>358)||(x>396&&y>227&&x<593)||(x>596&&y>350)||(x>566&&y>220&&x<596))continue;
      if(x>600&&(y>313&&x<600+(y-313)*.63||y<232&&x>640))continue;
      let depth=-100;
      for(const [x1,y1,r1,x2,y2,r2,z1,z2] of links){
        const dx=x2-x1,dy=y2-y1;
        const t=clamp(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy));
        const r=r1+t*(r2-r1);
        const delta=r*r-(x-x1-t*dx)**2-(y-y1-t*dy)**2;
        if(delta>-800)depth=Math.max(depth,z1+t*(z2-z1)+Math.sqrt(Math.max(0,delta))*.8);
      }
      if(depth===-100&&!gripper)continue;
      const contrast=v-(lum(i-8)+lum(i+8)+lum(i-8192)+lum(i+8192))*.25;
      const rim=clamp(contrast*6);
      const shade=clamp((v-.50)*2.15+contrast*1.32);
      if(darkBase&&!rim)continue;
      const light=(.045+shade**2*.62+rim*.59)*(gripper?1.65:1);
      samples.push(x,y,depth===-100?46:depth,light,rim);
    }
  }
  for(let i=0;i<count;i++){
    const k=i*6,s=5*Math.floor(rand()*samples.length/5);
    let x=samples[s]-430,y=samples[s+1]-335,z=samples[s+2]-30;
    let power=samples[s+3];
    const drift=rand()<(samples[s+4]*.13+.16)?.07+rand()**3:0;
    x+=rand()+drift*normal()*134;
    y+=rand()+drift*normal()*118;
    z+=drift*normal()*192;
    cloud[k]=x;cloud[k+1]=y;cloud[k+2]=z;
    cloud[k+3]=power*(.38+rand()*.63+rand()**10*3.1)*(1-drift*.68);
    cloud[k+4]=drift;cloud[k+5]=rand();
  }
  return cloud;
}

// Generate the points once and transfer their buffer without tying up scrolling.
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  self.onmessage=({data})=>{
    const cloud=(data.arm?armSamples:portraitSamples)(data.pixels,data.count);
    self.postMessage(cloud,[cloud.buffer]);
  };
}
