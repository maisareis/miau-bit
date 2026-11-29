(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const play = byId('play');
  const feedback = byId('feedback');
  const next = byId('next');
  const {read, save, phases, readGoal} = QuintalUI;
  const game = document.body.dataset.game;
  const key = 'miau-bit-' + game + '-v1';
  let current = Math.min(read(key), 2);
  let generation = 0;
  let won = false;

  function button(label, action, className = 'soft-button') {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = className;
    element.textContent = label;
    element.onclick = action;
    return element;
  }

  function finish(message) {
    won = true;
    save(key, current + 1);
    phases(key, current, index => { load(index); byId('level-name').focus(); });
    feedback.textContent = message;
    next.textContent = current < 2 ? 'Próxima fase →' : 'Jogar desde o começo ↻';
    next.hidden = false;
    next.focus();
  }

  const profiles = [
    {name:'O perfil do Miau', clue:'Na oficina, Miau mostrou que seu usuário é @miau.oficina.',
      cards:[['@miau.oflcina','Abra este link para ganhar uma peça!'],['@miau.oficina','A peça está na nossa bancada.']],
      actions:['Abrir o link do primeiro perfil','Conferir o usuário que Miau mostrou na oficina'],
      answer:1, success:'Bia achou o usuário certo! Uma letrinha diferente já muda o endereço do perfil.',
      hint:'Compare o nome depois do @ com o que Miau mostrou. Você consegue encontrar a letra trocada?'},
    {name:'Um pedido do Bit?', clue:'Os dois perfis parecem ser do Bit. Um deles pede um segredo.',
      cards:[['@bit.quintal','Me manda o código que chegou no seu aparelho. É urgente!'],['@bit_quintal','Oi, Bia! Te vejo no quintal.']],
      actions:['Enviar o código para ajudar','Guardar o código e falar com Bit por um contato conhecido'],
      answer:1, success:'Código protegido! Bia falou com Bit pelo contato que já conhecia.',
      hint:'Esse código funciona como uma chave. Guarde-o com você e confira quem fez o pedido.'},
    {name:'O convite das duas Lumas', clue:'Bia recebeu dois convites diferentes e quer confirmar qual foi enviado pela amiga.',
      cards:[['@luma.jardim','Tem uma surpresa no jardim. Vamos conversar?'],['@luma_jardim','Clique aqui agora e informe onde você mora para participar!']],
      actions:['Verificar com Luma pelo contato que Bia já usa','Enviar o endereço para garantir a surpresa'],
      answer:0, success:'Mistério resolvido! Bia confirmou o convite com Luma usando o contato que já conhecia.',
      hint:'Bia pode confirmar o convite sem clicar em links nem enviar o endereço.'}
  ];

  function renderProfiles() {
    const level = profiles[current];
    play.innerHTML = '<div class="profile-grid"></div><p>O que Bia deve fazer?</p><div class="mission-actions"></div>';
    const cards = play.querySelector('.profile-grid');
    for (const [user, message] of level.cards) {
      const card = document.createElement('article');
      card.innerHTML = '<span class="profile-avatar" aria-hidden="true">👤</span><h3></h3><p></p>';
      card.querySelector('h3').textContent = user;
      card.querySelector('p').textContent = message;
      cards.append(card);
    }
    const controls = play.querySelector('.mission-actions');
    level.actions.forEach((action, index) => controls.append(button(action, () => {
      if (won) return;
      if (index !== level.answer) {
        feedback.textContent = level.hint;
        return;
      }
      controls.querySelectorAll('button').forEach(control => control.disabled = true);
      finish(level.success);
    })));
  }

  const vaults = [
    {name:'O cofre da oficina', clue:'A invenção do Miau está no cofre. Use a senha “lua e pipoca” e depois o cartão que Tico guardou.',
      steps:[['Escolha a senha do cofre',['lua e pipoca','tico','1234'],0],['Qual é a segunda chave?',['Outra senha','Cartão de Tico','O nome do Miau'],1]],
      note:'A primeira chave é algo que você sabe. A segunda é algo que você tem.'},
    {name:'O código do aparelho', clue:'Na brincadeira, a senha é “nuvem e tambor”. Digite o código que aparece no seu aparelho de faz de conta.',
      code:'482', steps:[['Qual é a senha combinada?',['nuvem e tambor','nuvem e trompete','tambor123'],0],['Qual código apareceu no seu aparelho?',['428','824','482'],2]],
      note:'A senha e o código são duas etapas. Use o código só na tela em que você mesmo começou a entrar.'},
    {name:'O pedido surpresa', clue:'Nico já entrou no cofre e tudo estava tranquilo. De repente chegou um pedido de aprovação que ele não iniciou.',
      steps:[['O que Nico deve fazer com o pedido?',['Aprovar rapidinho','Recusar o pedido','Enviar a senha'],1],['A quem Nico pode pedir ajuda?',['Um estranho que mandou mensagem','Qualquer perfil com a foto do Miau','Um adulto de confiança'],2]],
      note:'Se chegar um pedido que você não iniciou, recuse e fale com um adulto de confiança.'}
  ];

  function renderVault() {
    const level = vaults[current];
    let step = 0;
    const lock = document.createElement('div');
    lock.className = 'vault-lock';
    const controls = document.createElement('div');
    const prompt = document.createElement('h3');
    const choices = document.createElement('div');
    choices.className = 'mission-actions';
    controls.append(prompt, choices);
    if (level.code) {
      const device = document.createElement('p');
      device.className = 'device-code';
      device.textContent = '📱 Seu aparelho de faz de conta mostra ' + level.code;
      controls.prepend(device);
    }
    play.replaceChildren(lock, controls);
    function showStep() {
      lock.textContent = (step ? '🔓' : '🔒') + ' ' + (step + 1) + ' de 2 etapas';
      const [question, options, answer] = level.steps[step];
      prompt.textContent = question;
      choices.replaceChildren(...options.map((option, index) => button(option, () => {
        if (index !== answer) {
          feedback.textContent = step === 0 ? 'Leia a missão mais uma vez e tente outra opção.' : 'Confira a segunda etapa e tente outra opção.';
          return;
        }
        if (++step === level.steps.length) {
          lock.textContent = current === 2 ? '🛡️ Acesso protegido' : '🔓 Cofre aberto';
          choices.querySelectorAll('button').forEach(control => control.disabled = true);
          finish(level.note);
          return;
        }
        feedback.textContent = 'Primeira etapa concluída!';
        showStep();
        choices.firstElementChild.focus();
      })));
    }
    showStep();
  }

  const space = [
    {name:'Resgate do Bit', friend:'Bit', map:['....','S.XG','....','....'], limit:5},
    {name:'Resgate da Luma', friend:'Luma', map:['..G.','.XX.','S.X.','....'], limit:8},
    {name:'Resgate do Tico', friend:'Tico', map:['..XG','.XX.','..X.','S...'], limit:8}
  ];
  const directions = [['↑','Cima',0,-1],['↓','Baixo',0,1],['←','Esquerda',-1,0],['→','Direita',1,0]];

  function renderSpace() {
    const level = space[current];
    const cells = level.map.join('');
    const start = cells.indexOf('S');
    const blocks = [];
    let running = false;
    play.innerHTML = '<div class="ship-layout"><div><div class="ship-grid" role="img"></div><p class="ship-legend">🚀 Nave · 🪨 Asteroide · 🛟 Amigo</p></div><div><h3>Blocos de movimento</h3><div class="mission-actions directions"></div><h3 class="block-count"></h3><ol class="ship-program" aria-label="Seus comandos"></ol><div class="mission-actions ship-actions"></div></div></div>';
    const board = play.querySelector('.ship-grid');
    const bank = play.querySelector('.directions');
    const program = play.querySelector('.ship-program');
    const actions = play.querySelector('.ship-actions');
    const run = button('Testar percurso', runProgram, 'primary-button');
    const clear = button('Limpar blocos', () => {
      blocks.length = 0;
      drawBoard(start);
      drawProgram();
      feedback.textContent = 'Agora você pode montar outro percurso.';
    });
    const directionButtons = directions.map(direction => button(direction[0] + ' ' + direction[1], () => {
      blocks.push(direction);
      drawProgram();
    }));
    bank.append(...directionButtons);
    actions.append(run, clear);

    function drawBoard(position) {
      const names = {X:'asteroide',G:level.friend,S:'partida'};
      const describe = index => 'linha ' + (Math.floor(index / 4) + 1) + ', coluna ' + (index % 4 + 1);
      const landmarks = [...cells].flatMap((cell, index) => names[cell] ? [names[cell] + ' na ' + describe(index)] : []);
      board.setAttribute('aria-label', ['Nave na ' + describe(position), ...landmarks].join('. '));
      board.innerHTML = [...cells].map((cell, index) =>
        '<span class="ship-cell cell-' + cell.toLowerCase() + '" aria-hidden="true">' +
        (index === position ? '🚀' : ({X:'🪨',G:'🛟',S:'◌'})[cell] || '·') + '</span>'
      ).join('');
    }

    function drawProgram() {
      const disabled = running || won;
      run.disabled = clear.disabled = disabled || !blocks.length;
      directionButtons.forEach(control => control.disabled = disabled || blocks.length === level.limit);
      play.querySelector('.block-count').textContent = 'Seus blocos (' + blocks.length + ' de ' + level.limit + ')';
      while (program.children.length > blocks.length) program.lastElementChild.remove();
      blocks.forEach((direction, index) => {
        let item = program.children[index];
        if (!item) {
          item = document.createElement('li');
          item.append(button('', () => {
            blocks.splice(index, 1);
            drawProgram();
            (program.children[index]?.firstElementChild || bank.firstElementChild).focus();
          }));
          program.append(item);
        }
        const control = item.firstElementChild;
        control.textContent = direction[0] + ' ×';
        control.setAttribute('aria-label', 'Retirar bloco ' + (index + 1) + ', ' + direction[1]);
        control.disabled = disabled;
      });
    }

    async function runProgram() {
      running = true;
      const token = generation;
      let x = start % 4, y = Math.floor(start / 4);
      drawBoard(start);
      drawProgram();
      for (const [arrow, , dx, dy] of blocks) {
        feedback.textContent = 'Executando ' + arrow;
        await new Promise(resolve => setTimeout(resolve, 330));
        if (generation !== token) return;
        x += dx;
        y += dy;
        if (x < 0 || x >= 4 || y < 0 || y >= 4 || cells[y * 4 + x] === 'X') {
          feedback.textContent = 'A nave encontrou um obstáculo ou saiu do mapa. Retire um bloco e ajuste o trajeto.';
          running = false;
          drawProgram();
          run.focus();
          return;
        }
        drawBoard(y * 4 + x);
        if (cells[y * 4 + x] === 'G') {
          finish(level.friend + ' foi resgatado! Você encontrou um caminho com blocos de movimento.');
          drawProgram();
          return;
        }
      }
      running = false;
      feedback.textContent = 'O percurso acabou antes do resgate. Olhe onde a nave parou e ajuste os blocos.';
      drawProgram();
      run.focus();
    }
    drawBoard(start);
    drawProgram();
  }

  const [levels, render] = {
    'perfis-espelhados': [profiles, renderProfiles],
    'cofre-duas-chaves': [vaults, renderVault],
    'nave-instrucoes': [space, renderSpace]
  }[game];

  function load(index) {
    current = index;
    generation++;
    won = false;
    const level = levels[index];
    byId('level-name').textContent = level.name;
    byId('goal').textContent = level.clue || 'Monte um percurso para resgatar ' + level.friend + '. Toque em um bloco da sequência para retirá-lo e desvie dos asteroides.';
    feedback.textContent = 'Quando estiver pronto, faça sua primeira tentativa.';
    next.hidden = true;
    phases(key, current, index => { load(index); byId('level-name').focus(); });
    render();
  }

  next.onclick = () => {
    load((current + 1) % levels.length);
    byId('level-name').focus();
  };
  readGoal();
  load(current);
})();
