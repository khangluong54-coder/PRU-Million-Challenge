const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');const path=require('node:path');
const root=path.resolve(__dirname,'..');const E=require(root+'/engine.js');const Q=require(root+'/assets/qr.js');const bank=require(root+'/questions.json');let now=1000, timer=null;
class Element{constructor(id='',tag='DIV',classes=''){this.id=id;this.tagName=tag;this.attributes={};this.events={};this.dataset={};this.children=[];this.hidden=false;this.disabled=false;this.textContent='';this.open=false;this.classSet=new Set(classes.split(' ').filter(Boolean));this.classList={toggle:(k,on)=>{if(on??!this.classSet.has(k))this.classSet.add(k);else this.classSet.delete(k);},add:k=>this.classSet.add(k),remove:k=>this.classSet.delete(k),contains:k=>this.classSet.has(k)};this.style={setProperty:()=>{}};}setAttribute(k,v){this.attributes[k]=v;}removeAttribute(k){delete this.attributes[k];delete this[k];}addEventListener(k,c){this.events[k]=c;}focus(){}replaceChildren(){this.children=[];}append(...x){this.children.push(...x);}querySelector(q){return q==='h1'?els[this.id==='home'?'home-title':this.id==='rules'?'rules-title':this.id==='difficulty'?'difficulty-title':this.id==='game'?'question-title':'result-title']:null;}click(){if(!this.disabled&&this.events.click)this.events.click();}showModal(){this.open=true;}close(){this.open=false;}getContext(){return {fillRect(){}};}}
const html=fs.readFileSync(root+'/index.html','utf8');const els={};for(const match of html.matchAll(/<([a-z0-9]+)[^>]*\bid="([^"]+)"[^>]*>/gi)){els[match[2]]=new Element(match[2],match[1].toUpperCase());}
const screens=['home','rules','game','result'].map(id=>els[id]);const levels=['Easy','Medium','Hard'].map(l=>{const b=new Element('', 'BUTTON','level-card');b.dataset.level=l;return b;});
const DateMock=class extends Date{static now(){return now;}};
const document={getElementById:id=>els[id],querySelectorAll:s=>s==='.screen'?screens:s==='.level-card'?levels:[],createElement:tag=>new Element('',tag.toUpperCase()),addEventListener(){},body:new Element('body')};
const audioEvents=[];
const window={PruMusic:{setScreen(){},reset(){audioEvents.push('reset');},playCorrect(){audioEvents.push('correct');},playOutcome(v){audioEvents.push(v);}},PruEngine:{...E,startRound:(qs)=>E.startRound(qs,now),choose:(r,l)=>E.choose(r,l,now),evaluate:r=>E.evaluate(r,now),remainingSeconds:r=>E.remainingSeconds(r,now),advance:r=>E.advance(r,now),canUseHelp:(r,id)=>E.canUseHelp(r,id,now),useHelp:(r,id)=>E.useHelp(r,id,now,()=>0)},PruQR:Q,__PRU_QUESTIONS__:bank,scrollTo(){},confirm(){return true;}};
vm.runInNewContext(fs.readFileSync(root+'/game.js','utf8'),{window,document,location:{protocol:'file:'},URL,Intl,Date:DateMock,console,setInterval:fn=>{timer=fn;return 1;},clearInterval:()=>{timer=null;}});

