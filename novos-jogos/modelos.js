/* Regras dos dois jogos. Sem rede e sem alterações na coleção anterior. */
(() => {
  'use strict';
  const mazes = [
    {name:'O prêmio brilhante', goal:'Pegue a peça do foguete e encontre a saída do jogo.',
      map:['#########','#S.A...C#','###.###.#','#...#...#','#.###.#.#','#.....#.#','#.#####.#','#......E#','#########'],
      ad:'Você ganhou mil estrelas! Pegue seu prêmio AGORA!', temptation:'Resgatar prêmio',
      hint:'Essa placa é uma propaganda. A missão do Nico é buscar a peça do foguete. Você pode fechar o anúncio e continuar.',
      lesson:'Você reconheceu uma propaganda e continuou a sua brincadeira.'},
    {name:'O atalho curioso', goal:'Encontre a peça sem contar os segredos do Nico.',
      map:['#########','#S#....C#','#.#.###.#','#.A...#.#','#####.#.#','#.....#.#','#.#####.#','#......E#','#########'],
      ad:'Atalho secreto! Para entrar, conte onde você mora.', temptation:'Informar endereço',
      hint:'O endereço de casa é uma informação pessoal. Nico pode fechar esse pedido e conversar com um adulto de confiança.',
      lesson:'Nico guardou suas informações e soube pedir ajuda.'},
    {name:'A pressa da propaganda', goal:'Pegue a última peça e leve o foguete para a saída.',
      map:['#########','#S......#','#######.#','#C..A...#','#.#######','#.......#','#######.#','#......E#','#########'],
      ad:'Seu jogo parou! Baixe esta novidade para continuar!', temptation:'Baixar agora',
      hint:'Isso é uma propaganda dentro da brincadeira. Nico pode fechá-la e pedir ajuda a um adulto antes de baixar alguma coisa.',
      lesson:'A pressa de uma mensagem não precisa decidir por você.'}
  ];
  function mazeStart(level) {
    const map=mazes[level].map;let x=1,y=1;
    map.forEach((row,j)=>{const i=row.indexOf('S');if(i>=0){x=i;y=j;}});
    return {level,x,y,piece:false,cleared:[],pending:null,won:false,moves:0,message:mazes[level].goal};
  }
  function mazeMove(state,dx,dy) {
    if(state.won||state.pending||Math.abs(dx)+Math.abs(dy)!==1)return state;
    const x=state.x+dx,y=state.y+dy,tile=mazes[state.level].map[y]?.[x];
    if(!tile||tile==='#')return {...state,message:'Por aqui tem uma cerca. Experimente outro caminho.'};
    if(tile==='A'&&!state.cleared.includes(x+','+y))return {...state,pending:{x,y},message:'Apareceu uma propaganda. Pare um pouquinho para olhar.'};
    if(tile==='E'&&!state.piece)return {...state,message:'A saída está aqui! Antes, encontre a peça do foguete.'};
    return {...state,x,y,moves:state.moves+1,piece:state.piece||tile==='C',won:tile==='E',message:tile==='C'?'Peça encontrada! Agora vamos para a saída.':tile==='E'?'Nico chegou com a peça do foguete!': 'Um passo de cada vez. Continue pelo caminho.'};
  }
  function dismissAd(state) {
    if(!state.pending)return state;
    const {x,y}=state.pending;
    return {...state,x,y,pending:null,cleared:[...state.cleared,x+','+y],moves:state.moves+1,message:'Anúncio fechado. A brincadeira continua por aqui.'};
  }
  const commands = {entrar:'Entrar',andar:'Andar',luz:'Acender a luz',falar:'Dizer olá',acenar:'Acenar'};
  const plays = [
    {name:'Um olá no palco',goal:'Faça Tico entrar e dizer olá com a luz acesa.',allowed:['entrar','luz','falar'],limit:5,target:0,wave:false},
    {name:'Na marca amarela',goal:'Leve Tico até a marca amarela. Com a luz acesa, faça ele dizer olá.',allowed:['entrar','andar','luz','falar'],limit:6,target:1,wave:false},
    {name:'O grande espetáculo',goal:'Leve Tico até a marca azul, acenda a luz, diga olá e termine com um aceno.',allowed:['entrar','andar','luz','falar','acenar'],limit:8,target:2,wave:true}
  ];
  const theaterStart=()=>({entered:false,position:0,light:false,spoke:false,waved:false,bubble:'',error:''});
  function theaterStep(state,command,level) {
    const next={...state,error:'',bubble:'',lastCommand:command},play=plays[level];
    if(!play.allowed.includes(command))return {...next,error:'Esse comando não faz parte desta cena.'};
    if(command==='entrar'){if(next.entered)return {...next,error:'Tico já entrou. Experimente retirar a entrada repetida.'};next.entered=true;}
    if(command==='andar'){
      if(!next.entered)return {...next,error:'Tico precisa entrar no palco antes de andar.'};
      if(next.position===2)return {...next,error:'Tico chegou ao fim do palco. Podemos retirar esse passo.'};
      next.position++;
    }
    if(command==='luz')next.light=true;
    if(command==='falar'){
      if(!next.entered)return {...next,error:'Tico ainda está nos bastidores. Coloque Entrar antes da fala.'};
      if(!next.light)return {...next,error:'Está faltando luz para a apresentação. Coloque Acender a luz antes da fala.'};
      if(next.position!==play.target)return {...next,error:'A fala precisa acontecer na marca combinada. Vamos ajustar os passos?'};
      next.spoke=true;next.bubble='Olá, turma!';
    }
    if(command==='acenar'){
      if(!next.spoke)return {...next,error:'O aceno encerra a cena. Experimente colocá-lo depois da fala.'};
      next.waved=true;next.bubble='Até a próxima!';
    }
    return next;
  }
  function theaterSuccess(state,level){return !state.error&&state.entered&&state.light&&state.position===plays[level].target&&state.spoke&&(!plays[level].wave||(state.waved&&state.lastCommand==='acenar'));}
  const api={mazes,mazeStart,mazeMove,dismissAd,plays,commands,theaterStart,theaterStep,theaterSuccess};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.QuintalGames=api;
})();
