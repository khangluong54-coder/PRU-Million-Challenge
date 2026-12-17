/* PRU QUIZ game engine: no dependencies, usable in a browser or Node.js. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PruEngine = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const LEVELS = Object.freeze(['VeryEasy', 'Easy', 'Medium', 'Hard', 'VeryHard']);
  const LETTERS = Object.freeze(['A', 'B', 'C', 'D']);
  // End-of-stage cumulative points; all existing reward thresholds are preserved.
  const STAGE_TARGETS = Object.freeze([500,1500,3000,8000,15000]);
  const REWARDS = Object.freeze([
    Object.freeze({min:500, tier:'Bronze', gift:'Sticker Prudential'}),
    Object.freeze({min:1500, tier:'Silver', gift:'Bút và sổ tay'}),
    Object.freeze({min:3000, tier:'Gold', gift:'Túi Tote'}),
    Object.freeze({min:8000, tier:'Platinum', gift:'Bình giữ nhiệt'}),
    Object.freeze({min:15000, tier:'Diamond', gift:'Bộ quà tặng cao cấp'})
  ]);
  const CONFIG = Object.freeze({ secondsPerQuestion: 30 });
  function rewardFor(score) {
    return [...REWARDS].reverse().find(reward=>score>=reward.min)||null;
  }
  function validateBank(bank) {
    if (!Array.isArray(bank) || !bank.length) throw Error('Dữ liệu câu hỏi không hợp lệ.');
    const ids = new Set();
    for (const q of bank) {
      if (!q || !Number.isInteger(q.id) || q.id < 1 || ids.has(q.id) || typeof q.question !== 'string' || !q.question.trim() || !Array.isArray(q.answers) || q.answers.length !== 4 || q.answers.some(a => typeof a !== 'string' || !a.trim()) || !LETTERS.includes(q.correct) || !LEVELS.includes(q.difficulty)) throw Error('Câu hỏi không hợp lệ hoặc trùng ID: ' + (q && q.id));
      ids.add(q.id);
    }
    return true;
  }
  function shuffle(items, random = Math.random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function makeProgressiveRound(bank, random = Math.random) {
    validateBank(bank);
    // Include every question exactly once; within a stage only, shuffle between plays.
    return LEVELS.flatMap(level=>shuffle(bank.filter(q=>q.difficulty===level),random));
  }
  function makeScoreLadder(questions) {
    const active=LEVELS.filter(level=>questions.some(q=>q.difficulty===level));
    let previous=0;
    const ladder=[];
    active.forEach((level,i)=>{
      const count=questions.filter(q=>q.difficulty===level).length;
      const target=i===active.length-1?15000:STAGE_TARGETS[LEVELS.indexOf(level)];
      const gap=target-previous;
      // Use tidy 50-point increments for the current bank; fall back to integers for larger banks.
      const unit=gap/count>=50?50:1;
      for(let j=1;j<=count;j++)ladder.push(j===count?target:previous+Math.round(gap*j/count/unit)*unit);
      previous=target;
    });
    return ladder;
  }
  function startRound(questions, now = Date.now()) {
    if (!questions.length) throw Error('Không thể bắt đầu lượt chơi trống.');
    return {questions, scoreLadder:makeScoreLadder(questions), index:0, score:0, lostScore:0, correctCount:0, currentChoice:null, phase:'question', outcome:null, deadline:now + CONFIG.secondsPerQuestion*1000};
  }
  function remainingSeconds(round, now = Date.now()) {
    return Math.max(0, Math.ceil((round.deadline-now)/1000));
  }
  function choose(round, choice, now = Date.now()) {
    if (round.phase !== 'question' || now >= round.deadline || !LETTERS.includes(choice)) return false;
    round.currentChoice=choice; return true;
  }
  function evaluate(round, now = Date.now()) {
    if (round.phase !== 'question') return null;
    const q=round.questions[round.index];
    if (now >= round.deadline) {
      round.phase='feedback'; round.outcome='timeout'; round.lostScore=round.score; round.score=0;
      return {outcome:'timeout',correct:q.correct};
    }
    if (!round.currentChoice) return null;
    round.phase='feedback';
    if (round.currentChoice===q.correct) {
      const previous=round.score;
      round.score=round.scoreLadder[round.index]; round.correctCount++; round.outcome='correct';
      if(round.index+1<round.questions.length) round.phase='decision';
      return {outcome:'correct', correct:q.correct, gained:round.score-previous};
    }
    round.outcome='wrong'; round.lostScore=round.score; round.score=0;
    return {outcome:round.outcome,correct:q.correct};
  }
  function advance(round, now = Date.now()) {
    // Only an explicit decision to risk the points can open the next question.
    if (round.phase==='decision' && round.outcome==='correct' && round.index+1<round.questions.length) {
      round.index++; round.currentChoice=null; round.outcome=null; round.phase='question';
      round.deadline=now+CONFIG.secondsPerQuestion*1000;
      return true;
    }
    if (round.phase==='feedback') {
      round.phase='finished';
      if(round.outcome==='correct')round.outcome='completed';
    }
    return false;
  }
  function cashOut(round) {
    if(round.phase!=='decision'||round.outcome!=='correct') return false;
    round.phase='finished'; round.outcome='cashedOut'; return true;
  }
  function quit(round) {
    if(round.phase==='decision') return cashOut(round);
    if(round.phase==='feedback'){advance(round);return true;}
    if(round.phase!=='question')return false;
    round.lostScore=round.score; round.score=0;
    round.phase='finished'; round.outcome='quit'; return true;
  }
  return {LEVELS,LETTERS,CONFIG,STAGE_TARGETS,REWARDS,rewardFor,validateBank,shuffle,makeProgressiveRound,makeScoreLadder,startRound,remainingSeconds,choose,evaluate,advance,cashOut,quit};
});
