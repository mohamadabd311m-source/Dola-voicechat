// Dola VoiceChat - Sequential Module Loader (v20)
(function(){
  const APP_VERSION = "20270102_v20";
  const modules = [
    "games.js",
    "gifts_pro.js",
    "patches.js",
    "ui_pro.js",
    "room_admin.js",
    "vip_store.js",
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
