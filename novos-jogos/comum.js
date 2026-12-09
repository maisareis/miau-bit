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
    const button=document.getElementById('read-goal');if(!window.VozLocal){button.hidden=true;return;}window.VozLocal.aoMudar(ok=>{if(!button.isConnected)return false;button.hidden=!ok;});
    button.onclick=()=>{window.VozLocal.parar();window.VozLocal.falar(document.getElementById('goal').textContent,{rate:.9});};
    window.addEventListener('pagehide',()=>{if(window.VozLocal)window.VozLocal.parar();});
  }
  window.QuintalUI={read,save,phases,readGoal};
})();
