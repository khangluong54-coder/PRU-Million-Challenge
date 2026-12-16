/* PRU QUIZ game engine: no dependencies, usable in a browser or Node.js. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PruEngine = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const LEVELS = Object.freeze(['VeryEasy', 'Easy', 'Medium', 'Hard', 'VeryHard']);
  const LEGACY_LEVELS = Object.freeze(['Easy','Medium','Hard']);
  const LETTERS = Object.freeze(['A', 'B', 'C', 'D']);
  // Total points reached at each successful question, not points added each time.
  const SCORE_LADDER = Object.freeze([100,300,500,700,1000,1500,2000,2500,3000,4000,6000,8000,10000,12000,15000]);
  const REWARDS = Object.freeze([
    Object.freeze({min:500, tier:'Bronze', gift:'Sticker Prudential'}),
    Object.freeze({min:1500, tier:'Silver', gift:'Bút và sổ tay'}),
    Object.freeze({min:3000, tier:'Gold', gift:'Túi Tote'}),
    Object.freeze({min:8000, tier:'Platinum', gift:'Bình giữ nhiệt'}),
    Object.freeze({min:15000, tier:'Diamond', gift:'Bộ quà tặng cao cấp'})
  ]);
  const CONFIG = Object.freeze({ questionsPerGame: 15, secondsPerQuestion: 30 });
  function rewardFor(score) {
    return [...REWARDS].reverse().find(reward=>score>=reward.min)||null;
  }
  function validateBank(bank) {
    if (!Array.isArray(bank)) throw Error('Dữ liệu câu hỏi không hợp lệ.');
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
    /* Old 3-level banks remain usable; 5-level banks use three questions per stage. */
    const stages = bank.some(q=>q.difficulty==='VeryEasy'||q.difficulty==='VeryHard') ? LEVELS : LEGACY_LEVELS;
    const perStage = CONFIG.questionsPerGame / stages.length;
    return stages.flatMap(level => {
      const eligible=bank.filter(q=>q.difficulty===level);
      if(eligible.length<perStage)throw Error('Chưa đủ câu hỏi tại mức '+level+' (cần ít nhất '+perStage+').');
      return shuffle(eligible,random).slice(0,perStage);
    });
  }
  function startRound(questions, now = Date.now()) {
    if (!questions.length) throw Error('Không thể bắt đầu lượt chơi trống.');
    return {questions, index:0, score:0, lostScore:0, correctCount:0, currentChoice:null, phase:'question', outcome:null, deadline:now + CONFIG.secondsPerQuestion*1000};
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
      round.score=SCORE_LADDER[round.index]; round.correctCount++; round.outcome='correct';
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
  return {LEVELS,LETTERS,CONFIG,SCORE_LADDER,REWARDS,rewardFor,validateBank,shuffle,makeProgressiveRound,startRound,remainingSeconds,choose,evaluate,advance,cashOut,quit};
});
