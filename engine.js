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
  const CONFIG = Object.freeze({ secondsPerQuestion: 30, extraSeconds: 10 });
  const HELPS = Object.freeze(['double','time','fifty','retry','skip']);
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
  function basePoints(round, index = round.index) {
    if (!round || index < 0 || index >= round.scoreLadder.length) return 0;
    return round.scoreLadder[index] - (round.scoreLadder[index - 1] || 0);
  }
  function openQuestion(round, now) {
    round.currentChoice = null;
    round.outcome = null;
    round.phase = 'question';
    round.questionSeconds = CONFIG.secondsPerQuestion;
    round.deadline = now + round.questionSeconds * 1000;
    round.excluded = [];
    round.doubleActive = false;
    round.retryActive = false;
    round.retryAttempted = false;
  }
  function startRound(questions, now = Date.now()) {
    if (!questions.length) throw Error('Không thể bắt đầu lượt chơi trống.');
    const round = {
      questions, scoreLadder:makeScoreLadder(questions), index:0, score:0,
      lostScore:0, correctCount:0, skippedCount:0, bonusPoints:0,
      usedHelps:Object.fromEntries(HELPS.map(id=>[id,false]))
    };
    openQuestion(round, now);
    return round;
  }
  function remainingSeconds(round, now = Date.now()) {
    return Math.max(0, Math.ceil((round.deadline-now)/1000));
  }
  function choose(round, choice, now = Date.now()) {
    if (round.phase !== 'question' || now >= round.deadline || !LETTERS.includes(choice) || round.excluded.includes(choice)) return false;
    round.currentChoice=choice; return true;
  }
  function canUseHelp(round, id, now = Date.now()) {
    return Boolean(round && HELPS.includes(id) && round.phase==='question' && now<round.deadline && !round.usedHelps[id]);
  }
  function useHelp(round, id, now = Date.now(), random = Math.random) {
    if(!canUseHelp(round,id,now)) return null;
    const q=round.questions[round.index];
    round.usedHelps[id]=true;
    switch(id) {
      case 'double':
        round.doubleActive=true;
        return {id,points:basePoints(round)*2};
      case 'time':
        round.questionSeconds+=CONFIG.extraSeconds;
        round.deadline+=CONFIG.extraSeconds*1000;
        return {id,seconds:CONFIG.extraSeconds};
      case 'fifty': {
        // Leave two choices in total. A wrong choice already removed by retry
        // counts toward the two wrong answers; never remove the correct answer.
        const wrong=shuffle(LETTERS.filter(l=>l!==q.correct&&!round.excluded.includes(l)),random);
        round.excluded.push(...wrong.slice(0,Math.max(0,2-round.excluded.length)));
        if(round.excluded.includes(round.currentChoice)) round.currentChoice=null;
        return {id,excluded:[...round.excluded]};
      }
      case 'retry':
        round.retryActive=true;
        return {id};
      case 'skip': {
        round.skippedCount++;
        const skipped=round.index+1;
        if(skipped===round.questions.length) {
          round.phase='finished';round.outcome='completed';
          return {id,finished:true,skipped};
        }
        round.index++;openQuestion(round,now);
        return {id,finished:false,skipped};
      }
    }
    return null;
  }
  function evaluate(round, now = Date.now()) {
    if (round.phase !== 'question') return null;
    const q=round.questions[round.index];
    if (now >= round.deadline) {
      round.phase='feedback'; round.outcome='timeout'; round.lostScore=round.score; round.score=0;
      return {outcome:'timeout',correct:q.correct};
    }
    if (!round.currentChoice || round.excluded.includes(round.currentChoice)) return null;
    if (round.currentChoice!==q.correct && round.retryActive) {
      const rejected=round.currentChoice;
      if(!round.excluded.includes(rejected))round.excluded.push(rejected);
      round.retryActive=false;round.retryAttempted=true;round.currentChoice=null;
      // Do not reveal the answer, award/lose points, or reset the timer.
      return {outcome:'retry',rejected};
    }
    round.phase='feedback';
    if (round.currentChoice===q.correct) {
      const base=basePoints(round);
      const bonus=round.doubleActive?base:0;
      round.score+=base+bonus;round.bonusPoints+=bonus;
      round.correctCount++; round.outcome='correct';
      if(round.index+1<round.questions.length) round.phase='decision';
      return {outcome:'correct',correct:q.correct,gained:base+bonus,bonus};
    }
    round.outcome='wrong'; round.lostScore=round.score; round.score=0;
    return {outcome:round.outcome,correct:q.correct};
  }
  function advance(round, now = Date.now()) {
    // Only an explicit decision to risk the points can open the next question.
    if (round.phase==='decision' && round.outcome==='correct' && round.index+1<round.questions.length) {
      round.index++;openQuestion(round,now);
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
  return {LEVELS,LETTERS,CONFIG,HELPS,STAGE_TARGETS,REWARDS,rewardFor,validateBank,shuffle,makeProgressiveRound,makeScoreLadder,basePoints,startRound,remainingSeconds,choose,canUseHelp,useHelp,evaluate,advance,cashOut,quit};
});
