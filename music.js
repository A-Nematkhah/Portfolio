'use strict';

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
    if(!enabled||!track.paused)return;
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
  // Unmuted playback may need a fresh activation. Never undo a manual pause.
  for(const type of ['pointerdown','touchend','click','keydown']){
    document.addEventListener(type,event=>{
      if(!failed&&!button.contains(event.target))play();
    },{capture:true,passive:true});
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!failed)play()});
  addEventListener('pageshow',()=>{if(!failed)play()});
  play();
  return label;
}
