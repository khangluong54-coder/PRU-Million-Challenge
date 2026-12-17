const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'), path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../music.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert(!/id="music-toggle"|id="music-label"/.test(html),'No sound toggle in HTML');
assert.match(html,/<audio[^>]*\bautoplay\b[^>]*\bloop\b/);
function create(track,block=true){
  const events={},windowEvents={};let calls=0,pauses=0,srcWrites=0;
  const audio={dataset:{track},volume:1,paused:true,loop:false,currentTime:0,
    set src(val){this._src=val;srcWrites++;},
    get src(){return this._src;},
    play(){calls++;if(block&&calls===1)return Promise.reject(Error('autoplay blocked'));this.paused=false;return Promise.resolve();},
    pause(){pauses++;this.paused=true;}
  };
  const window={addEventListener(n,cb){windowEvents[n]=cb;}};
  const document={getElementById:id=>id==='welcome-music'?audio:null,addEventListener(n,cb){events[n]=cb;},hidden:false};
  // Old stored mute preference must not affect the new always-on policy.
  const localStorage={getItem:()=> '1'};
  vm.runInNewContext(code,{window,document,localStorage,Promise});
  return {audio,window,document,events,windowEvents,calls:()=>calls,pauses:()=>pauses,srcWrites:()=>srcWrites};
}
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
  const silent=create(''); await tick(); silent.window.PruMusic.setScreen('game');
  assert.equal(silent.calls(),0);
  const a=create('assets/audio/welcome.mp3');await tick();
  assert.equal(a.calls(),1);assert(a.audio.paused);assert(a.audio.loop);assert.equal(a.audio.volume,.32);
  a.events.click({target:{id:'home-start'}});a.window.PruMusic.setScreen('game');await tick();assert(!a.audio.paused);
  a.audio.currentTime=67;
  for(const screen of ['game','game','result','home','rules','game']) {
    a.window.PruMusic.setScreen(screen);a.events.click({target:{}});
    await tick();assert(!a.audio.paused);assert.equal(a.audio.currentTime,67);
  }
  assert.equal(a.calls(),2);assert.equal(a.pauses(),0);assert.equal(a.srcWrites(),1);
  a.audio.paused=true;a.document.hidden=false;a.events.visibilitychange();await tick();assert(!a.audio.paused);
  const b=create('assets/audio/welcome.mp3',false);await tick();assert(!b.audio.paused);assert.equal(b.calls(),1);
  console.log('PASS continuous music: no toggle, autoplay fallback, all screens, repeat and replay without pausing/seeking/reloading, resume after background interruption.');
})().catch(e=>{console.error(e);process.exitCode=1;});
