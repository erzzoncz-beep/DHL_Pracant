/* Browser implementation of the Android JavaScript bridge. This file is used
   only by the PWA copy; the APK keeps its own native bridge unchanged. */
(() => {
  'use strict';
  const json = id => document.getElementById(id)?.textContent || '[]';
  const version = '1.86';
  const belgiumPickCodes = Array.from({ length: 7 }, (_, i) => {
    const number = i + 159;
    const label = `AP-${String(i + 9).padStart(3, '0')}-OUT`;
    return { id: `QR${number}`, label, category: '14 • Pickování – Belgie', image: `assets/images/QR${number}.png`, source_document: 'QR-AP-009-015-OUT.zip' };
  });
  let registrationPromise;
  let deferredInstallPrompt = null;
  function addInstallButton() {
    const footer = document.getElementById('app-footer');
    if (!footer || document.getElementById('footer-install')) return;
    const style = document.createElement('style');
    style.textContent = '#app-footer{grid-template-columns:42px minmax(0,1fr) 42px!important}#footer-install{grid-column:1;justify-self:center}#app-footer .footer-center{grid-column:2;justify-self:center}#footer-update{grid-column:3;justify-self:center}.qr-image-crop img{image-rendering:pixelated;image-rendering:crisp-edges}';
    document.head.appendChild(style);
    const button = document.createElement('button');
    button.id = 'footer-install';
    button.className = 'footer-action install-action';
    button.type = 'button';
    button.innerHTML = '<span aria-hidden="true">⇩</span>';
    button.addEventListener('click', () => window.installDhlPwa());
    footer.insertBefore(button, footer.firstChild);
    const syncLabel = () => {
      const currentLanguage = localStorage.getItem('qr-lang') || 'cs';
      const english = currentLanguage === 'en';
      const ukrainian = currentLanguage === 'uk';
      button.setAttribute('aria-label', english ? 'Install app' : ukrainian ? 'Встановити додаток' : 'Nainstalovat aplikaci');
      button.title = english ? 'Install app' : ukrainian ? 'Встановити додаток' : 'Nainstalovat aplikaci';
      const versionLabel = document.getElementById('app-version');
      if (versionLabel) versionLabel.textContent = `${english ? 'Version' : ukrainian ? 'Версія' : 'Verze'} ${version}`;
    };
    syncLabel();
    new MutationObserver(syncLabel).observe(document.getElementById('shell-lang'), { childList: true, characterData: true, subtree: true });
  }
  addInstallButton();
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.pickCountry === 'function') {
      const basePickCountry = window.pickCountry;
      window.pickCountry = (item, england) => england
        ? basePickCountry(item, true)
        : /^AP-00[1-9]-OUT$|^AP-01[0-5]-OUT$/.test(String(item?.label || '').toUpperCase());
    }
    window.openPicking = () => showOptions('PICKOVÁNÍ', 'Vyberte pracoviště a zobrazte jeho QR kódy.', [
      opt('Výroba', 'MANUAL · DISPLAY · KIOSK', '⚙', () => showOptions('Pickování · Výroba', 'Vyberte typ linky.', [
        opt('MANUAL', 'Ruční linky MAN', '▤', () => itemList('Pickování · Výroba · MANUAL', q => q.category.startsWith('03'))),
        opt('DISPLAY', 'Displeje DISP', '▤', () => itemList('Pickování · Výroba · DISPLAY', q => q.category.startsWith('04'))),
        opt('KIOSK', 'Kiosky KSK', '▤', () => itemList('Pickování · Výroba · KIOSK', q => q.category.startsWith('05')))
      ])),
      opt('Belgie', 'Pouze AP-001-OUT až AP-015-OUT', '🇧🇪', () => itemList('Pickování · Belgie', q => pickCountry(q, false))),
      opt('Anglie', 'Pouze AP-001-OUT-GB až AP-004-OUT-GB', '🇬🇧', () => itemList('Pickování · Anglie', q => pickCountry(q, true))),
      opt('Repack', 'Kód LINKA-RPCK01', '▣', () => itemList('Pickování · Repack', q => q.label === 'LINKA-RPCK01')),
      opt('VZOR', 'LINKA-VZOR01', '▦', () => itemList('Pickování · VZOR', q => q.label === 'LINKA-VZOR01'))
    ]);
    window.openUnload = () => showOptions('VYKLÁDKA', 'Vyberte typ příjmu nebo další činnost.', [
      opt('Příjem na DC', 'Kódy DC1-XXX-IN', '▣', () => itemList('Vykládka · Příjem na DC', q => q.category.includes('DC1-XXX-IN'))),
      opt('Příjem na AP (SLMT)', 'Kódy AP pro zaskladňování', '▣', () => itemList('Vykládka · Příjem na AP (SLMT)', q => q.category.includes('AP pozice'))),
      opt('DC/SLMT oprava', 'Postup a opravné QR kódy', 'ⓘ', openDcSlmtRepair),
      opt('Výroba', 'Linky, vzor a repack', '⚙', openProduction)
    ]);
    const app = document.getElementById('app');
    if (app) new MutationObserver(() => {
      for (const node of app.querySelectorAll('small')) {
        if (node.textContent.includes('AP-008-OUT')) node.textContent = node.textContent.replace('AP-008-OUT', 'AP-015-OUT');
      }
    }).observe(app, { childList: true, subtree: true, characterData: true });
    if (typeof EN !== 'undefined') {
      EN['14 • Pickování – Belgie'] = 'Picking – Belgium';
      EN['Pickování · VZOR'] = 'Picking · Sample';
      EN['15 • Zaskladňování palet – VOLVO zóny'] = 'Pallet putaway – VOLVO zones';
      EN['Příjem na AP (SLMT)'] = 'AP receipt (SLMT)';
      EN['Vykládka · Příjem na DC'] = 'Unloading · DC receipt';
      EN['Vykládka · Příjem na AP (SLMT)'] = 'Unloading · AP receipt (SLMT)';
      EN['DC/SLMT oprava'] = 'DC/SLMT location correction';
      EN['Vyberte typ příjmu nebo další činnost.'] = 'Choose a receipt type or another task.';
      EN['Tuto volbu použijte pouze tehdy, když při příjmu na DC/AP nebo při zaskladňování systém opakovaně ukazuje jiné lokace, než které používáme.'] = 'Use this option only if the system repeatedly shows locations we do not use during DC/AP receipt or putaway.';
      EN['Nejprve zkuste odpovídající opravný QR kód z nabídky. Pokud se správná lokace ani potom nezobrazí, nepokračujte se špatnou lokací a zavolejte admina, aby závadu předal IT k opravě.'] = 'First try the matching correction QR code from the menu. If the correct location still does not appear, do not continue with the wrong location. Call an administrator so IT can fix the issue.';
    }
    // Keep language switching reliable in WebViews with partial DOM APIs too.
    // The main page's text walker can fail before translating the app area;
    // this observer translates every freshly rendered screen without NodeFilter.
    const translateVisibleApp = () => {
      const currentLanguage = localStorage.getItem('qr-lang') || 'cs';
      if (currentLanguage === 'cs' || typeof EN === 'undefined' || typeof UA === 'undefined') return;
      const dictionary = currentLanguage === 'en' ? EN : UA;
      const root = document.getElementById('app');
      if (!root) return;
      const visit = node => {
        if (node.nodeType === 3) {
          const raw = node.nodeValue;
          const key = raw.trim();
          const translated = dictionary[key] || (currentLanguage === 'uk' && EN[key]);
          if (translated && translated !== key) node.nodeValue = raw.replace(key, translated);
          return;
        }
        for (let i = 0; i < node.childNodes.length; i++) visit(node.childNodes[i]);
      };
      visit(root);
      root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(element => {
        for (const attribute of ['placeholder', 'aria-label', 'title']) {
          const value = element.getAttribute(attribute);
          if (value) element.setAttribute(attribute, dictionary[value] || (currentLanguage === 'uk' && EN[value]) || value);
        }
      });
    };
    const translatableApp = document.getElementById('app');
    if (translatableApp) {
      new MutationObserver(translateVisibleApp).observe(translatableApp, { childList: true, subtree: true, characterData: true });
      translateVisibleApp();
    }
    document.addEventListener('click', event => {
      if (event.target.closest?.('.lang-choice')) requestAnimationFrame(translateVisibleApp);
    });
  }, { once: true });
  const registration = () => registrationPromise ||= navigator.serviceWorker
    .register('./service-worker.js', { scope: './', updateViaCache: 'none' });

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });

  function installDialog(title, message, english) {
    document.getElementById('pwa-install-overlay')?.remove();
    const overlay = document.createElement('div');
    overlay.id = 'pwa-install-overlay';
    overlay.className = 'update-overlay';
    const card = document.createElement('section');
    card.className = 'update-card';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const body = document.createElement('p');
    body.textContent = message;
    const actions = document.createElement('div');
    actions.className = 'update-actions';
    const close = document.createElement('button');
    close.className = 'update-go';
    close.textContent = english ? 'Close' : 'Zavřít';
    close.addEventListener('click', () => overlay.remove());
    actions.appendChild(close);
    card.append(heading, body, actions);
    overlay.appendChild(card);
    overlay.addEventListener('click', event => { if (event.target === overlay) overlay.remove(); });
    document.body.appendChild(overlay);
  }

  window.installDhlPwa = async () => {
    const currentLanguage = localStorage.getItem('qr-lang') || 'cs';
    const english = currentLanguage === 'en';
    const ukrainian = currentLanguage === 'uk';
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
    if (standalone) {
      installDialog(english ? 'Already installed' : 'Aplikace už je nainstalovaná', english ? 'DHL_Pracant is already available from your home screen.' : 'DHL_Pracant už máš přidaný na ploše telefonu.', english);
      return;
    }
    const ios = /iPad|iPhone|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios) {
      installDialog(english ? 'Add to Home Screen' : 'Přidat na plochu', english ? 'In Safari, tap Share, then choose Add to Home Screen.' : 'V Safari klepni na Sdílet a zvol Přidat na plochu.', english);
      return;
    }
    if (deferredInstallPrompt) {
      const promptEvent = deferredInstallPrompt;
      deferredInstallPrompt = null;
      await promptEvent.prompt();
      const result = await promptEvent.userChoice;
      if (result.outcome === 'accepted') return;
    }
    installDialog(english ? 'Install DHL_Pracant' : 'Nainstalovat DHL_Pracant', english ? 'In your browser menu, choose Install app or Add to Home screen.' : 'V nabídce prohlížeče zvol Nainstalovat aplikaci nebo Přidat na plochu.', english);
  };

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
    getCatalog: () => JSON.stringify(JSON.parse(json('pwa-catalog')).map(item => ({
      ...item,
      image: item.image.startsWith('images/') ? `assets/${item.image}` : item.image
    })).concat(belgiumPickCodes)),
    getVerificationCodes: () => json('pwa-verification-codes'),
    getVerificationQr: makeQr,
    getAppVersion: () => version,
    setDark: () => {},
    takePhoto: () => window.alert('Fotoaparát je dostupný v nativní aplikaci DHL_Pracant.'),
    checkForUpdate: async (showOnStartup = false) => {
      try {
        try {
          const response = await fetch(`./pwa-version.json?check=${encodeURIComponent(version)}`, { cache: 'no-store' });
          if (response.ok) {
            const metadata = await response.json();
            const compareVersions = (left, right) => {
              const a = String(left || '0').split('.').map(part => Number.parseInt(part, 10) || 0);
              const b = String(right || '0').split('.').map(part => Number.parseInt(part, 10) || 0);
              for (let i = 0; i < Math.max(a.length, b.length); i++) {
                if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0) ? 1 : -1;
              }
              return 0;
            };
            if (compareVersions(metadata.versionName, version) > 0) {
              window.latestUpdate = { ...metadata, pwa: true };
              window.updateAvailable(window.latestUpdate);
              window.updateCheckResult('available', showOnStartup);
              return;
            }
          }
        } catch (_) {}
        const reg = await registration();
        if (!reg.waiting) await reg.update();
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
            notesCs: 'Je připravena nová verze webové aplikace. Po potvrzení se stránka obnoví.',
            notesEn: 'A new web app version is ready. The page will reload after confirmation.',
            pwa: true
          };
          window.updateAvailable(window.latestUpdate);
          window.updateCheckResult('available', showOnStartup);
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

