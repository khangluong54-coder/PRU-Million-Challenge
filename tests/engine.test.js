const assert=require('node:assert/strict');
const E=require('../engine.js');
const Q=require('../assets/qr.js');
const bank=require('../questions.json');
const ladder=E.makeScoreLadder(E.makeProgressiveRound(bank));
const N=bank.length;
const counts=[5,15,15,8,8];
assert.equal(bank.length,51);
assert(E.validateBank(bank));
assert.deepEqual(E.LEVELS.map(l=>bank.filter(q=>q.difficulty===l).length),[5,15,15,8,8]);
// Source order and answer letters reproduce the bold choices in the three Word documents.
const expectedKeys={
  warmup:'B C D A C',
  official:'D B C B A B B C A B B B A B A B C B A C C B B C B B B B B A',
  advanced:'B C B B B D C C D C C D B C C B'
};
for (const [group,key] of Object.entries(expectedKeys)){
  const rows=bank.filter(q=>q.sourceGroup===group);
  assert.equal(rows.map(q=>q.correct).join(' '),key);
  assert.deepEqual(rows.map(q=>q.sourceNumber),rows.map((q,i)=>i+1));
}
assert.equal(new Set(bank.map(q=>q.question)).size,51);
assert.equal(ladder.length,N);
assert(ladder.every((score,i)=>score>(ladder[i-1]||0)));
assert.deepEqual([4,19,34,42,50].map(i=>ladder[i]),[500,1500,3000,8000,15000]);
assert.equal(E.rewardFor(0),null);
assert.equal(E.rewardFor(499),null);
for(const [score,tier] of [[500,'Bronze'],[1499,'Bronze'],[1500,'Silver'],[3000,'Gold'],[8000,'Platinum'],[15000,'Diamond']]){
  assert.equal(E.rewardFor(score).tier,tier);
}
for(let attempt=0;attempt<10;attempt++){
  const qs=E.makeProgressiveRound(bank);
  assert.equal(qs.length,N);assert.equal(new Set(qs.map(q=>q.id)).size,N);
  assert.deepEqual(qs.map(q=>q.difficulty),E.LEVELS.flatMap((l,i)=>Array(counts[i]).fill(l)));
  const r=E.startRound(qs,0);
  assert.equal(E.remainingSeconds(r,0),30);
  assert.equal(E.remainingSeconds(r,29001),1);
  assert(!E.cashOut(r));assert(!E.advance(r,1));
  for(let n=0;n<N;n++){
    assert(E.choose(r,qs[n].correct,r.deadline-1));
    const result=E.evaluate(r,r.deadline-1);
    assert.equal(result.outcome,'correct');
    assert.equal(result.gained,ladder[n]-(ladder[n-1]||0));
    assert.equal(r.score,ladder[n]);
    assert.equal(E.evaluate(r,r.deadline-1),null);
    assert.equal(r.phase,n<N-1?'decision':'feedback');
    assert(!E.choose(r,'A',r.deadline-1));
    const now=r.deadline+120000; // untimed risk decision can last indefinitely
    assert.equal(E.advance(r,now),n<N-1);
    if(n<N-1)assert.equal(E.remainingSeconds(r,now),30);
    assert(!E.advance(r,now)); // duplicate continue does not skip next question
  }
  assert.equal(r.phase,'finished');assert.equal(r.outcome,'completed');assert.equal(r.score,15000);
  // Cash out at each question from 1 to 14, with points preserved.
  for(let stop=0;stop<N-1;stop++){
    const u=E.startRound(qs,0);
    for(let n=0;n<=stop;n++){
      E.choose(u,qs[n].correct,u.deadline-1);
      E.evaluate(u,u.deadline-1);
      if(n<stop)E.advance(u,u.deadline+100000);
    }
    assert(E.cashOut(u));assert.equal(u.outcome,'cashedOut');
    assert.equal(u.score,ladder[stop]);assert.equal(u.correctCount,stop+1);
    assert(!E.cashOut(u));assert(!E.advance(u));assert(!E.quit(u));
  }
  // Losing at each question wipes accumulated score, never correct-answer count.
  for(let fail=0;fail<N;fail++){
    for(const method of ['wrong','timeout','quit']){
      const u=E.startRound(qs,0);
      for(let n=0;n<fail;n++){
        E.choose(u,qs[n].correct,u.deadline-1);E.evaluate(u,u.deadline-1);E.advance(u,u.deadline+100000);
      }
      if(method==='quit')assert(E.quit(u));
      else{
        if(method==='wrong'){E.choose(u,E.LETTERS.find(l=>l!==qs[fail].correct),u.deadline-1);assert.equal(E.evaluate(u,u.deadline-1).outcome,'wrong');}
        else {assert(!E.choose(u,'A',u.deadline));assert.equal(E.evaluate(u,u.deadline).outcome,'timeout');}
        assert(!E.advance(u));
      }
      assert.equal(u.phase,'finished');assert.equal(u.outcome,method);
      assert.equal(u.score,0);assert.equal(u.lostScore,ladder[fail-1]||0);assert.equal(u.correctCount,fail);
      assert(!E.cashOut(u));
    }
  }
  const decisionExit=E.startRound(qs,0);
  E.choose(decisionExit,qs[0].correct,1);E.evaluate(decisionExit,1);
  E.quit(decisionExit);assert.equal(decisionExit.score,100);assert.equal(decisionExit.outcome,'cashedOut');
}
const legacy=bank.map(q=>({...q,difficulty:q.difficulty==='VeryEasy'?'Easy':q.difficulty==='VeryHard'?'Hard':q.difficulty}));
assert.deepEqual(E.makeProgressiveRound(legacy).map(q=>q.difficulty),['Easy','Medium','Hard'].flatMap(l=>Array(legacy.filter(q=>q.difficulty===l).length).fill(l)));
assert.throws(()=>E.validateBank([bank[0],bank[0]]));
assert.equal(E.makeProgressiveRound(bank.filter(q=>q.difficulty!=='VeryHard')).length,43);
assert.throws(()=>E.makeProgressiveRound([]));
let seed=20261217;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const seen=new Set();
for(let i=0;i<250;i++){
  const qs=E.makeProgressiveRound(bank,random);
  assert.equal(new Set(qs.map(q=>q.id)).size,N);
  qs.forEach(q=>seen.add(q.id));
}
assert.equal(seen.size,51);
const matrix=Q.makeMatrix('https://example.github.io/pru-quiz/');assert.equal(matrix.length,37);assert(matrix.every(r=>r.length===37&&r.every(v=>typeof v==='boolean')));assert.throws(()=>Q.makeMatrix('x'.repeat(107)));
console.log('PASS: score ladder, all reward thresholds, 50 cashout positions, wrong/timeout/quit at every question, no duplicate advance, full completion, independent decision time, 51 questions in five progressive stages, bank and QR.');
