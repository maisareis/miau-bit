'use strict';
(() => {
  const completed = Oficina.stats().phases;
  if (completed >= 10) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'race-access';
  dialog.setAttribute('aria-labelledby', 'race-access-title');
  dialog.innerHTML = '<h2 id="race-access-title">Grande Prêmio das Dimensões</h2><p>Conclua 10 fases da Grande Aventura para liberar a corrida.</p><p><strong>' + completed + ' de 10 fases concluídas</strong></p><nav aria-label="Continuar aventura"><a href="../grande-aventura/index.html">Ir à Grande Aventura</a><a href="../index.html#inicio">Voltar ao portal</a></nav>';
  const style = document.createElement('style');
  style.textContent = '.race-access{position:fixed;inset:0;margin:auto;width:min(90vw,440px);border:2px solid #70e0db;border-radius:24px;padding:24px;background:#13375a;color:#fff;font:700 17px/1.5 system-ui;z-index:1000}.race-access::backdrop{background:#081630c9}.race-access h2{color:#ffdd6b;line-height:1.15}.race-access nav{display:flex;flex-wrap:wrap;gap:10px}.race-access a{display:inline-block;padding:10px 14px;background:#ffda62;color:#17334a;border-radius:15px;text-decoration:none}.race-access a:focus-visible{outline:3px solid white;outline-offset:3px}';
  document.head.append(style);
  document.body.append(dialog);
  dialog.addEventListener('cancel', event => event.preventDefault());
  window.addEventListener('keydown', event => {
    if (dialog.open && !['Tab', 'Enter'].includes(event.key)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  if (dialog.showModal) dialog.showModal();
  else dialog.setAttribute('open', '');
})();
