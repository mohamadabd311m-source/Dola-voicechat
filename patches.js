// Dola VoiceChat - Core Stability & Integration Patches
(function() {
  // 1. Fix Sound Effect bridge between gifts_pro.js and effects.js
  window.playDolaSound = function(kind) {
    if (typeof window.playSoundEffect === "function") {
      window.playSoundEffect(kind);
    }
  };

  // 2. Keep VIP frame persistent on seat even after mute/unmute or Firebase refresh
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

  // 3. Keep remote audio streams alive after a speaker mutes and unmutes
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

  // 4. Protect /admin9704 secret command regardless of script load order
  const chatInput = document.getElementById("chat-input");
  if (chatInput && !chatInput._dolaAdminKeyHooked) {
    chatInput._dolaAdminKeyHooked = true;
    chatInput.addEventListener("keydown", function(e) {
      if (e.key === "Enter" && this.value.trim() === "/admin9704") {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.value = "";
        if (typeof window.openAdminControlPrompt === "function") {
          const box = document.getElementById("admin-panel-box");
          if (box) {
            const modal = document.getElementById("games-modal");
            if (modal) modal.style.display = "block";
            box.style.display = "block";
          }
        }
      }
    }, true);
  }
})();
