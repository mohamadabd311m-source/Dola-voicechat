// Dola VoiceChat - Core Stability, Smart Sound Filtering & Big Combo Banner Patches
(function() {
  // 1. Smart Sound Filtering:
  // - Silence regular gift clicks & small game wins
  // - Play sound ONLY on VIP entrances, Big Combos (x10, x20, x30...), and Big Global Banners (100x/1000x or 500+ win)
  const origPlaySound = window.playSoundEffect;
  window.playSoundEffect = function(kind, forceBig) {
    if (typeof origPlaySound !== "function") return;
    if (kind === "entrance") {
      origPlaySound("entrance");
    } else if (kind === "win" && forceBig === true) {
      origPlaySound("win");
    }
    // Regular 'gift' and non-big 'win' calls are intentionally muted to prevent audio clutter
  };

  window.playDolaSound = function(kind) {
    // Muted for standard gifts; big wins trigger via triggerGlobalBanner or x10+ combos
  };

  // Trigger big win sound whenever Global Banner fires (100x/1000x gifts or 500+ game jackpots)
  const origGlobalBanner = window.triggerGlobalBanner;
  if (typeof origGlobalBanner === "function") {
    window.triggerGlobalBanner = async function(msg) {
      if (typeof origPlaySound === "function") origPlaySound("win");
      return origGlobalBanner.apply(this, arguments);
    };
  }

  // 2. Smart Combo Banner & Sound Threshold:
  // - Small combos (x2..x9) appear only in chat (no floating top banner, no sound)
  // - Big combos (x10+) show the top floating banner & play sound on every 10th milestone (x10, x20, x30...)
  let lastSoundedComboKey = "";
  const comboBannerEl = document.getElementById("combo-float-banner");
  if (comboBannerEl) {
    const comboObs = new MutationObserver(() => {
      if (comboBannerEl.style.display === "block") {
        const txt = comboBannerEl.innerText || "";
        const match = txt.match(/x(\d+)/i);
        const count = match ? parseInt(match[1], 10) : 1;
        if (count < 10) {
          comboBannerEl.style.display = "none";
        } else {
          // Big combo x10+! Keep banner visible and play milestone sound on x10, x20, x30...
          if (count % 10 === 0) {
            const key = txt.trim();
            if (key !== lastSoundedComboKey) {
              lastSoundedComboKey = key;
              if (typeof origPlaySound === "function") origPlaySound("win");
            }
          }
        }
      }
    });
    comboObs.observe(comboBannerEl, { attributes: true, attributeFilter: ["style"], childList: true });
  }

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

  // 5. Protect /admin9704 secret command regardless of script load order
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
