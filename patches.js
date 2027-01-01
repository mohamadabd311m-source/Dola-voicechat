// Dola VoiceChat - Core Stability, Smart Sound Filtering & Big Combo Banner Patches (Cleaned v2)
(function() {
  // 1. Smart Sound Filtering:
  // - Silence regular gift clicks & small game wins
  // - Play sound ONLY on VIP entrances, Big Combos (x10, x20, x30...), and Big Global Banners (via effects.js)
  const origPlaySound = window.playSoundEffect;
  window.playSoundEffect = function(kind, forceBig) {
    if (typeof origPlaySound !== "function") return;
    if (kind === "entrance") {
      origPlaySound("entrance");
    } else if (kind === "win" && forceBig === true) {
      origPlaySound("win");
    }
  };

  window.playDolaSound = function(kind) {
    // Muted for standard gifts; big wins trigger via triggerGlobalBanner or x10+ combos
  };

  // 2. Smart Combo Sound Threshold (Synced with #dola-combo-wrap & #combo-count-txt in gifts_pro.js):
  // - Play milestone sound on every 10th combo hit (x10, x20, x30...)
  let lastSoundedComboCount = 0;
  setInterval(() => {
    try {
      const wrap = document.getElementById("dola-combo-wrap");
      const txtEl = document.getElementById("combo-count-txt");
      if (!wrap || !txtEl || wrap.style.display === "none") {
        lastSoundedComboCount = 0;
        return;
      }
      const match = (txtEl.innerText || "").match(/x(\d+)/i);
      const count = match ? parseInt(match[1], 10) : 0;
      if (count >= 10 && count % 10 === 0 && count !== lastSoundedComboCount) {
        lastSoundedComboCount = count;
        if (typeof origPlaySound === "function") origPlaySound("win");
      }
    } catch (e) {}
  }, 250);

  // 3. Keep VIP frame persistent on seat even after mute/unmute or Firebase refresh
  setInterval(async () => {
    try {
      if (typeof activeRoomId === "undefined" || !activeRoomId) return;
      if (typeof mySeat !== "undefined" && mySeat && typeof userId !== "undefined" && userId) {
        const seatObj = seatsData && seatsData["seat_" + mySeat];
        if (seatObj && seatObj.uid === userId && !seatObj.vip) {
          const u = (await fbGet("users/" + userId)) || {};
          const activeVip = (u.vip && (!u.vipExpire || Date.now() <= u.vipExpire)) ? u.vip : 0;
          if (activeVip >= 1 && activeVip <= 4) {
            seatsData["seat_" + mySeat].vip = activeVip;
            await fbSet("rooms/" + activeRoomId + "/seats/seat_" + mySeat + "/vip", activeVip);
            if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
          }
        }
      }
    } catch (e) {}
  }, 2500);

  // 4. Keep remote audio streams alive after a speaker mutes and unmutes
  setInterval(() => {
    try {
      document.querySelectorAll("#remote-audios audio").forEach(a => {
        if (a.srcObject && a.paused) {
          a.muted = false;
          a.volume = 1.0;
          a.play().catch(() => {});
        }
      });
    } catch (e) {}
  }, 2000);

  // 5. Ensure super owner identity consistency (hamooda / 111111)
  setInterval(() => {
    try {
      if (typeof username !== "undefined" && username && String(username).trim().toLowerCase() === "hamooda") {
        window._dolaIsSuperOwner = true;
      }
    } catch (e) {}
  }, 2000);

  // 6. Protect /admin9704 secret command regardless of script load order
  const chatInput = document.getElementById("chat-input");
  if (chatInput && !chatInput._dolaAdminKeyHooked) {
    chatInput._dolaAdminKeyHooked = true;
    chatInput.addEventListener("keydown", function(e) {
      if (e.key === "Enter" && this.value.trim() === "/admin" + "9704") {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.value = "";
        const box = document.getElementById("admin-panel-box");
        const modal = document.getElementById("games-modal");
        if (modal) modal.style.display = "block";
        if (box) box.style.display = "block";
      }
    }, true);
  }
})();
