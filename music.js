/* Continuous background music with event-driven cues. No toggle; autoplay fallback. */
(function () {
  'use strict';
  const tracks = Object.fromEntries(['welcome','correct','victory','lose'].map(name => [name,document.getElementById(name+'-music')]));
  const bg = tracks.welcome, cue = tracks.correct;
  const pending = new WeakMap();
  let mode = 'welcome', outcome = null;
  const baseVolume = 0.32, duckVolume = 0.12;
  function volume(audio, value) { if(audio) try { audio.volume=value; } catch {} }
  function stop(audio, rewind=true) {
    if(!audio) return;
    try { audio.pause(); if(rewind) audio.currentTime=0; } catch {}
    pending.delete(audio);
  }
  function play(audio, fromGesture=false) {
    if(!audio || !audio.dataset.track || !audio.paused || (pending.has(audio)&&!fromGesture))return;
    const token = {};
    pending.set(audio,token);
    try {
      Promise.resolve(audio.play()).catch(()=>{
        // Autoplay can be blocked; retry on the next real interaction.
        if(audio===cue && pending.get(audio)===token) {
          volume(bg,baseVolume);
        }
      }).finally(()=>{if(pending.get(audio)===token)pending.delete(audio);});
    } catch {
      if(pending.get(audio)===token)pending.delete(audio);
      if(audio===cue){cueActive=false;volume(bg,baseVolume);}
    }
  }
  function ensurePlaying(fromGesture=false){play(tracks[mode],fromGesture);}
  for(const [name,audio] of Object.entries(tracks)){
    if(!audio)continue;
    audio.loop=name==='welcome';
    volume(audio,name==='welcome'?baseVolume:name==='correct'?0.78:0.65);
    if(audio.dataset.track)audio.src=audio.dataset.track;
  }
  function endCue(){
    volume(bg,baseVolume);
  }
  cue?.addEventListener('ended',endCue);
  cue?.addEventListener('error',endCue);
  for(const name of ['victory','lose']){
    tracks[name]?.addEventListener('ended',()=>{
      if(mode===name){mode='welcome';ensurePlaying();}
    });
    tracks[name]?.addEventListener('error',()=>{
      if(mode===name){mode='welcome';ensurePlaying();}
    });
  }
  function reset(){
    outcome=null;
    for(const name of ['correct','victory','lose'])stop(tracks[name]);
    endCue();mode='welcome';ensurePlaying();
  }
  function playCorrect(){
    if(outcome || !cue || !cue.dataset.track)return;
    stop(cue);volume(bg,duckVolume);
    play(cue,true);
  }
  function playOutcome(name){
    if(!['victory','lose'].includes(name)||outcome===name)return;
    outcome=name;
    stop(cue);endCue();
    stop(tracks[name==='victory'?'lose':'victory']);
    stop(bg,false);mode=name;
    stop(tracks[name]);ensurePlaying(true);
  }
  window.PruMusic={
    setScreen(screen){if(screen==='home'&&outcome)reset();else ensurePlaying();},
    reset,playCorrect,playOutcome
  };
  const onGesture=()=>ensurePlaying(true);
  document.addEventListener('click',onGesture,true);
  document.addEventListener('keydown',onGesture,true);
  document.addEventListener('touchend',onGesture,true);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)ensurePlaying();});
  window.addEventListener('pageshow',()=>ensurePlaying());
  ensurePlaying();
})();
