(function () {
  'use strict';
  const E=window.PruEngine;
  const $=id=>document.getElementById(id);
  const screens=[...document.querySelectorAll('.screen')];
  const levels={Easy:'Dễ',Medium:'Trung bình',Hard:'Khó'};
  const number=new Intl.NumberFormat('vi-VN');
  let bank=[], round=null, interval=null, currentScreen='home';
  let buttons=[];
  function show(id){
    for(const screen of screens){const current=screen.id===id;screen.hidden=!current;screen.classList.toggle('active',current);}
    currentScreen=id;document.body.dataset.screen=id;window.PruMusic?.setScreen(id);document.body.classList.remove('decision-state');const heading=$(id).querySelector('h1');if(heading){heading.focus({preventScroll:true});}
    window.scrollTo({top:0,behavior:'auto'});
  }
  function setLoadState(ok,msg=''){
    $('home-start').disabled=!ok;$('rules-start').disabled=!ok;$('load-message').textContent=msg;$('load-message').classList.toggle('error',!ok);
  }
  async function loadBank(){try{
    if(Array.isArray(window.__PRU_QUESTIONS__))bank=window.__PRU_QUESTIONS__;
    else {const response=await fetch('./questions.json?v=1.6',{cache:'no-store'});if(!response.ok)throw Error('Không thể tải dữ liệu câu hỏi.');bank=await response.json();}
    E.validateBank(bank);
    $('home-subtitle').textContent=bank.length+' câu hỏi · Độ khó tăng dần';
    $('rule-question-count').textContent=bank.length+' câu hỏi: '+E.LEVELS.map(level=>bank.filter(q=>q.difficulty===level).length+' câu '+levels[level].toLowerCase()).join(', ')+'.';
    const ladder=E.makeScoreLadder(E.makeProgressiveRound(bank));
    const maxBonus=Math.max(...ladder.map((points,index)=>points-(ladder[index-1]||0)));
    const baseMax=ladder[ladder.length-1];
    $('rule-score').textContent='Điểm cơ bản tối đa '+number.format(baseMax)+'; nhân đôi một câu có thể nâng tổng tối đa lên '+number.format(baseMax+maxBonus)+' điểm. Mốc huy hiệu giữ nguyên.';
    $('rule-final').textContent='Trả lời sai hoặc hết giờ: mất toàn bộ điểm, trừ khi có cơ hội trả lời lại đã kích hoạt và còn thời gian. Hoàn thành câu cuối tự động bảo toàn điểm.';
    $('question-counter').textContent='Câu 1/'+bank.length;
    $('progress-track').setAttribute('aria-valuemax',String(bank.length));
    setLoadState(true,'');
  }catch(err){setLoadState(false,'Không thể tải đủ câu hỏi: '+err.message);console.error(err);}}
  function configureQR(){
    if(!/^https?:$/.test(location.protocol))return;
    const url=new URL(location.href);url.hash='';url.search='';
    $('copy-url').hidden=false;
    try{window.PruQR.draw($('qr-canvas'),url.href);$('qr-wrap').hidden=false;$('qr-placeholder').hidden=true;$('qr-description').textContent=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname)?'Mã QR dùng địa chỉ local; điện thoại cần một URL công khai.':'Quét QR Code để mở trò chơi.';}
    catch(err){$('qr-description').textContent='Không thể tạo QR cho đường dẫn này. Bạn có thể sao chép URL.';}
    $('copy-url').addEventListener('click',async()=>{try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(url.href);}else{const input=document.createElement('textarea');input.value=url.href;input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();const ok=document.execCommand('copy');input.remove();if(!ok)throw Error('Clipboard unavailable');}$('copy-message').textContent='Đã sao chép đường dẫn.';}catch{$('copy-message').textContent='Sao chép từ thanh địa chỉ của trình duyệt.';}});
  }
  const stopTimer=()=>{if(interval!==null){clearInterval(interval);interval=null;}};
  function begin(){
    if(!bank.length)return;
    try{stopTimer();window.PruMusic?.reset?.();round=E.startRound(E.makeProgressiveRound(bank));show('game');renderQuestion();}
    catch(err){show('home');setLoadState(false,err.message);}
  }
  function renderQuestion(){
    document.body.classList.remove('decision-state');
    $('risk-panel').hidden=true;$('question-area').hidden=false;$('timer').hidden=false;$('help-panel').hidden=false;$('help-note').textContent='';
    const q=round.questions[round.index];
    $('game-level').textContent=levels[q.difficulty];$('question-title').textContent=q.question;$('question-title').focus({preventScroll:true});
    $('question-counter').textContent=`Câu ${round.index+1}/${round.questions.length}`;
    $('progress-fill').style.width=`${(round.index+1)/round.questions.length*100}%`;
    $('progress-track').setAttribute('aria-valuemax',String(round.questions.length));$('progress-track').setAttribute('aria-valuenow',String(round.index+1));
    $('score').textContent=number.format(round.score);
    renderBadge('game-badge',round.score);
    $('answer-grid').replaceChildren();buttons=q.answers.map((answer,i)=>{
      const b=document.createElement('button');b.type='button';b.className='answer-button';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');b.dataset.letter=E.LETTERS[i];
      const letter=document.createElement('span');letter.className='letter';letter.textContent=E.LETTERS[i]+'.';
      const content=document.createElement('span');content.textContent=answer;b.append(letter,content);b.addEventListener('click',()=>pick(E.LETTERS[i]));$('answer-grid').append(b);return b;
    });
    $('feedback').hidden=true;$('feedback').className='answer-feedback';$('feedback').textContent='';
    $('commit').textContent='Chốt đáp án';$('commit').disabled=true;
    updateHelps();stopTimer();tick();interval=setInterval(tick,100);
  }
  function updateTimer(n){$('timer-number').textContent=String(n);$('timer').style.setProperty('--timer-value',`${Math.min(100,n/(round?.questionSeconds||E.CONFIG.secondsPerQuestion)*100)}%`);$('timer').classList.toggle('urgent',n<=5);}
  function tick(){if(!round||round.phase!=='question')return;const n=E.remainingSeconds(round);updateTimer(n);if(n===0)commit();}
  function applyAnswerState(){
    buttons.forEach(b=>{
      const excluded=round.excluded.includes(b.dataset.letter);
      const chosen=!excluded&&b.dataset.letter===round.currentChoice;
      b.disabled=excluded;
      b.classList.toggle('eliminated',excluded);
      b.classList.toggle('selected',chosen);
      b.setAttribute('aria-checked',String(chosen));
    });
    $('commit').disabled=!round.currentChoice;
  }
  function pick(letter){if(!round||!E.choose(round,letter)){tick();return;}applyAnswerState();}
  function updateHelps(){
    const remaining=E.HELPS.filter(id=>!round.usedHelps[id]).length;
    $('help-count').textContent='Còn '+remaining+'/5';
    E.HELPS.forEach(id=>{
      const button=$('help-'+id), state=$('help-'+id+'-state');
      const armed=(id==='double'&&round.doubleActive)||(id==='retry'&&round.retryActive);
      const used=round.usedHelps[id];
      button.disabled=!E.canUseHelp(round,id);
      button.classList.toggle('armed',armed);
      state.textContent=armed?'Đang bật':used?'Đã dùng':'1 lần';
    });
  }
  function useHelp(id){
    if(!round||currentScreen!=='game'||$('exit-dialog').open)return;
    const result=E.useHelp(round,id);
    if(!result){tick();return;}
    if(id==='skip'){
      stopTimer();
      if(result.finished){displayResult();return;}
      renderQuestion();
      $('help-note').textContent='Đã bỏ qua câu '+result.skipped+' · Giữ nguyên '+number.format(round.score)+' điểm.';
      window.scrollTo({top:0,behavior:'auto'});
      return;
    }
    if(id==='double')$('help-note').textContent='Nhân đôi điểm đã bật: trả lời đúng câu này nhận '+number.format(result.points)+' điểm.';
    if(id==='time')$('help-note').textContent='Đã cộng thêm 10 giây.';
    if(id==='fifty'){
      applyAnswerState();
      $('help-note').textContent='Đã loại 2 đáp án sai.';
    }
    if(id==='retry')$('help-note').textContent='Cơ hội trả lời lại đã bật cho câu này; nếu sai được chọn lại khi còn thời gian.';
    updateHelps();tick();
  }
  // Decorative badge assets mirror the existing reward engine; no score or rule changes.
  function renderBadge(id,score,fallbackId){
    const reward=E.rewardFor(score), img=$(id);
    img.hidden=!reward;
    if(reward){
      img.src=window.__PRU_BADGES__?.[reward.tier] || 'assets/badges/badge-'+reward.tier.toLowerCase()+'.png';
      img.alt='Huy hiệu '+reward.tier;
    }else{img.removeAttribute('src');img.alt='';}
    if(fallbackId)$(fallbackId).hidden=Boolean(reward);
  }
  function rewardLabel(score){
    const reward=E.rewardFor(score);
    return reward ? reward.tier+' · '+reward.gift : 'Chưa đạt mốc quà (500 điểm)';
  }
  function showDecision(gained,bonus=0){
    stopTimer();
    $('question-area').hidden=true;$('timer').hidden=true;
    $('risk-success').textContent='Chính xác! +'+number.format(gained)+' điểm'+(bonus?' (nhân đôi)':'');
    $('risk-current-score').textContent=number.format(round.score);
    $('risk-stop-score').textContent=number.format(round.score)+' điểm';
    $('risk-stop-reward').textContent=rewardLabel(round.score);
    const next=round.score+E.basePoints(round,round.index+1);
    $('risk-next-score').textContent=number.format(next)+' điểm';
    $('risk-next-reward').textContent=rewardLabel(next);
    renderBadge('risk-stop-badge',round.score,'risk-stop-symbol');
    renderBadge('risk-next-badge',next,'risk-next-symbol');
    document.body.classList.add('decision-state');
    $('risk-panel').hidden=false;
    $('risk-title').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'auto'});
  }
  function continueRound(){
    if(!round||round.phase!=='decision')return;
    if(E.advance(round)) {
      renderQuestion();
      window.scrollTo({top:0,behavior:'auto'});
    }
  }
  function stopRound(){
    if(round&&E.cashOut(round))displayResult();
  }
  function commit(){
    if(!round)return;
    if(round.phase==='feedback'){E.advance(round);displayResult();return;}
    if(round.phase!=='question')return;
    const outcome=E.evaluate(round);if(!outcome)return;
    if(outcome.outcome==='retry'){
      applyAnswerState();updateHelps();
      const feedback=$('feedback');feedback.hidden=false;feedback.className='answer-feedback retry';
      feedback.textContent='Chưa chính xác. Bạn có thêm một lần chọn đáp án khác. Đồng hồ vẫn chạy!';
      $('help-note').textContent='Cơ hội thứ hai đã được sử dụng.';
      return;
    }
    stopTimer();$('help-panel').hidden=true;
    if(outcome.outcome==='correct')window.PruMusic?.playCorrect?.();
    else window.PruMusic?.playOutcome?.('lose');
    if(outcome.outcome==='timeout'){updateTimer(0);if($('exit-dialog').open)$('exit-dialog').close();}
    buttons.forEach(b=>{b.disabled=true;b.classList.toggle('correct',b.dataset.letter===outcome.correct);b.classList.toggle('wrong',outcome.outcome==='wrong'&&b.dataset.letter===round.currentChoice);b.classList.toggle('dimmed',b.dataset.letter!==outcome.correct&&b.dataset.letter!==round.currentChoice);});
    $('score').textContent=number.format(round.score);
    renderBadge('game-badge',round.score);
    const feedback=$('feedback');feedback.hidden=false;feedback.className='answer-feedback';const correctAnswer=round.questions[round.index].answers[E.LETTERS.indexOf(outcome.correct)];
    if(outcome.outcome==='correct'){feedback.textContent='Chính xác! +'+number.format(outcome.gained)+' điểm'+(outcome.bonus?' (nhân đôi)':'');feedback.classList.add('success');}
    else if(outcome.outcome==='wrong'){feedback.textContent=`Chưa chính xác. Đáp án đúng: ${outcome.correct}. ${correctAnswer}. Bạn mất toàn bộ điểm.`;feedback.classList.add('failure');}
    else{feedback.textContent=`Hết giờ! Đáp án đúng: ${outcome.correct}. ${correctAnswer}. Bạn mất toàn bộ điểm.`;feedback.classList.add('failure');}
    if(round.phase==='decision'){
      $('commit').disabled=true;showDecision(outcome.gained,outcome.bonus);return;
    }
    $('commit').disabled=false;$('commit').textContent='Xem kết quả';$('commit').focus({preventScroll:true});
  }
  function displayResult(){
    stopTimer();if($('exit-dialog').open)$('exit-dialog').close();
    const won=round.outcome==='completed'||round.outcome==='cashedOut';
    window.PruMusic?.playOutcome?.(won?'victory':'lose');
    const titles={completed:round.skippedCount?'Hoàn thành hành trình!':'Chinh phục thành công!',cashedOut:'Bảo toàn điểm thành công!',timeout:'Hết giờ!',wrong:'Kết thúc lượt chơi',quit:'Đã thoát lượt chơi'};
    $('result-title').textContent=titles[round.outcome]||'Kết thúc lượt chơi';
    $('result-icon').textContent=won?'★':'×';
    const level=levels[round.questions[round.index].difficulty];
    $('result-description').textContent=won?'Cấp độ đã đạt: '+level:'Cấp độ dừng lại: '+level;
    $('result-score').textContent=number.format(round.score);
    $('result-count').textContent=`${round.correctCount}/${round.questions.length} câu trả lời đúng`+(round.skippedCount?' · Bỏ qua '+round.skippedCount+' câu':'')+(won&&round.bonusPoints?' · Thưởng '+number.format(round.bonusPoints)+' điểm':'');
    const reward=won?E.rewardFor(round.score):null;
    renderBadge('result-badge',won?round.score:0,'result-icon');
    $('result-reward').hidden=!won;
    $('result-reward-tier').textContent=reward?'Hạng phần thưởng: '+reward.tier:'Chưa đạt mốc quà';
    $('result-reward-gift').textContent=reward?reward.gift:'Tối thiểu 500 điểm để đạt Bronze';
    $('result-loss').hidden=won;
    $('result-loss').textContent=round.lostScore>0?'Bạn đã mất '+number.format(round.lostScore)+' điểm tích lũy.':'Bạn không có điểm để bảo toàn.';
    show('result');
  }
  function requestExit(){
    if(currentScreen!=='game'){round=null;stopTimer();show('home');return;}
    if(!round)return;
    if(round.phase==='feedback'){E.advance(round);displayResult();return;}
    if(round.phase==='decision'){
      $('exit-title').textContent='Dừng và bảo toàn điểm?';
      $('exit-description').textContent='Bạn sẽ kết thúc lượt chơi với '+number.format(round.score)+' điểm.';
      $('exit-cancel').textContent='Quay lại lựa chọn';
      $('exit-confirm').textContent='Dừng & nhận điểm';
    }else{
      $('exit-title').textContent='Kết thúc lượt chơi?';
      $('exit-description').textContent='Thoát khi đang trả lời sẽ mất toàn bộ '+number.format(round.score)+' điểm. Đồng hồ vẫn chạy.';
      $('exit-cancel').textContent='Tiếp tục';
      $('exit-confirm').textContent='Thoát game';
    }
    const dialog=$('exit-dialog');
    if(dialog.open)return;
    if(typeof dialog.showModal==='function')dialog.showModal();
    else if(window.confirm($('exit-description').textContent))quit();
  }
  function quit(){
    if(currentScreen!=='game'||!round)return;
    stopTimer();
    if(E.quit(round))displayResult();
  }
  $('home-brand').addEventListener('click',requestExit);
  $('home-start').addEventListener('click',begin);
  $('home-rules').addEventListener('click',()=>show('rules'));
  $('rules-back').addEventListener('click',()=>show('home'));
  $('rules-start').addEventListener('click',begin);
  E.HELPS.forEach(id=>$('help-'+id).addEventListener('click',()=>useHelp(id)));
  $('commit').addEventListener('click',commit);
  $('risk-continue').addEventListener('click',continueRound);
  $('risk-stop').addEventListener('click',stopRound);
  $('quit-game').addEventListener('click',requestExit);
  $('exit-cancel').addEventListener('click',()=>$('exit-dialog').close());
  $('exit-confirm').addEventListener('click',quit);
  $('play-again').addEventListener('click',begin);
  $('result-home').addEventListener('click',()=>{round=null;show('home');});
  document.addEventListener('keydown',event=>{if(currentScreen!=='game'||!round||$('exit-dialog').open)return;if(round.phase==='question'&&['1','2','3','4'].includes(event.key)){event.preventDefault();pick(E.LETTERS[Number(event.key)-1]);}if((round.phase==='question'||round.phase==='feedback')&&event.key==='Enter'&&(event.target.tagName!=='BUTTON'||event.target.classList.contains('answer-button'))&&!$('commit').disabled){event.preventDefault();commit();}});
  configureQR();loadBank();
})();
