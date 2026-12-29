(function(){
  const modules = ["vip.js", "effects.js", "games.js", "voice_fix.js", "gifts_pro.js", "patches.js", "ui_pro.js", "room_admin.js"];
  const v = Date.now();
  modules.forEach(src => {
    const s = document.createElement("script");
    s.src = src + "?v=" + v;
    s.async = false;
    document.body.appendChild(s);
  });
})();
