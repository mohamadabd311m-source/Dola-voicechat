// Dola VoiceChat - Room Owner & Moderators Panel (Room Password + Room Mods + Full Background + Auto-Cleanup)
(function() {
  const OWNER_NAME = "hamooda";
  let currentRoomObj = null;
  let selectedSeatForAction = null;
  let lastCheckedRoomMeta = "";

  const PRESET_BACKGROUNDS = [
    { name: "👑 ملكي داكن", css: "linear-gradient(160deg, #141026 0%, #241236 55%, #0d0d1a 100%)" },
    { name: "🔥 ليلي ذهبي", css: "linear-gradient(160deg, #1f160d 0%, #3b2410 55%, #120d08 100%)" },
    { name: "🌌 مجرة زرقاء", css: "linear-gradient(160deg, #091529 0%, #102a54 55%, #060b17 100%)" },
    { name: "🌹 مخملي أحمر", css: "linear-gradient(160deg, #260a14 0%, #4a1026 55%, #14050a 100%)" },
    { name: "🌿 زمردي فاخر", css: "linear-gradient(160deg, #09211b 0%, #114235 55%, #05120e 100%)" }
  ];

  const style = document.createElement("style");
  style.innerHTML = `
    body.in-room #room-section {
      min-height: calc(100vh - 64px) !important;
      border-radius: 16px !important;
      padding: 10px !important;
      background-size: cover !important;
      background-position: center center !important;
      background-repeat: no-repeat !important;
      transition: background 0.35s ease;
    }

    #rnav-admin-btn {
      background: linear-gradient(90deg, #4527a0, #7b1fa2);
      border-color: #ce93d8;
      display: none;
    }

    /* Room Admin / Mod Control Drawer */
    #dola-room-admin-drawer {
      display: none;
      position: fixed;
      bottom: 64px;
      left: 8px;
      right: 8px;
      max-height: 76vh;
      overflow-y: auto;
      background: rgba(18, 18, 34, 0.98);
      border: 1.5px solid #ce93d8;
      border-radius: 16px;
      padding: 12px;
      z-index: 2147483638;
      box-shadow: 0 -8px 28px rgba(0,0,0,0.9);
      direction: rtl;
    }
    #dola-room-admin-drawer.open {
      display: block;
      animation: raSlideUp 0.2s ease-out;
    }
    @keyframes raSlideUp {
      from { transform: translateY(18px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .ra-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #313158;
      padding-bottom: 8px;
      margin-bottom: 10px;
    }
    .ra-close {
      background: #d32f2f;
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: bold;
      cursor: pointer;
    }
    .ra-section-title {
      font-size: 12px;
      font-weight: bold;
      color: #ffd700;
      margin: 10px 0 6px 0;
    }
    .ra-grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
    }
    .ra-btn {
      background: #252545;
      border: 1px solid #48487a;
      color: #fff;
      padding: 9px 8px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
      text-align: center;
    }
    .ra-btn:active { transform: scale(0.97); }
    .ra-btn.gold { border-color: #ffd700; color: #ffd700; }
    .ra-btn.red { border-color: #ff5252; color: #ff8a80; background: #361820; }
    .ra-btn.green { border-color: #00e676; color: #69f0ae; background: #143326; }
    .ra-btn.cyan { border-color: #00e5ff; color: #84ffff; }

    .ra-bg-row {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 6px;
    }
    .ra-bg-chip {
      flex: 0 0 auto;
      padding: 7px 10px;
      border-radius: 10px;
      border: 1px solid #555;
      color: #fff;
      font-size: 11px;
      font-weight: bold;
      cursor: pointer;
      white-space: nowrap;
    }

    /* Seat Quick Action Popup */
    #dola-seat-action-modal {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.75);
      z-index: 2147483646;
      align-items: center;
      justify-content: center;
      padding: 16px;
      direction: rtl;
    }
    #dola-seat-action-modal.open { display: flex; }
    .sa-popup-box {
      width: 100%;
      max-width: 320px;
      background: #181830;
      border: 1.5px solid #ffd700;
      border-radius: 16px;
      padding: 14px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.9);
    }

    /* Room Password Entry Modal */
    #dola-room-pass-modal {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(8, 8, 18, 0.94);
      z-index: 2147483647;
      align-items: center;
      justify-content: center;
      padding: 18px;
      direction: rtl;
    }
    #dola-room-pass-modal.open { display: flex; }
    .rp-box {
      width: 100%;
      max-width: 310px;
      background: #181830;
      border: 1.5px solid #ffd700;
      border-radius: 16px;
      padding: 18px 14px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.9);
    }
    .rp-input {
      width: 100%;
      box-sizing: border-box;
      background: #101020;
      border: 1px solid #4e4e80;
      color: #fff;
      padding: 10px;
      border-radius: 10px;
      font-size: 15px;
      text-align: center;
      margin: 10px 0;
      letter-spacing: 2px;
    }
  `;
  document.head.appendChild(style);

  // Create Admin/Mod Drawer
  const drawer = document.createElement("div");
  drawer.id = "dola-room-admin-drawer";
  document.body.appendChild(drawer);

  // Create Seat Action Popup
  const seatPopup = document.createElement("div");
  seatPopup.id = "dola-seat-action-modal";
  seatPopup.onclick = function(e) { if (e.target === seatPopup) seatPopup.classList.remove("open"); };
  document.body.appendChild(seatPopup);

  // Create Room Password Prompt Modal
  const passModal = document.createElement("div");
  passModal.id = "dola-room-pass-modal";
  document.body.appendChild(passModal);

  function isAppSuperOwner() {
    return (typeof username !== "undefined" && username === OWNER_NAME);
  }

  function isRoomOwner(rObj) {
    if (!rObj || typeof userId === "undefined") return false;
    if (isAppSuperOwner()) return true;
    if (rObj.ownerId && rObj.ownerId === userId) return true;
    if (typeof username !== "undefined" && rObj.owner && rObj.owner === username) return true;
    return false;
  }

  function isRoomModerator(rObj) {
    if (!rObj || typeof userId === "undefined") return false;
    if (isRoomOwner(rObj)) return true;
    return !!(rObj.mods && rObj.mods[userId]);
  }

  function ensureAdminNavButton() {
    const roomNav = document.getElementById("dola-room-nav");
    if (!roomNav) return;
    let btn = document.getElementById("rnav-admin-btn");
    if (!btn) {
      btn = document.createElement("div");
      btn.id = "rnav-admin-btn";
      btn.className = "room-nav-btn";
      btn.innerText = "⚙️ الإدارة";
      btn.onclick = function() { window.toggleRoomAdminDrawer(); };
      roomNav.appendChild(btn);
    }
    const canManage = isRoomModerator(currentRoomObj);
    btn.style.display = canManage ? "flex" : "none";
  }

  function applyRoomBackground(bgVal) {
    const roomSec = document.getElementById("room-section");
    if (!roomSec) return;
    if (!bgVal) {
      roomSec.style.background = "";
      roomSec.style.backgroundImage = "";
      return;
    }
    if (bgVal.startsWith("data:image") || bgVal.startsWith("http")) {
      roomSec.style.background = `linear-gradient(rgba(10,10,22,0.52), rgba(10,10,22,0.68)), url("${bgVal}")`;
      roomSec.style.backgroundSize = "cover";
      roomSec.style.backgroundPosition = "center";
    } else {
      roomSec.style.background = bgVal;
    }
  }

  // ============================================================
  // ROOM PASSWORD GATEKEEPER
  // ============================================================
  function verifyRoomPasswordGate(rId, rObj) {
    if (!rObj || !rObj.password) {
      passModal.classList.remove("open");
      return;
    }
    if (isRoomModerator(rObj)) {
      passModal.classList.remove("open");
      return;
    }
    const sessionKey = "dola_rpass_" + rId;
    if (sessionStorage.getItem(sessionKey) === String(rObj.password)) {
      passModal.classList.remove("open");
      return;
    }

    if (!passModal.classList.contains("open")) {
      passModal.innerHTML = `
        <div class="rp-box">
          <div style="font-size:28px;margin-bottom:6px;">🔐</div>
          <div style="font-size:15px;font-weight:bold;color:#ffd700;">هذه الغرفة محمية بكلمة سر</div>
          <div style="font-size:12px;color:#bbb;margin-top:4px;">أدخل رمز الدخول للانضمام إلى (${rObj.name || "الغرفة"})</div>
          <input type="password" id="rp-entry-inp" class="rp-input" placeholder="••••">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
            <button class="ra-btn green" onclick="submitRoomPassword('${rId}')">✅ دخول</button>
            <button class="ra-btn red" onclick="abortLockedRoom()">❌ خروج</button>
          </div>
        </div>
      `;
      passModal.classList.add("open");
    }
  }

  window.submitRoomPassword = function(rId) {
    const inp = document.getElementById("rp-entry-inp");
    const entered = inp ? inp.value.trim() : "";
    if (!currentRoomObj || !currentRoomObj.password) {
      passModal.classList.remove("open");
      return;
    }
    if (entered === String(currentRoomObj.password)) {
      sessionStorage.setItem("dola_rpass_" + rId, entered);
      passModal.classList.remove("open");
      if (typeof showToast === "function") showToast("🔓 تم التحقق من الرمز، أهلاً بك!");
    } else {
      alert("❌ كلمة السر غير صحيحة!");
    }
  };

  window.abortLockedRoom = function() {
    passModal.classList.remove("open");
    if (typeof leaveRoom === "function") {
      try { leaveRoom(); } catch (e) {}
    } else {
      activeRoomId = null;
    }
  };

  // ============================================================
  // ROOM ADMIN & MODERATOR DRAWER
  // ============================================================
  window.toggleRoomAdminDrawer = async function(forceState) {
    if (!isRoomModerator(currentRoomObj)) return;
    const willOpen = (typeof forceState === "boolean") ? forceState : !drawer.classList.contains("open");
    if (!willOpen) {
      drawer.classList.remove("open");
      return;
    }
    if (typeof toggleGiftsDrawer === "function") toggleGiftsDrawer(false);
    await renderRoomAdminDrawer();
    drawer.classList.add("open");
  };

  async function renderRoomAdminDrawer() {
    if (!activeRoomId) return;
    currentRoomObj = (await fbGet(`rooms/${activeRoomId}`)) || currentRoomObj || {};
    const ownerMode = isRoomOwner(currentRoomObj);
    const hasPass = !!currentRoomObj.password;
    const modsObj = currentRoomObj.mods || {};
    const modEntries = Object.entries(modsObj).filter(([_, v]) => !!v);

    let ownerOnlyHtml = "";
    if (ownerMode) {
      const presetsHtml = PRESET_BACKGROUNDS.map((bg, idx) =>
        `<div class="ra-bg-chip" style="background:${bg.css};" onclick="raSetPresetBg(${idx})">${bg.name}</div>`
      ).join("");

      const modsListHtml = modEntries.length
        ? modEntries.map(([mUid, mName]) => `
            <div style="display:flex;justify-content:space-between;align-items:center;background:#121226;padding:6px 10px;border-radius:8px;margin-bottom:5px;border:1px solid #353560;">
              <span style="font-size:12px;color:#fff;">🛡️ ${typeof mName === "string" ? mName : mUid} <small style="color:#888;">(${mUid})</small></span>
              <button class="ra-btn red" style="padding:3px 8px;font-size:11px;" onclick="raRemoveModerator('${mUid}')">إزالة</button>
            </div>
          `).join("")
        : `<div style="font-size:11px;color:#888;margin-bottom:6px;">لا يوجد مشرفون معيّنون حالياً (اضغط على أي متحدث على المايك لتعيينه مشرفاً).</div>`;

      ownerOnlyHtml = `
        <div class="ra-section-title">🔐 خصوصية وقفل الغرفة (للمالك فقط)</div>
        <div class="ra-grid-2">
          <button class="ra-btn gold" onclick="raSetRoomPassword()">
            ${hasPass ? `🔑 تغيير الرمز (${currentRoomObj.password})` : '🔐 قفل الغرفة بكلمة سر'}
          </button>
          <button class="ra-btn ${hasPass ? 'green' : ''}" onclick="raClearRoomPassword()" ${hasPass ? '' : 'disabled style="opacity:0.45;"'}>
            🔓 فتح الغرفة للجميع
          </button>
        </div>

        <div class="ra-section-title">🛡️ مشرفو الغرفة (${modEntries.length})</div>
        ${modsListHtml}

        <div class="ra-section-title">🖼️ خلفية الغرفة الكاملة</div>
        <div class="ra-bg-row">${presetsHtml}</div>
        <div class="ra-grid-2" style="margin-top:6px;">
          <input type="file" id="ra-bg-file-inp" accept="image/*" style="display:none;" onchange="raUploadGalleryBg(this)">
          <button class="ra-btn cyan" onclick="document.getElementById('ra-bg-file-inp').click()">📷 من الاستوديو</button>
          <button class="ra-btn" onclick="raSetUrlBg()">🔗 رابط صورة</button>
        </div>
      `;
    }

    drawer.innerHTML = `
      <div class="ra-head">
        <span style="font-size:14px;font-weight:bold;color:#ffd700;">
          ${ownerMode ? '👑 لوحة صاحب الغرفة' : '🛡️ لوحة مشرف الغرفة'}
        </span>
        <button class="ra-close" onclick="toggleRoomAdminDrawer(false)">إغلاق ✖</button>
      </div>

      <div class="ra-section-title">🎙️ التحكم بالمايكات والدردشة</div>
      <div class="ra-grid-2">
        <button class="ra-btn" onclick="raLockAllEmptySeats(true)">🔒 قفل المايكات الفارغة</button>
        <button class="ra-btn green" onclick="raLockAllEmptySeats(false)">🔓 فتح جميع المايكات</button>
        <button class="ra-btn red" onclick="raClearRoomChat()">🧹 مسح الدردشة</button>
        <button class="ra-btn gold" onclick="raSendRoomNotice()">📢 تنبيه بالغرفة</button>
      </div>

      ${ownerOnlyHtml}
    `;
  }

  // ============================================================
  // SEAT CLICK INTERCEPTOR (Owner & Moderators Menu)
  // ============================================================
  const origClickSeat = window.clickSeat;
  window.clickSeat = async function(seatNum) {
    if (!activeRoomId) {
      if (origClickSeat) return origClickSeat.apply(this, arguments);
      return;
    }

    const canManage = isRoomModerator(currentRoomObj);
    const ownerMode = isRoomOwner(currentRoomObj);
    const occ = (typeof seatsData === "object" && seatsData) ? seatsData["seat_" + seatNum] : null;
    const isLocked = !!(currentRoomObj && currentRoomObj.lockedSeats && currentRoomObj.lockedSeats["seat_" + seatNum]);

    // Normal user trying to sit on a locked seat
    if (isLocked && !canManage && (!occ || !occ.uid)) {
      if (typeof showToast === "function") showToast("🔒 هذا الكرسي مقفول من قِبل إدارة الغرفة!");
      return;
    }

    // If manager clicks another user's seat OR a locked empty seat, open quick action menu
    if (canManage) {
      if (occ && occ.uid && occ.uid !== userId) {
        openSeatManagementPopup(seatNum, occ, ownerMode);
        return;
      }
      if ((!occ || !occ.uid) && isLocked) {
        openEmptySeatPopup(seatNum, true);
        return;
      }
    }

    if (origClickSeat) {
      return origClickSeat.apply(this, arguments);
    }
  };

  function openEmptySeatPopup(seatNum, isLocked) {
    seatPopup.innerHTML = `
      <div class="sa-popup-box">
        <div style="font-size:14px;font-weight:bold;color:#ffd700;margin-bottom:10px;text-align:center;">
          👑 الكرسي الملكي رقم (${seatNum})
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="ra-btn green" onclick="raSitOnSeatDirectly(${seatNum})">🎤 الصعود على الكرسي</button>
          <button class="ra-btn ${isLocked ? 'cyan' : 'gold'}" onclick="raToggleSingleSeatLock(${seatNum}, ${!isLocked})">
            ${isLocked ? '🔓 فتح قفل الكرسي' : '🔒 قفل الكرسي'}
          </button>
          <button class="ra-btn" onclick="document.getElementById('dola-seat-action-modal').classList.remove('open')">إلغاء</button>
        </div>
      </div>
    `;
    seatPopup.classList.add("open");
  }

  window.raSitOnSeatDirectly = async function(seatNum) {
    seatPopup.classList.remove("open");
    if (origClickSeat) await origClickSeat(seatNum);
  };

  function openSeatManagementPopup(seatNum, occ, ownerMode) {
    const targetIsOwner = (currentRoomObj && currentRoomObj.ownerId === occ.uid) || occ.name === OWNER_NAME;
    const targetIsMod = !!(currentRoomObj && currentRoomObj.mods && currentRoomObj.mods[occ.uid]);

    let modAssignBtn = "";
    if (ownerMode && !targetIsOwner) {
      modAssignBtn = targetIsMod
        ? `<button class="ra-btn red" onclick="raRemoveModerator('${occ.uid}')">❌ سحب الإشراف من الغرفة</button>`
        : `<button class="ra-btn gold" onclick="raAddModerator('${occ.uid}', '${occ.name || occ.uid}')">⭐ تعيين مشرف بالغرفة</button>`;
    }

    const kickButtons = targetIsOwner ? "" : `
      <button class="ra-btn" onclick="raKickFromSeat(${seatNum})">⬇ إنزال من الكرسي</button>
      <button class="ra-btn red" onclick="raKickFromRoom('${occ.uid}', '${occ.name || occ.uid}', ${seatNum})">🚫 طرد من الغرفة</button>
    `;

    seatPopup.innerHTML = `
      <div class="sa-popup-box">
        <div style="font-size:14px;font-weight:bold;color:#ffd700;margin-bottom:4px;text-align:center;">
          👤 ${occ.name || occ.uid} ${targetIsMod ? '🛡️' : ''}
        </div>
        <div style="font-size:11px;color:#aaa;margin-bottom:10px;text-align:center;">الكرسي رقم ${seatNum} • ID: ${occ.uid}</div>
        <div style="display:flex;flex-direction:column;gap:7px;">
          ${modAssignBtn}
          ${kickButtons}
          <button class="ra-btn" style="margin-top:4px;" onclick="document.getElementById('dola-seat-action-modal').classList.remove('open')">إغلاق</button>
        </div>
      </div>
    `;
    seatPopup.classList.add("open");
  }

  // ============================================================
  // MANAGEMENT ACTIONS
  // ============================================================
  window.raAddModerator = async function(targetUid, targetName) {
    seatPopup.classList.remove("open");
    if (!activeRoomId || !isRoomOwner(currentRoomObj)) return;
    await fbSet(`rooms/${activeRoomId}/mods/${targetUid}`, targetName || true);
    if (!currentRoomObj.mods) currentRoomObj.mods = {};
    currentRoomObj.mods[targetUid] = targetName || true;
    await fbPost(`rooms/${activeRoomId}/chat`, {
      type: "gift",
      text: `🛡️ قام صاحب الغرفة بتعيين (${targetName}) مشرفاً في الغرفة!`,
      time: Date.now()
    });
    if (typeof loadChat === "function") loadChat();
    if (typeof showToast === "function") showToast(`🛡️ تم تعيين ${targetName} مشرفاً`);
  };

  window.raRemoveModerator = async function(targetUid) {
    seatPopup.classList.remove("open");
    if (!activeRoomId || !isRoomOwner(currentRoomObj)) return;
    await fbSet(`rooms/${activeRoomId}/mods/${targetUid}`, null);
    if (currentRoomObj.mods) delete currentRoomObj.mods[targetUid];
    if (drawer.classList.contains("open")) await renderRoomAdminDrawer();
    if (typeof showToast === "function") showToast("✅ تم سحب الإشراف");
  };

  window.raSetRoomPassword = async function() {
    if (!activeRoomId || !isRoomOwner(currentRoomObj)) return;
    const pass = prompt("🔐 أدخل كلمة سر الغرفة (أرقام أو حروف):", currentRoomObj.password || "");
    if (pass === null) return;
    const clean = pass.trim();
    if (!clean) return;
    await fbSet(`rooms/${activeRoomId}/password`, clean);
    currentRoomObj.password = clean;
    sessionStorage.setItem("dola_rpass_" + activeRoomId, clean);
    await renderRoomAdminDrawer();
    if (typeof showToast === "function") showToast(`🔐 تم قفل الغرفة بكلمة السر: ${clean}`);
  };

  window.raClearRoomPassword = async function() {
    if (!activeRoomId || !isRoomOwner(currentRoomObj)) return;
    await fbSet(`rooms/${activeRoomId}/password`, null);
    delete currentRoomObj.password;
    await renderRoomAdminDrawer();
    if (typeof showToast === "function") showToast("🔓 تم فتح الغرفة للجميع بدون كلمة سر");
  };

  window.raKickFromSeat = async function(seatNum) {
    seatPopup.classList.remove("open");
    if (!activeRoomId || !isRoomModerator(currentRoomObj)) return;
    await fbSet(`rooms/${activeRoomId}/seats/seat_${seatNum}`, null);
    if (typeof seatsData !== "undefined" && seatsData) delete seatsData["seat_" + seatNum];
    if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    if (typeof showToast === "function") showToast("⬇ تم إنزال المتحدث من الكرسي");
  };

  window.raKickFromRoom = async function(targetUid, targetName, seatNum) {
    seatPopup.classList.remove("open");
    if (!activeRoomId || !isRoomModerator(currentRoomObj)) return;
    if (seatNum) {
      await fbSet(`rooms/${activeRoomId}/seats/seat_${seatNum}`, null);
    }
    await fbSet(`rooms/${activeRoomId}/kicked/${targetUid}`, Date.now());
    await fbPost(`rooms/${activeRoomId}/chat`, {
      type: "gift",
      text: `🚫 تم طرد (${targetName}) من الغرفة بواسطة الإدارة.`,
      time: Date.now()
    });
    if (typeof loadChat === "function") loadChat();
    if (typeof showToast === "function") showToast(`🚫 تم طرد ${targetName}`);
  };

  window.raToggleSingleSeatLock = async function(seatNum, lockState) {
    seatPopup.classList.remove("open");
    if (!activeRoomId || !isRoomModerator(currentRoomObj)) return;
    await fbSet(`rooms/${activeRoomId}/lockedSeats/seat_${seatNum}`, lockState ? true : null);
    if (!currentRoomObj.lockedSeats) currentRoomObj.lockedSeats = {};
    if (lockState) currentRoomObj.lockedSeats["seat_" + seatNum] = true;
    else delete currentRoomObj.lockedSeats["seat_" + seatNum];
    syncLockedSeatsVisuals();
    if (typeof showToast === "function") showToast(lockState ? "🔒 تم قفل الكرسي" : "🔓 تم فتح الكرسي");
  };

  window.raLockAllEmptySeats = async function(lockState) {
    if (!activeRoomId || !isRoomModerator(currentRoomObj)) return;
    const nextLocks = {};
    for (let i = 1; i <= 8; i++) {
      const occ = (typeof seatsData === "object" && seatsData) ? seatsData["seat_" + i] : null;
      if (lockState && (!occ || !occ.uid)) {
        nextLocks["seat_" + i] = true;
      }
    }
    await fbSet(`rooms/${activeRoomId}/lockedSeats`, lockState ? nextLocks : null);
    if (currentRoomObj) currentRoomObj.lockedSeats = lockState ? nextLocks : {};
    syncLockedSeatsVisuals();
    if (typeof showToast === "function") showToast(lockState ? "🔒 تم قفل جميع الكراسي الفارغة" : "🔓 تم فتح جميع الكراسي");
  };

  window.raClearRoomChat = async function() {
    if (!activeRoomId || !isRoomModerator(currentRoomObj)) return;
    await fbSet(`rooms/${activeRoomId}/chat`, null);
    await fbPost(`rooms/${activeRoomId}/chat`, {
      type: "gift",
      text: "🧹 تم مسح رسائل الغرفة بواسطة الإدارة.",
      time: Date.now()
    });
    if (typeof loadChat === "function") loadChat();
  };

  window.raSendRoomNotice = async function() {
    if (!activeRoomId || !isRoomModerator(currentRoomObj)) return;
    const msg = prompt("📢 اكتب رسالة التنبيه داخل الغرفة:");
    if (!msg || !msg.trim()) return;
    await fbPost(`rooms/${activeRoomId}/chat`, {
      type: "gift",
      text: `📢 [إدارة الغرفة]: ${msg.trim()}`,
      time: Date.now()
    });
    if (typeof loadChat === "function") loadChat();
  };

  window.raSetPresetBg = async function(idx) {
    if (!activeRoomId || !isRoomOwner(currentRoomObj)) return;
    const bg = PRESET_BACKGROUNDS[idx];
    if (!bg) return;
    await fbSet(`rooms/${activeRoomId}/background`, bg.css);
    applyRoomBackground(bg.css);
    if (typeof showToast === "function") showToast(`🎨 تم تفعيل خلفية: ${bg.name}`);
  };

  window.raSetUrlBg = async function() {
    if (!activeRoomId || !isRoomOwner(currentRoomObj)) return;
    const url = prompt("🔗 الصق رابط الصورة المباشر:");
    if (!url || !url.trim()) return;
    await fbSet(`rooms/${activeRoomId}/background`, url.trim());
    applyRoomBackground(url.trim());
  };

  window.raUploadGalleryBg = function(inputEl) {
    const file = inputEl.files && inputEl.files[0];
    if (!file || !activeRoomId || !isRoomOwner(currentRoomObj)) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = new Image();
      img.onload = async function() {
        const maxW = 540;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.65);
        await fbSet(`rooms/${activeRoomId}/background`, dataUrl);
        applyRoomBackground(dataUrl);
        if (typeof showToast === "function") showToast("✅ تم تغيير خلفية الغرفة من الاستوديو!");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    inputEl.value = "";
  };

  function syncLockedSeatsVisuals() {
    const circles = document.querySelectorAll("#mics-grid .mic-circle");
    const locks = (currentRoomObj && currentRoomObj.lockedSeats) || {};
    for (let i = 1; i <= 8; i++) {
      const c = circles[i - 1];
      if (!c) continue;
      const occ = (typeof seatsData === "object" && seatsData) ? seatsData["seat_" + i] : null;
      if (locks["seat_" + i] && (!occ || !occ.uid)) {
        c.classList.add("seat-locked");
      } else {
        c.classList.remove("seat-locked");
      }
    }
  }

  // ============================================================
  // PERIODIC ROOM SYNC (Presence, Kicks, Password, Empty Room Cleanup)
  // ============================================================
  let roomSyncBusy = false;
  setInterval(async () => {
    try {
      if (typeof userId === "undefined" || !userId || roomSyncBusy) return;
      roomSyncBusy = true;

      if (typeof activeRoomId !== "undefined" && activeRoomId) {
        const rObj = await fbGet(`rooms/${activeRoomId}`);
        if (!rObj) {
          activeRoomId = null;
          return;
        }
        currentRoomObj = rObj;

        // Check if current user was kicked
        if (rObj.kicked && rObj.kicked[userId] && !isRoomOwner(rObj)) {
          const kickTime = Number(rObj.kicked[userId] || 0);
          if (Date.now() - kickTime < 5 * 60 * 1000) {
            alert("🚫 تم طردك من هذه الغرفة بواسطة الإدارة!");
            if (typeof leaveRoom === "function") leaveRoom();
            else activeRoomId = null;
            return;
          }
        }

        // Verify Password
        verifyRoomPasswordGate(activeRoomId, rObj);

        // Heartbeat presence
        await fbSet(`rooms/${activeRoomId}/presence/${userId}`, Date.now()).catch(() => {});

        // Apply room background & seat locks
        const metaSig = (rObj.background || "") + JSON.stringify(rObj.lockedSeats || {});
        if (metaSig !== lastCheckedRoomMeta) {
          lastCheckedRoomMeta = metaSig;
          applyRoomBackground(rObj.background || "");
        }
        syncLockedSeatsVisuals();
        ensureAdminNavButton();
      } else {
        currentRoomObj = null;
        lastCheckedRoomMeta = "";
        drawer.classList.remove("open");
        passModal.classList.remove("open");
        applyRoomBackground("");

        // Decorate locked rooms in lobby list with lock icon
        const allRooms = await fbGet("rooms");
        if (allRooms && typeof allRooms === "object") {
          const now = Date.now();
          for (const [rId, r] of Object.entries(allRooms)) {
            if (!r || typeof r !== "object") continue;

            // Add lock icon to lobby room title if password protected
            if (r.password && r.name) {
              document.querySelectorAll("#rooms-list .room-card, .rooms-list-container .room-card, #rooms-list div").forEach(el => {
                if (el.children.length === 0 && el.innerText && el.innerText.trim() === r.name.trim()) {
                  el.innerText = "🔒 " + r.name.trim();
                }
              });
            }

            // Auto-cleanup empty non-official rooms after 35s
            const isOfficial = (r.owner || "").trim() === "الإدارة" || rId === "official_room" || rId === "room_admin";
            if (isOfficial) continue;

            let hasActiveUser = false;
            if (r.seats && typeof r.seats === "object") {
              for (let i = 1; i <= 8; i++) {
                if (r.seats["seat_" + i] && r.seats["seat_" + i].uid) { hasActiveUser = true; break; }
              }
            }
            if (!hasActiveUser && r.presence && typeof r.presence === "object") {
              for (const ts of Object.values(r.presence)) {
                if (now - Number(ts || 0) < 30000) { hasActiveUser = true; break; }
              }
            }
            const createdAt = Number(r.createdAt || r.time || 0);
            if (!hasActiveUser && (!createdAt || now - createdAt > 35000)) {
              await fbSet(`rooms/${rId}`, null).catch(() => {});
            }
          }
        }
      }
    } catch (e) {
    } finally {
      roomSyncBusy = false;
    }
  }, 3000);
})();
