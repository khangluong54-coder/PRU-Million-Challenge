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
  const CONFIG = Object.freeze({ questionsPerGame: 15, secondsPerQuestion: 30, pointsPerCorrect: 100 });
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
    return {questions, index:0, score:0, correctCount:0, currentChoice:null, phase:'question', outcome:null, deadline:now + CONFIG.secondsPerQuestion*1000};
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
      round.phase='feedback'; round.outcome='timeout'; return {outcome:'timeout',correct:q.correct};
    }
    if (!round.currentChoice) return null;
    round.phase='feedback';
    if (round.currentChoice===q.correct) {round.score+=CONFIG.pointsPerCorrect;round.correctCount++;round.outcome='correct';}
    else round.outcome='wrong';
    return {outcome:round.outcome,correct:q.correct};
  }
  function advance(round, now = Date.now()) {
    if (round.phase !== 'feedback') return false;
    if (round.outcome!=='correct' || round.index+1>=round.questions.length) {
      round.phase='finished';
      if(round.outcome==='correct')round.outcome='completed';
      return false;
    }
    round.index++; round.currentChoice=null; round.outcome=null; round.phase='question'; round.deadline=now+CONFIG.secondsPerQuestion*1000;
    return true;
  }
  return {LEVELS,LETTERS,CONFIG,validateBank,shuffle,makeProgressiveRound,startRound,remainingSeconds,choose,evaluate,advance};
});
