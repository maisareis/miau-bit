/* Miau & Bit — cópias locais de conquistas, sem envio de arquivos. */
(() => {
  'use strict';
  const FORMAT = 'miau-bit-conquistas';
  const MAX_BYTES = 128 * 1024;
  const forbidden = new Set(['__proto__', 'prototype', 'constructor']);
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const idOK = value => typeof value === 'string' && /^[a-z][a-z0-9-]{0,47}$/.test(value) && !forbidden.has(value);
  const numberKeys = {
    'miau-bit-planeta-robos-v1': [0,3], 'miau-bit-planeta-robos-estrelas-v1': [0,3],
    'miau-bit-kart-modelo': [0,2], 'miau-bit-kart-primeiro': [0,1],
    'miau-bit-kart-cor': [0,2], 'miau-bit-kart-roda': [0,2],
    'miau-bit-journey-party-v1': [0, 4], 'miau-bit-journey-party-v2': [0, 4],
    'miau-bit-aventura-mundo': [1, 10], 'miau-bit-dimensao-fragmentos-v1': [0, 3],
    'miau-bit-coracao-dimensoes-fases-v1': [1, 5],
    'miau-bit-labirinto-anuncios-v1': [0, 3], 'miau-bit-teatro-tico-v1': [0, 3],
    'miau-bit-fabrica-bolhas-v1': [0, 6],
    'miau-bit-perfis-espelhados-v1': [0, 3],
    'miau-bit-cofre-duas-chaves-v1': [0, 3],
    'miau-bit-nave-instrucoes-v1': [0, 3]
  };
  const flagKeys = new Set(['miau-bit-intermundo-glitch-completo', 'miau-bit-dimensao-3d-concluida',
    'miau-bit-guardiao-das-dimensoes', 'miau-bit-floresta-luzes-offline-vitoria']);
  for (let n = 1; n <= 10; n++) {
    numberKeys['miau-bit-aventura-mundo' + n] = [1, 5];
    for (let l = 1; l <= 5; l++) flagKeys.add('miau-bit-kart-bonus-'+n+'-'+l);
    flagKeys.add('miau-bit-aventura-mundo' + n + '-completo');
  }
  for (let n = 1; n <= 5; n++) flagKeys.add('miau-bit-dimensao-3d-fase-' + n + '-concluida');
  const SOS_KEY = 'miau-bit.sos.planeta.v1';
  const typeOf = key => key === SOS_KEY ? 'sos' : key === 'miau-bit-stars-v1' ? 'stars' : key === 'miau-bit-phases-v1' ? 'phases'
    : key === 'miauBitCorrida3d' ? 'race' : key === 'miau-bit-aventura-personagem' ? 'character'
    : Object.prototype.hasOwnProperty.call(numberKeys, key) ? 'number' : flagKeys.has(key) ? 'flag' : null;
  const keys = ['miau-bit-stars-v1', 'miau-bit-phases-v1', ...Object.keys(numberKeys), ...flagKeys,
    'miau-bit-aventura-personagem', 'miauBitCorrida3d', SOS_KEY];
  const fail = () => { throw new Error('Este arquivo não é uma cópia válida das conquistas do Miau & Bit.'); };
  function decode(key, raw) {
    if (typeof raw !== 'string' || raw.length > MAX_BYTES) return fail();
    const type = typeOf(key);
    if (!type) return fail();
    if (type === 'sos') {
      let value; try { value = JSON.parse(raw); } catch (_) { return fail(); }
      if (!isRecord(value) || !Array.isArray(value.wins) || !Array.isArray(value.off)) return fail();
      if (value.wins.length > 10 || !value.wins.every(n => Number.isInteger(n) && n >= 1 && n <= 10)) return fail();
      const wins = [...new Set(value.wins)].sort((a,b) => a-b);
      const unlock = [0,2,5,8,10,10];
      if (!Number.isInteger(value.paint) || value.paint < 0 || value.paint >= unlock.length || unlock[value.paint] > wins.length) return fail();
      if (value.off.length > 4 || !value.off.every(n => [1,4,7,9].includes(n) && n <= wins.length)) return fail();
      return {wins, paint:value.paint, off:[...new Set(value.off)]};
    }

    if (type === 'number') {
      const value = Number(raw), bounds = numberKeys[key];
      if (!/^\d+$/.test(raw) || !Number.isSafeInteger(value) || value < bounds[0] || value > bounds[1]) return fail();
      return value;
    }
    if (type === 'flag') { if (raw !== 'sim' && raw !== '1') return fail(); return raw; }
    if (type === 'character') { if (!['miau', 'luma'].includes(raw)) return fail(); return raw; }
    let value; try { value = JSON.parse(raw); } catch (_) { return fail(); }
    if (type === 'stars') {
      if (!Array.isArray(value) || value.length > 256 || !value.every(idOK)) return fail();
      return [...new Set(value)];
    }
    if (!isRecord(value) || Object.keys(value).length > 256) return fail();
    const clean = Object.create(null);
    for (const [id, item] of Object.entries(value)) {
      if (type === 'phases') {
        if (!idOK(id) || !Number.isSafeInteger(item) || item < 0 || item > 1000) return fail();
      } else if (!/^[0-3]$/.test(id) || typeof item !== 'boolean') return fail();
      clean[id] = item;
    }
    return clean;
  }
  function validate(payload) {
    if (!isRecord(payload) || payload.format !== FORMAT || payload.version !== 1 || !isRecord(payload.progress)) return fail();
    if (Object.keys(payload.progress).length > keys.length) return fail();
    const progress = Object.create(null);
    for (const [key, raw] of Object.entries(payload.progress)) { decode(key, raw); progress[key] = raw; }
    if (!Object.keys(progress).length) return fail();
    return {format: FORMAT, version: 1, savedAt: typeof payload.savedAt === 'string' ? payload.savedAt : '', progress};
  }
  function read(storage) {
    const progress = Object.create(null);
    for (const key of keys) {
      const raw = storage.getItem(key);
      if (raw === null) continue;
      try { decode(key, raw); progress[key] = raw; } catch (_) { /* valor inválido no aparelho: ignora só essa chave */ }
    }
    return progress;
  }
  function summary(progress) {
    const stars = progress['miau-bit-stars-v1'] ? decode('miau-bit-stars-v1', progress['miau-bit-stars-v1']).length : 0;
    const phases = progress['miau-bit-phases-v1'] ? Object.values(decode('miau-bit-phases-v1', progress['miau-bit-phases-v1'])).reduce((a, b) => a + b, 0) : 0;
    const worlds = [...flagKeys].filter(key => /aventura-mundo\d+-completo$/.test(key) && progress[key]).length;
    const extras = ['miau-bit-labirinto-anuncios-v1', 'miau-bit-teatro-tico-v1', 'miau-bit-fabrica-bolhas-v1',
      'miau-bit-perfis-espelhados-v1', 'miau-bit-cofre-duas-chaves-v1', 'miau-bit-nave-instrucoes-v1'].reduce((total,key) => total + (progress[key] ? decode(key,progress[key]) : 0), 0);
    const sos = progress[SOS_KEY] ? decode(SOS_KEY, progress[SOS_KEY]).wins.length : 0;
    return {stars, phases, worlds, extras, sos};
  }
  function exportData(storage) {
    const progress = read(storage);
    if (!Object.keys(progress).length) throw new Error('Ainda não há conquistas guardadas neste aparelho. Depois de brincar, volte para salvar sua cópia.');
    return {format: FORMAT, version: 1, savedAt: new Date().toISOString(), progress};
  }
  function planImport(payload, storage) {
    const incoming = validate(payload), current = read(storage), merged = Object.assign(Object.create(null), current);
    for (const [key, raw] of Object.entries(incoming.progress)) {
      const a = current[key] === undefined ? null : decode(key, current[key]), b = decode(key, raw), type = typeOf(key);
      if (a === null) { merged[key] = raw; continue; }
      if (type === 'sos') {
        const wins = [...new Set([...a.wins, ...b.wins])].sort((x,y) => x-y);
        const off = [...new Set([...a.off, ...b.off])].filter(n => n <= wins.length);
        merged[key] = JSON.stringify({wins, paint:a.paint || b.paint, off});
      }
      else if (type === 'stars') merged[key] = JSON.stringify([...new Set([...a, ...b])]);
      else if (type === 'phases' || type === 'race') {
        const joined = Object.assign(Object.create(null), a);
        for (const [id, value] of Object.entries(b)) joined[id] = type === 'race' ? !!joined[id] || value : Math.max(joined[id] || 0, value);
        merged[key] = JSON.stringify(joined);
      } else if (key.startsWith('miau-bit-kart-') && type === 'number') merged[key] = String(b);
      else if (type === 'number') merged[key] = String(Math.max(a, b));
      // Existing completion flags and character choices keep their exact values.
    }
    return {incoming, current, merged, before: summary(current), after: summary(merged)};
  }
  function importData(payload, storage) {
    const plan = planImport(payload, storage), changed = [];
    try {
      for (const [key, value] of Object.entries(plan.merged)) {
        if (storage.getItem(key) === value) continue;
        const previous = storage.getItem(key); storage.setItem(key, value); changed.push([key, previous]);
      }
    } catch (error) {
      for (const [key, previous] of changed.reverse()) {
        if (previous === null) storage.removeItem(key); else storage.setItem(key, previous);
      }
      throw new Error('Não foi possível guardar as conquistas neste navegador. Sua cópia continua disponível para tentar novamente.');
    }
    return plan;
  }
  window.MiauBitProgress = Object.freeze({exportData, validate, planImport, importData, summary, maxBytes: MAX_BYTES});
  const exportButton = document.getElementById('progress-export');
  if (!exportButton) return;
  const input = document.getElementById('progress-file'), status = document.getElementById('progress-transfer-status');
  const review = document.getElementById('progress-import-review'), description = document.getElementById('progress-import-description');
  let pending = null;
  const counts = value => (value.sos ? value.sos + ' missões da Cidade dos Robôs, ' : '') + value.stars + ' aventuras descobertas, ' + value.phases + ' fases e ' + value.worlds + ' mundos concluídos' + (value.extras ? ', mais ' + value.extras + ' desafios das brincadeiras da turma' : '');
  const report = message => { status.textContent = message; };
  exportButton.addEventListener('click', () => {
    try {
      const data = exportData(window.localStorage), blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = 'miau-bit-conquistas-' + data.savedAt.slice(0, 10) + '.json';
      document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
      report('Sua cópia está pronta para guardar: ' + counts(summary(data.progress)) + '.');
    } catch (error) { report(error.message); }
  });
  document.getElementById('progress-choose-file').addEventListener('click', () => { input.value = ''; input.click(); });
  input.addEventListener('change', () => {
    pending = null; review.hidden = true;
    const file = input.files && input.files[0]; if (!file) return;
    if (file.size > MAX_BYTES) { report('Esse arquivo é grande demais. Escolha uma cópia de conquistas salva pelo Miau & Bit.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const candidate = validate(JSON.parse(String(reader.result))), plan = planImport(candidate, window.localStorage);
        pending = candidate;
        description.textContent = 'Ao juntar esta cópia, o aparelho ficará com ' + counts(plan.after) + '. As conquistas que já estão aqui continuam valendo.';
        review.hidden = false; report('Cópia encontrada. Confira antes de adicionar.');
        document.getElementById('progress-confirm-import').focus();
      } catch (_) { report('Não conseguimos abrir essa cópia. Escolha o arquivo de conquistas salvo pelo Miau & Bit.'); }
    };
    reader.onerror = () => report('Não foi possível ler o arquivo. Tente selecioná-lo novamente.'); reader.readAsText(file);
  });
  document.getElementById('progress-cancel-import').addEventListener('click', () => {
    pending = null; review.hidden = true; report('Tudo continua como estava.'); document.getElementById('progress-choose-file').focus();
  });
  document.getElementById('progress-confirm-import').addEventListener('click', () => {
    if (!pending) return;
    try {
      const result = importData(pending, window.localStorage); pending = null; review.hidden = true;
      window.dispatchEvent(new Event('miau:progress-imported'));
      report('Conquistas reunidas! Agora temos ' + counts(result.after) + '. Reabra as aventuras que estavam em outra aba.');
      document.getElementById('progress-choose-file').focus();
    } catch (error) { report(error.message); }
  });
  
})();
