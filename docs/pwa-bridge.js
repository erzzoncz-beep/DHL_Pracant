/* Browser implementation of the Android JavaScript bridge. This file is used
   only by the PWA copy; the APK keeps its own native bridge unchanged. */
(() => {
  'use strict';
  const json = id => document.getElementById(id)?.textContent || '[]';
  const version = '1.47';
  let registrationPromise;
  const registration = () => registrationPromise ||= navigator.serviceWorker
    .register('./service-worker.js', { scope: './' });

  function makeQr(value) {
    const text = String(value || '');
    if (!text || text.length > 64 || typeof qrcode !== 'function') return '';
    try {
      const code = qrcode(0, 'H');
      code.addData(text, 'Byte');
      code.make();
      return code.createDataURL(6, 4);
    } catch (_) { return ''; }
  }

  window.QR = {
    getCatalog: () => json('pwa-catalog'),
    getVerificationCodes: () => json('pwa-verification-codes'),
    getVerificationQr: makeQr,
    getAppVersion: () => version,
    setDark: () => {},
    takePhoto: () => window.alert('Fotoaparát je dostupný v nativní aplikaci DHL_Pracant.'),
    checkForUpdate: async () => {
      try {
        const reg = await registration();
        await reg.update();
        if (reg.installing && reg.active) {
          await new Promise(resolve => {
            const worker = reg.installing;
            if (!worker || worker.state === 'installed' || worker.state === 'redundant') return resolve();
            worker.addEventListener('statechange', () => {
              if (worker.state === 'installed' || worker.state === 'redundant') resolve();
            });
          });
        }
        if (reg.waiting) {
          window.latestUpdate = {
            versionName: version,
            notesCs: 'Je připravena nová verze webové aplikace. Po potvrzení se stránka obnoví.',
            notesEn: 'A new web app version is ready. The page will reload after confirmation.',
            pwa: true
          };
          window.updateAvailable(window.latestUpdate);
          window.updateCheckResult('available');
          return;
        }
        window.updateCheckResult('current');
      } catch (_) { window.updateCheckResult('offline'); }
    },
    installUpdate: async () => {
      try {
        const reg = await registration();
        if (!reg.waiting) { await reg.update(); }
        if (reg.waiting) {
          navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        } else {
          location.reload();
        }
      } catch (_) { location.reload(); }
    }
  };

  if ('serviceWorker' in navigator) registration().catch(() => {});
})();