'use strict';

function createMusic(button){
  let engine,level,source,delay,started=false,loading=false,enabled=true,failed=false;
  const labels={
    en:['Play music','Pause music','Loading music','Music unavailable. Retry','Start music'],
    fa:['پخش موسیقی','توقف موسیقی','در حال بارگیری موسیقی','خطا در پخش موسیقی، تلاش دوباره','شروع موسیقی']
  };
  const blocked=()=>enabled && engine?.state!=='running' && !started;
  const muted=()=>document.hidden||Array.from(document.querySelectorAll('video')).some(v=>!v.paused&&!v.ended);
  function label(){
    const text=labels[document.documentElement.lang][failed?3:!enabled?0:loading?2:blocked()?4:1];
    button.title=text;
    button.setAttribute('aria-label',text);
    button.setAttribute('aria-pressed',String(enabled&&!blocked()));
    button.setAttribute('aria-busy',String(loading));
    button.classList.toggle('audible',!!source&&enabled&&engine.state==='running'&&!muted());
  }
  function sync(){
    clearTimeout(delay);
    label();
    if(!source)return;
    const now=engine.currentTime,play=enabled&&!muted();
    level.gain.cancelScheduledValues(now);
    level.gain.setTargetAtTime(play ? .55 : 0,now,play ? .32 : .075);
    if(play)resume();
    else if(engine.state==='running')delay=setTimeout(()=>engine.suspend().catch(()=>{}),460);
  }
  // Resume inside the gesture itself. Autoplay can remain pending until
  // the first click, touch or keystroke, independent of audio decoding.
  function resume(){
    if(!enabled||muted()||!engine||engine.state==='running')return;
    engine.resume().catch(label);
  }
  async function start(){
    if(loading||source)return;
    loading=true;failed=false;
    try{
      if(!engine){
        engine=new AudioContext();
        level=engine.createGain();
        level.gain.value=0;
        level.connect(engine.destination);
        engine.onstatechange=()=>{
          if(source&&engine.state==='running')started=true;
          label();
        };
      }
      resume();
      label();
      const download=await fetch('./assets/drift.mp3');
      if(!download.ok)throw Error('Audio unavailable');
      const buffer=await engine.decodeAudioData(await download.arrayBuffer());
      source=engine.createBufferSource();
      source.buffer=buffer;
      source.loop=true;
      source.connect(level);
      source.start();
      started=engine.state==='running';
    }catch{
      source=null;enabled=false;failed=true;
    }finally{
      loading=false;
      sync();
    }
  }
  button.addEventListener('click',()=>{
    if(blocked()){resume();return}
    enabled=!enabled;
    if(enabled&&!source)start();
    else sync();
  });
  for(const event of ['pointerdown','touchend','click','keydown']){
    document.addEventListener(event,e=>{
      if(!button.contains(e.target)&&blocked())resume();
    },{capture:true,passive:true});
  }
  for(const event of ['play','pause','ended','emptied']){
    document.addEventListener(event,e=>{if(e.target.tagName==='VIDEO')sync()},true);
  }
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(document.querySelector('.sheet'),{childList:true,subtree:true});
  start();
  return label;
}
