const assert=require('node:assert/strict');
const E=require('../engine.js');
const Q=require('../assets/qr.js');
const bank=require('../questions.json');
assert.equal(bank.length,50);
assert(E.validateBank(bank));
assert.deepEqual(E.LEVELS.map(l=>bank.filter(q=>q.difficulty===l).length),[17,17,16]);
for(const level of E.LEVELS){
  const qs=E.makeRound(bank,level,15,()=>0.314);
  assert(qs.every(q=>q.difficulty===level));assert.equal(qs.length,15);assert.equal(new Set(qs.map(q=>q.id)).size,15);
  const r=E.startRound(qs,level,0);assert.equal(E.remainingSeconds(r,0),30);assert.equal(E.remainingSeconds(r,29001),1);
  for(let n=0;n<15;n++){
    assert(E.choose(r,qs[n].correct,r.deadline-1));
    assert.equal(E.evaluate(r,r.deadline-1).outcome,'correct');
    assert.equal(E.evaluate(r,r.deadline-1),null);
    assert.equal(r.score,(n+1)*100);
    assert.equal(E.advance(r,r.deadline-1),n<14);
  }
  assert.equal(r.phase,'finished');assert.equal(r.outcome,'completed');assert.equal(r.score,1500);
  const wrong=E.startRound(qs,level,0);assert(E.choose(wrong,E.LETTERS.find(l=>l!==qs[0].correct),100));assert.equal(E.evaluate(wrong,100).outcome,'wrong');assert(!E.advance(wrong,101));assert.equal(wrong.correctCount,0);
  const timeout=E.startRound(qs,level,0);assert(!E.choose(timeout,'A',30000));assert.equal(E.evaluate(timeout,30000).outcome,'timeout');assert(!E.advance(timeout));assert.equal(timeout.phase,'finished');
}
assert.throws(()=>E.validateBank([bank[0],bank[0]]));
assert.equal(E.makeRound(bank.filter(q=>q.difficulty==='Easy').slice(0,3),'Easy').length,3);
const matrix=Q.makeMatrix('https://example.github.io/pru-quiz/');assert.equal(matrix.length,37);assert(matrix.every(r=>r.length===37&&r.every(v=>typeof v==='boolean')));assert.throws(()=>Q.makeMatrix('x'.repeat(107)));
console.log('PASS: 50 records, all 3 levels, no duplicates, scoring, complete round, incorrect answer, timeout, smaller bank, QR capacity.');
