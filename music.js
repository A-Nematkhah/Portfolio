'use strict';

// This is the first deferred script. Audio can start before the gallery and canvases load.
const musicLabel=createMusic(document.getElementById('music'));

function createMusic(button){
  const track=document.getElementById('soundtrack');
  track.volume=.5;
  let enabled=true, blocked=false, failed=false;
  const labels={
    en:['Play music','Pause music','Play sound','Retry music'],
    fa:['پخش موسیقی','توقف موسیقی','پخش صدا','تلاش دوباره']
  };
  function label(){
    const playing=enabled&&!track.paused;
    const text=labels[document.documentElement.lang][failed?3:playing?1:blocked?2:0];
    button.title=text;
    button.setAttribute('aria-label',text);
    button.setAttribute('aria-pressed',String(playing));
    button.classList.toggle('audible',playing);
    button.classList.toggle('needs-tap',blocked&&!playing);
  }
  function play(){
    if(document.hidden||!enabled||failed||!track.paused)return;
    track.play().catch(e=>{
      if(!enabled||e.name==='AbortError'||!track.paused)return;
      blocked=e.name==='NotAllowedError';
      failed=!blocked;
      label();
    });
  }
  track.addEventListener('playing',()=>{
    if(!enabled){track.pause();return}
    blocked=failed=false;label();
  });
  track.addEventListener('pause',label);
  button.addEventListener('click',()=>{
    enabled=track.paused;
    track.autoplay=enabled;
    blocked=false;
    if(enabled){
      if(failed)track.load();
      failed=false;
      play();
    }else track.pause();
    label();
  });
  // Use the gesture synchronously. A touch or pen can activate on release.
  function activate(event){
    if(!button.contains(event.target))play();
  }
  for(const type of ['pointerdown','pointerup','touchend','click','keydown']){
    document.addEventListener(type,activate,{capture:true,passive:true});
  }
  // Some browsers allow a wheel gesture. Avoid retrying every scroll tick.
  addEventListener('wheel',play,{once:true,passive:true});
  track.addEventListener('canplay',play,{once:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)track.pause();else play()});
  addEventListener('pageshow',play);
  label();
  play();
  return label;
}
