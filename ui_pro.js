// Dola VoiceChat - Full-Screen Tab Views & Clean Room Bar (v9)
(function() {
  let currentLobbyTab = "rooms";

  // 1. Enforce exact mobile 1:1 viewport scale so bottom tabs never clip or require manual pinch-zoom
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

    /* Hide bulky top header clutter when logged in */
    body.dola-pro-ui #user-header,
    body.dola-pro-ui .top-bar {
      display: none !important;
    }

    body.dola-pro-ui {
      padding-bottom: 86px !important;
    }

    /* Clean slim top bar for Lobby */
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

    /* Hide lobby list ONLY via CSS class when viewing Games or Profile tabs */
    body.dola-pro-ui.tab-games #lobby-section,
    body.dola-pro-ui.tab-profile #lobby-section,
    body.dola-pro-ui.tab-games #rooms-section,
    body.dola-pro-ui.tab-profile #rooms-section,
    body.dola-pro-ui.tab-games .rooms-list-container,
    body.dola-pro-ui.tab-profile .rooms-list-container,
    body.dola-pro-ui.tab-games #rooms-list,
    body.dola-pro-ui.tab-profile #rooms-list,
    body.dola-pro-ui.tab-games .dola-lobby-block,
    body.dola-pro-ui.tab-profile .dola-lobby-block {
      display: none !important;
    }

    /* Convert Games & Profile Modals into clean Full-Screen Tab Pages in Lobby */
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

    /* Hide redundant close 'X' buttons when in full-page tab mode */
    body.dola-pro-ui:not(.in-room) #games-modal .modal-header button:last-child,
    body.dola-pro-ui:not(.in-room) #profile-modal .modal-header button:last-child {
      display: none !important;
    }

    /* Elevate Games Modal cleanly ABOVE the Room bottom bar when inside a Room */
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

    /* Hide old bulky mic controls inside room */
    body.dola-pro-ui #mic-controls,
    body.dola-pro-ui .mic-controls {
      display: none !important;
    }

    /* Android-style Lobby Bottom Navigation */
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

    /* Room Bottom Action Bar */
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

    /* Collapsible Gifts Drawer inside Room */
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

    /* Dedicated top header bar inside Gifts Drawer */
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

    /* Expand chat box inside Room */
    body.dola-pro-ui #chat-box {
      height: 225px !important;
      max-height: 39vh !important;
    }

    /* Center Combo button horizontally for effortless thumb reach */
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

    /* Transparent floating live coins HUD centered directly above Combo button */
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

  // Create slim top bar
  const slimTop = document.createElement("div");
  slimTop.id = "dola-slim-top";
  slimTop.style.display = "none";
  slimTop.innerHTML = `
    <div class="slim-brand">🎙 Dola VoiceChat</div>
    <div class="slim-coins" onclick="switchLobbyTab('profile')">🪙 <span id="slim-coins-val">0</span></div>
  `;
  const container = document.querySelector(".container") || document.body;
  container.insertBefore(slimTop, container.firstChild);

  // Create Transparent Live Coins HUD above Combo button
  const comboCoinsHud = document.createElement("div");
  comboCoinsHud.id = "combo-live-coins";
  comboCoinsHud.innerHTML = `🪙 <span id="combo-coins-val">0</span>`;
  document.body.appendChild(comboCoinsHud);

  // Create Lobby Bottom Nav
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

  // Create Room Bottom Nav (with mutual toggle for Gifts and Games)
  const roomNav = document.createElement("div");
  roomNav.id = "dola-room-nav";
  roomNav.innerHTML = `
    <div class="room-nav-btn" id="rnav-mic-btn" onclick="triggerRoomMicToggle()">🎤 المايك</div>
    <div class="room-nav-btn leave-mic-btn" id="rnav-leave-mic" style="display:none;" onclick="triggerRoomLeaveSeat()">⬇ نزول</div>
    <div class="room-nav-btn gift-trigger" onclick="toggleGiftsDrawer()">🎁 الهدايا</div>
    <div class="room-nav-btn game-trigger" onclick="toggleRoomGamesDrawer()">🎮 الألعاب</div>
  `;
  document.body.appendChild(roomNav);

  // Add Logout button inside Profile section
  const profModal = document.getElementById("profile-modal");
  if (profModal && !document.getElementById("pro-logout-btn")) {
    const logoutBtn = document.createElement("button");
    logoutBtn.id = "pro-logout-btn";
    logoutBtn.innerText = "🚪 تسجيل الخروج من الحساب";
    logoutBtn.style.cssText = "width:100%;margin-top:14px;padding:10px;background:#3a1c24;border:1px solid #ff5252;color:#ff8a80;border-radius:12px;font-size:12px;font-weight:bold;cursor:pointer;";
    logoutBtn.onclick = function() {
      if (typeof logout === "function") logout();
    };
    profModal.appendChild(logoutBtn);
  }

  // Inject dedicated top bar inside .gifts-panel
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

  // Mark lobby blocks safely
  function tagLobbyBlocks() {
    const kids = container.children;
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i];
      const id = el.id || "";
      if (
        id === "dola-slim-top" ||
        id === "dola-lobby-nav" ||
        id === "dola-room-nav" ||
        id === "combo-live-coins" ||
        id === "games-modal" ||
        id === "profile-modal" ||
        id === "room-section" ||
        id.indexOf("auth") !== -1 ||
        id.indexOf("login") !== -1 ||
        el.querySelector("#login-user") ||
        el.querySelector("input[type='password']")
      ) {
        continue;
      }
      el.classList.add("dola-lobby-block");
    }
  }
  tagLobbyBlocks();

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
      // Close games drawer if open so they never overlap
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
      // Close gifts drawer first so they switch cleanly
      toggleGiftsDrawer(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(true);
      else if (gMod) gMod.style.display = "block";
    }
  };

  window.triggerRoomMicToggle = function() {
    if (typeof mySeat === "undefined" || !mySeat) {
      if (typeof showToast === "function") showToast("👆 اضغط على مايك فارغ (+) للصعود أولاً!");
      return;
    }
    if (typeof toggleMute === "function") {
      toggleMute();
    }
  };

  window.triggerRoomLeaveSeat = async function() {
    if (typeof mySeat === "undefined" || !mySeat) return;
    const origLeaveBtn = document.querySelector("#mic-controls button:last-child, .mic-controls button:last-child");
    if (origLeaveBtn && typeof origLeaveBtn.click === "function") {
      origLeaveBtn.click();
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
    tagLobbyBlocks();
    updateTabHighlight(tab);

    if (tab === "rooms") {
      if (typeof toggleProfileModal === "function") toggleProfileModal(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(false);
      if (typeof loadRooms === "function") {
        try { loadRooms(); } catch (e) {}
      }
    } else if (tab === "games") {
      if (typeof toggleProfileModal === "function") toggleProfileModal(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(true);
    } else if (tab === "profile") {
      if (typeof toggleGamesModal === "function") toggleGamesModal(false);
      if (typeof toggleProfileModal === "function") toggleProfileModal(true);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Sync UI state continuously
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
        toggleGiftsDrawer(false);

        const gMod = document.getElementById("games-modal");
        const pMod = document.getElementById("profile-modal");
        const gOpen = gMod && gMod.style.display === "block";
        const pOpen = pMod && pMod.style.display === "block";
        if (!gOpen && !pOpen && currentLobbyTab !== "rooms") {
          updateTabHighlight("rooms");
        }
      }
    } catch (e) {}
  }, 150);
})();
