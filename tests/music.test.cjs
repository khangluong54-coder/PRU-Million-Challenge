const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../music.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert(!/id="music-toggle"|id="music-label"/.test(html));
assert.match(html,/<audio[^>]*\bautoplay\b[^>]*\bloop\b/);
const events={},tracks={};
let blocked=true;
for(const name of ['welcome','correct','victory','lose']){
  tracks[name]={dataset:{track:'assets/audio/'+name+'.mp3'},paused:true,loop:false,volume:1,currentTime:0,calls:0,events:{},
    play(){this.calls++;if(name==='welcome'&&blocked){blocked=false;return Promise.reject(Error('autoplay blocked'));}this.paused=false;return Promise.resolve();},
    pause(){this.paused=true;},addEventListener(n,cb){this.events[n]=cb;}
  };
}
const document={getElementById:id=>tracks[id.replace('-music','')],addEventListener(n,cb){events[n]=cb;},hidden:false};
const window={addEventListener(){}};
vm.runInNewContext(code,{window,document,Promise});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const music=window.PruMusic,bg=tracks.welcome,correct=tracks.correct,victory=tracks.victory,lose=tracks.lose;
 await tick();assert(bg.paused);assert(bg.loop);assert.equal(bg.calls,1);
 events.click();await tick();assert(!bg.paused);
 bg.currentTime=67;music.setScreen('game');music.setScreen('rules');assert.equal(bg.currentTime,67);
 music.playCorrect();await tick();assert(!bg.paused&&!correct.paused);assert.equal(bg.volume,.12);
 correct.paused=true;correct.events.ended();assert.equal(bg.volume,.32);
 music.playCorrect();await tick();music.playOutcome('lose');await tick();
 assert(bg.paused&&correct.paused&&victory.paused&&!lose.paused);assert.equal(lose.calls,1);
 music.setScreen('result');music.playOutcome('lose');await tick();assert.equal(lose.calls,1);
 music.reset();await tick();assert(!bg.paused&&lose.paused);
 music.playOutcome('victory');await tick();assert(!victory.paused&&bg.paused&&lose.paused);
 music.setScreen('result');await tick();assert.equal(victory.calls,1);
 music.setScreen('home');await tick();assert(victory.paused&&!bg.paused);
 music.playOutcome('victory');await tick();victory.paused=true;victory.events.ended();await tick();assert(!bg.paused);
 console.log('PASS autoplay fallback, continuous background, correct cue with ducking, terminal music without overlap, reset and no duplicate plays.');
})().catch(e=>{console.error(e);process.exitCode=1;});
