(() => {
  const link = document.getElementById('racePortal');
  function refresh() {
    const count = Oficina.stats().phases;
    const open = count >= 10;
    link.classList.toggle('locked', !open);
    link.setAttribute('aria-label',open?'Jogar Grande Prêmio das Dimensões':'Corrida das Dimensões: conclua 10 fases para desbloquear');
    link.querySelector('span').textContent = open?'🏁 Grande Prêmio':'🔒 Corrida · '+count+'/10';
  }
  link.addEventListener('click',event => {
    const count = Oficina.stats().phases;
    if(count < 10){event.preventDefault();alert('Complete 10 fases para liberar a corrida. Você já concluiu '+count+'!');}
  });
  for(const event of ['pageshow','storage','fase-concluida']) window.addEventListener(event,refresh);
  refresh();
})();
