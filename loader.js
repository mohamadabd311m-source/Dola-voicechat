// Dola VoiceChat - Dynamic Module Loader
(function() {
  const MODULES = [
    "vip.js",
    "effects.js"
  ];

  MODULES.forEach(src => {
    const s = document.createElement("script");
    s.src = src + "?v=" + Date.now();
    document.body.appendChild(s);
  });
})();
