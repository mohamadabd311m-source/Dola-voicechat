// Dola VoiceChat - Full-Screen Tab Views, VIP & Exclusive ID Frames, Smart Photo Cache & Unified Speaker Profile Card (v16)
(function() {
  let currentLobbyTab = "rooms";
  let myProfilePhoto = "";
  let myCurrentVip = 0;
  let myCustomIdFrame = "";
  let userPhotosCache = {};
  let userMetaCache = {};
  let lastPhotoFetchTime = 0;

  const DEFAULT_AVATAR_SVG = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://w3.org" viewBox="0 0 120 120">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#2c3e50"/><stop offset="100%" stop-color="#1a1a2e"/>' +
      '</linearGradient></defs>' +
      '<circle cx="60" cy="60" r="60" fill="url(#g)"/>' +
      '<circle cx="60" cy="45" r="21" fill="#8fa3b8"/>' +
      '<path d="M22 106 C22 79, 98 79, 98 106 Z" fill="#8fa3b8"/>' +
    '</svg>'
  );

  function loadPhotoFromStorage(uid) {
    if (!uid) return "";
    if (userPhotosCache[uid]) return userPhotosCache[uid];
    try {
      const saved = localStorage.getItem("dola_pimg_" + uid);
      if (saved) {
        userPhotosCache[uid] = saved;
        return saved;
      }
    } catch (e) {}
    return "";
  }

  function savePhotoToStorage(uid, dataUrl) {
    if (!uid || !dataUrl) return;
    userPhotosCache[uid] = dataUrl;
    try {
      const pKeys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("dola_pimg_")) pKeys.push(k);
      }
      if (pKeys.length > 15) {
        localStorage.removeItem(pKeys[0]);
      }
      localStorage.setItem("dola_pimg_" + uid, dataUrl);
    } catch (e) {}
  }

  let vpMeta = document.querySelector('meta[name="viewport"]');
  if (!vpMeta) {
    vpMeta = document.createElement("meta");
    vpMeta.name = "viewport";
    document.head.appendChild(vpMeta);
  }
  vpMeta.content = "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover";

  const style = document.createElement("style");
  style.innerHTML = `
    html, body {
      max-width: 100vw !important;
      overflow-x: hidden !important;
      box-sizing: border-box !important;
    }

    body.dola-pro-ui #user-header,
    body.dola-pro-ui .top-bar {
      display: none !important;
    }

    body.dola-pro-ui {
      padding-bottom: 86px !important;
    }

    #dola-slim-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(90deg, #16162a, #1e1e38);
      border-bottom: 1px solid #2e2e52;
      padding: 10px 14px;
      margin: -10px -10px 12px -10px;
      border-radius: 0 0 16px 16px;
    }
    .slim-brand {
      font-weight: bold;
      font-size: 15px;
      color: #ffd700;
      letter-spacing: 0.5px;
    }
    .slim-coins {
      background: rgba(255, 215, 0, 0.14);
      border: 1px solid rgba(255, 215, 0, 0.4);
      color: #ffd700;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
    }

    body.dola-pro-ui.tab-games #lobby-screen,
    body.dola-pro-ui.tab-profile #lobby-screen,
    body.dola-pro-ui.tab-games .dola-lobby-block,
    body.dola-pro-ui.tab-profile .dola-lobby-block {
      display: none !important;
    }

    body.dola-pro-ui:not(.in-room) #games-modal,
    body.dola-pro-ui:not(.in-room) #profile-modal {
      position: static !important;
      transform: none !important;
      width: 100% !important;
      max-width: 100% !important;
      max-height: none !important;
      margin: 0 0 16px 0 !important;
      border-radius: 16px !important;
      box-shadow: none !important;
      border: 1px solid #2e2e52 !important;
      background: #16162a !important;
      padding-bottom: 16px !important;
    }

    body.dola-pro-ui:not(.in-room) #games-modal .modal-header button:last-child,
    body.dola-pro-ui:not(.in-room) #profile-modal .modal-header button:last-child {
      display: none !important;
    }

    body.dola-pro-ui.in-room #games-modal {
      position: fixed !important;
      top: auto !important;
      bottom: 66px !important;
      left: 8px !important;
      right: 8px !important;
      transform: none !important;
      width: auto !important;
      max-width: none !important;
      max-height: 76vh !important;
      overflow-y: auto !important;
      margin: 0 !important;
      border-radius: 16px !important;
      border: 1.5px solid #00b0ff !important;
      box-shadow: 0 -8px 25px rgba(0,0,0,0.88) !important;
      z-index: 2147483636 !important;
      padding-bottom: 12px !important;
    }

    body.dola-pro-ui #mic-controls,
    body.dola-pro-ui .mic-controls {
      display: none !important;
    }

    #avatars-grid {
      display: none !important;
    }

    #dola-pro-profile-card {
      background: linear-gradient(180deg, #1d1d38 0%, #121226 100%);
      border: 1px solid #353560;
      border-radius: 16px;
      padding: 14px 10px 12px 10px;
      margin-bottom: 12px;
      text-align: center;
      position: relative;
    }
    .pro-avatar-ring {
      width: 84px;
      height: 84px;
      border-radius: 50%;
      margin: 0 auto 8px auto;
      position: relative;
      padding: 3px;
      background: linear-gradient(135deg, #ffd700, #ff0055);
      box-shadow: 0 4px 16px rgba(0,0,0,0.65);
    }
    .pro-avatar-img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      background: #1a1a2e;
      display: block;
    }
    .pro-upload-avatar-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      background: linear-gradient(90deg, #00897b, #00acc1);
      border: 1px solid #80deea;
      color: #fff;
      font-size: 12px;
      font-weight: bold;
      padding: 6px 14px;
      border-radius: 20px;
      cursor: pointer;
      margin-bottom: 8px;
      box-shadow: 0 3px 10px rgba(0, 172, 193, 0.35);
    }
    .pro-upload-avatar-btn:active {
      transform: scale(0.96);
    }
    .pro-uname-row {
      font-size: 16px;
      font-weight: bold;
      color: #fff;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    .pro-lvl-pill {
      background: linear-gradient(90deg, #ff6d00, #ff1744);
      color: #fff;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 10px;
      font-weight: bold;
    }

    .pro-id-frame-wrap {
      position: relative;
      width: 246px;
      height: 86px;
      margin: 2px auto 6px auto;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .pro-id-frame-wrap.no-vip {
      width: auto;
      height: auto;
      min-width: 140px;
      padding: 5px 16px;
      margin: 6px auto 8px auto;
      background: rgba(16, 18, 34, 0.9);
      border: 1.5px solid #4a5568;
      border-radius: 14px;
      box-shadow: inset 0 0 8px rgba(255,255,255,0.06);
    }
    .pro-id-frame-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      pointer-events: none;
      z-index: 1;
    }
    .pro-id-text {
      position: relative;
      z-index: 2;
      background: transparent !important;
      font-size: 13px;
      font-weight: bold;
      color: #fff;
      letter-spacing: 0.8px;
      text-shadow: 0 1px 3px #000, 0 0 6px rgba(0,0,0,0.95);
      direction: ltr;
    }
    .pro-id-frame-wrap.custom-crest .pro-id-text {
      margin-top: 30px;
      color: #ffe082;
      font-size: 12.5px;
    }
    .pro-id-frame-wrap.vip-1 .pro-id-text,
    .pro-id-frame-wrap.vip-2 .pro-id-text,
    .pro-id-frame-wrap.vip-3 .pro-id-text,
    .pro-id-frame-wrap.vip-4 .pro-id-text,
    .pro-id-frame-wrap.custom-std .pro-id-text {
      margin-top: 4px;
    }

    .pro-xp-bar-wrap {
      background: #101020;
      border: 1px solid #2e2e52;
      border-radius: 10px;
      padding: 6px 10px;
      font-size: 11px;
      color: #4dd0e1;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    /* Mini Speaker Profile Modal */
    #dola-mini-profile-modal {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.82);
      z-index: 2147483647;
      align-items: center;
      justify-content: center;
      padding: 16px;
      direction: rtl;
    }
    #dola-mini-profile-modal.open {
      display: flex;
    }
    .mini-prof-card {
      width: 100%;
      max-width: 325px;
      background: linear-gradient(180deg, #1e1e3a 0%, #131326 100%);
      border: 1.5px solid #ffd700;
      border-radius: 20px;
      padding: 16px 14px;
      text-align: center;
      box-shadow: 0 12px 35px rgba(0, 0, 0, 0.95);
      position: relative;
      animation: popMiniCard 0.18s ease-out;
    }
    @keyframes popMiniCard {
      from { transform: scale(0.88); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .mini-prof-close {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(211, 47, 47, 0.88);
      color: #fff;
      border: none;
      border-radius: 50%;
      width: 26px;
      height: 26px;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
    }
    .mini-copy-id-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: rgba(0, 229, 255, 0.14);
      border: 1px solid #00e5ff;
      color: #84ffff;
      font-size: 11px;
      font-weight: bold;
      padding: 4px 12px;
      border-radius: 14px;
      cursor: pointer;
      margin-bottom: 8px;
    }
    .mini-copy-id-btn:active {
      transform: scale(0.95);
    }
    .mini-stats-row {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin: 6px 0 12px 0;
    }
    .mini-stat-pill {
      background: #101020;
      border: 1px solid #32325a;
      padding: 5px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: bold;
      color: #ffd700;
    }
    .mini-gift-btn {
      width: 100%;
      padding: 10px;
      border-radius: 12px;
      border: 1px solid #ffd700;
      background: linear-gradient(90deg, #ff8f00, #ff0055);
      color: #fff;
      font-size: 13px;
      font-weight: bold;
      cursor: pointer;
      margin-bottom: 8px;
    }
    .mini-admin-box {
      border-top: 1px solid #313158;
      padding-top: 9px;
      margin-top: 4px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .mini-adm-btn {
      width: 100%;
      padding: 8px;
      border-radius: 10px;
      border: 1px solid #48487a;
      background: #252545;
      color: #fff;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
    }
    .mini-adm-btn.gold { border-color: #ffd700; color: #ffd700; }
    .mini-adm-btn.red { border-color: #ff5252; color: #ff8a80; background: #361820; }

    /* Royal Winged Chairs */
    #mics-grid {
      display: grid !important;
      grid-template-columns: repeat(4, 1fr) !important;
      column-gap: 4px !important;
      row-gap: 10px !important;
      padding: 4px 2px !important;
      align-items: start !important;
    }
    #mics-grid .mic-seat {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: flex-start !important;
      min-width: 0 !important;
      padding: 0 !important;
      position: relative !important;
    }
    #mics-grid .mic-circle {
      width: 100% !important;
      max-width: 82px !important;
      height: 66px !important;
      border-radius: 0 !important;
      background-color: transparent !important;
      background-image: url("royal_chair.png") !important;
      background-size: contain !important;
      background-position: center center !important;
      background-repeat: no-repeat !important;
      border: none !important;
      box-shadow: none !important;
      animation: none !important;
      position: relative !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      overflow: visible !important;
      color: transparent !important;
      font-size: 0 !important;
    }

    #mics-grid .mic-circle.seat-locked::before {
      content: "🔒";
      position: absolute;
      top: 52%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 15px;
      background: rgba(20, 12, 18, 0.85);
      border: 1px solid #ffd700;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 3;
    }

    .chair-occupant-wrap {
      position: absolute;
      top: 46%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #141428;
      border: 2px solid #ffd700;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.85);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
    }
    .chair-occupant-wrap.vip-ring-1 { border-color: #cd7f32; box-shadow: 0 0 8px #cd7f32; }
    .chair-occupant-wrap.vip-ring-2 { border-color: #ffffff; box-shadow: 0 0 10px #ffffff; }
    .chair-occupant-wrap.vip-ring-3 { border-color: #ffd700; box-shadow: 0 0 12px #ffd700; }
    .chair-occupant-wrap.vip-ring-4 { border-color: #ff0055; box-shadow: 0 0 12px #ff0055, 0 0 6px #ffd700; }

    .chair-occupant-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 50%;
      display: block;
    }
    .chair-occupant-emoji {
      font-size: 20px;
      line-height: 1;
      color: #fff;
    }

    #mics-grid .mic-label {
      font-size: 11px !important;
      font-weight: bold !important;
      max-width: 78px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      margin-top: 1px !important;
      text-align: center !important;
    }

    #dola-lobby-nav {
      display: none;
      position: fixed !important;
      bottom: 0 !important;
      left: 0 !important;
      right: 0 !important;
      height: 68px !important;
      padding-bottom: 8px !important;
      background: #141426 !important;
      border-top: 1px solid #2e2e52 !important;
      z-index: 2147483640 !important;
      justify-content: space-around !important;
      align-items: center !important;
      box-shadow: 0 -4px 18px rgba(0,0,0,0.85) !important;
    }
    .nav-tab-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #8e8ea8;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
      height: 100%;
      line-height: 1.35;
      transition: 0.2s;
    }
    .nav-tab-item.active {
      color: #ffd700;
    }
    .nav-tab-item .nav-ico {
      font-size: 20px;
      margin-bottom: 3px;
    }

    #dola-room-nav {
      display: none;
      position: fixed !important;
      bottom: 0 !important;
      left: 0 !important;
      right: 0 !important;
      height: 62px !important;
      padding-bottom: 6px !important;
      background: #141426 !important;
      border-top: 1px solid #2e2e52 !important;
      z-index: 2147483640 !important;
      justify-content: space-around !important;
      align-items: center !important;
      padding-left: 6px !important;
      padding-right: 6px !important;
      gap: 6px !important;
      box-shadow: 0 -4px 18px rgba(0,0,0,0.85) !important;
    }
    .room-nav-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      background: #23233e;
      border: 1px solid #383860;
      color: #fff;
      padding: 8px 11px;
      border-radius: 14px;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
      white-space: nowrap;
    }
    .room-nav-btn.leave-mic-btn {
      background: #3a1c24;
      border-color: #ff5252;
      color: #ff8a80;
    }
    .room-nav-btn.gift-trigger {
      background: linear-gradient(90deg, #ff8f00, #ff0055);
      border-color: #ffd700;
    }
    .room-nav-btn.game-trigger {
      background: linear-gradient(90deg, #00b0ff, #2979ff);
      border-color: #82b1ff;
    }

    body.dola-pro-ui .gifts-panel {
      display: none;
      position: fixed !important;
      bottom: 64px !important;
      left: 8px !important;
      right: 8px !important;
      z-index: 2147483635 !important;
      background: rgba(20, 20, 38, 0.97) !important;
      border: 1.5px solid #ffd700 !important;
      border-radius: 16px !important;
      box-shadow: 0 -8px 25px rgba(0,0,0,0.85) !important;
      padding: 10px !important;
      margin: 0 !important;
    }
    body.dola-pro-ui .gifts-panel.drawer-open {
      display: block !important;
      animation: drawerSlideUp 0.2s ease-out;
    }
    @keyframes drawerSlideUp {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    #gifts-drawer-topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #2e2e52;
      padding-bottom: 7px;
      margin-bottom: 8px;
    }
    .drawer-coins-pill {
      background: rgba(255, 215, 0, 0.16);
      border: 1px solid #ffd700;
      color: #ffd700;
      padding: 3px 11px;
      border-radius: 14px;
      font-size: 12px;
      font-weight: bold;
    }
    .drawer-close-pill {
      background: #d32f2f;
      color: #fff;
      padding: 3px 10px;
      border-radius: 10px;
      font-size: 11px;
      font-weight: bold;
      cursor: pointer;
    }

    body.dola-pro-ui #chat-box {
      height: 215px !important;
      max-height: 37vh !important;
    }

    body.dola-pro-ui #dola-combo-btn {
      left: 50% !important;
      right: auto !important;
      transform: translateX(-50%) !important;
      bottom: 74px !important;
      z-index: 2147483645 !important;
      transition: bottom 0.2s ease-out, transform 0.1s ease-out;
    }
    body.dola-pro-ui #dola-combo-btn:active {
      transform: translateX(-50%) scale(0.9) !important;
    }
    body.dola-pro-ui.gifts-open #dola-combo-btn {
      bottom: 262px !important;
    }

    #combo-live-coins {
      display: none;
      position: fixed;
      left: 50%;
      transform: translateX(-50%);
      bottom: 148px;
      min-width: 74px;
      text-align: center;
      background: rgba(15, 15, 28, 0.35);
      backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px);
      border: 1px solid rgba(255, 215, 0, 0.35);
      color: #ffd700;
      font-size: 12px;
      font-weight: bold;
      padding: 3px 10px;
      border-radius: 12px;
      z-index: 2147483646;
      pointer-events: none;
      text-shadow: 0 1px 4px rgba(0,0,0,0.95);
      transition: bottom 0.2s ease-out;
    }
    body.dola-pro-ui.gifts-open #combo-live-coins {
      bottom: 336px !important;
    }
  `;
  document.head.appendChild(style);

  const slimTop = document.createElement("div");
  slimTop.id = "dola-slim-top";
  slimTop.style.display = "none";
  slimTop.innerHTML = `
    <div class="slim-brand">🎙 Dola VoiceChat</div>
    <div class="slim-coins" onclick="switchLobbyTab('profile')">🪙 <span id="slim-coins-val">0</span></div>
  `;
  document.body.insertBefore(slimTop, document.body.firstChild);

  const comboCoinsHud = document.createElement("div");
  comboCoinsHud.id = "combo-live-coins";
  comboCoinsHud.innerHTML = `🪙 <span id="combo-coins-val">0</span>`;
  document.body.appendChild(comboCoinsHud);

  const miniProfileModal = document.createElement("div");
  miniProfileModal.id = "dola-mini-profile-modal";
  miniProfileModal.onclick = function(e) {
    if (e.target === miniProfileModal) miniProfileModal.classList.remove("open");
  };
  document.body.appendChild(miniProfileModal);

  const lobbyNav = document.createElement("div");
  lobbyNav.id = "dola-lobby-nav";
  lobbyNav.innerHTML = `
    <div class="nav-tab-item active" id="ltab-rooms" onclick="switchLobbyTab('rooms')">
      <span class="nav-ico">🏠</span>
      <span>الغرف</span>
    </div>
    <div class="nav-tab-item" id="ltab-games" onclick="switchLobbyTab('games')">
      <span class="nav-ico">🎮</span>
      <span>الألعاب</span>
    </div>
    <div class="nav-tab-item" id="ltab-profile" onclick="switchLobbyTab('profile')">
      <span class="nav-ico">👤</span>
      <span>بروفايل</span>
    </div>
  `;
  document.body.appendChild(lobbyNav);

  const roomNav = document.createElement("div");
  roomNav.id = "dola-room-nav";
  roomNav.innerHTML = `
    <div class="room-nav-btn" id="rnav-mic-btn" onclick="triggerRoomMicToggle()">🎤 المايك</div>
    <div class="room-nav-btn leave-mic-btn" id="rnav-leave-mic" style="display:none;" onclick="triggerRoomLeaveSeat()">⬇ نزول</div>
    <div class="room-nav-btn gift-trigger" onclick="toggleGiftsDrawer()">🎁 الهدايا</div>
    <div class="room-nav-btn game-trigger" onclick="toggleRoomGamesDrawer()">🎮 الألعاب</div>
  `;
  document.body.appendChild(roomNav);

  window.copyDolaUserId = function(uidStr) {
    const clean = String(uidStr || "");
    if (!clean) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(clean).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = clean;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      ta.remove();
    }
    if (typeof showToast === "function") showToast(`📋 تم نسخ الـ ID: ${clean}`);
  };

  window.sendGiftToMiniTarget = function(targetUid) {
    miniProfileModal.classList.remove("open");
    if (typeof selectTarget === "function") {
      selectTarget(String(targetUid));
    } else {
      window.selectedTarget = String(targetUid);
    }
    window.toggleGiftsDrawer(true);
  };

  function buildIdFrameBadgeHtml(uid, vipLvl, customFrame) {
    if (customFrame) {
      const fileLower = customFrame.toLowerCase();
      const isCrestFrame = /^x\d+/.test(fileLower);
      const cls = isCrestFrame ? "custom-crest" : "custom-std";
      return `
        <div class="pro-id-frame-wrap ${cls}">
          <img class="pro-id-frame-img" src="${customFrame}" alt="ID Frame">
          <span class="pro-id-text">ID: ${uid}</span>
        </div>
      `;
    }
    if (vipLvl >= 1 && vipLvl <= 4) {
      return `
        <div class="pro-id-frame-wrap vip-${vipLvl}">
          <img class="pro-id-frame-img" src="id_vip${vipLvl}.png" alt="VIP ${vipLvl}">
          <span class="pro-id-text">ID: ${uid}</span>
        </div>
      `;
    }
    return `
      <div class="pro-id-frame-wrap no-vip">
        <span class="pro-id-text">ID: ${uid}</span>
      </div>
    `;
  }

  window.openSpeakerMiniProfile = async function(seatNum, occ) {
    if (!occ || !occ.uid) return;
    const tUid = String(occ.uid);
    const isSelf = (typeof userId !== "undefined" && tUid === String(userId));
    const tName = occ.uname || occ.name || tUid;
    const cachedPhoto = (isSelf && myProfilePhoto) ? myProfilePhoto : (occ.photoUrl || loadPhotoFromStorage(tUid) || DEFAULT_AVATAR_SVG);
    const seatDiv = document.querySelectorAll("#mics-grid .mic-seat")[seatNum - 1];
    const heartEl = seatDiv ? seatDiv.querySelector(".heart-counter-badge") : null;
    const heartsTxt = heartEl ? heartEl.innerText.trim() : "0 ❤️";

    let canManage = false;
    let ownerMode = false;
    let roomObj = null;
    try {
      if (typeof activeRoomId !== "undefined" && activeRoomId && typeof fbGet === "function") {
        const [r1, r2] = await Promise.all([
          fbGet("rooms/" + activeRoomId).catch(() => null),
          fbGet("rooms_directory/" + activeRoomId).catch(() => null)
        ]);
        roomObj = Object.assign({}, r2 || {}, r1 || {});
        const myUidStr = String(userId || "").trim();
        const myNameClean = (typeof username !== "undefined" && username) ? String(username).trim().toLowerCase() : "";
        const isSuper = (myNameClean === "hamooda" || myUidStr === "111111");
        ownerMode = isSuper ||
          (roomObj.ownerId && String(roomObj.ownerId).trim() === myUidStr) ||
          (roomObj.owner && myNameClean && String(roomObj.owner).trim().toLowerCase() === myNameClean) ||
          (typeof activeRoomOwner !== "undefined" && myNameClean && String(activeRoomOwner).trim().toLowerCase() === myNameClean);
        const isMod = ownerMode || !!(roomObj.mods && roomObj.mods[myUidStr]);
        canManage = isMod && !isSelf;
      }
    } catch (e) {}

    let uInfo = userMetaCache[tUid];
    if (!uInfo || (Date.now() - (uInfo._ts || 0) > 15000)) {
      try {
        const fetched = (typeof fbGet === "function") ? await fbGet("users/" + tUid) : null;
        if (fetched) {
          uInfo = Object.assign({}, fetched, { _ts: Date.now() });
          userMetaCache[tUid] = uInfo;
          if (fetched.photoUrl) savePhotoToStorage(tUid, fetched.photoUrl);
        }
      } catch (e) {}
    }

    const finalPhoto = (uInfo && uInfo.photoUrl) ? uInfo.photoUrl : cachedPhoto;
    const xpVal = isSelf ? Number(currentXP || 0) : (uInfo ? Number(uInfo.xp || 0) : 0);
    const lvlInfo = (typeof getLevelInfo === "function") ? getLevelInfo(xpVal) : { lvl: 1 };
    const rawVip = isSelf ? myCurrentVip : (uInfo ? Number(uInfo.vip ?? uInfo.vipLevel ?? occ.vip ?? 0) : Number(occ.vip ?? 0));
    const rawExp = uInfo ? Number(uInfo.vipExpire ?? uInfo.vipExpiry ?? 0) : 0;
    const activeVip = (rawVip > 0 && (!rawExp || Date.now() <= rawExp)) ? rawVip : 0;
    const customFrame = isSelf ? myCustomIdFrame : ((uInfo && typeof uInfo.customIdFrame === "string") ? uInfo.customIdFrame.trim() : "");

    const targetIsSuper = (String(tName).trim().toLowerCase() === "hamooda" || tUid === "111111");
    const targetIsOwner = targetIsSuper || (roomObj && String(roomObj.ownerId) === tUid) ||
      (roomObj && roomObj.owner && String(roomObj.owner).trim().toLowerCase() === String(tName).trim().toLowerCase());
    const targetIsMod = !!(roomObj && roomObj.mods && roomObj.mods[tUid]);

    let bottomActionHtml = "";
    if (isSelf) {
      bottomActionHtml = `
        <div class="mini-admin-box">
          <button class="mini-adm-btn red" onclick="document.getElementById('dola-mini-profile-modal').classList.remove('open'); triggerRoomLeaveSeat();">⬇️ النزول من الكرسي</button>
        </div>
      `;
    } else if (canManage && !targetIsOwner) {
      const modBtn = ownerMode
        ? (targetIsMod
            ? `<button class="mini-adm-btn red" onclick="document.getElementById('dola-mini-profile-modal').classList.remove('open'); if(window.raRemoveModerator) raRemoveModerator('${tUid}')">❌ سحب الإشراف من الغرفة</button>`
            : `<button class="mini-adm-btn gold" onclick="document.getElementById('dola-mini-profile-modal').classList.remove('open'); if(window.raAddModerator) raAddModerator('${tUid}', '${tName.replace(/'/g, "")}')">⭐ تعيين مشرف بالغرفة</button>`)
        : "";
      bottomActionHtml = `
        <div class="mini-admin-box">
          ${modBtn}
          <button class="mini-adm-btn" onclick="document.getElementById('dola-mini-profile-modal').classList.remove('open'); if(window.raKickFromSeat) raKickFromSeat(${seatNum})">⬇ إنزال من الكرسي</button>
          <button class="mini-adm-btn red" onclick="document.getElementById('dola-mini-profile-modal').classList.remove('open'); if(window.raKickFromRoom) raKickFromRoom('${tUid}', '${tName.replace(/'/g, "")}', ${seatNum})">🚫 طرد من الغرفة</button>
        </div>
      `;
    }

    miniProfileModal.innerHTML = `
      <div class="mini-prof-card">
        <button class="mini-prof-close" onclick="document.getElementById('dola-mini-profile-modal').classList.remove('open')">✖</button>
        <div class="pro-avatar-ring" style="width:76px;height:76px;">
          <img class="pro-avatar-img" src="${finalPhoto}" alt="">
        </div>
        <div class="pro-uname-row">
          <span>${tName} ${targetIsMod ? "🛡️" : ""}</span>
          <span class="pro-lvl-pill">مستوى ${lvlInfo.lvl || 1}</span>
        </div>
        ${buildIdFrameBadgeHtml(tUid, activeVip, customFrame)}
        <div class="mini-copy-id-btn" onclick="copyDolaUserId('${tUid}')">📋 نسخ ID (${tUid})</div>
        <div class="mini-stats-row">
          <div class="mini-stat-pill">الكرسي #${seatNum}</div>
          <div class="mini-stat-pill">${heartsTxt}</div>
        </div>
        <button class="mini-gift-btn" onclick="sendGiftToMiniTarget('${tUid}')">🎁 ${isSelf ? "أرسل هدية لنفسي" : "أرسل هدية له"}</button>
        ${bottomActionHtml}
      </div>
    `;
    miniProfileModal.classList.add("open");
  };

  function buildProProfileCard() {
    const profModal = document.getElementById("profile-modal");
    if (!profModal) return;

    Array.from(profModal.children).forEach(child => {
      const id = child.id || "";
      if (
        child.classList.contains("modal-header") ||
        id === "dola-pro-profile-card" ||
        id === "vip-store-section" ||
        id === "sa-profile-entry-btn" ||
        id === "dola-profile-logout-btn" ||
        id === "pro-logout-btn"
      ) {
        return;
      }
      child.style.display = "none";
    });

    let card = document.getElementById("dola-pro-profile-card");
    if (!card) {
      card = document.createElement("div");
      card.id = "dola-pro-profile-card";
      const header = profModal.querySelector(".modal-header");
      if (header && header.nextSibling) {
        profModal.insertBefore(card, header.nextSibling);
      } else {
        profModal.insertBefore(card, profModal.firstChild);
      }
    }

    const uName = (typeof username !== "undefined" && username) ? username : "مستخدم";
    const uId = (typeof userId !== "undefined" && userId) ? userId : "---";
    const xpVal = (typeof currentXP !== "undefined") ? Number(currentXP || 0) : 0;
    const lvlInfo = (typeof getLevelInfo === "function") ? getLevelInfo(xpVal) : { lvl: 1, nextMax: 100 };
    const photoSrc = myProfilePhoto || loadPhotoFromStorage(uId) || DEFAULT_AVATAR_SVG;

    card.innerHTML = `
      <div class="pro-avatar-ring">
        <img id="dola-pro-avatar-img" class="pro-avatar-img" src="${photoSrc}" alt="Avatar">
      </div>
      <input type="file" id="dola-avatar-file-inp" accept="image/*" style="display:none;" onchange="handleProfilePhotoUpload(this)">
      <div class="pro-upload-avatar-btn" onclick="document.getElementById('dola-avatar-file-inp').click()">
        📷 تغيير صورة البروفايل
      </div>
      <div class="pro-uname-row">
        <span>${uName}</span>
        <span class="pro-lvl-pill">مستوى ${lvlInfo.lvl || 1}</span>
      </div>
      ${buildIdFrameBadgeHtml(uId, myCurrentVip, myCustomIdFrame)}
      <div class="pro-xp-bar-wrap">
        <span>⭐ نقاط الخبرة: <b>${xpVal.toLocaleString()}</b></span>
        <span>المستوى القادم: <b>${Number(lvlInfo.nextMax || 100).toLocaleString()}</b></span>
      </div>
    `;
  }

  window.handleProfilePhotoUpload = function(inputEl) {
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;
    if (typeof userId === "undefined" || !userId) return;

    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = new Image();
      img.onload = async function() {
        const size = 150;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.68);
        myProfilePhoto = compressedDataUrl;
        savePhotoToStorage(userId, compressedDataUrl);

        const imgEl = document.getElementById("dola-pro-avatar-img");
        if (imgEl) imgEl.src = compressedDataUrl;

        if (typeof fbSet === "function") {
          await fbSet("users/" + userId + "/photoUrl", compressedDataUrl);
          if (typeof activeRoomId !== "undefined" && activeRoomId && typeof mySeat !== "undefined" && mySeat) {
            if (typeof seatsData !== "undefined" && seatsData["seat_" + mySeat]) {
              seatsData["seat_" + mySeat].photoUrl = compressedDataUrl;
            }
            await fbSet("rooms/" + activeRoomId + "/seats/seat_" + mySeat + "/photoUrl", compressedDataUrl);
          }
        }
        if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
        if (typeof showToast === "function") showToast("✅ تم تحديث صورة البروفايل بنجاح!");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    inputEl.value = "";
  };

  async function syncMyProfileData() {
    try {
      if (typeof userId === "undefined" || !userId || typeof fbGet !== "function") return;
      if (!myProfilePhoto) {
        const cached = loadPhotoFromStorage(userId);
        if (cached) myProfilePhoto = cached;
      }
      const u = (await fbGet("users/" + userId)) || {};
      if (u.photoUrl && u.photoUrl !== myProfilePhoto) {
        myProfilePhoto = u.photoUrl;
        savePhotoToStorage(userId, u.photoUrl);
      }
      myCustomIdFrame = (typeof u.customIdFrame === "string" && u.customIdFrame.trim()) ? u.customIdFrame.trim() : "";
      const rawVip = Number(u.vip ?? u.vipLevel ?? 0);
      const rawExp = Number(u.vipExpire ?? u.vipExpiry ?? 0);
      myCurrentVip = (rawVip > 0 && (!rawExp || Date.now() <= rawExp)) ? rawVip : 0;
      buildProProfileCard();
    } catch (e) {}
  }

  function decorateChairsWithOccupants() {
    const circles = document.querySelectorAll("#mics-grid .mic-circle");
    if (!circles || !circles.length) return;

    for (let i = 1; i <= 8; i++) {
      const circle = circles[i - 1];
      if (!circle) continue;

      const occ = (typeof seatsData === "object" && seatsData) ? seatsData["seat_" + i] : null;
      const existingOccWrap = circle.querySelector(".chair-occupant-wrap");

      if (occ && occ.uid) {
        const vipLvl = (occ.vip && occ.vip >= 1 && occ.vip <= 4) ? occ.vip : 0;
        const photo = occ.photoUrl || loadPhotoFromStorage(occ.uid) || "";
        if (occ.photoUrl) savePhotoToStorage(occ.uid, occ.photoUrl);
        const ringCls = vipLvl > 0 ? `vip-ring-${vipLvl}` : "";

        if (existingOccWrap) {
          existingOccWrap.className = `chair-occupant-wrap ${ringCls}`;
          const imgNode = existingOccWrap.querySelector("img");
          if (photo) {
            if (!imgNode || imgNode.src !== photo) {
              existingOccWrap.innerHTML = `<img class="chair-occupant-img" src="${photo}" alt="">`;
            }
          } else if (imgNode) {
            existingOccWrap.innerHTML = `<span class="chair-occupant-emoji">${occ.avatar || "👤"}</span>`;
          }
        } else {
          const wrap = document.createElement("div");
          wrap.className = `chair-occupant-wrap ${ringCls}`;
          if (photo) {
            wrap.innerHTML = `<img class="chair-occupant-img" src="${photo}" alt="">`;
          } else {
            wrap.innerHTML = `<span class="chair-occupant-emoji">${occ.avatar || "👤"}</span>`;
          }
          circle.appendChild(wrap);
        }

        if (!photo && typeof fbGet === "function" && userPhotosCache[occ.uid] === undefined) {
          userPhotosCache[occ.uid] = "";
          fbGet("users/" + occ.uid + "/photoUrl").then(pUrl => {
            if (pUrl) {
              savePhotoToStorage(occ.uid, pUrl);
              decorateChairsWithOccupants();
            }
          }).catch(() => {});
        }
      } else if (existingOccWrap) {
        existingOccWrap.remove();
      }
    }
  }

  const origRenderSeats = window.renderSeatsAndTargets;
  window.renderSeatsAndTargets = function() {
    if (origRenderSeats) origRenderSeats();
    decorateChairsWithOccupants();
  };

  // Open Mini Profile Card for ANY occupied seat (including self)
  const origClickSeat = window.clickSeat;
  window.clickSeat = async function(seatNum) {
    if (typeof activeRoomId !== "undefined" && activeRoomId) {
      const occ = (typeof seatsData === "object" && seatsData) ? seatsData["seat_" + seatNum] : null;
      if (occ && occ.uid) {
        window.openSpeakerMiniProfile(seatNum, occ);
        return;
      }
    }
    if (typeof origClickSeat === "function") {
      await origClickSeat.apply(this, arguments);
    }
    if (typeof mySeat !== "undefined" && mySeat === seatNum && typeof activeRoomId !== "undefined" && activeRoomId && myProfilePhoto) {
      if (typeof seatsData !== "undefined" && seatsData["seat_" + seatNum]) {
        seatsData["seat_" + seatNum].photoUrl = myProfilePhoto;
      }
      decorateChairsWithOccupants();
      if (typeof fbSet === "function") {
        await fbSet("rooms/" + activeRoomId + "/seats/seat_" + seatNum + "/photoUrl", myProfilePhoto);
      }
    }
  };

  window.executeDolaUniversalLogout = async function() {
    try {
      if (typeof activeRoomId !== "undefined" && activeRoomId && typeof exitCurrentRoom === "function") {
        await exitCurrentRoom().catch(() => {});
      }
    } catch (e) {}

    try { localStorage.removeItem("dola_uid"); } catch (e) {}
    try { localStorage.removeItem("dola_uname"); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}

    if (typeof logoutUser === "function") {
      try { await logoutUser(); } catch (e) {}
    }

    setTimeout(() => {
      window.location.href = window.location.pathname + "?logout=" + Date.now();
    }, 150);
  };

  const profModal = document.getElementById("profile-modal");
  if (profModal) {
    const oldProBtn = document.getElementById("pro-logout-btn");
    if (oldProBtn) oldProBtn.remove();

    if (!document.getElementById("dola-profile-logout-btn")) {
      const logoutBtn = document.createElement("button");
      logoutBtn.id = "dola-profile-logout-btn";
      logoutBtn.innerText = "🚪 تسجيل الخروج من الحساب";
      logoutBtn.style.cssText = "width:100%;margin-top:14px;padding:11px;background:#3a1c24;border:1px solid #ff5252;color:#ff8a80;border-radius:12px;font-size:13px;font-weight:bold;cursor:pointer;";
      logoutBtn.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        window.executeDolaUniversalLogout();
      };
      profModal.appendChild(logoutBtn);
    }
  }

  const giftsPanel = document.querySelector(".gifts-panel");
  if (giftsPanel && !document.getElementById("gifts-drawer-topbar")) {
    const topBar = document.createElement("div");
    topBar.id = "gifts-drawer-topbar";
    topBar.innerHTML = `
      <div class="drawer-coins-pill">🪙 رصيدك: <span id="drawer-coins-val">0</span></div>
      <span style="font-size:12px;color:#ffd700;font-weight:bold;">🎁 صندوق الهدايا</span>
      <div class="drawer-close-pill" onclick="toggleGiftsDrawer(false)">إغلاق ✖</div>
    `;
    giftsPanel.insertBefore(topBar, giftsPanel.firstChild);
  }

  function updateTabHighlight(tab) {
    currentLobbyTab = tab;
    ["rooms", "games", "profile"].forEach(t => {
      const el = document.getElementById("ltab-" + t);
      if (el) el.className = (t === tab) ? "nav-tab-item active" : "nav-tab-item";
    });
    document.body.classList.remove("tab-rooms", "tab-games", "tab-profile");
    document.body.classList.add("tab-" + tab);
  }

  window.toggleGiftsDrawer = function(forceState) {
    const panel = document.querySelector(".gifts-panel");
    if (!panel) return;
    const willOpen = (typeof forceState === "boolean") ? forceState : !panel.classList.contains("drawer-open");
    if (willOpen) {
      const gMod = document.getElementById("games-modal");
      if (gMod && gMod.style.display === "block" && typeof toggleGamesModal === "function") {
        toggleGamesModal(false);
      }
      panel.classList.add("drawer-open");
      document.body.classList.add("gifts-open");
      const dCoins = document.getElementById("drawer-coins-val");
      if (dCoins && typeof currentCoins !== "undefined") dCoins.innerText = currentCoins;
      if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    } else {
      panel.classList.remove("drawer-open");
      document.body.classList.remove("gifts-open");
    }
  };

  window.toggleRoomGamesDrawer = function() {
    const gMod = document.getElementById("games-modal");
    const isCurrentlyOpen = gMod && (gMod.style.display === "block" || gMod.style.display === "flex");
    if (isCurrentlyOpen) {
      if (typeof toggleGamesModal === "function") toggleGamesModal(false);
      else if (gMod) gMod.style.display = "none";
    } else {
      toggleGiftsDrawer(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(true);
      else if (gMod) gMod.style.display = "block";
    }
  };

  window.triggerRoomMicToggle = function() {
    if (typeof mySeat === "undefined" || !mySeat) {
      if (typeof showToast === "function") showToast("👆 اضغط على أي كرسي فارغ للصعود أولاً!");
      return;
    }
    if (typeof toggleMute === "function") {
      toggleMute();
    }
  };

  window.triggerRoomLeaveSeat = async function() {
    if (typeof mySeat === "undefined" || !mySeat) return;
    if (typeof leaveMic === "function") {
      await leaveMic();
      return;
    }
    const seatToLeave = mySeat;
    mySeat = null;
    if (typeof stopPublishingAudio === "function") {
      try { await stopPublishingAudio(); } catch (e) {}
    }
    if (typeof activeRoomId !== "undefined" && activeRoomId && typeof fbSet === "function") {
      if (typeof seatsData !== "undefined" && seatsData) delete seatsData["seat_" + seatToLeave];
      await fbSet("rooms/" + activeRoomId + "/seats/seat_" + seatToLeave, null);
      if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    }
  };

  window.switchLobbyTab = function(tab) {
    updateTabHighlight(tab);

    if (tab === "rooms") {
      if (typeof toggleProfileModal === "function") toggleProfileModal(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(false);
      if (typeof loadRoomsList === "function") {
        try { loadRoomsList(); } catch (e) {}
      }
    } else if (tab === "games") {
      if (typeof toggleProfileModal === "function") toggleProfileModal(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(true);
    } else if (tab === "profile") {
      if (typeof toggleGamesModal === "function") toggleGamesModal(false);
      if (typeof toggleProfileModal === "function") toggleProfileModal(true);
      buildProProfileCard();
      syncMyProfileData();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  setInterval(() => {
    try {
      const isLoggedIn = (typeof userId !== "undefined" && !!userId);
      const inRoom = (typeof activeRoomId !== "undefined" && !!activeRoomId);

      if (!isLoggedIn) {
        document.body.classList.remove("dola-pro-ui", "in-room", "gifts-open", "tab-rooms", "tab-games", "tab-profile");
        slimTop.style.display = "none";
        lobbyNav.style.display = "none";
        roomNav.style.display = "none";
        comboCoinsHud.style.display = "none";
        return;
      }

      document.body.classList.add("dola-pro-ui");

      if (Date.now() - lastPhotoFetchTime > 15000) {
        lastPhotoFetchTime = Date.now();
        syncMyProfileData();
      }

      if (typeof currentCoins !== "undefined") {
        const coinsEl = document.getElementById("slim-coins-val");
        if (coinsEl) coinsEl.innerText = currentCoins;
        const dCoins = document.getElementById("drawer-coins-val");
        if (dCoins) dCoins.innerText = currentCoins;
        const cCoins = document.getElementById("combo-coins-val");
        if (cCoins) cCoins.innerText = currentCoins;
      }

      if (inRoom) {
        document.body.classList.add("in-room");
        slimTop.style.display = "none";
        lobbyNav.style.display = "none";
        roomNav.style.display = "flex";
        decorateChairsWithOccupants();

        const comboBtnEl = document.getElementById("dola-combo-btn");
        const isComboVisible = comboBtnEl && comboBtnEl.style.display === "flex";
        comboCoinsHud.style.display = isComboVisible ? "block" : "none";

        const micBtn = document.getElementById("rnav-mic-btn");
        const leaveBtn = document.getElementById("rnav-leave-mic");
        if (micBtn && leaveBtn) {
          if (typeof mySeat !== "undefined" && mySeat) {
            micBtn.innerText = (typeof isMuted !== "undefined" && isMuted) ? "🔇 مكتوم" : "🎤 مفتوح";
            micBtn.style.borderColor = (typeof isMuted !== "undefined" && isMuted) ? "#ff5252" : "#00e676";
            leaveBtn.style.display = "flex";
          } else {
            micBtn.innerText = "🎤 اصعد مايك";
            micBtn.style.borderColor = "#383860";
            leaveBtn.style.display = "none";
          }
        }
      } else {
        document.body.classList.remove("in-room", "gifts-open");
        slimTop.style.display = "flex";
        lobbyNav.style.display = "flex";
        roomNav.style.display = "none";
        comboCoinsHud.style.display = "none";
        miniProfileModal.classList.remove("open");
        toggleGiftsDrawer(false);

        const gMod = document.getElementById("games-modal");
        const pMod = document.getElementById("profile-modal");
        const gOpen = gMod && gMod.style.display === "block";
        const pOpen = pMod && pMod.style.display === "block";
        if (pOpen && !document.getElementById("dola-pro-profile-card")) {
          buildProProfileCard();
        }
        if (!gOpen && !pOpen && currentLobbyTab !== "rooms") {
          updateTabHighlight("rooms");
        }
      }
    } catch (e) {}
  }, 200);
})();
