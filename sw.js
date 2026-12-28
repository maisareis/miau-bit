'use strict';
const CACHE_PREFIX = 'miau-bit-pwa-';
const CACHE_NAME = 'miau-bit-pwa-sem-contador-20261228-v38-oficina-3d';
const APP_FILES = [
  "assets/miniatura-khht5RnWmFU.jpg",
  "assets/miniatura-2Nu0CSn4wbQ.jpg",
  "assets/miniatura-GbBLFhB1-qI.jpg",
  "assets/miniatura-HIvBa-ZGNxY.jpg",
  "assets/miniatura-iE1U_5OCRIc.jpg",
  "assets/miniatura-spRNO3731go.jpg",
  "assets/miniatura-6xsF7xKCJFk.jpg",
  "assets/miniatura-Elg_gs1LiJQ.jpg",
  "assets/miniatura-GJaPzm-AQ7A.jpg",
  "assets/miniatura-RPPbrproK3c.jpg",
  "assets/miniatura-E0X3tGRNokc.jpg",
  "assets/miniatura-L3lKgowSqNU.jpg",
  "assets/miniatura--jmbNU9rNGc.jpg",
  "assets/miniatura-RxtwVT9vsNM.jpg",
  "assets/miniatura-t-gS0YI6ssY.jpg",
  "assets/miniatura-rggfEaKK4Dc.jpg",

  "assets/episodio-brinquedos.jpg",
  "novos-jogos/missoes.js",
  "novos-jogos/missoes.css",
  "novos-jogos/perfis-espelhados.html",
  "novos-jogos/cofre-duas-chaves.html",
  "novos-jogos/nave-instrucoes.html",
  "novos-jogos/bolhas.html",
  "novos-jogos/bolhas.css",
  "novos-jogos/bolhas-modelo.js",
  "novos-jogos/bolhas.js",
  "assets/amiga-bia.svg",
  "assets/episodio-bia.jpg",
  "assets/episodio-tico-botao-errado.jpg",
  "assets/episodio-bit-hackeado.jpg",
  "novos-jogos/tico-ola-turma.mp3",
  "novos-jogos/comum.js",
  "novos-jogos/jogos.css",
  "novos-jogos/labirinto.html",
  "novos-jogos/labirinto.js",
  "novos-jogos/modelos.js",
  "novos-jogos/nico.svg",
  "novos-jogos/teatro.html",
  "novos-jogos/teatro.js",
  "novos-jogos/tico.svg",

  "progress-backup.js",
  "portal-missions.js",
  "portal-improvements.css",
  "assets/episodio-jogo-curioso.jpg",
  "assets/episodio-caminho-embaralhado.jpg",
  "assets/episodio-nico.jpg",
  "assets/episodio-tico.jpg",
  "assets/episodio-portinha.jpg",
  "assets/episodio-senha.jpg",
  "assets/episodio-brincadeira.jpg",
  "assets/episodio-presente.jpg",

  "grande-aventura/corrida-acesso.js",
  "grande-aventura/karts.js",
  "grande-aventura/oficina.html",
  "grande-aventura/oficina.css",
  "grande-aventura/oficina.js",
  "cidade-dos-robos/index.html",
  "corrida-das-dimensoes/index.html",
  "corrida-das-dimensoes/jogo3d.js",
  "corrida-das-dimensoes/manifest.webmanifest",
  "novas-aventuras.css",
  "novas-aventuras/index.html",
  "assets/episodio-brincadeira.svg",
  "novas-aventuras/circuito-do-bit/index.html",
  "novas-aventuras/planeta-dos-robos/index.html",
  "novas-aventuras/farol-das-nuvens/index.html",
  "novas-aventuras/luma-rosto.svg",
  "novas-aventuras/travessia-da-luma/index.html",

  "grande-aventura/regioes-3d/fase-1/trilha.js",
  "grande-aventura/regioes-3d/fase-2/trilha.js",
  "grande-aventura/regioes-3d/fase-3/trilha.js",
  "grande-aventura/regioes-3d/fase-4/trilha.js",
  "grande-aventura/regioes-3d/fase-5/trilha.js",

  "grande-aventura/regioes-3d/fase-1/index.html",
  "grande-aventura/regioes-3d/fase-1/jogo.js",
  "grande-aventura/regioes-3d/fase-2/index.html",
  "grande-aventura/regioes-3d/fase-2/jogo.js",
  "grande-aventura/regioes-3d/fase-3/index.html",
  "grande-aventura/regioes-3d/fase-3/jogo.js",
  "grande-aventura/regioes-3d/fase-4/index.html",
  "grande-aventura/regioes-3d/fase-4/jogo.js",
  "grande-aventura/regioes-3d/fase-5/index.html",
  "grande-aventura/regioes-3d/fase-5/jogo.js",

  "grande-aventura/floresta-3d/index.html",
  "grande-aventura/floresta-3d/jogo.js",
  "grande-aventura/comemoracao.js",
  "grande-aventura/dimensao-3d.html",
  "grande-aventura/dimensao-3d.js",
  "grande-aventura/musica-coracao.js",
  "grande-aventura/glitch.html",
  "grande-aventura/glitch.css",
  "grande-aventura/glitch.js",
  "autoria.css",
  "autoria.html",
  "LICENSE.txt",
  "licenses/dmsans-OFL.txt",
  "licenses/nunito-OFL.txt",
  "licenses/dejavu-copyright.txt",
  "./",
  "app.js",
  "voz-local.js",
  "journey.js",
  "expansion.js",
  "expansion.css",
  "journey.css",
  "episodes.css",
  "luma.css",
  "assets/episodio-luma.jpg",
  "assets/episodio-sanduiche.jpg",
  "assets/episodio-foto.jpg",
  "assets/dm-sans-400.woff",
  "assets/dm-sans-500.woff",
  "assets/dm-sans-600.woff",
  "assets/dm-sans-700.woff",
  "assets/icons/favicon-16-v2.png",
  "assets/icons/favicon-32-v2.png",
  "assets/icons/apple-touch-icon-v2.png",
  "assets/icons/miau-bit-192-v2.png",
  "assets/icons/miau-bit-512-v2.png",
  "assets/icons/miau-bit-maskable-512-v2.png",
  "assets/nunito-400.woff",
  "assets/nunito-600.woff",
  "assets/nunito-700.woff",
  "assets/nunito-800.woff",
  "assets/nunito-900.woff",
  "assets/quintal.webp",
  "assets/symbols.woff",
  "awareness.css",
  "awareness.js",
  "index.html",
  "manifest.webmanifest",
  "pwa.css",
  "pwa.js",
  "grande-aventura/game.js",
  "grande-aventura/portal-card.css",
  "grande-aventura/luma.svg",
  "grande-aventura/miau.svg",
  "grande-aventura/game.css",
  "grande-aventura/reino-miau-bit.png",
  "grande-aventura/index.html",
  "styles.css"
];
const BASE_URL = new URL('./', self.location.href);
const SHELL_URL = new URL('index.html', BASE_URL).href;
const KNOWN_URLS = new Set(APP_FILES.map(path => new URL(path, BASE_URL).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      await cache.addAll(APP_FILES.map(path => new Request(new URL(path, BASE_URL), {cache: 'reload'})));
    } catch (error) {
      await caches.delete(CACHE_NAME);
      throw error;
    }
    // Activate only after the whole offline bundle is ready. Open games do not reload.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== BASE_URL.origin) return;
  const canonicalURL = new URL(url.pathname, BASE_URL.origin).href;
  const isAppNavigation = request.mode === 'navigate' &&
    (url.pathname === BASE_URL.pathname || canonicalURL === SHELL_URL);
  if (!isAppNavigation && !KNOWN_URLS.has(canonicalURL)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(isAppNavigation ? SHELL_URL : canonicalURL);
    if (cached) return cached;
    try { return await fetch(request); }
    catch (_) {
      if (isAppNavigation) {
        return new Response('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Miau &amp; Bit</title><body style="font-family:system-ui;background:#fbf8ee;color:#243e36;padding:2rem"><h1>O quintal espera por você!</h1><p>Conecte este aparelho à internet e abra novamente para guardar as aventuras.</p></body></html>', {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}});
      }
      return Response.error();
    }
  })());
});
