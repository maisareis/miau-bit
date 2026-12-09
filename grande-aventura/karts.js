'use strict';
const Oficina = (() => {
  const prefix = 'miau-bit-kart-';
  const models = [
    {name:'Bolha do Tico', icon:'🫧', effect:'Bolhas azuis'},
    {name:'Cometa da Luma', icon:'🌠', effect:'Rastro de estrelas'},
    {name:'Vagalume da Bia', icon:'✨', effect:'Luzes de vagalume'}
  ];
  const colors = ['#24b9b5','#eb8255','#a17be8'];
  const rims = ['#f7c958','#d1e2ef','#74edb5'];
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(prefix + key, value); return true; } catch { return false; }
  }
  function number(key, max) {
    const n = Number(read(prefix + key));
    return Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
  }
  function stats() {
    let phases = 0, bonus = 0;
    for (let w = 1; w <= 10; w++) {
      const key = 'miau-bit-aventura-mundo' + w;
      if (read(key + '-completo') === 'sim') phases = w * 5;
      else phases += Math.min(4, Math.max(0, (Number(read(key)) || 1) - 1));
      for (let l = 1; l <= 5; l++) bonus += number('bonus-' + w + '-' + l, 1);
    }
    return {phases, gears: phases * 8 + bonus * 4};
  }
  function available(id, stats, first) {
    if (stats.phases < 10) return false;
    if (id === 2) return stats.gears >= 144;
    return first === null || Number(first) === id || stats.gears >= 112;
  }
  function settings() {
    const first = read(prefix + 'primeiro');
    const model = number('modelo', 2);
    return {first, model: first !== null && available(model, stats(), first) ? model : null,
      color:number('cor',2), rim:number('roda',2)};
  }
  return {models, colors, rims, stats, settings, available, number, save};
})();
