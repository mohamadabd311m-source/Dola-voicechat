// Dola VoiceChat - VIP Room Entrances & Sound Effects Module
(function() {
  const ENTRANCE_STYLES = {
    1: { title: "البرونزي", icon: "🥉", bg: "linear-gradient(90deg, #4e342e, #cd7f32, #4e342e)", border: "#cd7f32", msg: "انضم إلى الغرفة" },
    2: { title: "الفضي", icon: "🥈", bg: "linear-gradient(90deg, #424242, #bdbdbd, #424242)", border: "#ffffff", msg: "وصل بكل أناقة إلى الغرفة" },
    3: { title: "الذهبي", icon: "🥇", bg: "linear-gradient(90deg, #b28704, #ffd700, #b28704)", border: "#fff59d", msg: "شرّف الغرفة بحضوره الذهبي" },
    4: { title: "الملكي", icon: "👑", bg: "linear-gradient(90deg, #880e4f, #ff0055, #ffd700, #880e4f)", border: "#ffd700", msg: "✨ إفسحوا الطريق! وصل الملك ✨" }
  };

  let lastEntranceTime = 0;
  let audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freqs, durations, type = "sine", vol = 0.15) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      let startTime = ctx.currentTime;
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f, startTime);
        gain.gain.setValueAtTime(vol, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + durations[idx]);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + durations[idx]);
        startTime += durations[idx] * 0.85;
      });
    } catch (e) {}
  }

  window.playSoundEffect = function(kind) {
    if (kind === "entrance") {
      playTone([523.25, 659.25, 783.99, 1046.50], [0.12, 0.12, 0.14, 0.35], "triangle", 0.18);
    } else if (kind === "gift") {
      playTone([880, 1174.66, 1318.51], [0.09, 0.09, 0.22], "sine", 0.15);
    } else if (kind === "win") {
      playTone([587.33, 739.99, 880, 1174.66, 1479.98], [0.08, 0.08, 0.08, 0.12, 0.35], "triangle", 0.2);
    }
  };

  // Inject Entrance Banner CSS & HTML
  const style = document.createElement("style");
  style.innerHTML = `
    #vip-entrance-banner {
      display: none;
      position: fixed;
      top: 95px;
      left: 50%;
      transform: translateX(-50%) scale(0.8);
      width: 88%;
      max-width: 360px;
      padding: 10px 14px;
      border-radius: 18px;
      border: 2px solid #ffd700;
      color: #fff;
      text-align: center;
      z-index: 9996;
      box-shadow: 0 8px 25px rgba(0,0,0,0.75);
      opacity: 0;
      transition: all 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      pointer-events: none;
    }
    #vip-entrance-banner.show {
      opacity: 1;
      transform: translateX(-50%) scale(1);
    }
    .ent-title { font-size: 13px; font-weight: bold; text-shadow: 0 1px 4px rgba(0,0,0,0.8); }
    .ent-sub { font-size: 11px; margin-top: 2px; opacity: 0.95; }
  `;
  document.head.appendChild(style);

  const bannerDiv = document.createElement("div");
  bannerDiv.id = "vip-entrance-banner";
  document.body.appendChild(bannerDiv);

  function showVipEntranceUI(uname, avatar, vipLvl) {
    const st = ENTRANCE_STYLES[vipLvl] || ENTRANCE_STYLES[1];
    bannerDiv.style.background = st.bg;
    bannerDiv.style.borderColor = st.border;
    bannerDiv.innerHTML = `
      <div class="ent-title">${st.icon} [VIP ${vipLvl}] ${avatar || "👑"} ${uname}</div>
      <div class="ent-sub">${st.msg}</div>
    `;
    bannerDiv.style.display = "block";
    requestAnimationFrame(() => bannerDiv.classList.add("show"));
    playSoundEffect("entrance");

    setTimeout(() => {
      bannerDiv.classList.remove("show");
      setTimeout(() => { bannerDiv.style.display = "none"; }, 450);
    }, 4500);
  }

  // Hook into enterRoom to broadcast VIP entrance
  const origEnterRoom = window.enterRoom;
  window.enterRoom = async function(roomId, roomName, roomOwner) {
    await origEnterRoom(roomId, roomName, roomOwner);
    try {
      const u = (await fbGet("users/" + userId)) || {};
      const vipLvl = (u.vip && (!u.vipExpire || Date.now() <= u.vipExpire)) ? u.vip : 0;
      if (vipLvl >= 1 && vipLvl <= 4) {
        const now = Date.now();
        lastEntranceTime = now;
        const payload = { uid: userId, uname: username, avatar: currentAvatar, vip: vipLvl, time: now };
        await fbSet("rooms/" + roomId + "/last_entrance", payload);
        showVipEntranceUI(username, currentAvatar, vipLvl);
        await fbPost("rooms/" + roomId + "/chat", {
          type: "gift",
          text: `${ENTRANCE_STYLES[vipLvl].icon} دخل صاحب الرتبة [VIP ${vipLvl}] (${username}) إلى الغرفة!`,
          time: now
        });
        loadChat();
      }
    } catch (e) {}
  };

  // Hook into playFlyingGift & triggerGlobalBanner for sound effects
  const origPlayGift = window.playFlyingGift;
  window.playFlyingGift = function(icon) {
    if (origPlayGift) origPlayGift(icon);
    playSoundEffect("gift");
  };

  const origGlobalBanner = window.triggerGlobalBanner;
  window.triggerGlobalBanner = async function(msg) {
    playSoundEffect("win");
    if (origGlobalBanner) await origGlobalBanner(msg);
  };

  // Poll for other VIP users entering the active room
  setInterval(async () => {
    try {
      if (!activeRoomId) return;
      const ent = await fbGet("rooms/" + activeRoomId + "/last_entrance");
      if (ent && ent.time && ent.time !== lastEntranceTime && (Date.now() - ent.time < 6000)) {
        lastEntranceTime = ent.time;
        if (ent.uid !== userId) {
          showVipEntranceUI(ent.uname, ent.avatar, ent.vip);
        }
      }
    } catch (e) {}
  }, 2000);
})();
