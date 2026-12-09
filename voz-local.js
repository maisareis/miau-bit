/* Miau & Bit — leitura em voz alta somente com vozes do próprio aparelho.
   Só usamos vozes com localService === true, que são geradas no aparelho,
   sem enviar o texto para a internet. Se não houver voz local em português,
   o botão de leitura fica escondido (as histórias continuam podendo ser lidas
   por um adulto). Nenhum dado sai do aparelho. */
(function () {
  'use strict';
  var suportado = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  var voz = null;
  var ouvintes = [];

  function avisar() {
    var disponivel = !!voz;
    ouvintes = ouvintes.filter(function (fn) {
      try { return fn(disponivel) !== false; } catch (e) { return false; }
    });
  }

  function escolher() {
    if (!suportado) return;
    var todas = [];
    try { todas = window.speechSynthesis.getVoices() || []; } catch (e) { todas = []; }
    var ptBR = function (v) { return /^pt[-_]br$/i.test(v.lang || ''); };
    var pt = function (v) { return /^pt([-_]|$)/i.test(v.lang || ''); };
    voz = todas.filter(function (v) { return v.localService === true && ptBR(v); })[0] ||
          todas.filter(function (v) { return v.localService === true && pt(v); })[0] || null;
    avisar();
  }

  if (suportado) {
    escolher();
    if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', escolher);
    else window.speechSynthesis.onvoiceschanged = escolher;
  }

  window.VozLocal = {
    disponivel: function () { return suportado && !!voz; },
    /* Chama fn(disponivel) agora e sempre que a lista de vozes mudar.
       Se fn devolver false, deixa de ser chamada. */
    aoMudar: function (fn) {
      ouvintes.push(fn);
      try { if (fn(this.disponivel()) === false) ouvintes.pop(); } catch (e) { ouvintes.pop(); }
    },
    falar: function (texto, opcoes) {
      if (!this.disponivel()) return null;
      opcoes = opcoes || {};
      var fala = new SpeechSynthesisUtterance(texto);
      fala.voice = voz;
      fala.lang = voz.lang;
      fala.rate = opcoes.rate || 0.9;
      if (opcoes.onend) fala.onend = opcoes.onend;
      if (opcoes.onerror) fala.onerror = opcoes.onerror;
      window.speechSynthesis.speak(fala);
      return fala;
    },
    parar: function () {
      try { if (suportado) window.speechSynthesis.cancel(); } catch (e) {}
    }
  };
})();
