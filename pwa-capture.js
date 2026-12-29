// Capture the browser event before deferred scripts finish loading.
(() => {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    window.miauInstallEvent = event;
    window.dispatchEvent(new Event('miau:install-ready'));
  });
})();
