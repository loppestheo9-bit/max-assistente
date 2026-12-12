/* Ponte com o plugin nativo Kotlin "MaxNative".
   No navegador (teste no PC) usa alternativas web ou informa claramente que exige o APK. */
const Native = (() => {
  const C = window.Capacitor;
  const isApp = !!(C && C.isNativePlatform && C.isNativePlatform());
  const P = isApp ? C.registerPlugin('MaxNative') : null;
  const needApp = (o) => Promise.reject(new Error('Disponível apenas no aplicativo Android (APK): ' + o));
  return {
    isApp,
    listApps: () => P ? P.listApps().then(r => r.apps) : needApp('listar aplicativos'),
    openApp: (pkg) => P ? P.openApp({ pkg }) : needApp('abrir aplicativos'),
    openUrl: (url) => P ? P.openUrl({ url }) : (window.open(url, '_blank'), Promise.resolve()),
    dial: (number) => P ? P.dial({ number }) : (location.href = 'tel:' + number, Promise.resolve()),
    battery: () => P ? P.battery() : (navigator.getBattery ? navigator.getBattery().then(b => ({ level: Math.round(b.level * 100), charging: b.charging })) : needApp('bateria')),
    torch: (on) => P ? P.torch({ on }) : needApp('lanterna'),
    volume: (dir) => P ? P.volume({ dir }) : needApp('volume'),
    speak: (text, opts) => {
      if (P) return P.speak({ text, rate: opts.rate, pitch: 1, volume: opts.volume });
      if (!window.speechSynthesis) return Promise.resolve();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'pt-BR'; u.rate = opts.rate; u.volume = opts.volume;
      speechSynthesis.cancel(); speechSynthesis.speak(u); return Promise.resolve();
    },
    stopSpeak: () => P ? P.stopSpeak() : (window.speechSynthesis && speechSynthesis.cancel(), Promise.resolve()),
    listen: () => {
      if (P) return P.listen().then(r => r.text);
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return Promise.reject(new Error('Reconhecimento de voz indisponível neste navegador.'));
      return new Promise((ok, fail) => { const r = new SR(); r.lang = 'pt-BR'; r.onresult = e => ok(e.results[0][0].transcript); r.onerror = e => fail(new Error(e.error)); r.start(); });
    },
    overlayPermission: () => P ? P.overlayPermission() : needApp('sobreposição'),
    requestOverlay: () => P ? P.requestOverlay() : needApp('sobreposição'),
    startOverlay: (size, alpha, mode) => P ? P.startOverlay({ size, alpha, mode }) : needApp('mascote sobre outros apps'),
    stopOverlay: () => P ? P.stopOverlay() : needApp('mascote sobre outros apps'),
    openAppSettings: () => P ? P.openAppSettings() : needApp('configurações'),
    info: () => P ? P.info() : Promise.resolve({ mini: false, manufacturer: 'navegador' }),
    closeMini: () => P ? P.closeMini() : Promise.resolve(),
    xiaomiPermissions: () => P ? P.xiaomiPermissions() : needApp('permissões Xiaomi'),
    xiaomiAutostart: () => P ? P.xiaomiAutostart() : needApp('início automático'),
    batterySettings: () => P ? P.batterySettings() : needApp('bateria'),
    micPermission: () => P ? P.micPermission() : needApp('microfone'),
    onOpenChat: (fn) => { if (P) P.addListener('openChat', fn); }
  };
})();
