/* Regras da Fábrica de Bolhas. Sem acesso ao navegador ou ao progresso. */
(() => {
  'use strict';
  const conditions = {
    small: 'Pequena', large: 'Grande', flower: 'Com flor', drop: 'Com gota',
    ready: 'Pronta para o pedido', always: 'Qualquer bolha'
  };
  const actions = {grow:'Aumentar', shrink:'Diminuir', flower:'Colocar flor', drop:'Colocar gota', release:'Soltar'};
  const bubble = (size,mark) => ({size,mark});
  const levels = [
    {name:'Bolhas grandonas', goal:'Faça duas bolhas grandes voarem!', target:{size:'large'},
      inputs:[bubble('small','drop'),bubble('large','flower')], rounds:1, limit:2,
      conditions:['small','large','always'], actions:['grow','release'], starter:[{when:'small',action:'grow'}],
      hints:['A primeira regra já aumenta as pequenas. Como soltamos uma bolha grande?', 'Experimente: se for grande, soltar.'],
      lesson:'Uma regra escolhe o que fazer. A mesma bolha pode passar por mais de uma regra.'},
    {name:'Pequenas, por favor!', goal:'Agora o pedido é de duas bolhas pequenas.', target:{size:'small'},
      inputs:[bubble('large','flower'),bubble('small','drop')], rounds:1, limit:2,
      conditions:['small','large','always'], actions:['shrink','release'],
      hints:['Uma bolha grande precisa diminuir antes de sair.', 'Experimente: grande, diminuir; pequena, soltar.'],
      lesson:'Mudou o pedido? Podemos mudar as instruções e testar de novo.'},
    {name:'Um jardim de bolhas', goal:'Entregue três bolhas com flor. O tamanho pode variar.', target:{mark:'flower'},
      inputs:[bubble('small','drop'),bubble('large','flower'),bubble('large','drop')], rounds:1, limit:2,
      conditions:['flower','drop','always'], actions:['flower','release'],
      hints:['A cor vem com um desenho: rosa tem flor, azul tem gota.', 'Experimente: com gota, colocar flor; com flor, soltar.'],
      lesson:'Também podemos criar regras usando os desenhos das bolhas.'},
    {name:'Duas pistas no pedido', goal:'Tico quer três bolhas grandes com gota.', target:{size:'large',mark:'drop'},
      inputs:[bubble('small','flower'),bubble('large','drop'),bubble('small','drop')], rounds:1, limit:3,
      conditions:['small','flower','ready','always'], actions:['grow','drop','release'],
      hints:['Confira o tamanho e o desenho. Só solte quando os dois estiverem certos.', 'Experimente: pequena, aumentar; com flor, colocar gota; pronta para o pedido, soltar.'],
      lesson:'Dividir um pedido em pequenas verificações ajuda a resolver o desafio.'},
    {name:'Mais uma volta!', goal:'Faça três bolhas grandes com flor. Repita a receita três vezes.', target:{size:'large',mark:'flower'},
      inputs:[bubble('small','drop')], rounds:3, limit:3, loop:true,
      conditions:['small','drop','ready','always'], actions:['grow','flower','release'],
      hints:['Cada volta traz uma bolha. Escolha três voltas no bloco Repetir.', 'Experimente: pequena, aumentar; com gota, colocar flor; pronta, soltar. Repetir: 3 voltas.'],
      lesson:'Repetir usa as mesmas instruções várias vezes, sem copiar todos os blocos.'},
    {name:'O desafio do Tico', goal:'Entregue quatro bolhas pequenas com gota, em duas voltas.', target:{size:'small',mark:'drop'},
      inputs:[bubble('large','flower'),bubble('small','drop')], rounds:2, limit:3, loop:true,
      conditions:['large','flower','ready','always'], actions:['shrink','drop','release'],
      hints:['Cada volta traz duas bolhas. Duas voltas entregam quatro.', 'Experimente: grande, diminuir; com flor, colocar gota; pronta, soltar. Repetir: 2 voltas.'],
      lesson:'Você combinou condições, testes e repetições. A fábrica está pronta para brincar!'}
  ];
  function ready(value,target) {
    return (!target.size || target.size === value.size) && (!target.mark || target.mark === value.mark);
  }
  function matches(value,when,target) {
    if (when === 'always') return true;
    if (when === 'ready') return ready(value,target);
    return when === value.size || when === value.mark;
  }
  function step(value,rules,level) {
    const index = rules.findIndex(rule => matches(value,rule.when,level.target));
    if (index < 0) return {value:{...value}, error:'Esta bolha ficou esperando. Crie uma regra para o tamanho ou desenho dela.'};
    const action = rules[index].action, next = {...value};
    if (!level.conditions.includes(rules[index].when) || !level.actions.includes(action))
      return {value:next,index,error:'Vamos escolher uma condição e uma ação para esta regra.'};
    if (action === 'release') return ready(next,level.target)
      ? {value:next,index,released:true}
      : {value:next,index,error:'Essa bolha saiu diferente do pedido! Vamos ajustar as regras antes de soltá-la.'};
    if (action === 'grow') next.size = 'large';
    if (action === 'shrink') next.size = 'small';
    if (action === 'flower' || action === 'drop') next.mark = action;
    if (next.size === value.size && next.mark === value.mark) {
      const reason = action === 'grow' ? 'Ela já está grande.' : action === 'shrink' ? 'Ela já está pequena.' : 'Ela já tem esse desenho.';
      return {value:next,index,error:reason+' A mesma regra está se repetindo. Tente mudar a condição ou a ordem das regras.'};
    }
    return {value:next,index};
  }
  function trace(input,rules,level) {
    let current = {...input}; const seen = new Set(), steps = [];
    for (let i=0;i<12;i++) {
      const signature = current.size+':'+current.mark;
      if (seen.has(signature)) return {steps,error:'As regras fizeram a bolha voltar ao começo. Vamos mudar uma delas?'};
      seen.add(signature);
      const result = step(current,rules,level); steps.push(result); current=result.value;
      if (result.error || result.released) return {steps,error:result.error || null,released:!!result.released};
    }
    return {steps,error:'Vamos simplificar as regras e testar outra vez.'};
  }
  function queue(level,rounds) {
    const count = Math.max(1,Math.min(3,Number.isInteger(rounds)?rounds:1));
    return Array.from({length:count},(_,round)=>level.inputs.map(value=>({...value,round:round+1}))).flat();
  }
  const api = Object.freeze({conditions,actions,levels,ready,matches,step,trace,queue});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.BubbleFactory = api;
})();
