(() => {
  'use strict';
  const M=QuintalGames,U=QuintalUI,KEY='miau-bit-labirinto-anuncios-v1';
  const board=document.getElementById('maze-board'),feedback=document.getElementById('feedback'),dialog=document.getElementById('ad-dialog');
  let level=Math.min(U.read(KEY),2),state,repeat=null;
  const delta={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  function stopRepeat(){clearInterval(repeat);repeat=null;}
  function load(next){stopRepeat();if(dialog.open)dialog.close();level=next;state=M.mazeStart(level);U.phases(KEY,level,load);document.getElementById('level-name').textContent=M.mazes[level].name;document.getElementById('goal').textContent=M.mazes[level].goal;document.getElementById('maze-victory').hidden=true;render();}
  function render(focus=false){
    const map=M.mazes[level].map;
    board.innerHTML=map.map((row,y)=>Array.from(row,(tile,x)=>{
      if(tile==='#')return '<span class="maze-wall" aria-hidden="true"></span>';
      const ad=tile==='A'&&!state.cleared.includes(x+','+y),piece=tile==='C'&&!state.piece,exit=tile==='E',here=x===state.x&&y===state.y;
      const label=(here?'Nico':ad?'Propaganda':piece?'Peça do foguete':exit?'Saída do jogo':'Caminho')+', linha '+(y+1)+', coluna '+(x+1);
      return '<button class="maze-cell '+(ad?'has-ad ':piece?'has-piece ':exit?'has-exit ':'')+'" data-cell="'+x+','+y+'" tabindex="'+(here?'0':'-1')+'" aria-label="'+label+'">'+(ad?'📣':piece?'⚙️':exit?'🚩':'')+'</button>';
    }).join('')).join('')+'<img class="maze-nico" src="nico.svg" alt="" aria-hidden="true" style="--x:'+state.x+';--y:'+state.y+'">';
    board.querySelectorAll('[data-cell]').forEach(button=>button.onclick=()=>{const [x,y]=button.dataset.cell.split(',').map(Number);if(Math.abs(x-state.x)+Math.abs(y-state.y)===1)move(x-state.x,y-state.y);else feedback.textContent='Um passo de cada vez: escolha uma casa ao lado do Nico.';});
    document.getElementById('piece-count').textContent='Peça: '+(state.piece?1:0)+'/1';feedback.textContent=state.message;
    if(focus)board.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
  }
  function move(dx,dy,focus=false){
    state=M.mazeMove(state,dx,dy);render(focus);
    if(state.pending){stopRepeat();document.getElementById('ad-title').textContent=M.mazes[level].ad;document.getElementById('ad-temptation').textContent=M.mazes[level].temptation;document.getElementById('ad-hint').textContent='Essa placa faz parte da nossa história. Você decide como continuar.';dialog.showModal();document.getElementById('close-ad').focus();}
    if(state.won){stopRepeat();U.save(KEY,level+1);U.phases(KEY,level,load);document.getElementById('maze-victory').hidden=false;document.getElementById('maze-lesson').textContent=M.mazes[level].lesson;document.getElementById('maze-next').textContent=level===2?'Brincar de novo':'Próxima fase';}
  }
  function close(){state=M.dismissAd(state);dialog.close();render(true);}
  document.getElementById('close-ad').onclick=close;document.getElementById('ad-continue').onclick=close;
  document.getElementById('ad-help').onclick=()=>{document.getElementById('ad-hint').textContent='Bit chamou um adulto de confiança. Juntos, eles ajudam Nico a fechar o pedido e continuar pelo jogo.';document.getElementById('ad-continue').focus();};
  document.getElementById('ad-temptation').onclick=()=>{document.getElementById('ad-hint').textContent=M.mazes[level].hint;};
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  document.querySelectorAll('[data-move]').forEach(button=>{
    const act=()=>{if(!dialog.open)move(...delta[button.dataset.move]);};
    button.addEventListener('pointerdown',event=>{if(event.button!==0)return;event.preventDefault();stopRepeat();act();if(!dialog.open&&!state.won)repeat=setInterval(act,190);});
    button.addEventListener('click',event=>{if(event.detail===0)act();});
    ['pointerup','pointercancel','pointerleave'].forEach(name=>button.addEventListener(name,stopRepeat));
  });
  document.addEventListener('pointerup',stopRepeat);
  document.addEventListener('keydown',event=>{if(dialog.open||event.ctrlKey||event.metaKey||event.altKey)return;const dir={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'}[event.key];if(dir){event.preventDefault();move(...delta[dir],true);}});
  document.getElementById('restart-maze').onclick=()=>load(level);
  document.getElementById('maze-next').onclick=()=>load(level===2?0:level+1);
  window.addEventListener('pagehide',stopRepeat);U.readGoal();load(level);
})();
