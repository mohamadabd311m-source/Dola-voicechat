// Dola VoiceChat - Mobile Bottom Navigation & Clean Room Bar Module
(function() {
  const style = document.createElement("style");
  style.innerHTML = `
    /* Hide bulky top header clutter when logged in */
    body.dola-pro-ui #user-header,
    body.dola-pro-ui .top-bar {
      display: none !important;
    }

    body.dola-pro-ui {
      padding-bottom: 68px !important;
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
    }

    /* Android-style Lobby Bottom Navigation */
    #dola-lobby-nav {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: 62px;
      background: #141426;
      border-top: 1px solid #2e2e52;
      z-index: 9980;
      justify-content: space-around;
      align-items: center;
      box-shadow: 0 -4px 18px rgba(0,0,0,0.65);
    }
    .nav-tab-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #8e8ea8;
      font-size: 11px;
      font-weight: bold;
      cursor: pointer;
      height: 100%;
      transition: 0.2s;
    }
    .nav-tab-item.active {
      color: #ffd700;
    }
    .nav-tab-item .nav-ico {
      font-size: 20px;
      margin-bottom: 2px;
    }

    /* Room Bottom Action Bar */
    #dola-room-nav {
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: 56px;
      background: #141426;
      border-top: 1px solid #2e2e52;
      z-index: 9985;
      justify-content: space-around;
      align-items: center;
      padding: 0 8px;
      box-shadow: 0 -4px 18px rgba(0,0,0,0.7);
    }
    .room-nav-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      background: #23233e;
      border: 1px solid #383860;
      color: #fff;
      padding: 7px 14px;
      border-radius: 14px;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
    }
    .room-nav-btn.gift-trigger {
      background: linear-gradient(90deg, #ff8f00, #ff0055);
      border-color: #ffd700;
    }
    .room-nav-btn.game-trigger {
      background: linear-gradient(90deg, #00b0ff, #2979ff);
      border-color: #82b1ff;
    }

    /* Make Gifts Panel a clean collapsible drawer inside Room */
    body.dola-pro-ui .gifts-panel {
      display: none;
      position: fixed !important;
      bottom: 58px !important;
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

    /* Expand chat box naturally since gifts drawer is hidden by default */
    body.dola-pro-ui #chat-box {
      height: 195px !important;
      max-height: 34vh !important;
    }

    /* Adjust Combo button position above bottom bar */
    body.dola-pro-ui #dola-combo-btn {
      bottom: 66px !important;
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

  // Create Room Bottom Nav
  const roomNav = document.createElement("div");
  roomNav.id = "dola-room-nav";
  roomNav.innerHTML = `
    <div class="room-nav-btn" id="rnav-mic-btn" onclick="triggerRoomMicToggle()">🎤 المايك</div>
    <div class="room-nav-btn gift-trigger" onclick="toggleGiftsDrawer()">🎁 الهدايا</div>
    <div class="room-nav-btn game-trigger" onclick="toggleGamesModal(true)">🎮 الألعاب</div>
  `;
  document.body.appendChild(roomNav);

  // Add close button inside gifts panel header
  const targetRow = document.getElementById("target-row");
  if (targetRow && !document.getElementById("close-gifts-drawer-btn")) {
    const closeBtn = document.createElement("span");
    closeBtn.id = "close-gifts-drawer-btn";
    closeBtn.innerText = "✖";
    closeBtn.style.cssText = "margin-right:auto;background:#d32f2f;color:#fff;padding:2px 8px;border-radius:8px;font-size:11px;cursor:pointer;";
    closeBtn.onclick = () => toggleGiftsDrawer(false);
    targetRow.appendChild(closeBtn);
  }

  window.toggleGiftsDrawer = function(forceState) {
    const panel = document.querySelector(".gifts-panel");
    if (!panel) return;
    const willOpen = (typeof forceState === "boolean") ? forceState : !panel.classList.contains("drawer-open");
    if (willOpen) {
      panel.classList.add("drawer-open");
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

  window.switchLobbyTab = function(tab) {
    ["rooms", "games", "profile"].forEach(t => {
      const el = document.getElementById("ltab-" + t);
      if (el) el.className = (t === tab) ? "nav-tab-item active" : "nav-tab-item";
    });

    if (tab === "rooms") {
      if (typeof toggleProfileModal === "function") toggleProfileModal(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(false);
    } else if (tab === "games") {
      if (typeof toggleProfileModal === "function") toggleProfileModal(false);
      if (typeof toggleGamesModal === "function") toggleGamesModal(true);
    } else if (tab === "profile") {
      if (typeof toggleGamesModal === "function") toggleGamesModal(false);
      if (typeof toggleProfileModal === "function") toggleProfileModal(true);
    }
  };

  // Keep UI state synced (Login vs Lobby vs Inside Room)
  setInterval(() => {
    try {
      const isLoggedIn = (typeof userId !== "undefined" && !!userId);
      const inRoom = (typeof activeRoomId !== "undefined" && !!activeRoomId);

      if (!isLoggedIn) {
        document.body.classList.remove("dola-pro-ui");
        slimTop.style.display = "none";
        lobbyNav.style.display = "none";
        roomNav.style.display = "none";
        return;
      }

      document.body.classList.add("dola-pro-ui");
      const coinsEl = document.getElementById("slim-coins-val");
      if (coinsEl && typeof currentCoins !== "undefined") {
        coinsEl.innerText = currentCoins;
      }

      if (inRoom) {
        slimTop.style.display = "none";
        lobbyNav.style.display = "none";
        roomNav.style.display = "flex";

        const micBtn = document.getElementById("rnav-mic-btn");
        if (micBtn) {
          if (typeof mySeat !== "undefined" && mySeat) {
            micBtn.innerText = (typeof isMuted !== "undefined" && isMuted) ? "🔇 مكتوم" : "🎤 مفتوح";
            micBtn.style.borderColor = (typeof isMuted !== "undefined" && isMuted) ? "#ff5252" : "#00e676";
          } else {
            micBtn.innerText = "🎤 اصعد مايك";
            micBtn.style.borderColor = "#383860";
          }
        }
      } else {
        slimTop.style.display = "flex";
        lobbyNav.style.display = "flex";
        roomNav.style.display = "none";
        toggleGiftsDrawer(false);
      }
    } catch (e) {}
  }, 400);
})();
