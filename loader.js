// Dola VoiceChat - Sequential Module Loader (v21)
(function(){
  const APP_VERSION = "20270102_v21";
  const modules = [
    "effects.js",
    "voice_fix.js",
    "games.js",
    "gifts_pro.js",
    "patches.js",
    "ui_pro.js",
    "room_admin.js",
    "vip.js",
    "super_admin.js",
    "super_admin_eco.js",
    "trend.js",
    "private_chat.js"
  ];

  function loadSequential(idx){
    if(idx >= modules.length) return;
    const s = document.createElement("script");
    s.src = modules[idx] + "?v=" + APP_VERSION;
    s.onload = () => loadSequential(idx + 1);
    s.onerror = () => loadSequential(idx + 1);
    document.body.appendChild(s);
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", () => loadSequential(0));
  } else {
    loadSequential(0);
  }
})();
