const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../music.js'),'utf8');
function create(track,block=true){
 const events={},audioEvents={},buttonEvents={};let calls=0;let muted='0';
 const audio={dataset:{track},volume:1,paused:true,loop:false,play(){calls++;if(block&&calls===1)return Promise.reject(Error('autoplay blocked'));this.paused=false;audioEvents.play?.();return Promise.resolve();},pause(){this.paused=true;audioEvents.pause?.();},addEventListener(name,cb){audioEvents[name]=cb;}};
 const button={hidden:true,attributes:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(n,cb){buttonEvents[n]=cb;},contains(){return false;}};
 const label={textContent:''};const window={};const els={'welcome-music':audio,'music-toggle':button,'music-label':label};
 const document={getElementById:id=>els[id],addEventListener(n,cb){events[n]=cb;}};
 const localStorage={getItem(){return muted;},setItem(k,v){muted=v;}};
 vm.runInNewContext(code,{window,document,localStorage,setInterval,clearInterval});
 return {audio,button,label,window,events,buttonEvents,calls:()=>calls,muted:()=>muted};
}
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const silent=create('');await tick();assert(silent.button.hidden);assert.equal(silent.calls(),0);silent.window.PruMusic.setScreen('game');
 const a=create('assets/audio/welcome.mp3');await tick();assert.equal(a.calls(),1);assert(!a.button.hidden);assert(a.audio.paused);assert(a.audio.loop);
 a.events.click({target:{}});await tick();assert(!a.audio.paused);assert.equal(a.label.textContent,'Tắt nhạc');assert.equal(a.button.attributes['aria-pressed'],'true');
 await new Promise(r=>setTimeout(r,450));assert.equal(a.audio.volume,.32);
 a.buttonEvents.click();await tick();assert(a.audio.paused);assert.equal(a.muted(),'1');
 a.events.click({target:{}});await tick();assert(a.audio.paused);a.buttonEvents.click();await tick();assert(!a.audio.paused);assert.equal(a.muted(),'0');
 a.window.PruMusic.setScreen('game');await new Promise(r=>setTimeout(r,350));assert(a.audio.paused);assert(a.button.hidden);
 a.window.PruMusic.setScreen('home');await tick();assert(!a.audio.paused);assert(!a.button.hidden);
 console.log('PASS music controller: no-file mode, autoplay rejection, first interaction, user mute preference, fade in/out, re-enter home (simulated media).');
})().catch(e=>{console.error(e);process.exit(1)});
