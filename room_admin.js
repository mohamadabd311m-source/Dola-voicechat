// Dola VoiceChat - Room Owner Controls, Full-Screen Wallpaper & Auto-Cleanup (room_admin.js)
(function() {
  let roomLocks = {};
  let adminDrawerOpen = false;
  let lastNoticeTime = 0;
  let currentAppliedBg = "";
  let emptySinceMap = {};

  const PRESET_BACKGROUNDS = [
    {
      name: "🌌 مجرة ليلية",
      preview: "radial-gradient(circle at 30% 20%, #3a1c71, #1a103c 60%, #090614)",
      bg: "radial-gradient(circle at 30% 20%, #3a1c71 0%, #1a103c 55%, #090614 100%)"
    },
    {
      name: "👑 قصر ذهبي",
      preview: "linear-gradient(160deg, #3e2723, #795548 45%, #1a120b)",
      bg: "linear-gradient(160deg, #4e342e 0%, #8d6e63 40%, #261811 85%, #0f0906 100%)"
    },
    {
      name: "⚡ نيون ملكي",
      preview: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
      bg: "radial-gradient(circle at top right, #ff0055 0%, #240b36 45%, #0b0c1d 100%)"
    },
    {
      name: "🏔️ غسق هادئ",
      preview: "linear-gradient(180deg, #141e30, #243b55)",
      bg: "linear-gradient(180deg, #1b2845 0%, #274060 50%, #0d1321 100%)"
    }
  ];

  const style = document.createElement("style");
  style.innerHTML = `
    #dola-room-wallpaper {
      display: none;
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100dvh;
      background-size: cover;
      background-position: center center;
      background-repeat: no-repeat;
      z-index: 0 !important;
      pointer-events: none;
    }
    #dola-room-wallpaper::after {
      content: "";
      position: absolute;
      inset: 0;
      background: rgba(8, 8, 18, 0.35);
    }

    html.has-room-wallpaper,
    body.has-room-wallpaper {
      background: transparent !important;
      background-color: transparent !important;
    }
    body.has-room-wallpaper #chat-box {
      background: transparent !important;
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: none !important;
      box-shadow: none !important;
    }
    body.has-room-wallpaper .chat-input-row {
      background: transparent !important;
    }
    body.has-room-wallpaper #chat-input {
      background: rgba(15, 15, 30, 0.72) !important;
      border: 1px solid rgba(255, 255, 255, 0.28) !important;
      color: #fff !important;
    }
    body.has-room-wallpaper .mic-seat {
      text-shadow: 0 1px 4px rgba(0,0,0,0.95);
    }

    .mic-circle.seat-locked {
      border: 2px dashed #ff5252 !important;
      background: rgba(211, 47, 47, 0.22) !important;
      color: #ff8a80 !important;
    }
    .mic-circle.voice-locked-badge::after {
      content: "🔇";
      position: absolute;
      bottom: -4px;
      right: -4px;
      background: #d32f2f;
      border: 1.5px solid #fff;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      font-size: 11px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 5;
    }

    .room-nav-btn.admin-trigger {
      background: linear-gradient(90deg, #4527a0, #7b1fa2);
      border-color: #ce93d8;
      display: none;
    }

    #dola-admin-drawer {
      display: none;
      position: fixed;
      bottom: 64px;
      left: 8px;
      right: 8px;
      z-index: 2147483637;
      background: rgba(20, 20, 38, 0.98);
      border: 1.5px solid #ce93d8;
      border-radius: 16px;
      box-shadow: 0 -8px 25px rgba(0,0,0,0.88);
      padding: 12px;
      animation: drawerSlideUp 0.2s ease-out;
    }
    #dola-admin-drawer.drawer-open {
      display: block;
    }
    .admin-drawer-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #2e2e52;
      padding-bottom: 8px;
      margin-bottom: 10px;
    }
    .adm-bg-main-btn {
      width: 100%;
      background: linear-gradient(90deg, #00897b, #00acc1);
      border: 1px solid #80deea;
      color: #fff;
      padding: 10px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: bold;
      cursor: pointer;
      margin-bottom: 8px;
    }
    .admin-grid-actions {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }
    .adm-action-btn {
      background: #23233e;
      border: 1px solid #4a4a7a;
      color: #fff;
      padding: 10px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
      text-align: center;
      transition: 0.15s;
    }
    .adm-action-btn:active {
      transform: scale(0.96);
    }
    .adm-action-btn.danger {
      background: #3a1c24;
      border-color: #ff5252;
      color: #ff8a80;
    }
    .adm-action-btn.success {
      background: #1b3b2b;
      border-color: #00e676;
      color: #69f0ae;
    }

    #seat-admin-popup,
    #room-bg-popup {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.78);
      z-index: 2147483647;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    #seat-admin-popup.open,
    #room-bg-popup.open {
      display: flex;
    }
    .seat-popup-card {
      background: #18182e;
      border: 1.5px solid #ffd700;
      border-radius: 18px;
      width: 100%;
      max-width: 320px;
      padding: 14px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.9);
    }
    .seat-popup-title {
      font-size: 14px;
      font-weight: bold;
      color: #ffd700;
      margin-bottom: 10px;
      border-bottom: 1px solid #2e2e52;
      padding-bottom: 8px;
    }
    .seat-popup-btn {
      width: 100%;
      padding: 10px;
      margin-bottom: 8px;
      border-radius: 12px;
      border: 1px solid #3e3e66;
      background: #252542;
      color: #fff;
      font-size: 13px;
      font-weight: bold;
      cursor: pointer;
    }
    .seat-popup-btn.gold {
      background: linear-gradient(90deg, #ff8f00, #ff0055);
      border-color: #ffd700;
    }
    .seat-popup-btn.teal {
      background: linear-gradient(90deg, #00897b, #00acc1);
      border-color: #80deea;
    }
    .seat-popup-btn.red {
      background: #3a1c24;
      border-color: #ff5252;
      color: #ff8a80;
    }
    .seat-popup-btn.cancel {
      background: #121222;
      color: #aaa;
      margin-bottom: 0;
    }
    .bg-url-row {
      display: flex;
      gap: 6px;
      margin-bottom: 10px;
    }
    .bg-url-input {
      flex: 1;
      background: #101020;
      border: 1px solid #4a4a7a;
      color: #fff;
      padding: 8px 10px;
      border-radius: 10px;
      font-size: 12px;
    }
    .bg-url-apply {
      background: #00c853;
      color: #000;
      font-weight: bold;
      border: none;
      border-radius: 10px;
      padding: 0 12px;
      font-size: 12px;
      cursor: pointer;
    }
    .bg-presets-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-bottom: 10px;
    }
    .bg-preset-tile {
      height: 54px;
      border-radius: 10px;
      border: 1.5px solid rgba(255,255,255,0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: bold;
      color: #fff;
      text-shadow: 0 1px 4px #000;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  let wallDiv = document.getElementById("dola-room-wallpaper");
  if (!wallDiv) {
    wallDiv = document.createElement("div");
    wallDiv.id = "dola-room-wallpaper";
    document.body.insertBefore(wallDiv, document.body.firstChild);
  }

  // Walk up from BOTH #mics-grid AND #chat-box so every single room card (top & bottom) becomes transparent
  function syncAncestorTransparency(makeTransparent) {
    const anchors = [
      document.getElementById("mics-grid"),
      document.getElementById("chat-box"),
      document.getElementById("chat-input"),
      document.getElementById("room-section")
    ].filter(Boolean);

    anchors.forEach(startEl => {
      let el = startEl.parentElement;
      while (el && el !== document.body && el !== document.documentElement) {
        if (makeTransparent) {
          el.style.setProperty("background", "transparent", "important");
          el.style.setProperty("background-color", "transparent", "important");
          el.style.setProperty("box-shadow", "none", "important");
          el.style.setProperty("border-color", "transparent", "important");
          if (el.parentElement === document.body) {
            el.style.setProperty("position", "relative", "important");
            el.style.setProperty("z-index", "5", "important");
          }
        } else {
          el.style.removeProperty("background");
          el.style.removeProperty("background-color");
          el.style.removeProperty("box-shadow");
          el.style.removeProperty("border-color");
          el.style.removeProperty("position");
          el.style.removeProperty("z-index");
        }
        el = el.parentElement;
      }
    });
  }

  const adminDrawer = document.createElement("div");
  adminDrawer.id = "dola-admin-drawer";
  adminDrawer.innerHTML = `
    <div class="admin-drawer-header">
      <span style="font-size:13px;color:#ce93d8;font-weight:bold;">⚙️ لوحة إدارة الغرفة (المالك)</span>
      <div class="drawer-close-pill" onclick="toggleRoomAdminDrawer(false)">إغلاق ✖</div>
    </div>
    <button class="adm-bg-main-btn" onclick="openRoomWallpaperModal()">🖼️ تغيير خلفية الغرفة (صورة / رابط)</button>
    <div class="admin-grid-actions">
      <button class="adm-action-btn" onclick="adminLockAllEmpty(true)">🔒 قفل المايكات الفارغة</button>
      <button class="adm-action-btn success" onclick="adminLockAllEmpty(false)">🔓 فتح المايكات الفارغة</button>
      <button class="adm-action-btn" onclick="adminVoiceLockAll(true)">🔇 قفل صوت الكل</button>
      <button class="adm-action-btn success" onclick="adminVoiceLockAll(false)">🔊 فتح صوت الكل</button>
      <button class="adm-action-btn danger" onclick="adminClearRoomChat()">🗑️ مسح شات الغرفة</button>
      <button class="adm-action-btn" onclick="adminCleanGhostSeats()">🧹 تنظيف المايكات العالقة</button>
    </div>
  `;
  document.body.appendChild(adminDrawer);

  const seatPopup = document.createElement("div");
  seatPopup.id = "seat-admin-popup";
  seatPopup.innerHTML = `<div class="seat-popup-card" id="seat-popup-card"></div>`;
  seatPopup.onclick = function(e) {
    if (e.target === seatPopup) closeSeatAdminPopup();
  };
  document.body.appendChild(seatPopup);

  const bgPopup = document.createElement("div");
  bgPopup.id = "room-bg-popup";
  let presetsHtml = PRESET_BACKGROUNDS.map((p, idx) =>
    `<div class="bg-preset-tile" style="background:${p.preview};" onclick="applyPresetRoomBg(${idx})">${p.name}</div>`
  ).join("");

  bgPopup.innerHTML = `
    <div class="seat-popup-card">
      <div class="seat-popup-title">🖼️ خلفية الغرفة الكاملة</div>
      <input type="file" id="room-bg-file-input" accept="image/*" style="display:none;" onchange="handleGalleryBgUpload(this)">
      <button class="seat-popup-btn teal" onclick="document.getElementById('room-bg-file-input').click()">📁 اختيار صورة من الاستوديو</button>
      <div class="bg-url-row">
        <input type="text" id="room-bg-url-input" class="bg-url-input" placeholder="ألصق رابط صورة (https://...)">
        <button class="bg-url-apply" onclick="applyUrlRoomBg()">تم</button>
      </div>
      <div style="font-size:11px;color:#bbb;margin-bottom:6px;text-align:right;">أو اختر خلفية جاهزة:</div>
      <div class="bg-presets-grid">${presetsHtml}</div>
      <button class="seat-popup-btn red" onclick="resetRoomBg()">🔄 استعادة الخلفية الافتراضية</button>
      <button class="seat-popup-btn cancel" onclick="closeRoomWallpaperModal()">إغلاق</button>
    </div>
  `;
  bgPopup.onclick = function(e) {
    if (e.target === bgPopup) closeRoomWallpaperModal();
  };
  document.body.appendChild(bgPopup);

  function isRoomOwner() {
    if (typeof activeRoomId === "undefined" || !activeRoomId) return false;
    if (typeof username === "undefined" || !username) return false;
    if (typeof activeRoomOwner !== "undefined" && activeRoomOwner === username) return true;
    return false;
  }

  function applyWallpaperVisual(bgVal) {
    if (!bgVal) {
      currentAppliedBg = "";
      wallDiv.style.display = "none";
      wallDiv.style.backgroundImage = "none";
      document.documentElement.classList.remove("has-room-wallpaper");
      document.body.classList.remove("has-room-wallpaper");
      syncAncestorTransparency(false);
      return;
    }
    currentAppliedBg = bgVal;
    if (bgVal.startsWith("http://") || bgVal.startsWith("https://") || bgVal.startsWith("data:image/")) {
      wallDiv.style.background = "";
      wallDiv.style.backgroundImage = `url("${bgVal}")`;
      wallDiv.style.backgroundSize = "cover";
      wallDiv.style.backgroundPosition = "center center";
    } else {
      wallDiv.style.backgroundImage = "none";
      wallDiv.style.background = bgVal;
    }
    wallDiv.style.display = "block";
    document.documentElement.classList.add("has-room-wallpaper");
    document.body.classList.add("has-room-wallpaper");
    syncAncestorTransparency(true);
  }

  window.openRoomWallpaperModal = function() {
    toggleRoomAdminDrawer(false);
    bgPopup.classList.add("open");
  };
  window.closeRoomWallpaperModal = function() {
    bgPopup.classList.remove("open");
  };

  window.applyPresetRoomBg = async function(idx) {
    if (!activeRoomId || !isRoomOwner()) return;
    const chosen = PRESET_BACKGROUNDS[idx];
    if (!chosen) return;
    closeRoomWallpaperModal();
    applyWallpaperVisual(chosen.bg);
    await fbSet("rooms/" + activeRoomId + "/wallpaper", chosen.bg);
    if (typeof showToast === "function") showToast("✅ تم تغيير خلفية الغرفة");
  };

  window.applyUrlRoomBg = async function() {
    if (!activeRoomId || !isRoomOwner()) return;
    const inp = document.getElementById("room-bg-url-input");
    const url = inp ? inp.value.trim() : "";
    if (!url || (!url.startsWith("http://") && !url.startsWith("https://"))) {
      alert("⚠️ يرجى لصق رابط صورة صحيح يبدأ بـ https://");
      return;
    }
    closeRoomWallpaperModal();
    applyWallpaperVisual(url);
    await fbSet("rooms/" + activeRoomId + "/wallpaper", url);
    if (inp) inp.value = "";
    if (typeof showToast === "function") showToast("✅ تم تطبيق صورة الخلفية للجميع");
  };

  window.handleGalleryBgUpload = function(inputEl) {
    if (!activeRoomId || !isRoomOwner()) return;
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = new Image();
      img.onload = async function() {
        const canvas = document.createElement("canvas");
        const maxW = 720;
        const maxH = 1280;
        let w = img.width;
        let h = img.height;
        if (w > maxW || h > maxH) {
          const ratio = Math.min(maxW / w, maxH / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.62);

        closeRoomWallpaperModal();
        applyWallpaperVisual(compressedDataUrl);
        await fbSet("rooms/" + activeRoomId + "/wallpaper", compressedDataUrl);
        if (typeof showToast === "function") showToast("✅ تم رفع وضغط صورة الخلفية بنجاح!");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    inputEl.value = "";
  };

  window.resetRoomBg = async function() {
    if (!activeRoomId || !isRoomOwner()) return;
    closeRoomWallpaperModal();
    applyWallpaperVisual("");
    await fbSet("rooms/" + activeRoomId + "/wallpaper", null);
    if (typeof showToast === "function") showToast("🔄 تمت استعادة الخلفية الافتراضية");
  };

  function ensureAdminNavButton() {
    const nav = document.getElementById("dola-room-nav");
    if (!nav) return;
    let btn = document.getElementById("rnav-admin-btn");
    if (!btn) {
      btn = document.createElement("div");
      btn.id = "rnav-admin-btn";
      btn.className = "room-nav-btn admin-trigger";
      btn.innerText = "⚙️ الإدارة";
      btn.onclick = function() { toggleRoomAdminDrawer(); };
      nav.appendChild(btn);
    }
    btn.style.display = isRoomOwner() ? "flex" : "none";
  }

  window.toggleRoomAdminDrawer = function(forceState) {
    const willOpen = (typeof forceState === "boolean") ? forceState : !adminDrawerOpen;
    if (willOpen) {
      if (!isRoomOwner()) return;
      if (typeof toggleGiftsDrawer === "function") toggleGiftsDrawer(false);
      const gMod = document.getElementById("games-modal");
      if (gMod && gMod.style.display === "block" && typeof toggleGamesModal === "function") {
        toggleGamesModal(false);
      }
      adminDrawerOpen = true;
      adminDrawer.classList.add("drawer-open");
    } else {
      adminDrawerOpen = false;
      adminDrawer.classList.remove("drawer-open");
    }
  };

  const origToggleGifts = window.toggleGiftsDrawer;
  if (typeof origToggleGifts === "function") {
    window.toggleGiftsDrawer = function(forceState) {
      if (forceState !== false) toggleRoomAdminDrawer(false);
      return origToggleGifts.apply(this, arguments);
    };
  }
  const origToggleGames = window.toggleRoomGamesDrawer;
  if (typeof origToggleGames === "function") {
    window.toggleRoomGamesDrawer = function() {
      toggleRoomAdminDrawer(false);
      return origToggleGames.apply(this, arguments);
    };
  }

  function closeSeatAdminPopup() {
    seatPopup.classList.remove("open");
  }

  function openEmptySeatPopup(seatNum) {
    const lockInfo = roomLocks["seat_" + seatNum] || {};
    const isLocked = !!lockInfo.locked;
    const card = document.getElementById("seat-popup-card");
    card.innerHTML = `
      <div class="seat-popup-title">🎙 إدارة المايك رقم (${seatNum})</div>
      <button class="seat-popup-btn gold" onclick="adminOwnerTakeSeat(${seatNum})">🎤 صعود على هذا المايك</button>
      <button class="seat-popup-btn ${isLocked ? '' : 'red'}" onclick="adminToggleSeatLock(${seatNum}, ${!isLocked})">
        ${isLocked ? '🔓 فتح المقعد للجميع' : '🔒 قفل المقعد'}
      </button>
      <button class="seat-popup-btn cancel" onclick="closeSeatAdminPopupHelper()">إلغاء</button>
    `;
    seatPopup.classList.add("open");
  }

  function openOccupiedSeatPopup(seatNum, occ) {
    const lockInfo = roomLocks["seat_" + seatNum] || {};
    const isVoiceLocked = !!lockInfo.voiceLocked;
    const card = document.getElementById("seat-popup-card");
    card.innerHTML = `
      <div class="seat-popup-title">👤 ${occ.uname || occ.uid} (مايك ${seatNum})</div>
      <button class="seat-popup-btn gold" onclick="adminSelectGiftTarget('${occ.uid}')">🎁 إرسال هدية له</button>
      <button class="seat-popup-btn" onclick="adminToggleVoiceLock(${seatNum}, ${!isVoiceLocked})">
        ${isVoiceLocked ? '🔊 فتح صوت المقعد' : '🔇 قفل صوت المقعد'}
      </button>
      <button class="seat-popup-btn red" onclick="adminKickFromSeat(${seatNum}, '${occ.uname || occ.uid}')">⬇ إنزال من المايك</button>
      <button class="seat-popup-btn red" onclick="adminKickFromRoom(${seatNum}, '${occ.uid}', '${occ.uname || occ.uid}')">🚫 طرد من الغرفة</button>
      <button class="seat-popup-btn cancel" onclick="closeSeatAdminPopupHelper()">إلغاء</button>
    `;
    seatPopup.classList.add("open");
  }

  window.closeSeatAdminPopupHelper = closeSeatAdminPopup;

  const origClickSeat = window.clickSeat;
  window.clickSeat = async function(seatNum) {
    if (!activeRoomId) return;
    const occ = seatsData && seatsData["seat_" + seatNum];
    const lockInfo = roomLocks["seat_" + seatNum] || {};

    if (isRoomOwner()) {
      if (occ && occ.uid === userId) {
        return origClickSeat ? origClickSeat.apply(this, arguments) : undefined;
      }
      if (!occ || !occ.uid) {
        openEmptySeatPopup(seatNum);
        return;
      } else {
        openOccupiedSeatPopup(seatNum, occ);
        return;
      }
    } else {
      if ((!occ || !occ.uid) && lockInfo.locked) {
        if (typeof showToast === "function") showToast("🔒 هذا المايك مقفل من قِبل صاحب الغرفة!");
        return;
      }
      return origClickSeat ? origClickSeat.apply(this, arguments) : undefined;
    }
  };

  window.adminOwnerTakeSeat = async function(seatNum) {
    closeSeatAdminPopup();
    if (roomLocks["seat_" + seatNum] && roomLocks["seat_" + seatNum].locked) {
      roomLocks["seat_" + seatNum].locked = false;
      await fbSet("rooms/" + activeRoomId + "/locks/seat_" + seatNum + "/locked", false);
    }
    if (origClickSeat) await origClickSeat(seatNum);
  };

  window.adminToggleSeatLock = async function(seatNum, lockState) {
    closeSeatAdminPopup();
    if (!activeRoomId) return;
    if (!roomLocks["seat_" + seatNum]) roomLocks["seat_" + seatNum] = {};
    roomLocks["seat_" + seatNum].locked = lockState;
    await fbSet("rooms/" + activeRoomId + "/locks/seat_" + seatNum + "/locked", lockState);
    if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    if (typeof showToast === "function") showToast(lockState ? `🔒 تم قفل مايك ${seatNum}` : `🔓 تم فتح مايك ${seatNum}`);
  };

  window.adminToggleVoiceLock = async function(seatNum, lockState) {
    closeSeatAdminPopup();
    if (!activeRoomId) return;
    if (!roomLocks["seat_" + seatNum]) roomLocks["seat_" + seatNum] = {};
    roomLocks["seat_" + seatNum].voiceLocked = lockState;
    await fbSet("rooms/" + activeRoomId + "/locks/seat_" + seatNum + "/voiceLocked", lockState);
    if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    if (typeof showToast === "function") showToast(lockState ? `🔇 تم قفل صوت مايك ${seatNum}` : `🔊 تم فتح صوت مايك ${seatNum}`);
  };

  window.adminSelectGiftTarget = function(targetUid) {
    closeSeatAdminPopup();
    if (typeof selectTarget === "function") selectTarget(targetUid);
    if (typeof toggleGiftsDrawer === "function") toggleGiftsDrawer(true);
  };

  window.adminKickFromSeat = async function(seatNum, targetName) {
    closeSeatAdminPopup();
    if (!activeRoomId) return;
    if (seatsData) delete seatsData["seat_" + seatNum];
    await fbSet("rooms/" + activeRoomId + "/seats/seat_" + seatNum, null);
    if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    await fbPost("rooms/" + activeRoomId + "/chat", {
      type: "gift",
      text: `⚠️ قام صاحب الغرفة بإنزال (${targetName}) من المايك رقم ${seatNum}.`,
      time: Date.now()
    });
    if (typeof loadChat === "function") loadChat();
  };

  window.adminKickFromRoom = async function(seatNum, targetUid, targetName) {
    closeSeatAdminPopup();
    if (!activeRoomId) return;
    if (seatsData) delete seatsData["seat_" + seatNum];
    await fbSet("rooms/" + activeRoomId + "/seats/seat_" + seatNum, null);
    await fbSet("rooms/" + activeRoomId + "/kicked/" + targetUid, Date.now());
    if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    await fbPost("rooms/" + activeRoomId + "/chat", {
      type: "gift",
      text: `🚫 قام صاحب الغرفة بطرد (${targetName}) من الغرفة!`,
      time: Date.now()
    });
    if (typeof loadChat === "function") loadChat();
  };

  window.adminLockAllEmpty = async function(lockState) {
    if (!activeRoomId || !isRoomOwner()) return;
    for (let i = 1; i <= 8; i++) {
      const occ = seatsData && seatsData["seat_" + i];
      if (!occ || !occ.uid) {
        if (!roomLocks["seat_" + i]) roomLocks["seat_" + i] = {};
        roomLocks["seat_" + i].locked = lockState;
        await fbSet("rooms/" + activeRoomId + "/locks/seat_" + i + "/locked", lockState);
      }
    }
    if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    if (typeof showToast === "function") showToast(lockState ? "🔒 تم قفل جميع المايكات الفارغة" : "🔓 تم فتح جميع المايكات الفارغة");
  };

  window.adminVoiceLockAll = async function(lockState) {
    if (!activeRoomId || !isRoomOwner()) return;
    for (let i = 1; i <= 8; i++) {
      if (mySeat === i) continue;
      if (!roomLocks["seat_" + i]) roomLocks["seat_" + i] = {};
      roomLocks["seat_" + i].voiceLocked = lockState;
      await fbSet("rooms/" + activeRoomId + "/locks/seat_" + i + "/voiceLocked", lockState);
    }
    if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    if (typeof showToast === "function") showToast(lockState ? "🔇 تم قفل الصوت عن جميع المايكات" : "🔊 تم فتح الصوت لجميع المايكات");
  };

  window.adminClearRoomChat = async function() {
    if (!activeRoomId || !isRoomOwner()) return;
    if (!confirm("هل تريد مسح جميع رسائل الشات في الغرفة؟")) return;
    await fbSet("rooms/" + activeRoomId + "/chat", null);
    await fbPost("rooms/" + activeRoomId + "/chat", {
      type: "gift",
      text: "🧹 قام صاحب الغرفة بمسح المحادثة.",
      time: Date.now()
    });
    const box = document.getElementById("chat-box");
    if (box) box.innerHTML = "";
    if (typeof loadChat === "function") loadChat();
    toggleRoomAdminDrawer(false);
  };

  window.adminCleanGhostSeats = async function() {
    if (!activeRoomId || !isRoomOwner()) return;
    let cleaned = 0;
    for (let i = 1; i <= 8; i++) {
      const occ = seatsData && seatsData["seat_" + i];
      if (occ && (!occ.uid || !occ.uname)) {
        delete seatsData["seat_" + i];
        await fbSet("rooms/" + activeRoomId + "/seats/seat_" + i, null);
        cleaned++;
      }
    }
    if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    if (typeof showToast === "function") showToast(cleaned > 0 ? `🧹 تم تنظيف ${cleaned} مايك عالق` : "✅ جميع المايكات سليمة");
  };

  const origRenderSeats = window.renderSeatsAndTargets;
  window.renderSeatsAndTargets = function() {
    if (origRenderSeats) origRenderSeats();
    const circles = document.querySelectorAll("#mics-grid .mic-circle");
    for (let i = 1; i <= 8; i++) {
      const circle = circles[i - 1];
      if (!circle) continue;
      circle.style.position = "relative";
      const occ = seatsData && seatsData["seat_" + i];
      const lockInfo = roomLocks["seat_" + i] || {};

      if ((!occ || !occ.uid) && lockInfo.locked) {
        circle.classList.add("seat-locked");
        circle.innerText = "🔒";
      } else {
        circle.classList.remove("seat-locked");
      }

      if (lockInfo.voiceLocked) {
        circle.classList.add("voice-locked-badge");
      } else {
        circle.classList.remove("voice-locked-badge");
      }
    }
  };

  const origEnterRoom = window.enterRoom;
  if (typeof origEnterRoom === "function") {
    window.enterRoom = async function(roomId, roomName, roomOwner) {
      if (typeof userId !== "undefined" && userId) {
        const kickTime = await fbGet("rooms/" + roomId + "/kicked/" + userId);
        if (kickTime && (Date.now() - kickTime < 30 * 60 * 1000)) {
          alert("🚫 تم طردك من هذه الغرفة من قِبل صاحب الغرفة! لا يمكنك الدخول حالياً.");
          return;
        }
      }
      roomLocks = {};
      await origEnterRoom.apply(this, arguments);
      if (typeof userId !== "undefined" && userId) {
        await fbSet("rooms/" + roomId + "/presence/" + userId, Date.now());
      }
      const savedBg = await fbGet("rooms/" + roomId + "/wallpaper");
      applyWallpaperVisual(savedBg || "");
    };
  }

  const origLeaveRoom = window.leaveRoom;
  if (typeof origLeaveRoom === "function") {
    window.leaveRoom = async function() {
      const leavingId = (typeof activeRoomId !== "undefined") ? activeRoomId : null;
      applyWallpaperVisual("");
      if (leavingId && typeof userId !== "undefined" && userId) {
        try { await fbSet("rooms/" + leavingId + "/presence/" + userId, null); } catch (e) {}
      }
      return origLeaveRoom.apply(this, arguments);
    };
  }

  window.addEventListener("beforeunload", () => {
    if (typeof activeRoomId !== "undefined" && activeRoomId && typeof userId !== "undefined" && userId) {
      try { fbSet("rooms/" + activeRoomId + "/presence/" + userId, null); } catch (e) {}
    }
  });

  setInterval(async () => {
    try {
      ensureAdminNavButton();
      if (typeof activeRoomId === "undefined" || !activeRoomId) {
        toggleRoomAdminDrawer(false);
        if (currentAppliedBg) applyWallpaperVisual("");
        return;
      }

      if (typeof userId !== "undefined" && userId) {
        fbSet("rooms/" + activeRoomId + "/presence/" + userId, Date.now()).catch(() => {});
      }

      const remoteBg = (await fbGet("rooms/" + activeRoomId + "/wallpaper")) || "";
      if (remoteBg !== currentAppliedBg) {
        applyWallpaperVisual(remoteBg);
      } else if (currentAppliedBg) {
        syncAncestorTransparency(true);
      }

      const latestLocks = (await fbGet("rooms/" + activeRoomId + "/locks")) || {};
      const locksChanged = JSON.stringify(latestLocks) !== JSON.stringify(roomLocks);
      roomLocks = latestLocks;
      if (locksChanged && typeof renderSeatsAndTargets === "function") {
        renderSeatsAndTargets();
      }

      if (!isRoomOwner() && typeof userId !== "undefined" && userId) {
        const kickTime = await fbGet("rooms/" + activeRoomId + "/kicked/" + userId);
        if (kickTime && (Date.now() - kickTime < 30 * 60 * 1000)) {
          alert("🚫 قام صاحب الغرفة بطردك من الغرفة!");
          if (typeof leaveRoom === "function") leaveRoom();
          return;
        }
      }

      if (typeof mySeat !== "undefined" && mySeat && typeof userId !== "undefined" && userId) {
        const remoteSeat = await fbGet("rooms/" + activeRoomId + "/seats/seat_" + mySeat);
        if (!remoteSeat || remoteSeat.uid !== userId) {
          const droppedSeat = mySeat;
          mySeat = null;
          if (typeof stopPublishingAudio === "function") {
            try { await stopPublishingAudio(); } catch (e) {}
          }
          if (seatsData) delete seatsData["seat_" + droppedSeat];
          if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
          if (typeof showToast === "function") showToast("⬇ تم إنزالك من المايك بواسطة صاحب الغرفة");
          return;
        }

        const myLock = roomLocks["seat_" + mySeat] || {};
        if (myLock.voiceLocked && !isRoomOwner()) {
          if (typeof isMuted !== "undefined" && !isMuted) {
            isMuted = true;
            if (typeof zg !== "undefined" && zg && typeof localStream !== "undefined" && localStream) {
              try { zg.mutePublishStreamAudio(localStream, true); } catch (e) {}
            }
            if (typeof showToast === "function" && Date.now() - lastNoticeTime > 4000) {
              lastNoticeTime = Date.now();
              showToast("🔇 صوت هذا المقعد مقفل من قِبل صاحب الغرفة");
            }
          }
        }
      }
    } catch (e) {}
  }, 1800);

  setInterval(async () => {
    try {
      if (typeof fbGet !== "function" || typeof fbSet !== "function") return;
      const rooms = await fbGet("rooms");
      if (!rooms || typeof rooms !== "object") return;
      const now = Date.now();

      for (const [rId, rObj] of Object.entries(rooms)) {
        if (!rObj || typeof rObj !== "object") continue;
        const ownerName = (rObj.owner || "").trim();
        if (ownerName === "الإدارة" || rId === "official_room" || rId === "room_admin") {
          continue;
        }

        let hasActiveSpeaker = false;
        if (rObj.seats && typeof rObj.seats === "object") {
          for (let i = 1; i <= 8; i++) {
            if (rObj.seats["seat_" + i] && rObj.seats["seat_" + i].uid) {
              hasActiveSpeaker = true;
              break;
            }
          }
        }

        let hasActiveListener = false;
        if (rObj.presence && typeof rObj.presence === "object") {
          for (const ts of Object.values(rObj.presence)) {
            if (typeof ts === "number" && (now - ts < 25000)) {
              hasActiveListener = true;
              break;
            }
          }
        }

        const createdAt = rObj.createdAt || rObj.time || 0;
        const isBrandNew = createdAt && (now - createdAt < 35000);

        if (hasActiveSpeaker || hasActiveListener || isBrandNew) {
          delete emptySinceMap[rId];
        } else {
          if (!emptySinceMap[rId]) {
            emptySinceMap[rId] = now;
          } else if (now - emptySinceMap[rId] >= 30000) {
            await fbSet("rooms/" + rId, null);
            delete emptySinceMap[rId];
            if (typeof activeRoomId === "undefined" || !activeRoomId) {
              if (typeof loadRooms === "function") {
                try { loadRooms(); } catch (e) {}
              }
            }
          }
        }
      }
    } catch (e) {}
  }, 10000);
})();
