(() => {
  'use strict';
  function read(key){try{return Math.max(0,Math.min(3,parseInt(localStorage.getItem(key),10)||0));}catch(_){return 0;}}
  function save(key,phase){const value=Math.max(read(key),phase);try{localStorage.setItem(key,String(value));}catch(_){}return value;}
  function phases(key,current,onSelect){
    const finished=read(key);document.getElementById('saved-progress').textContent=finished+' de 3 fases concluídas';
    document.getElementById('phase-picker').innerHTML=Array.from({length:3},(_,i)=>'<button type="button" data-phase="'+i+'" '+(i>finished?'disabled ':'')+(i===current?'aria-current="step" ':'')+'>'+ (i<finished?'✦ ':'')+'Fase '+(i+1)+'</button>').join('');
    document.querySelectorAll('[data-phase]').forEach(button=>button.onclick=()=>onSelect(Number(button.dataset.phase)));
  }
  function readGoal(){
    const button=document.getElementById('read-goal');if(!('speechSynthesis' in window)){button.hidden=true;return;}
    button.onclick=()=>{speechSynthesis.cancel();const text=document.getElementById('goal').textContent;const voice=new SpeechSynthesisUtterance(text);voice.lang='pt-BR';voice.rate=.9;speechSynthesis.speak(voice);};
    window.addEventListener('pagehide',()=>speechSynthesis.cancel());
  }
  window.QuintalUI={read,save,phases,readGoal};
})();
