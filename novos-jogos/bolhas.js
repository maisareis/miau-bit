(() => {
  'use strict';
  const M=window.BubbleFactory, KEY='miau-bit-fabrica-bolhas-v1', $=id=>document.getElementById(id);
  let completed=read(), levelIndex=Math.min(completed,M.levels.length-1), rules=[], rounds=1, running=false, token=0, hintIndex=0;
  let sound=false, audio=null, deliveries=0;
  const whenLabels={small:'For pequena',large:'For grande',flower:'Tiver flor',drop:'Tiver gota',ready:'Estiver pronta',always:'Chegar'};
  const symbols={small:'◌',large:'◯',flower:'✿',drop:'◆',ready:'✓',always:'✦',grow:'＋',shrink:'−',release:'☁'};
  function read(){try{const raw=localStorage.getItem(KEY);return /^\d+$/.test(raw||'')?Math.min(M.levels.length,Number(raw)):0;}catch(_){return 0;}}
  function save(){
    completed=Math.max(read(),completed,levelIndex+1);
    try{localStorage.setItem(KEY,String(completed));return true;}catch(_){return false;}
  }
  function chirp(released){
    if(!sound || !audio)return;
    try{const oscillator=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
      oscillator.type='sine';oscillator.frequency.setValueAtTime(released?700:390,now);oscillator.frequency.exponentialRampToValueAtTime(released?1100:530,now+.11);
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.07,now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+.15);
      oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(now);oscillator.stop(now+.17);
    }catch(_){}
  }
  function drawPhases(){
    $('phase-picker').innerHTML=M.levels.map((_,i)=>'<button type="button" data-level="'+i+'" '+(i>completed?'disabled ':'')+(i===levelIndex?'aria-current="step" ':'')+'>'+ (i<completed?'✦ ':'')+'Desafio '+(i+1)+'</button>').join('');
    $('phase-picker').querySelectorAll('button').forEach(button=>button.onclick=()=>load(Number(button.dataset.level)));
    $('saved-progress').textContent=completed+' de '+M.levels.length+' desafios concluídos';
  }
  function bubbleClass(value){return 'soap-bubble size-'+value.size+' mark-'+value.mark;}
  function bubbleLabel(value){return (value.size==='small'?'Pequena':'Grande')+' com '+(value.mark==='flower'?'flor':'gota');}
  function showBubble(value,released){
    const bubble=$('current-bubble');bubble.hidden=false;bubble.className=bubbleClass(value)+(released?' is-released':'');
    bubble.setAttribute('role','img');bubble.setAttribute('aria-label','Bolha '+bubbleLabel(value).toLowerCase());
    $('bubble-state').textContent=bubbleLabel(value);
  }
  function drawTarget(){
    const current=M.levels[levelIndex],value={size:current.target.size||'large',mark:current.target.mark||'drop'};
    $('target-picture').innerHTML='<div class="'+bubbleClass(value)+(current.target.mark?'':' no-mark')+'"><span class="bubble-mark"></span></div><strong>'+current.inputs.length*current.rounds+' bolhas</strong>';
  }
  function drawRules(focusIndex){
    const current=M.levels[levelIndex];
    const options=(values,labels,selected)=>'<option value="">Escolha…</option>'+values.map(value=>'<option value="'+value+'" '+(value===selected?'selected':'')+'>'+symbols[value]+' '+labels[value]+'</option>').join('');
    $('rules').innerHTML=rules.map((rule,index)=>'<li class="bubble-rule"><div class="rule-number" aria-hidden="true">'+(index+1)+'</div><div class="rule-fields"><label>Quando<select data-rule="'+index+'" data-field="when" aria-label="Condição da regra '+(index+1)+'">'+options(current.conditions,whenLabels,rule.when)+'</select></label><label>Então<select data-rule="'+index+'" data-field="action" aria-label="Ação da regra '+(index+1)+'">'+options(current.actions,M.actions,rule.action)+'</select></label></div><button type="button" class="remove-rule" data-remove="'+index+'" aria-label="Retirar regra '+(index+1)+'">×</button></li>').join('');
    $('rules').querySelectorAll('select').forEach(select=>select.onchange=()=>{rules[Number(select.dataset.rule)][select.dataset.field]=select.value;invalidate();controls();});
    $('rules').querySelectorAll('[data-remove]').forEach(button=>button.onclick=()=>{const index=Number(button.dataset.remove);rules.splice(index,1);invalidate();drawRules(Math.min(index,rules.length-1));});
    controls();
    if(focusIndex>=0)$('rules').querySelector('[data-rule="'+focusIndex+'"][data-field="when"]')?.focus();
    else if(focusIndex===-1)$('add-rule').focus();
  }
  function controls(){
    $('rules').querySelectorAll('select,button').forEach(control=>control.disabled=running);
    $('run').disabled=running || !rules.length || rules.some(rule=>!rule.when||!rule.action);
    $('add-rule').disabled=running || rules.length>=M.levels[levelIndex].limit;
    $('reset').disabled=running;$('repeat-count').disabled=running||!M.levels[levelIndex].loop;
    $('run').hidden=running;$('stop').hidden=!running;
    $('rule-count').textContent=rules.length+' / '+M.levels[levelIndex].limit+' regras';
  }
  function clearStage(){
    deliveries=0;$('delivered-bubbles').replaceChildren();$('current-bubble').hidden=true;$('bubble-state').textContent='Sua bolha aparece aqui';
    $('delivery-count').textContent='0 / '+(M.levels[levelIndex].inputs.length*M.levels[levelIndex].rounds);
    $('factory-status').textContent='Tico está esperando suas regras.';
    $('rules').querySelectorAll('li').forEach(item=>item.classList.remove('is-active'));
    $('workshop').classList.remove('is-working');
  }
  function invalidate(){
    $('victory').hidden=true;clearStage();$('feedback').textContent='Receita ajustada. Vamos testar?';$('tico-speech').textContent='Uma nova ideia!';
  }
  function load(index){
    if(!Number.isInteger(index)||index<0||index>=M.levels.length||index>completed)return;
    token++;running=false;levelIndex=index;const current=M.levels[index];
    rules=(current.starter||[{when:'',action:''}]).map(rule=>({...rule}));rounds=1;hintIndex=0;
    $('level-name').textContent=current.name;$('goal').textContent=current.goal;$('repeat-count').value='1';
    $('repeat-block').classList.toggle('loop-active',!!current.loop);
    $('repeat-help').textContent='Em cada volta, '+(current.inputs.length===1?'passa uma bolha.':'passam '+current.inputs.length+' bolhas.');
    $('victory').hidden=true;$('hint-copy').hidden=true;$('hint').setAttribute('aria-expanded','false');$('hint').textContent='Uma dica do Tico';
    $('feedback').textContent=index===0?'A primeira regra já está pronta. Crie mais uma para soltar as bolhas grandes.':'Monte sua receita. Depois, teste a fábrica!';
    $('tico-speech').textContent=index===0?'Você me ajuda?':'Qual é a sua ideia?';
    if('speechSynthesis' in window)window.speechSynthesis.cancel();
    drawPhases();drawTarget();drawRules();clearStage();
  }
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function showOnSmallScreen(element){if(window.matchMedia('(max-width:950px)').matches)element.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}
  async function run(){
    if(running || !rules.length || rules.some(rule=>!rule.when||!rule.action))return;
    running=true;const active=++token,current=M.levels[levelIndex];clearStage();$('victory').hidden=true;
    $('workshop').classList.add('is-working');$('tico-speech').textContent='Vamos ver o que acontece!';controls();showOnSmallScreen(document.querySelector('.factory-visual'));
    const input=M.queue(current,rounds);let error=null;
    for(let i=0;i<input.length;i++){
      if(active!==token)return;
      const value=input[i];showBubble(value,false);$('factory-status').textContent='Volta '+value.round+' · Bolha '+(i%current.inputs.length+1)+' de '+current.inputs.length;
      $('feedback').textContent='Chegou uma bolha '+bubbleLabel(value).toLowerCase()+'.';
      await pause(650);if(active!==token)return;
      const result=M.trace(value,rules,current);
      for(const step of result.steps){
        $('rules').querySelectorAll('li').forEach((item,index)=>item.classList.toggle('is-active',index===step.index));
        showBubble(step.value,!!step.released);chirp(!!step.released);
        $('feedback').textContent=step.error || 'Regra '+(step.index+1)+': '+M.actions[rules[step.index].action]+'.';
        $('factory-status').textContent=step.error || 'Volta '+value.round+' · '+$('feedback').textContent;
        await pause(step.released?850:750);if(active!==token)return;
      }
      if(result.error){error=result.error;break;}
      deliveries++;const last=result.steps[result.steps.length-1].value,node=document.createElement('span');
      node.className=bubbleClass(last);node.setAttribute('role','img');node.setAttribute('aria-label','Bolha '+deliveries+': '+bubbleLabel(last));
      const mark=document.createElement('span');mark.className='bubble-mark';mark.setAttribute('aria-hidden','true');node.append(mark);$('delivered-bubbles').append(node);
      $('delivery-count').textContent=deliveries+' / '+current.inputs.length*current.rounds;
      $('current-bubble').hidden=true;
    }
    if(active!==token)return;running=false;controls();$('workshop').classList.remove('is-working');
    $('rules').querySelectorAll('li').forEach(item=>item.classList.remove('is-active'));
    if(error){$('feedback').textContent=error;$('tico-speech').textContent='Podemos mudar uma regra!';$('factory-status').textContent='Teste pausado. Ajuste sua receita e tente de novo.';showOnSmallScreen($('feedback'));return;}
    if(rounds!==current.rounds){
      $('feedback').textContent='As regras funcionaram! O pedido é de '+current.inputs.length*current.rounds+' bolhas. Ajuste Repetir para '+current.rounds+' voltas e teste de novo.';
      $('tico-speech').textContent='Vamos conferir as voltas?';$('factory-status').textContent='A receita funcionou. Falta ajustar a quantidade.';showOnSmallScreen($('feedback'));return;
    }
    const saved=save();drawPhases();$('victory').hidden=false;
    $('victory-title').textContent=levelIndex===M.levels.length-1?'Sua fábrica está pronta!':'Pedido pronto!';
    $('lesson').textContent=current.lesson;$('save-message').textContent=saved?'Desafio guardado neste aparelho.':'Você concluiu! Este navegador não conseguiu guardar o avanço. Continue brincando por aqui.';
    $('next').textContent=levelIndex===M.levels.length-1?'Brincar outra vez':'Próximo desafio';
    $('feedback').textContent='Funcionou! Todas as bolhas ficaram como o Tico pediu.';$('tico-speech').textContent='Essa ideia brilhou!';
    $('factory-status').textContent='Pedido completo. Pronto para a próxima ideia!';$('victory-title').focus({preventScroll:true});showOnSmallScreen($('victory'));
  }
  $('add-rule').onclick=()=>{if(running||rules.length>=M.levels[levelIndex].limit)return;rules.push({when:'',action:''});invalidate();drawRules(rules.length-1);};
  $('run').onclick=run;
  $('stop').onclick=()=>{token++;running=false;clearStage();controls();$('feedback').textContent='Teste parado. Suas regras continuam aqui para ajustar.';$('tico-speech').textContent='Vamos pensar com calma.';$('run').focus();};
  $('reset').onclick=()=>{load(levelIndex);$('rules').querySelector('select')?.focus();};
  $('repeat-count').onchange=()=>{rounds=Number($('repeat-count').value);invalidate();};
  $('hint').onclick=()=>{const hints=M.levels[levelIndex].hints;$('hint-copy').textContent=hints[Math.min(hintIndex,hints.length-1)];hintIndex++;$('hint-copy').hidden=false;$('hint').setAttribute('aria-expanded','true');$('hint').textContent=hintIndex<hints.length?'Outra dica do Tico':'Ler a dica de novo';};
  $('next').onclick=()=>{load(levelIndex===M.levels.length-1?0:levelIndex+1);$('level-name').setAttribute('tabindex','-1');$('level-name').focus({preventScroll:true});$('level-name').scrollIntoView({block:'start',behavior:'instant'});};
  $('sound-toggle').onclick=async()=>{sound=!sound;
    if(sound){try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw new Error();audio=audio||new Audio();await audio.resume();}catch(_){sound=false;}}
    $('sound-toggle').textContent='Som: '+(sound?'ligado':'desligado');$('sound-toggle').setAttribute('aria-pressed',String(sound));if(sound)chirp(true);
  };
  if('speechSynthesis' in window){$('read-goal').onclick=()=>{window.speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(M.levels[levelIndex].goal);voice.lang='pt-BR';voice.rate=.9;const available=window.speechSynthesis.getVoices().find(item=>item.lang.toLowerCase()==='pt-br');if(available)voice.voice=available;window.speechSynthesis.speak(voice);};}else $('read-goal').hidden=true;
  window.addEventListener('pagehide',()=>{token++;running=false;if('speechSynthesis' in window)window.speechSynthesis.cancel();if(audio)audio.suspend().catch(()=>{});});
  window.addEventListener('pageshow',event=>{if(event.persisted){clearStage();controls();}});
  window.addEventListener('storage',event=>{if(event.key===KEY){completed=Math.max(completed,read());drawPhases();}});
  load(levelIndex);
})();
