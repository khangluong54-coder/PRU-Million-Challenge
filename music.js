/* Welcome theme: optional audio asset, autoplay with gesture fallback. */
(function(){
  'use strict';
  const audio=document.getElementById('welcome-music');
  const button=document.getElementById('music-toggle');
  const label=document.getElementById('music-label');
  const track=audio?.dataset.track?.trim() || '';
  let screen='home', enabled=true, generation=0, inFlight=false, failed=false, fadeTimer=null;
  try{enabled=localStorage.getItem('pru-welcome-muted')!=='1';}catch{}
  const allowed=()=>screen==='home'||screen==='rules';
  const volume=.32;
  const setVolume=v=>{try{audio.volume=v;}catch{}};
  function clearFade(){if(fadeTimer!==null){clearInterval(fadeTimer);fadeTimer=null;}}
  function fadeIn(){
    clearFade();
    const start=audio.volume;
    if(start>=volume)return;
    let step=0;
    fadeTimer=setInterval(()=>{
      if(!enabled||!allowed()||audio.paused){clearFade();return;}
      setVolume(start+(volume-start)*(++step/8));
      if(step===8)clearFade();
    },50);
  }
  function update(){
    if(!track||failed)return;
    const active=enabled&&allowed()&&!audio.paused;
    button.hidden=!allowed();
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',active?'Tắt nhạc nền':'Bật nhạc nền');
    label.textContent=active?'Tắt nhạc':'Bật nhạc';
  }
  async function play(){
    if(!track||failed||!enabled||!allowed()||inFlight)return;
    clearFade();
    if(!audio.paused){fadeIn();update();return;}
    const request=++generation;
    inFlight=true;setVolume(.06);
    try{
      await audio.play();
      if(!enabled||!allowed()){audio.pause();}
      else if(request===generation){fadeIn();}
    }catch{
      // An unmuted autoplay request may be blocked; leave the control available.
    }finally{if(request===generation)inFlight=false;update();}
  }
  function pause(immediate=false){
    if(!track)return;
    ++generation;inFlight=false;clearFade();
    if(immediate||audio.paused){audio.pause();update();return;}
    const start=audio.volume;
    let step=0;
    fadeTimer=setInterval(()=>{
      step++;
      setVolume(start*(1-step/5));
      if(step===5){clearFade();audio.pause();setVolume(volume);update();}
    },50);
  }
  function setScreen(id){
    screen=id;
    if(allowed()){if(enabled){clearFade();void play();}else{pause(true);}}else{pause();}
    update();
  }
  window.PruMusic={setScreen};
  if(!track||!audio||!button||!label)return;
  audio.src=track;audio.loop=true;setVolume(volume);
  audio.addEventListener('play',update);
  audio.addEventListener('pause',update);
  audio.addEventListener('error',()=>{failed=true;button.hidden=true;clearFade();});
  button.addEventListener('click',()=>{
    if(failed)return;
    enabled=audio.paused||!enabled;
    try{localStorage.setItem('pru-welcome-muted',enabled?'0':'1');}catch{}
    if(enabled)void play();else pause(true);
    update();
  });
  function gesture(event){
    if(event.target===button||button.contains(event.target))return;
    if(enabled&&allowed()&&audio.paused)void play();
  }
  document.addEventListener('click',gesture,true);
  document.addEventListener('keydown',gesture,true);
  update();void play();
})();
