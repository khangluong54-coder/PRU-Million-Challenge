const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');const path=require('node:path');
const root=path.resolve(__dirname,'..');const E=require(root+'/engine.js');const Q=require(root+'/assets/qr.js');const bank=require(root+'/questions.json');let now=1000, timer=null;
class Element{constructor(id='',tag='DIV',classes=''){this.id=id;this.tagName=tag;this.attributes={};this.events={};this.dataset={};this.children=[];this.hidden=false;this.disabled=false;this.textContent='';this.open=false;this.classSet=new Set(classes.split(' ').filter(Boolean));this.classList={toggle:(k,on)=>{if(on??!this.classSet.has(k))this.classSet.add(k);else this.classSet.delete(k);},add:k=>this.classSet.add(k),remove:k=>this.classSet.delete(k),contains:k=>this.classSet.has(k)};this.style={setProperty:()=>{}};}setAttribute(k,v){this.attributes[k]=v;}removeAttribute(k){delete this.attributes[k];delete this[k];}addEventListener(k,c){this.events[k]=c;}focus(){}replaceChildren(){this.children=[];}append(...x){this.children.push(...x);}querySelector(q){return q==='h1'?els[this.id==='home'?'home-title':this.id==='rules'?'rules-title':this.id==='difficulty'?'difficulty-title':this.id==='game'?'question-title':'result-title']:null;}click(){if(!this.disabled&&this.events.click)this.events.click();}showModal(){this.open=true;}close(){this.open=false;}getContext(){return {fillRect(){}};}}
const html=fs.readFileSync(root+'/index.html','utf8');const els={};for(const match of html.matchAll(/<([a-z0-9]+)[^>]*\bid="([^"]+)"[^>]*>/gi)){els[match[2]]=new Element(match[2],match[1].toUpperCase());}
const screens=['home','rules','game','result'].map(id=>els[id]);const levels=['Easy','Medium','Hard'].map(l=>{const b=new Element('', 'BUTTON','level-card');b.dataset.level=l;return b;});
const DateMock=class extends Date{static now(){return now;}};
const document={getElementById:id=>els[id],querySelectorAll:s=>s==='.screen'?screens:s==='.level-card'?levels:[],createElement:tag=>new Element('',tag.toUpperCase()),addEventListener(){},body:new Element('body')};
const window={PruEngine:{...E,startRound:(qs)=>E.startRound(qs,now),choose:(r,l)=>E.choose(r,l,now),evaluate:r=>E.evaluate(r,now),remainingSeconds:r=>E.remainingSeconds(r,now),advance:r=>E.advance(r,now)},PruQR:Q,__PRU_QUESTIONS__:bank,scrollTo(){},confirm(){return true;}};
vm.runInNewContext(fs.readFileSync(root+'/game.js','utf8'),{window,document,location:{protocol:'file:'},URL,Intl,Date:DateMock,console,setInterval:fn=>{timer=fn;return 1;},clearInterval:()=>{timer=null;}});

const click=id=>els[id].click(), val=id=>els[id].textContent;
const expected=['Siêu dễ','Dễ','Trung bình','Khó','Siêu khó'].flatMap((l,i)=>Array([5,15,15,8,8][i]).fill(l));
const ladder=E.makeScoreLadder(E.makeProgressiveRound(bank));
const N=bank.length;
const format=n=>new Intl.NumberFormat('vi-VN').format(n);
const solve=(correct=true)=>{
 const q=bank.find(q=>q.question===val('question-title'));assert(q);
 const letter=correct?q.correct:E.LETTERS.find(l=>l!==q.correct);
 els['answer-grid'].children[E.LETTERS.indexOf(letter)].click();
 click('commit');
}
assert.equal(els['home-start'].disabled,false);assert(!els.difficulty);
click('home-rules');assert(!els.rules.hidden);click('rules-start');
assert(!els.game.hidden);assert.equal(val('game-level'),'Siêu dễ');assert.equal(els['answer-grid'].children.length,4);
solve();assert(!els['risk-panel'].hidden);assert(els['question-area'].hidden);assert(els.timer.hidden);
assert.equal(val('risk-current-score'),'100');assert.equal(val('risk-next-score'),'200 điểm');assert.match(val('risk-stop-reward'),/Chưa đạt/);
assert.equal(timer,null);
now+=120000;click('commit');assert(!els['risk-panel'].hidden);
click('risk-continue');click('risk-continue');assert.equal(val('timer-number'),'30');assert.equal(val('question-counter'),'Câu 2/51');
for(let n=1;n<5;n++){solve();if(n<4)click('risk-continue');}
assert.equal(val('risk-current-score'),'500');assert.match(val('risk-stop-reward'),/Bronze/);assert.equal(els['risk-stop-badge'].src,'assets/badges/badge-bronze.png');assert(!els['risk-stop-badge'].hidden);assert(document.body.classList.contains('decision-state'));
click('risk-stop');assert(!els.result.hidden);assert.equal(val('result-score'),'500');assert.match(val('result-reward-tier'),/Bronze/);assert.equal(els['result-badge'].src,'assets/badges/badge-bronze.png');assert(!els['result-badge'].hidden);assert(!document.body.classList.contains('decision-state'));
click('play-again');assert.equal(val('score'),'0');
solve();click('risk-continue');solve(false);assert.equal(val('score'),'0');assert.match(val('feedback'),/mất toàn bộ điểm/);click('commit');
assert.equal(val('result-score'),'0');assert.match(val('result-loss'),/100/);assert(els['result-reward'].hidden);assert(els['result-badge'].hidden);
click('play-again');solve();click('risk-continue');now+=31000;timer();assert.match(val('feedback'),/Hết giờ/);click('commit');assert.equal(val('result-score'),'0');assert.match(val('result-loss'),/100/);
click('play-again');solve();click('quit-game');assert(els['exit-dialog'].open);click('exit-confirm');assert.equal(val('result-score'),'100');
click('play-again');solve();click('risk-continue');click('quit-game');click('exit-confirm');assert.equal(val('result-score'),'0');
click('play-again');
for(let n=0;n<N;n++){
 assert.equal(val('game-level'),expected[n]);assert.equal(val('question-counter'),`Câu ${n+1}/51`);solve();
 if(n<N-1){assert.equal(val('risk-current-score'),format(ladder[n]));assert.equal(timer,null);click('risk-continue');}
 else{assert.equal(val('score'),'15.000');assert(els['risk-panel'].hidden);click('commit');}
}
assert(!els.result.hidden);assert.equal(val('result-score'),'15.000');assert.match(val('result-reward-tier'),/Diamond/);assert.equal(els['result-badge'].src,'assets/badges/badge-diamond.png');assert(!els['result-badge'].hidden);
assert.equal(val('result-count'),'51/51 câu trả lời đúng');
click('result-home');assert(!els.home.hidden);
click('home-start');solve();click('risk-continue');click('quit-game');assert(els['exit-dialog'].open);now+=31000;timer();assert(!els['exit-dialog'].open);click('commit');assert.equal(val('result-score'),'0');
console.log('PASS simulated UI: 4 screens, timed questions, unlimited decision, score preservation, total loss, 51-question completion, exit, replay, timeout while exiting, no duplicate continue.');
