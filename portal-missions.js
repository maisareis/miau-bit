/* Pequenas missões de faz de conta. Não alteram as conquistas dos jogos. */
(() => {
  'use strict';
  const missions = [
    {theme: 'CUIDADOS NA INTERNET', character: 'Luma', art: 'permissoes',
      question: 'Um jogo de foguete pediu a localização da Luma. O que ela pode fazer?',
      options: ['Pedir ajuda a um adulto antes de aceitar.', 'Aceitar sem entender para começar logo.'], correct: 0,
      good: 'Boa ideia! Luma pode conferir com um adulto se esse acesso faz sentido para a brincadeira.',
      retry: 'Luma pode fazer uma pausa. Vamos procurar uma escolha que ajude a entender o pedido?',
      game: 'permissoes', fallback: 'safety', video: 'https://youtu.be/izf3g7Fpibw', videoLabel: 'Ver a história da Luma'},
    {theme: 'JOGAR COM CUIDADO', character: 'Nico', art: 'senhas',
      question: 'Um jogador pediu o endereço da casa do Nico. E agora?',
      options: ['Mandar o endereço para continuar a partida.', 'Não compartilhar e chamar um adulto de confiança.'], correct: 1,
      good: 'Isso! O endereço é uma informação pessoal. Nico pode parar a conversa e procurar ajuda.',
      retry: 'Nico pode continuar brincando sem contar onde mora. Que outra escolha ajuda a cuidar dele?',
      game: 'amigo', fallback: 'safety', video: 'https://youtu.be/q0HkjPpdj0U', videoLabel: 'Ver a história do Nico'},
    {theme: 'PEQUENOS PROGRAMADORES', character: 'Tico', art: 'receita',
      question: 'Tico precisa levar uma bolinha até o cesto. Como podemos ajudar?',
      options: ['Dar comandos claros, um passo de cada vez.', 'Falar vários comandos ao mesmo tempo.'], correct: 0,
      good: 'Muito bem! Tico pode seguir os passos na ordem. Se algo sair diferente, a turma testa outra vez.',
      retry: 'Muitos pedidos juntos podem confundir o Tico. Vamos escolher outro jeito de explicar?',
      game: 'scratch', fallback: 'scratch', video: 'https://youtu.be/m3-jZe6L-ww', videoLabel: 'Ver a história do Tico'}
  ];
  let current = 0;
  function render() {
    if (!document.querySelector('.hero') || document.getElementById('portal-mission')) return;
    const host = document.createElement('section'); host.id = 'portal-mission'; host.className = 'portal-mission';
    host.setAttribute('aria-labelledby', 'portal-mission-title');
    const anchor = document.querySelector('.journey-banner') || document.querySelector('.welcome-strip');
    if (!anchor) return; anchor.insertAdjacentElement('afterend', host);
    draw(host, false);
  }
  function draw(host, focus) {
    const mission = missions[current];
    host.innerHTML = '<div class="mission-picture" aria-hidden="true">' + bonusCardArt(mission.art) +
      '<span>Uma ideia com ' + mission.character + '</span></div><div class="mission-copy"><span class="eyebrow">MISSÃO DO QUINTAL · ' + mission.theme +
      '</span><h2 id="portal-mission-title">Uma escolha pode fazer diferença.</h2><fieldset class="mission-question"><legend tabindex="-1">' + mission.question +
      '</legend><div class="mission-choices">' + mission.options.map((text, i) => '<button class="mission-option" type="button" data-mission-option="' + i + '">' + text +
      '</button>').join('') + '</div></fieldset><p class="mission-feedback" role="status" aria-live="polite">Pode pensar com calma e tentar de novo.</p>' +
      '<div class="mission-links" hidden></div><button class="text-button mission-next" type="button">Outra missão</button></div>';
    const feedback = host.querySelector('.mission-feedback');
    host.querySelectorAll('[data-mission-option]').forEach(button => button.addEventListener('click', () => {
      const correct = Number(button.dataset.missionOption) === mission.correct;
      host.querySelectorAll('[data-mission-option]').forEach(option => option.classList.remove('is-chosen'));
      button.classList.add('is-chosen'); feedback.textContent = correct ? mission.good : mission.retry;
      feedback.classList.toggle('mission-success', correct);
      if (!correct) return;
      host.querySelectorAll('[data-mission-option]').forEach(option => option.disabled = true);
      let game = adventures.find(item => item.id === mission.game);
      if (!game || !adventureUnlocked(game)) game = adventures.find(item => item.id === mission.fallback);
      const phase = Math.min(phaseCount(game.id), completedPhases(game.id) + 1);
      const links = host.querySelector('.mission-links'); links.hidden = false;
      links.innerHTML = '<a class="button primary small" href="' + phaseURL(game.id, phase) + '">Continuar brincando</a>' +
        '<a class="text-link" href="' + mission.video + '" target="_blank" rel="noopener noreferrer">' + mission.videoLabel + '</a>';
      links.querySelector('[target]').addEventListener('click', event => {
        if (!navigator.onLine) { event.preventDefault(); toast('Para assistir à história, conecte à internet. A missão continua aqui!'); }
      });
    }));
    host.querySelector('.mission-next').addEventListener('click', () => { current = (current + 1) % missions.length; draw(host, true); });
    if (focus) host.querySelector('legend').focus({preventScroll: true});
  }
  window.addEventListener('miau:pagechange', render); render();
})();
