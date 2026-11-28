(() => {
  'use strict';
  const M=QuintalGames,U=QuintalUI,KEY='miau-bit-teatro-tico-v1';
  const bank=document.getElementById('command-bank'),program=document.getElementById('program'),feedback=document.getElementById('feedback');
  const voice=document.getElementById('tico-voice'),voiceToggle=document.getElementById('tico-voice-toggle'),voiceRetry=document.getElementById('tico-voice-retry');
  let voiceOn=true,finishVoice=null;
  function stopVoice(){voice.pause();voice.currentTime=0;if(finishVoice)finishVoice();}
  function speakTico(){
    stopVoice();if(!voiceOn)return Promise.resolve();
    return new Promise(resolve=>{
      let timer;
      const finish=()=>{clearTimeout(timer);voice.removeEventListener('ended',finish);voice.removeEventListener('error',failed);voice.pause();voice.currentTime=0;document.getElementById('actor').classList.remove('is-speaking');if(finishVoice===finish)finishVoice=null;resolve();};
      const failed=()=>{voiceRetry.hidden=false;finish();};
      finishVoice=finish;voice.addEventListener('ended',finish);voice.addEventListener('error',failed);
      timer=setTimeout(finish,6000);
      try{const playback=voice.play();if(playback)playback.then(()=>{if(finishVoice!==finish)return;voiceRetry.hidden=true;document.getElementById('actor').classList.add('is-speaking');}).catch(failed);}catch(_){failed();}
    });
  }
  voiceToggle.onclick=()=>{voiceOn=!voiceOn;voiceToggle.setAttribute('aria-pressed',String(voiceOn));voiceToggle.textContent='Voz do Tico: '+(voiceOn?'ligada':'desligada');if(!voiceOn){stopVoice();voiceRetry.hidden=true;}};
  voiceRetry.onclick=()=>speakTico();
  let level=Math.min(U.read(KEY),2),commands=[],running=false,token=0,state=M.theaterStart();
  const icons={entrar:'🎭',andar:'👣',luz:'💡',falar:'💬',acenar:'👋'};
  function load(next){token++;stopVoice();running=false;level=next;commands=[];state=M.theaterStart();document.getElementById('level-name').textContent=M.plays[level].name;document.getElementById('goal').textContent=M.plays[level].goal;U.phases(KEY,level,load);document.getElementById('theater-victory').hidden=true;feedback.textContent='Monte sua ideia. Depois, vamos testar!';drawProgram();drawStage();}
  function drawProgram(){
    const focusedCommand=document.activeElement?.dataset.command;
    bank.innerHTML=M.plays[level].allowed.map(id=>'<button type="button" data-command="'+id+'" '+(running?'disabled':'')+'><span aria-hidden="true">'+icons[id]+'</span>'+M.commands[id]+'</button>').join('');
    bank.querySelectorAll('[data-command]').forEach(button=>button.onclick=()=>{if(running)return;if(commands.length>=M.plays[level].limit){feedback.textContent='Sua sequência está cheia. Você pode retirar um passo antes de colocar outro.';return;}commands.push(button.dataset.command);document.getElementById('theater-victory').hidden=true;drawProgram();});
    program.innerHTML=commands.length?commands.map((id,i)=>'<li><button type="button" data-remove="'+i+'" aria-label="Retirar passo '+(i+1)+': '+M.commands[id]+'" '+(running?'disabled':'')+'><b>'+(i+1)+'</b><span>'+M.commands[id]+'</span><span aria-hidden="true">×</span></button></li>').join(''):'<li class="empty-program">Seus comandos aparecem aqui.</li>';
    program.querySelectorAll('[data-remove]').forEach(button=>button.onclick=()=>{const index=Number(button.dataset.remove);commands.splice(index,1);drawProgram();const next=program.querySelectorAll('[data-remove]')[Math.min(index,commands.length-1)];if(next)next.focus();});
    document.getElementById('command-count').textContent=commands.length+'/'+M.plays[level].limit;
    document.getElementById('run-program').disabled=running||!commands.length;document.getElementById('clear-program').disabled=running;
    document.getElementById('read-goal').disabled=running;
    if(focusedCommand&&!running)bank.querySelector('[data-command="'+focusedCommand+'"]')?.focus({preventScroll:true});
  }
  function drawStage(){
    const actor=document.getElementById('actor'),bubble=document.getElementById('actor-speech');actor.hidden=!state.entered;actor.style.left=[20,50,80][state.position]+'%';actor.classList.toggle('is-waving',state.waved);
    document.getElementById('stage').classList.toggle('is-lit',state.light);bubble.hidden=!state.bubble;bubble.textContent=state.bubble;
    document.getElementById('stage-description').textContent=(state.entered?'Tico está '+['na entrada','na marca amarela','na marca azul'][state.position]+'.':'Tico está nos bastidores.')+' A luz está '+(state.light?'acesa.':'apagada.');
  }
  async function run(){
    if(running||!commands.length)return;stopVoice();if('speechSynthesis' in window)window.speechSynthesis.cancel();running=true;const active=++token;state=M.theaterStart();document.getElementById('theater-victory').hidden=true;drawProgram();drawStage();
    for(let i=0;i<commands.length;i++){
      if(active!==token)return;
      program.querySelectorAll('li').forEach((item,index)=>item.classList.toggle('is-running',index===i));
      state=M.theaterStep(state,commands[i],level);drawStage();feedback.textContent=state.error||'Passo '+(i+1)+': '+M.commands[commands[i]]+'.';
      await Promise.all([new Promise(resolve=>setTimeout(resolve,650)),commands[i]==='falar'&&!state.error?speakTico():Promise.resolve()]);if(active!==token)return;if(state.error)break;
    }
    running=false;const error=state.error;drawProgram();
    if(error){feedback.textContent=error;return;}
    if(M.theaterSuccess(state,level)){
      U.save(KEY,level+1);U.phases(KEY,level,load);document.getElementById('theater-victory').hidden=false;document.getElementById('theater-next').textContent=level===2?'Criar outra apresentação':'Próxima cena';feedback.textContent='Cena concluída! Sua sequência funcionou.';
    }else feedback.textContent='Tico ainda não completou a missão. Confira o pedido e experimente mudar os comandos.';
  }
  document.getElementById('run-program').onclick=run;
  document.getElementById('clear-program').onclick=()=>{stopVoice();commands=[];state=M.theaterStart();drawProgram();drawStage();feedback.textContent='Uma nova sequência espera sua ideia.';document.getElementById('theater-victory').hidden=true;};
  document.getElementById('theater-next').onclick=()=>load(level===2?0:level+1);
  window.addEventListener('pagehide',()=>{token++;stopVoice();});U.readGoal();load(level);
})();