const click=id=>els[id].click(), val=id=>els[id].textContent;
const expected=['Dễ','Trung bình','Khó'].flatMap((l,i)=>Array([5,20,5][i]).fill(l));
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
assert(!els.game.hidden);assert.equal(val('game-level'),'Dễ');assert.equal(els['answer-grid'].children.length,4);
solve();assert.equal(audioEvents.at(-1),'correct');assert(!els['risk-panel'].hidden);assert(els['question-area'].hidden);assert(els.timer.hidden);
assert.equal(val('risk-current-score'),'100');assert.equal(val('risk-next-score'),'200 điểm');assert.match(val('risk-stop-reward'),/Chưa đạt/);
assert.equal(timer,null);
now+=120000;click('commit');assert(!els['risk-panel'].hidden);
click('risk-continue');click('risk-continue');assert.equal(val('timer-number'),'30');assert.equal(val('question-counter'),'Câu 2/30');
for(let n=1;n<5;n++){solve();if(n<4)click('risk-continue');}
assert.equal(val('risk-current-score'),'500');assert.match(val('risk-stop-reward'),/Bronze/);assert.equal(els['risk-stop-badge'].src,'assets/badges/badge-bronze.png');assert(!els['risk-stop-badge'].hidden);assert(document.body.classList.contains('decision-state'));
click('risk-stop');assert.equal(audioEvents.at(-1),'victory');assert(!els.result.hidden);assert.equal(val('result-score'),'500');assert.match(val('result-reward-tier'),/Bronze/);assert.equal(els['result-badge'].src,'assets/badges/badge-bronze.png');assert(!els['result-badge'].hidden);assert(!document.body.classList.contains('decision-state'));
click('play-again');assert.equal(val('score'),'0');
solve();click('risk-continue');solve(false);assert.equal(audioEvents.at(-1),'lose');assert.equal(val('score'),'0');assert.match(val('feedback'),/mất toàn bộ điểm/);click('commit');
assert.equal(val('result-score'),'0');assert.match(val('result-loss'),/100/);assert(els['result-reward'].hidden);assert(els['result-badge'].hidden);
click('play-again');solve();click('risk-continue');now+=31000;timer();assert.match(val('feedback'),/Hết giờ/);click('commit');assert.equal(val('result-score'),'0');assert.match(val('result-loss'),/100/);
click('play-again');solve();click('quit-game');assert(els['exit-dialog'].open);click('exit-confirm');assert.equal(val('result-score'),'100');
click('play-again');solve();click('risk-continue');click('quit-game');click('exit-confirm');assert.equal(val('result-score'),'0');
click('play-again');
for(let n=0;n<N;n++){
 assert.equal(val('game-level'),expected[n]);assert.equal(val('question-counter'),`Câu ${n+1}/30`);solve();
 if(n<N-1){assert.equal(val('risk-current-score'),format(ladder[n]));assert.equal(timer,null);click('risk-continue');}
 else{assert.equal(val('score'),'15.000');assert(els['risk-panel'].hidden);click('commit');}
}
assert(!els.result.hidden);assert.equal(val('result-score'),'15.000');assert.match(val('result-reward-tier'),/Diamond/);assert.equal(els['result-badge'].src,'assets/badges/badge-diamond.png');assert(!els['result-badge'].hidden);
assert.equal(val('result-count'),'30/30 câu trả lời đúng');assert.equal(audioEvents.at(-1),'victory');
click('result-home');assert(!els.home.hidden);
click('home-start');solve();click('risk-continue');click('quit-game');assert(els['exit-dialog'].open);now+=31000;timer();assert(!els['exit-dialog'].open);click('commit');assert.equal(val('result-score'),'0');
console.log('PASS simulated UI: 4 screens, timed questions, unlimited decision, score preservation, total loss, 30-question completion, exit, replay, timeout while exiting, no duplicate continue.');

// V1.5 UI: new buttons, state and engine integration.
click('play-again');
assert.equal(val('help-count'),'Còn 5/5');
click('help-double');assert.equal(val('help-double-state'),'Đang bật');
assert(els['help-double'].disabled);assert.match(val('help-note'),/200 điểm/);
click('help-time');assert.equal(val('timer-number'),'40');assert(els['help-time'].disabled);
click('help-fifty');assert.equal(els['answer-grid'].children.filter(x=>x.disabled).length,2);
assert.equal(val('help-count'),'Còn 2/5');
click('help-retry');assert(els['help-retry'].disabled);assert.equal(val('help-retry-state'),'Đang bật');
const q1=bank.find(q=>q.question===val('question-title'));
const wrong=els['answer-grid'].children.find(b=>!b.disabled&&b.dataset.letter!==q1.correct);
wrong.click();click('commit');assert.match(val('feedback'),/Chưa chính xác.*một lần/);
assert(!els['question-area'].hidden);assert(els['risk-panel'].hidden);assert.equal(val('score'),'0');
assert(wrong.disabled);assert(els['commit'].disabled);assert(timer);
solve();assert.match(val('risk-success'),/200 điểm.*nhân đôi/);assert.equal(val('risk-next-score'),'300 điểm');
click('risk-continue');assert.equal(val('help-double-state'),'Đã dùng');assert.equal(val('timer-number'),'30');
click('help-skip');assert.equal(val('question-counter'),'Câu 3/30');assert.equal(val('score'),'200');assert.equal(val('help-count'),'Còn 0/5');
assert(E.HELPS.every(id=>els['help-'+id].disabled));
solve();assert.equal(val('risk-current-score'),'300');click('risk-stop');
assert.match(val('result-count'),/2\/30.*Bỏ qua 1 câu.*Thưởng 100 điểm/);
assert.equal(val('result-score'),'300');
click('play-again');assert.equal(val('help-count'),'Còn 5/5');assert(E.HELPS.every(id=>!els['help-'+id].disabled));
click('help-retry');solve(false);now+=31000;timer();assert.match(val('feedback'),/Hết giờ/);click('commit');assert.equal(val('result-score'),'0');
console.log('PASS UI: 5 lifeline buttons, one-time disabled states, exact timer, retry, skip, additive risk prediction, reset after replay.');
