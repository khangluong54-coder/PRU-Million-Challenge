const assert=require('node:assert/strict');
const E=require('../engine.js');
const bank=require('../questions.json');
const qs=E.makeProgressiveRound(bank,()=>0.5);
const n=qs.length;
const round=()=>E.startRound(qs,0);
const chooseCorrect=(r,t)=>{assert(E.choose(r,r.questions[r.index].correct,t));return E.evaluate(r,t);};
const answerWrong=(r,t)=>{let letter=E.LETTERS.find(l=>l!==r.questions[r.index].correct&&!r.excluded.includes(l));assert(letter);assert(E.choose(r,letter,t));return E.evaluate(r,t);};
const answerAndNext=(r,t)=>{let x=chooseCorrect(r,t);assert.equal(x.outcome,'correct');if(r.index<n-1){assert(E.advance(r,t));}else{E.advance(r,t);}return x;};

// All five features can be used, independently, once per round.
let r=round();
assert.deepEqual(E.HELPS.map(id=>r.usedHelps[id]),[false,false,false,false,false]);
assert.equal(E.useHelp(r,'double',100).points,200);
assert.equal(E.useHelp(r,'double',101),null);
assert.equal(E.useHelp(r,'time',5000).seconds,10);
assert.equal(r.deadline,40000);
assert.equal(E.remainingSeconds(r,5000),35);
assert.equal(E.useHelp(r,'time',5001),null);
assert.equal(E.useHelp(r,'fifty',5000,()=>0).excluded.length,2);
assert(!r.excluded.includes(qs[0].correct));
assert(!E.choose(r,r.excluded[0],5000));
assert.equal(E.useHelp(r,'fifty',5000),null);
assert(E.useHelp(r,'retry',5000));
assert.equal(E.useHelp(r,'retry',5000),null);
const tryAgain=answerWrong(r,5001);
assert.equal(tryAgain.outcome,'retry');assert(!('correct' in tryAgain));assert.equal(r.phase,'question');
assert.equal(r.score,0);assert.equal(r.correctCount,0);assert.equal(r.deadline,40000);assert.equal(r.currentChoice,null);
assert(!E.choose(r,tryAgain.rejected,5002));
assert.equal(chooseCorrect(r,5002).gained,200);assert.equal(r.score,200);
assert.equal(r.bonusPoints,100);assert.equal(r.correctCount,1);
assert.equal(E.useHelp(r,'skip',5003),null); // only during question
assert(E.advance(r,10000));assert.equal(r.questionSeconds,30);assert.equal(r.deadline,40000);
assert(!r.doubleActive&&!r.retryActive);assert.equal(r.excluded.length,0);
assert(!E.canUseHelp(r,'double',10001));assert(!E.canUseHelp(r,'time',10001));
assert.equal(E.useHelp(r,'skip',10002).finished,false);assert.equal(r.index,2);assert.equal(r.score,200);
assert.equal(r.correctCount,1);assert.equal(r.skippedCount,1);
assert.equal(E.useHelp(r,'skip',10003),null);assert(E.HELPS.every(x=>r.usedHelps[x]));
assert.equal(chooseCorrect(r,10004).gained,100);assert.equal(r.score,300);
assert(E.cashOut(r));assert.equal(r.score,300);assert.equal(r.correctCount,2);
assert(E.HELPS.every(id=>!round().usedHelps[id]));

// Score must remain additive, including skip and bonuses.
r=round();let largest=0;
for(let i=0;i<n;i++)largest=Math.max(largest,E.basePoints(r,i));
let doubled=false;
for(let i=0;i<n;i++){
  if(!doubled&&E.basePoints(r)===largest){E.useHelp(r,'double',r.deadline-2);doubled=true;}
  answerAndNext(r,r.deadline-1);
}
assert.equal(r.score,15000+largest);assert.equal(r.score,16400);assert.equal(E.rewardFor(r.score).tier,'Diamond');
assert.equal(r.correctCount,n);assert.equal(r.outcome,'completed');

// Skipped final question locks in the true earned score, not nominal cumulative total.
r=round();for(let i=0;i<n-1;i++)answerAndNext(r,r.deadline-5);
const before=r.score;
assert.equal(E.useHelp(r,'skip',r.deadline-1).finished,true);
assert.equal(r.phase,'finished');assert.equal(r.outcome,'completed');assert.equal(r.score,before);
assert.equal(r.correctCount,n-1);assert.equal(r.skippedCount,1);

// Expiry, selecting before filtering, filter after retry.
r=round();assert.equal(E.useHelp(r,'time',r.deadline),null);assert(!r.usedHelps.time);
const filterWrong=E.LETTERS.filter(l=>l!==qs[0].correct);
r=round();E.choose(r,filterWrong[0],1);E.useHelp(r,'fifty',2,()=>.99999);
assert(r.excluded.includes(filterWrong[0]));assert.equal(r.currentChoice,null);
assert.equal(E.evaluate(r,3),null);
r=round();E.useHelp(r,'retry',100);let fail1=answerWrong(r,200);
assert.equal(fail1.outcome,'retry');
let fifty=E.useHelp(r,'fifty',300,()=>0);
assert.equal(fifty.excluded.length,2);assert(fifty.excluded.includes(fail1.rejected));assert(!fifty.excluded.includes(qs[0].correct));
assert.equal(chooseCorrect(r,400).outcome,'correct');

// Retry does not protect timeouts, second wrong, or exiting. Failure loses bonus too.
for(const ending of ['wrong','timeout','quit']){
 r=round();E.useHelp(r,'double',1);answerAndNext(r,2);assert.equal(r.score,200);
 E.useHelp(r,'retry',3);assert.equal(answerWrong(r,4).outcome,'retry');
 if(ending==='wrong')assert.equal(answerWrong(r,5).outcome,'wrong');
 if(ending==='timeout')assert.equal(E.evaluate(r,r.deadline).outcome,'timeout');
 if(ending==='quit')assert(E.quit(r));
 assert.equal(r.score,0);assert.equal(r.lostScore,200);assert.equal(r.correctCount,1);
}
r=round();E.useHelp(r,'retry',1);assert.equal(E.evaluate(r,r.deadline).outcome,'timeout');
r=round();E.useHelp(r,'retry',1);assert.equal(chooseCorrect(r,2).outcome,'correct');assert(E.advance(r,100));assert(!E.canUseHelp(r,'retry',101));assert.equal(answerWrong(r,102).outcome,'wrong');
console.log('PASS five single-use lifelines: additive 2×, exact +10s, filter, retry without revealing correct answer, skip, combo, deadline, finish, cashout, loss and reset.');
