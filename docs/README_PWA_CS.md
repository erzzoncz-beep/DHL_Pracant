# DHL_Pracant jako PWA

Tato webová verze je oddělená od Android APK. Používá stejné HTML rozhraní a lokální QR podklady; v souborech Android projektu se nic nemění.

## Zveřejnění přes GitHub Pages

Veřejné úložiště `erzzoncz-beep/DHL_Pracant` zatím nemá GitHub Pages zapnuté. Po nahrání složky `docs/` do větve `main` je potřeba jednorázově otevřít **Settings → Pages**, zvolit **Deploy from a branch**, vybrat **main** a složku **/docs** a uložit. GitHub pak vystaví web na adrese `https://erzzoncz-beep.github.io/DHL_Pracant/`.

## Přidání na telefon

- Android: otevřít web v Chrome a použít nabídku **Nainstalovat aplikaci** nebo **Přidat na plochu**.
- iPhone: otevřít web v Safari, klepnout na **Sdílet → Přidat na plochu**.

Pro instalaci není třeba povolovat instalaci APK z neznámých zdrojů. PWA se aktualizuje z webu; aktualizační kontrola obnoví Service Worker.

## Zachované chování a omezení

- Hlavní nabídka, kategorie, hledání, swipe mezi kódy, překlady, světlý/tmavý režim a produktivita používají stejné rozhraní.
- QR obrázky z podkladů a seznam ověřovacích kódů jsou dostupné offline po prvním načtení.
- Ověřovací QR se generují lokálně v telefonu; generátor je součástí webu.
- Nativní funkce Androidu (instalace APK a přístup k systému telefonu) webová verze nemá. Android APK zůstává samostatná.

QR generátor: qrcode-generator 1.4.4 (MIT), uložený přímo v balíčku PWA.