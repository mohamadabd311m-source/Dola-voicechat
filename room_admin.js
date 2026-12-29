// Dola VoiceChat - Room Owner Controls, Seat Locks & Voice Locks (room_admin.js)
(function() {
  let roomLocks = {}; // { seat_1: { locked: true, voiceLocked: false }, ... }
  let kickedUsers = {}; // { uid: timestamp }
  let adminDrawerOpen = false;
  let lastNoticeTime = 0;

  const style = document.createElement("style");
  style.innerHTML = `
    /* Seat Lock & Voice Lock visual indicators */
    .mic-circle.seat-locked {
      border: 2px dashed #ff5252 !important;
      background: rgba(211, 47, 47, 0.16) !important;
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

    /* Room Admin Bottom Button */
    .room-nav-btn.admin-trigger {
      background: linear-gradient(90deg, #4527a0, #7b1fa2);
      border-color: #ce93d8;
      display: none;
    }

    /* Collapsible Admin Drawer (same style & mutual toggle as Gifts/Games) */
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

    /* Seat Context Popup Modal for Room Owner */
    #seat-admin-popup {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.72);
      z-index: 2147483647;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    #seat-admin-popup.open {
      display: flex;
    }
    .seat-popup-card {
      background: #18182e;
      border: 1.5px solid #ffd700;
      border-radius: 18px;
      width: 100%;
      max-width: 300px;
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
  `;
  document.head.appendChild(style);

  // Create Admin Drawer
  const adminDrawer = document.createElement("div");
  adminDrawer.id = "dola-admin-drawer";
  adminDrawer.innerHTML = `
    <div class="admin-drawer-header">
      <span style="font-size:13px;color:#ce93d8;font-weight:bold;">⚙️ لوحة إدارة الغرفة (المالك)</span>
      <div class="drawer-close-pill" onclick="toggleRoomAdminDrawer(false)">إغلاق ✖</div>
    </div>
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

  // Create Seat Context Popup
  const seatPopup = document.createElement("div");
  seatPopup.id = "seat-admin-popup";
  seatPopup.innerHTML = `<div class="seat-popup-card" id="seat-popup-card"></div>`;
  seatPopup.onclick = function(e) {
    if (e.target === seatPopup) closeSeatAdminPopup();
  };
  document.body.appendChild(seatPopup);

  function isRoomOwner() {
    if (typeof activeRoomId === "undefined" || !activeRoomId) return false;
    if (typeof username === "undefined" || !username) return false;
    if (typeof activeRoomOwner !== "undefined" && activeRoomOwner === username) return true;
    return false;
  }

  // Inject Admin button into #dola-room-nav when available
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

  // Mutual Toggle for Admin Drawer
  window.toggleRoomAdminDrawer = function(forceState) {
    const willOpen = (typeof forceState === "boolean") ? forceState : !adminDrawerOpen;
    if (willOpen) {
      if (!isRoomOwner()) return;
      // Close Gifts & Games drawers so they never overlap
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

  // Hook into toggleGiftsDrawer and toggleRoomGamesDrawer so opening them closes Admin Drawer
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

  // Intercept clickSeat for Room Owner & Lock enforcement
  const origClickSeat = window.clickSeat;
  window.clickSeat = async function(seatNum) {
    if (!activeRoomId) return;
    const occ = seatsData && seatsData["seat_" + seatNum];
    const lockInfo = roomLocks["seat_" + seatNum] || {};

    if (isRoomOwner()) {
      // If clicking own seat, let normal behavior happen (or nothing)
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
      // Regular user trying to take a locked empty seat
      if ((!occ || !occ.uid) && lockInfo.locked) {
        if (typeof showToast === "function") showToast("🔒 هذا المايك مقفل من قِبل صاحب الغرفة!");
        return;
      }
      return origClickSeat ? origClickSeat.apply(this, arguments) : undefined;
    }
  };

  window.adminOwnerTakeSeat = async function(seatNum) {
    closeSeatAdminPopup();
    // Auto-unlock if locked when owner climbs on it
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

  // Bulk Drawer Actions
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
      // Don't lock owner's own seat voice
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

  // Wrap renderSeatsAndTargets to render Lock icons & Voice-Lock badges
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

  // Block entering room if kicked within last 30 minutes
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
      return origEnterRoom.apply(this, arguments);
    };
  }

  // Real-time enforcement loop for Locks, Forced Seat Drop, Voice Lock, and Room Kick
  setInterval(async () => {
    try {
      ensureAdminNavButton();
      if (typeof activeRoomId === "undefined" || !activeRoomId) {
        toggleRoomAdminDrawer(false);
        return;
      }

      // 1. Fetch room locks
      const latestLocks = (await fbGet("rooms/" + activeRoomId + "/locks")) || {};
      const locksChanged = JSON.stringify(latestLocks) !== JSON.stringify(roomLocks);
      roomLocks = latestLocks;
      if (locksChanged && typeof renderSeatsAndTargets === "function") {
        renderSeatsAndTargets();
      }

      // 2. Check if current user was kicked from room
      if (!isRoomOwner() && typeof userId !== "undefined" && userId) {
        const kickTime = await fbGet("rooms/" + activeRoomId + "/kicked/" + userId);
        if (kickTime && (Date.now() - kickTime < 30 * 60 * 1000)) {
          alert("🚫 قام صاحب الغرفة بطردك من الغرفة!");
          if (typeof leaveRoom === "function") leaveRoom();
          return;
        }
      }

      // 3. If user is on a seat, enforce Owner's Drop or Seat Voice-Lock
      if (typeof mySeat !== "undefined" && mySeat && typeof userId !== "undefined" && userId) {
        const remoteSeat = await fbGet("rooms/" + activeRoomId + "/seats/seat_" + mySeat);
        // Owner dropped this user from seat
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

        // Enforce Seat Voice Lock (even if user unmuted themselves)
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
  }, 1500);
})();
