// Dola VoiceChat - Full-Screen Tab Views & Clean Room Bar (v3)
(function() {
  let currentLobbyTab = "rooms";

  const style = document.createElement("style");
  style.innerHTML = `
    /* Hide bulky top header clutter when logged in */
    body.dola-pro-ui #user-header,
    body.dola-pro-ui .top-bar {
      display: none !important;
    }

    body.dola-pro-ui {
      padding-bottom: 82px !important;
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

    /* Hide lobby list when viewing Games or Profile tabs */
    body.dola-pro-ui.tab-games #lobby-section,
    body.dola-pro-ui.tab-profile #lobby-section,
    body.dola-pro-ui.tab-games #rooms-section,
    body.dola-pro-ui.tab-profile #rooms-section,
    body.dola-pro-ui.tab-games .rooms-list-container,
    body.dola-pro-ui.tab-profile .rooms-list-container {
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
      margin: 0 !important;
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

    /* Hide old bulky mic controls inside room (replaced by clean bottom bar) */
    body.dola-pro-ui #mic-controls,
    body.dola-pro-ui .mic-controls {
      display: none !important;
    }

    /* Android-style Lobby Bottom Navigation */
    #dola-lobby-nav {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: 68px;
      padding-bottom: env(safe-area-inset-bottom, 6px);
      background: #141426;
      border-top: 1px solid #2e2e52;
      z-index: 9980;
      justify-content: space-around;
      align-items: center;
      box-shadow: 0 -4px 18px rgba(0,0,0,0.75);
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
      line-height: 1.3;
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
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: 62px;
      padding-bottom: env(safe-area-inset-bottom, 4px);
      background: #141426;
      border-top: 1px solid #2e2e52;
      z-index: 9985;
      justify-content: space-around;
      align-items: center;
      padding-left: 6px;
      padding-right: 6px;
      gap: 6px;
      box-shadow: 0 -4px 18px rgba(0,0,0,0.75);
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
      z-index: 9984 !important;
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

    /* Expand chat box inside Room */
    body.dola-pro-ui #chat-box {
      height: 225px !important;
      max-height: 39vh !important;
    }

    body.dola-pro-ui #dola-combo-btn {
      bottom: 72px !important;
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

  // Create Room Bottom Nav (with Mic Mute + Leave Seat + Gifts + Games)
  const roomNav = document.createElement("div");
  roomNav.id = "dola-room-nav";
  roomNav.innerHTML = `
    <div class="room-nav-btn" id="rnav-mic-btn" onclick="triggerRoomMicToggle()">🎤 المايك</div>
    <div class="room-nav-btn leave-mic-btn" id="rnav-leave-mic" style="display:none;" onclick="triggerRoomLeaveSeat()">⬇ نزول</div>
    <div class="room-nav-btn gift-trigger" onclick="toggleGiftsDrawer()">🎁 الهدايا</div>
    <div class="room-nav-btn game-trigger" onclick="toggleGamesModal(true)">🎮 الألعاب</div>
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

  // Add Coins Counter & Close Button inside Gifts Drawer header
  const targetRow = document.getElementById("target-row");
  if (targetRow) {
    if (!document.getElementById("gifts-drawer-coins")) {
      const coinsBadge = document.createElement("span");
      coinsBadge.id = "gifts-drawer-coins";
      coinsBadge.style.cssText = "margin-right:auto;background:rgba(255,215,0,0.16);border:1px solid #ffd700;color:#ffd700;padding:2px 9px;border-radius:12px;font-size:11px;font-weight:bold;white-space:nowrap;";
      coinsBadge.innerHTML = `🪙 <span id="drawer-coins-val">0</span>`;
      targetRow.appendChild(coinsBadge);
    }
    if (!document.getElementById("close-gifts-drawer-btn")) {
      const closeBtn = document.createElement("span");
      closeBtn.id = "close-gifts-drawer-btn";
      closeBtn.innerText = "✖";
      closeBtn.style.cssText = "margin-right:6px;background:#d32f2f;color:#fff;padding:2px 8px;border-radius:8px;font-size:11px;cursor:pointer;";
      closeBtn.onclick = () => toggleGiftsDrawer(false);
      targetRow.appendChild(closeBtn);
    }
  }

  function setLobbyElementsVisible(showRooms) {
    // Only toggle the actual lobby wrapper/children safely without touching auth-screen
    const lobbyWrap = document.getElementById("lobby-section") || document.getElementById("rooms-section");
    if (lobbyWrap) {
      lobbyWrap.style.display = showRooms ? "" : "none";
      return;
    }
    const kids = container.children;
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i];
      const id = el.id || "";
      // Never touch login/auth elements or modals or room container
      if (
        id === "dola-slim-top" ||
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
      el.style.display = showRooms ? "" : "none";
    }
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
      panel.classList.add("drawer-open");
      const dCoins = document.getElementById("drawer-coins-val");
      if (dCoins && typeof currentCoins !== "undefined") dCoins.innerText = currentCoins;
      if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    } else {
      panel.classList.remove("drawer-open");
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

  window.triggerRoomLeaveSeat = function() {
    if (typeof mySeat === "undefined" || !mySeat) return;
    if (typeof leaveSeat === "function") {
      leaveSeat();
    } else if (typeof clickSeat === "function") {
      clickSeat(mySeat);
    }
  };

  window.switchLobbyTab = function(tab) {
    updateTabHighlight(tab);

    if (tab === "rooms") {
      setLobbyElementsVisible(true);
      if (typeof toggleProfileModal === "function") toggleProfileModal(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(false);
    } else if (tab === "games") {
      setLobbyElementsVisible(false);
      if (typeof toggleProfileModal === "function") toggleProfileModal(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(true);
    } else if (tab === "profile") {
      setLobbyElementsVisible(false);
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
        document.body.classList.remove("dola-pro-ui", "in-room");
        slimTop.style.display = "none";
        lobbyNav.style.display = "none";
        roomNav.style.display = "none";
        return;
      }

      document.body.classList.add("dola-pro-ui");
      if (typeof currentCoins !== "undefined") {
        const coinsEl = document.getElementById("slim-coins-val");
        if (coinsEl) coinsEl.innerText = currentCoins;
        const dCoins = document.getElementById("drawer-coins-val");
        if (dCoins) dCoins.innerText = currentCoins;
      }

      if (inRoom) {
        document.body.classList.add("in-room");
        slimTop.style.display = "none";
        lobbyNav.style.display = "none";
        roomNav.style.display = "flex";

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
        document.body.classList.remove("in-room");
        slimTop.style.display = "flex";
        lobbyNav.style.display = "flex";
        roomNav.style.display = "none";
        toggleGiftsDrawer(false);

        const gMod = document.getElementById("games-modal");
        const pMod = document.getElementById("profile-modal");
        const gOpen = gMod && gMod.style.display === "block";
        const pOpen = pMod && pMod.style.display === "block";
        if (!gOpen && !pOpen && currentLobbyTab !== "rooms") {
          updateTabHighlight("rooms");
          setLobbyElementsVisible(true);
        }
      }
    } catch (e) {}
  }, 350);
})();
