// Dola VoiceChat - Room Owner, Moderators, Stuck Seats Cleaner & Agency Target Badge Panel (v29)
(function() {
  const OWNER_NAME = "hamooda";
  let currentRoomObj = null;
  let globalAgencyDefaults = { target: 100000, percent: 5 };
  let lastCheckedRoomMeta = "";
  let isCreatingRoom = false;

  const PRESET_BACKGROUNDS = [
    { name: "👑 ملكي داكن", css: "linear-gradient(160deg, #1b1138 0%, #3b175c 55%, #110b24 100%)" },
    { name: "🔥 ليلي ذهبي", css: "linear-gradient(160deg, #331f0a 0%, #6b3b10 55%, #1c1005 100%)" },
    { name: "🌌 مجرة زرقاء", css: "linear-gradient(160deg, #0b224a 0%, #15458f 55%, #071229 100%)" },
    { name: "🌹 مخملي أحمر", css: "linear-gradient(160deg, #420b1e 0%, #80153a 55%, #21050f 100%)" },
    { name: "🌿 زمردي فاخر", css: "linear-gradient(160deg, #0b382c 0%, #166e56 55%, #061f18 100%)" }
  ];

  const style = document.createElement("style");
  style.innerHTML = `
    #global-banner {
      pointer-events: none !important;
      top: 44px !important;
    }
    html.dola-bg-active,
    body.dola-bg-active {
      background-image: var(--dola-room-bg) !important;
      background-color: #12121e !important;
      background-size: cover !important;
      background-position: center center !important;
      background-attachment: fixed !important;
      background-repeat: no-repeat !important;
    }
    body.dola-bg-active #room-screen,
    body.dola-bg-active .room-area,
    body.dola-bg-active .chat-section,
    body.dola-bg-active .mics-grid {
      background: transparent !important;
      background-color: transparent !important;
      background-image: none !important;
      border-top-color: rgba(255, 255, 255, 0.12) !important;
    }
    body.dola-bg-active .chat-box {
      background: rgba(10, 10, 22, 0.30) !important;
      border-radius: 12px !important;
      padding: 6px !important;
    }
    body.dola-bg-active .chat-msg {
      background: rgba(12, 12, 26, 0.62) !important;
      backdrop-filter: blur(2px);
    }
    body.dola-bg-active .chat-input {
      background: rgba(18, 18, 36, 0.78) !important;
    }

    #dola-room-subbar {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding: 2px 6px 4px 6px;
      margin-bottom: 2px;
      direction: rtl;
    }
    #dola-room-target-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 10px;
      border-radius: 12px;
      background: rgba(20, 18, 42, 0.82);
      border: 1px solid rgba(255, 215, 0, 0.65);
      color: #ffd700;
      font-size: 10.5px;
      font-weight: bold;
      cursor: pointer;
      white-space: nowrap;
      box-shadow: 0 2px 6px rgba(0,0,0,0.45);
      backdrop-filter: blur(3px);
    }
    #dola-room-target-pill.agency-pill {
      background: linear-gradient(90deg, rgba(175, 105, 0, 0.88), rgba(155, 0, 58, 0.88));
      border-color: #ffe082;
      color: #fff;
    }
    #dola-room-target-pill:active {
      transform: scale(0.95);
    }

    .room-card.agency-card {
      border: 1.5px solid #ffd700 !important;
      background: linear-gradient(90deg, #221a38, #191932) !important;
      box-shadow: 0 4px 14px rgba(255, 215, 0, 0.18) !important;
    }
    .agency-lobby-tag {
      display: inline-block;
      background: linear-gradient(90deg, #ffd700, #ff8f00);
      color: #000;
      font-size: 10px;
      font-weight: bold;
      padding: 1px 7px;
      border-radius: 8px;
      margin-right: 5px;
      vertical-align: middle;
    }

    #dola-target-details-modal {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.84);
      z-index: 2147483647;
      align-items: center;
      justify-content: center;
      padding: 16px;
      direction: rtl;
    }
    #dola-target-details-modal.open {
      display: flex;
    }
    .td-card {
      width: 100%;
      max-width: 330px;
      background: linear-gradient(180deg, #1e1e3c 0%, #121226 100%);
      border: 1.5px solid #ffd700;
      border-radius: 18px;
      padding: 16px;
      text-align: center;
      box-shadow: 0 12px 35px rgba(0,0,0,0.95);
    }
    .td-prog-track {
      width: 100%;
      height: 12px;
      background: #0d0d1a;
      border: 1px solid #3a3a68;
      border-radius: 10px;
      overflow: hidden;
      margin: 8px 0;
    }
    .td-prog-fill {
      height: 100%;
      background: linear-gradient(90deg, #ffd700, #ff512f);
      border-radius: 10px;
      transition: width 0.3s ease;
    }
    .td-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin: 12px 0;
    }
    .td-stat-box {
      background: #101020;
      border: 1px solid #2e2e52;
      border-radius: 10px;
      padding: 8px 6px;
    }

    #rnav-admin-btn {
      background: linear-gradient(90deg, #4527a0, #7b1fa2);
      border-color: #ce93d8;
      display: none;
    }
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
    #dola-room-admin-drawer.open { display: block; }
    .ra-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #313158; padding-bottom: 8px; margin-bottom: 10px; }
    .ra-close { background: #d32f2f; color: #fff; border: none; border-radius: 8px; padding: 4px 10px; font-size: 11px; font-weight: bold; cursor: pointer; }
    .ra-section-title { font-size: 12px; font-weight: bold; color: #ffd700; margin: 10px 0 6px 0; }
    .ra-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
    .ra-btn { background: #252545; border: 1px solid #48487a; color: #fff; padding: 9px 8px; border-radius: 10px; font-size: 12px; font-weight: bold; cursor: pointer; text-align: center; }
    .ra-btn.gold { border-color: #ffd700; color: #ffd700; }
    .ra-btn.red { border-color: #ff5252; color: #ff8a80; background: #361820; }
    .ra-btn.green { border-color: #00e676; color: #69f0ae; background: #143326; }
    .ra-btn.cyan { border-color: #00e5ff; color: #84ffff; background: #102a36; }
    .ra-bg-row { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; }
    .ra-bg-chip { flex: 0 0 auto; padding: 7px 10px; border-radius: 10px; border: 1px solid #555; color: #fff; font-size: 11px; font-weight: bold; cursor: pointer; white-space: nowrap; }
    #dola-seat-action-modal, #dola-room-pass-modal, #dola-create-room-modal {
      display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.85); z-index: 2147483647;
      align-items: center; justify-content: center; padding: 16px; direction: rtl;
    }
    #dola-seat-action-modal.open, #dola-room-pass-modal.open, #dola-create-room-modal.open { display: flex; }
    .sa-popup-box, .rp-box {
      width: 100%; max-width: 320px; background: #181830; border: 1.5px solid #ffd700;
      border-radius: 16px; padding: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.95);
    }
    .rp-input {
      width: 100%; box-sizing: border-box; background: #101020; border: 1.5px solid #4e4e80;
      color: #fff; padding: 11px; border-radius: 12px; font-size: 15px; text-align: center; margin: 10px 0; outline: none;
    }
  `;
  document.head.appendChild(style);

  const drawer = document.createElement("div");
  drawer.id = "dola-room-admin-drawer";
  document.body.appendChild(drawer);

  const seatPopup = document.createElement("div");
  seatPopup.id = "dola-seat-action-modal";
  seatPopup.onclick = function(e) { if (e.target === seatPopup) seatPopup.classList.remove("open"); };
  document.body.appendChild(seatPopup);

  const passModal = document.createElement("div");
  passModal.id = "dola-room-pass-modal";
  document.body.appendChild(passModal);

  const targetDetailsModal = document.createElement("div");
  targetDetailsModal.id = "dola-target-details-modal";
  targetDetailsModal.onclick = function(e) {
    if (e.target === targetDetailsModal) targetDetailsModal.classList.remove("open");
  };
  document.body.appendChild(targetDetailsModal);

  const createRoomModal = document.createElement("div");
  createRoomModal.id = "dola-create-room-modal";
  createRoomModal.innerHTML = `
    <div class="rp-box" style="text-align:center;">
      <div style="font-size:28px;margin-bottom:4px;">🎙️</div>
      <div style="font-size:15px;font-weight:bold;color:#ffd700;">إنشاء غرفة صوتية جديدة</div>
      <div style="font-size:11px;color:#aaa;margin-top:3px;">اكتب اسماً مميزاً لغرفتك (حرفين على الأقل)</div>
      <input type="text" id="dola-new-room-input" class="rp-input" placeholder="مثال: ديوانية الأصدقاء" maxlength="32">
      <div id="dola-create-room-err" style="color:#ff5252;font-size:12px;margin-bottom:8px;display:none;"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button type="button" class="ra-btn green" style="padding:10px;" onclick="submitCreateNewRoomModal()">✅ إنشاء ودخول</button>
        <button type="button" class="ra-btn red" style="padding:10px;" onclick="closeCreateNewRoomModal()">إلغاء</button>
      </div>
    </div>
  `;
  document.body.appendChild(createRoomModal);

  const newRoomInp = document.getElementById("dola-new-room-input");
  if (newRoomInp) {
    newRoomInp.addEventListener("keydown", function(e) {
      if (e.key === "Enter") {
        e.preventDefault();
        window.submitCreateNewRoomModal();
      }
    });
  }

  function getCachedRoomBg(rId, version) {
    if (!rId || !version) return null;
    try {
      const savedVer = localStorage.getItem("dola_bgv_" + rId);
      if (savedVer === String(version)) {
        return localStorage.getItem("dola_bgd_" + rId) || null;
      }
    } catch (e) {}
    return null;
  }

  function saveCachedRoomBg(rId, version, bgData) {
    if (!rId || !version || !bgData) return;
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && (k.startsWith("dola_bgv_") || k.startsWith("dola_bgd_")) && !k.endsWith(rId)) {
          localStorage.removeItem(k);
        }
      }
      localStorage.setItem("dola_bgv_" + rId, String(version));
      localStorage.setItem("dola_bgd_" + rId, bgData);
    } catch (e) {}
  }

  function clearCachedRoomBg(rId) {
    if (!rId) return;
    try {
      localStorage.removeItem("dola_bgv_" + rId);
      localStorage.removeItem("dola_bgd_" + rId);
    } catch (e) {}
  }

  function getActiveRoomIdSafe() {
    if (typeof activeRoomId !== "undefined" && activeRoomId) return String(activeRoomId);
    return "";
  }

  function isAppSuperOwner() {
    if (typeof username !== "undefined" && username && String(username).trim().toLowerCase() === OWNER_NAME) return true;
    if (typeof userId !== "undefined" && String(userId).trim() === "111111") return true;
    return false;
  }

  function isRoomOwner(rObj) {
    if (!rObj || typeof userId === "undefined") return false;
    if (isAppSuperOwner()) return true;
    const myUidStr = String(userId).trim();
    if (rObj.ownerId && String(rObj.ownerId).trim() === myUidStr) return true;
    if (typeof username !== "undefined" && username) {
      const myNameClean = String(username).trim().toLowerCase();
      const fields = [rObj.owner, rObj.ownerName, typeof activeRoomOwner !== "undefined" ? activeRoomOwner : ""];
      for (const f of fields) {
        if (f && String(f).trim().toLowerCase() === myNameClean) return true;
      }
    }
    return false;
  }

  function isRoomModerator(rObj) {
    if (!rObj || typeof userId === "undefined") return false;
    if (isRoomOwner(rObj)) return true;
    const myUidStr = String(userId).trim();
    if (rObj.mods && rObj.mods[myUidStr]) return true;
    if (typeof username !== "undefined" && username && rObj.mods) {
      const myNameClean = String(username).trim().toLowerCase();
      for (const val of Object.values(rObj.mods)) {
        if (typeof val === "string" && val.trim().toLowerCase() === myNameClean) return true;
      }
    }
    return false;
  }

  async function getMergedRoomData(rId) {
    const [rData, dirData] = await Promise.all([
      fbGet(`rooms/${rId}`).catch(() => null),
      fbGet(`rooms_directory/${rId}`).catch(() => null)
    ]);
    if (!rData && !dirData) return null;
    return Object.assign({}, dirData || {}, rData || {});
  }

  function computeRoomTargetProgress(rObj) {
    const isAgency = !!(rObj && rObj.isAgency === true);
    const target = Number((rObj && rObj.customTarget) || (isAgency ? globalAgencyDefaults.target : 10000));
    const currentPts = isAgency ? Number((rObj && rObj.weeklyPoints) || 0) : Number((rObj && rObj.totalPoints) || 0);
    const lvl = Math.max(1, Number((rObj && rObj.roomLevel) || 1));
    const progressInCycle = target > 0 ? (currentPts % target) : 0;
    const pct = target > 0 ? Math.min(100, Math.floor((progressInCycle / target) * 100)) : 0;
    return { isAgency, target, currentPts, lvl, progressInCycle, pct };
  }

  function renderRoomTargetHeaderPill(rObj) {
    const roomHeader = document.querySelector(".room-header");
    const micsGrid = document.getElementById("mics-grid");
    const anchorParent = roomHeader ? roomHeader.parentElement : (micsGrid ? micsGrid.parentElement : null);
    if (!anchorParent) return;

    let subBar = document.getElementById("dola-room-subbar");
    if (!subBar) {
      subBar = document.createElement("div");
      subBar.id = "dola-room-subbar";
      subBar.innerHTML = `<span id="dola-room-target-pill"></span>`;
      if (roomHeader && roomHeader.nextSibling) {
        anchorParent.insertBefore(subBar, roomHeader.nextSibling);
      } else if (micsGrid) {
        anchorParent.insertBefore(subBar, micsGrid);
      } else {
        anchorParent.appendChild(subBar);
      }
    }

    const pill = document.getElementById("dola-room-target-pill");
    if (!pill) return;
    pill.onclick = function(e) {
      e.stopPropagation();
      window.openRoomTargetDetailsModal();
    };

    const info = computeRoomTargetProgress(rObj);
    pill.className = info.isAgency ? "agency-pill" : "";
    pill.innerText = `${info.isAgency ? "👑 وكالة" : "🏆 الغرفة"} Lv.${info.lvl} • ${info.pct}% ▾`;
  }

  window.openRoomTargetDetailsModal = function() {
    const rObj = currentRoomObj || {};
    const info = computeRoomTargetProgress(rObj);
    const d = new Date();
    const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const dailyPts = (rObj.dailyDate === todayStr) ? Number(rObj.dailyPoints || 0) : 0;
    const weeklyPts = Number(rObj.weeklyPoints || 0);
    const totalPts = Number(rObj.totalPoints || 0);

    targetDetailsModal.innerHTML = `
      <div class="td-card">
        <div style="font-size:28px;margin-bottom:4px;">${info.isAgency ? "👑" : "🏆"}</div>
        <div style="font-size:15px;font-weight:bold;color:#ffd700;">
          ${info.isAgency ? "وكالة معتمدة رسمياً" : "تارجت ومستوى الغرفة"}
        </div>
        <div style="font-size:12px;color:#bbb;margin-top:3px;">
          المستوى الحالي: <b style="color:#00e5ff;">Lv.${info.lvl}</b>
        </div>
        <div class="td-prog-track">
          <div class="td-prog-fill" style="width:${info.pct}%;"></div>
        </div>
        <div style="font-size:11px;color:#ffd700;font-weight:bold;">
          تقدم الدورة الحالية: ${info.progressInCycle.toLocaleString()} / ${info.target.toLocaleString()} 🪙 (${info.pct}%)
        </div>
        <div class="td-grid">
          <div class="td-stat-box">
            <div style="font-size:10px;color:#aaa;">🔥 طش اليوم</div>
            <div style="font-size:13px;font-weight:bold;color:#69f0ae;margin-top:2px;">${dailyPts.toLocaleString()} 🪙</div>
          </div>
          <div class="td-stat-box">
            <div style="font-size:10px;color:#aaa;">📅 طش الأسبوع</div>
            <div style="font-size:13px;font-weight:bold;color:#00e5ff;margin-top:2px;">${weeklyPts.toLocaleString()} 🪙</div>
          </div>
          <div class="td-stat-box" style="grid-column: span 2;">
            <div style="font-size:10px;color:#aaa;">💎 إجمالي نقاط الغرفة الكلي</div>
            <div style="font-size:14px;font-weight:bold;color:#ffd700;margin-top:2px;">${totalPts.toLocaleString()} 🪙</div>
          </div>
        </div>
        <div style="font-size:11px;color:#999;margin-bottom:10px;">
          ${info.isAgency
            ? "تُحتسب نقاط الوكالة الأسبوعية لصرف مكافأة الوكيل من الإدارة."
            : "كل اكتمال لدورة التارجت يرفع مستوى الغرفة ويمنح مالكها مكافأة تلقائية!"}
        </div>
        <button class="ra-btn gold" style="width:100%;" onclick="document.getElementById('dola-target-details-modal').classList.remove('open')">إغلاق</button>
      </div>
    `;
    targetDetailsModal.classList.add("open");
  };

  window.loadRoomsList = async function() {
    const listEl = document.getElementById("rooms-list");
    if (!listEl) return;
    try {
      let rooms = (await fbGet("rooms_directory")) || {};
      if (typeof rooms !== "object" || Array.isArray(rooms)) rooms = {};
      if (!rooms["DolaRoom1"] || !rooms["DolaRoom1"].name) {
        rooms["DolaRoom1"] = { id: "DolaRoom1", name: "🎙️ غرفة Dola الرسمية", owner: "الإدارة" };
        await fbSet("rooms_directory/DolaRoom1", rooms["DolaRoom1"]).catch(() => {});
      }
      const validRooms = Object.entries(rooms)
        .filter(([k, r]) => r && typeof r === "object" && (r.name || k === "DolaRoom1"))
        .map(([k, r]) => ({
          id: r.id || k,
          name: String(r.name || k),
          owner: String(r.owner || "الإدارة"),
          password: r.password || "",
          isAgency: r.isAgency === true,
          roomLevel: Math.max(1, Number(r.roomLevel || 1)),
          weeklyPoints: Number(r.weeklyPoints || 0)
        }));

      validRooms.sort((a, b) => {
        if (a.isAgency !== b.isAgency) return a.isAgency ? -1 : 1;
        return b.weeklyPoints - a.weeklyPoints;
      });

      listEl.innerHTML = validRooms.map(r => {
        const safeName = r.name.replace(/'/g, "");
        const safeOwner = r.owner.replace(/'/g, "");
        const lockIcon = r.password ? "🔐 " : "";
        const agencyTag = r.isAgency ? `<span class="agency-lobby-tag">👑 وكالة معتمدة</span>` : "";
        return `
          <div class="room-card ${r.isAgency ? "agency-card" : ""}" onclick="enterRoom('${r.id}','${safeName}','${safeOwner}')">
            <div class="room-card-info">
              <h4>${lockIcon}${r.name} ${agencyTag}</h4>
              <span>المالك: ${r.owner} • المستوى Lv.${r.roomLevel}</span>
            </div>
            <div class="room-join-badge">دخول 🎙️</div>
          </div>
        `;
      }).join("");
    } catch (e) {
      listEl.innerHTML = `
        <div class="room-card" onclick="enterRoom('DolaRoom1','🎙️ غرفة Dola الرسمية','الإدارة')">
          <div class="room-card-info"><h4>🎙️ غرفة Dola الرسمية</h4><span>المالك: الإدارة</span></div>
          <div class="room-join-badge">دخول 🎙️</div>
        </div>
      `;
    }
  };

  window.createNewRoom = function() {
    const inp = document.getElementById("dola-new-room-input");
    const err = document.getElementById("dola-create-room-err");
    if (err) err.style.display = "none";
    if (inp) inp.value = "";
    createRoomModal.classList.add("open");
    setTimeout(() => { if (inp) inp.focus(); }, 80);
  };
  window.createRoom = window.createNewRoom;

  window.closeCreateNewRoomModal = function() {
    const inp = document.getElementById("dola-new-room-input");
    if (inp) inp.blur();
    if (document.activeElement) document.activeElement.blur();
    createRoomModal.classList.remove("open");
  };

  window.submitCreateNewRoomModal = async function() {
    if (isCreatingRoom) return;
    const inp = document.getElementById("dola-new-room-input");
    const err = document.getElementById("dola-create-room-err");
    const trimmed = inp ? inp.value.trim() : "";

    if (trimmed.length < 2) {
      if (err) {
        err.innerText = "⚠️ اسم الغرفة يجب أن يكون حرفين على الأقل!";
        err.style.display = "block";
      }
      if (inp) inp.focus();
      return;
    }

    if (inp) inp.blur();
    if (document.activeElement) document.activeElement.blur();
    createRoomModal.classList.remove("open");

    isCreatingRoom = true;
    try {
      const uidSafe = (typeof userId !== "undefined" && userId) ? String(userId) : String(localStorage.getItem("dola_uid") || Date.now());
      const unameSafe = (typeof username !== "undefined" && username) ? String(username) : String(localStorage.getItem("dola_uname") || uidSafe);
      const newId = "room_" + uidSafe + "_" + Math.floor(100 + Math.random() * 900);
      const cleanTitle = "🔥 " + trimmed;
      const now = Date.now();
      const dirObj = { id: newId, name: cleanTitle, owner: unameSafe, ownerId: uidSafe, createdAt: now };

      await fbSet("rooms_directory/" + newId, dirObj);
      await fbSet("rooms/" + newId, Object.assign({}, dirObj, { presence: { [uidSafe]: now } }));

      if (typeof enterRoom === "function") {
        await enterRoom(newId, cleanTitle, unameSafe);
      } else {
        await window.loadRoomsList();
      }
    } catch (e) {
      alert("❌ خطأ أثناء إنشاء الغرفة: " + (e && e.message ? e.message : String(e)));
    } finally {
      isCreatingRoom = false;
    }
  };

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
    btn.style.display = isRoomModerator(currentRoomObj) ? "flex" : "none";
  }

  function applyRoomBackground(bgVal) {
    const htmlEl = document.documentElement;
    const bodyEl = document.body;

    if (!bgVal) {
      htmlEl.classList.remove("dola-bg-active");
      bodyEl.classList.remove("dola-bg-active");
      htmlEl.style.removeProperty("--dola-room-bg");
      htmlEl.style.removeProperty("background");
      bodyEl.style.removeProperty("background");
      return;
    }

    const finalCssBg = (bgVal.startsWith("data:image") || bgVal.startsWith("http"))
      ? `linear-gradient(rgba(10,10,22,0.30), rgba(10,10,22,0.48)), url("${bgVal}")`
      : bgVal;

    htmlEl.style.setProperty("--dola-room-bg", finalCssBg);
    htmlEl.classList.add("dola-bg-active");
    bodyEl.classList.add("dola-bg-active");

    htmlEl.style.setProperty("background", finalCssBg, "important");
    htmlEl.style.setProperty("background-size", "cover", "important");
    htmlEl.style.setProperty("background-position", "center", "important");
    htmlEl.style.setProperty("background-attachment", "fixed", "important");

    bodyEl.style.setProperty("background", finalCssBg, "important");
    bodyEl.style.setProperty("background-size", "cover", "important");
    bodyEl.style.setProperty("background-position", "center", "important");
    bodyEl.style.setProperty("background-attachment", "fixed", "important");
  }

  function verifyRoomPasswordGate(rId, rObj) {
    if (!rObj || !rObj.password || isRoomModerator(rObj)) {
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
        <div class="rp-box" style="text-align:center;">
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
    if (inp) inp.blur();
    if (document.activeElement) document.activeElement.blur();
    if (!currentRoomObj || !currentRoomObj.password) { passModal.classList.remove("open"); return; }
    if (entered === String(currentRoomObj.password)) {
      sessionStorage.setItem("dola_rpass_" + rId, entered);
      passModal.classList.remove("open");
      if (typeof showToast === "function") showToast("🔓 تم التحقق من الرمز، أهلاً بك!");
    } else {
      alert("❌ كلمة السر غير صحيحة!");
    }
  };

  window.abortLockedRoom = function() {
    if (document.activeElement) document.activeElement.blur();
    passModal.classList.remove("open");
    if (typeof exitCurrentRoom === "function") { try { exitCurrentRoom(); } catch (e) {} }
    else if (typeof activeRoomId !== "undefined") { activeRoomId = null; }
  };

  window.toggleRoomAdminDrawer = async function(forceState) {
    if (!isRoomModerator(currentRoomObj)) return;
    const willOpen = (typeof forceState === "boolean") ? forceState : !drawer.classList.contains("open");
    if (!willOpen) { drawer.classList.remove("open"); return; }
    if (typeof toggleGiftsDrawer === "function") toggleGiftsDrawer(false);
    await renderRoomAdminDrawer();
    drawer.classList.add("open");
  };

  async function renderRoomAdminDrawer() {
    const rId = getActiveRoomIdSafe();
    if (!rId) return;
    currentRoomObj = (await getMergedRoomData(rId)) || currentRoomObj || {};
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
        : `<div style="font-size:11px;color:#888;margin-bottom:6px;">لا يوجد مشرفون معيّنون حالياً (اضغط على أي متحدث على الكرسي لتعيينه مشرفاً).</div>`;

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
        <button class="ra-btn cyan" style="grid-column: span 2;" onclick="raCleanStuckSeats()">🧹 إنزال المعلقين من الكراسي</button>
        <button class="ra-btn red" onclick="raClearRoomChat()">🧹 مسح الدردشة</button>
        <button class="ra-btn gold" onclick="raSendRoomNotice()">📢 تنبيه بالغرفة</button>
      </div>
      ${ownerOnlyHtml}
    `;
  }

  async function deduplicateMySeats(rId, activeSeatNum) {
    if (!rId || typeof seatsData !== "object" || !seatsData) return;
    const myUidStr = (typeof userId !== "undefined" && userId) ? String(userId) : "";
    const myNameLower = (typeof username !== "undefined" && username) ? String(username).trim().toLowerCase() : "";

    for (let i = 1; i <= 8; i++) {
      if (i === activeSeatNum) continue;
      const occ = seatsData["seat_" + i];
      if (!occ || !occ.uid) continue;
      const sameUid = myUidStr && String(occ.uid) === myUidStr;
      const sameName = myNameLower && occ.uname && String(occ.uname).trim().toLowerCase() === myNameLower;
      if (sameUid || sameName) {
        delete seatsData["seat_" + i];
        await fbSet(`rooms/${rId}/seats/seat_${i}`, null).catch(() => {});
      }
    }
  }

  window.raCleanStuckSeats = async function() {
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomModerator(currentRoomObj)) return;
    const sData = (await fbGet(`rooms/${rId}/seats`).catch(() => null)) || {};
    const now = Date.now();
    const myUidStr = (typeof userId !== "undefined" && userId) ? String(userId) : "";
    const myNameLower = (typeof username !== "undefined" && username) ? String(username).trim().toLowerCase() : "";
    const currentMySeat = (typeof mySeat !== "undefined" && mySeat) ? Number(mySeat) : 0;

    let cleanedCount = 0;
    const writes = [];

    for (let i = 1; i <= 8; i++) {
      const occ = sData["seat_" + i];
      if (!occ || !occ.uid) continue;

      const isMyDuplicate = (i !== currentMySeat) && (
        (myUidStr && String(occ.uid) === myUidStr) ||
        (myNameLower && occ.uname && String(occ.uname).trim().toLowerCase() === myNameLower)
      );

      const lastPing = Number(occ.lastPing || 0);
      const isStaleOther = (i !== currentMySeat) && (!lastPing || (now - lastPing > 12000));

      if (isMyDuplicate || isStaleOther) {
        cleanedCount++;
        if (typeof seatsData === "object" && seatsData) delete seatsData["seat_" + i];
        writes.push(fbSet(`rooms/${rId}/seats/seat_${i}`, null).catch(() => {}));
      }
    }

    if (writes.length > 0) {
      await Promise.all(writes);
      if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    }

    if (typeof showToast === "function") {
      showToast(cleanedCount > 0
        ? `🧹 تم تنظيف وإنزال (${cleanedCount}) حساب معلق من الكراسي!`
        : "✅ لا يوجد أي حساب معلق على الكراسي حالياً.");
    }
  };

  const origClickSeat = window.clickSeat;
  window.clickSeat = async function(seatNum) {
    const rId = getActiveRoomIdSafe();
    if (!rId) { if (origClickSeat) return origClickSeat.apply(this, arguments); return; }

    const canManage = isRoomModerator(currentRoomObj);
    const ownerMode = isRoomOwner(currentRoomObj);
    const occ = (typeof seatsData === "object" && seatsData) ? seatsData["seat_" + seatNum] : null;
    const isLocked = !!(currentRoomObj && currentRoomObj.lockedSeats && currentRoomObj.lockedSeats["seat_" + seatNum]);

    if (isLocked && !canManage && (!occ || !occ.uid)) {
      if (typeof showToast === "function") showToast("🔒 هذا الكرسي مقفول من قِبل إدارة الغرفة!");
      return;
    }
    if (canManage) {
      if (occ && occ.uid && String(occ.uid) !== String(userId)) {
        openSeatManagementPopup(seatNum, occ, ownerMode);
        return;
      }
      if ((!occ || !occ.uid) && isLocked) {
        openEmptySeatPopup(seatNum, true);
        return;
      }
    }
    if (origClickSeat) {
      await origClickSeat.apply(this, arguments);
      if (typeof mySeat !== "undefined" && mySeat) {
        await deduplicateMySeats(rId, Number(mySeat));
        if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
      }
    }
  };

  function openEmptySeatPopup(seatNum, isLocked) {
    seatPopup.innerHTML = `
      <div class="sa-popup-box">
        <div style="font-size:14px;font-weight:bold;color:#ffd700;margin-bottom:10px;text-align:center;">👑 الكرسي الملكي رقم (${seatNum})</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button class="ra-btn green" onclick="raSitOnSeatDirectly(${seatNum})">🎤 الصعود على الكرسي</button>
          <button class="ra-btn ${isLocked ? 'cyan' : 'gold'}" onclick="raToggleSingleSeatLock(${seatNum}, ${!isLocked})">${isLocked ? '🔓 فتح قفل الكرسي' : '🔒 قفل الكرسي'}</button>
          <button class="ra-btn" onclick="document.getElementById('dola-seat-action-modal').classList.remove('open')">إلغاء</button>
        </div>
      </div>
    `;
    seatPopup.classList.add("open");
  }

  window.raSitOnSeatDirectly = async function(seatNum) {
    seatPopup.classList.remove("open");
    if (origClickSeat) {
      await origClickSeat(seatNum);
      const rId = getActiveRoomIdSafe();
      if (rId && typeof mySeat !== "undefined" && mySeat) {
        await deduplicateMySeats(rId, Number(mySeat));
        if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
      }
    }
  };

  function openSeatManagementPopup(seatNum, occ, ownerMode) {
    const occLabel = occ.uname || occ.name || occ.uid;
    const targetIsOwner = (currentRoomObj && String(currentRoomObj.ownerId) === String(occ.uid)) ||
                          (currentRoomObj && currentRoomObj.owner && occLabel && String(currentRoomObj.owner).trim().toLowerCase() === String(occLabel).trim().toLowerCase()) ||
                          (occLabel && String(occLabel).trim().toLowerCase() === OWNER_NAME);
    const targetIsMod = !!(currentRoomObj && currentRoomObj.mods && currentRoomObj.mods[occ.uid]);

    let modAssignBtn = "";
    if (ownerMode && !targetIsOwner) {
      modAssignBtn = targetIsMod
        ? `<button class="ra-btn red" onclick="raRemoveModerator('${occ.uid}')">❌ سحب الإشراف من الغرفة</button>`
        : `<button class="ra-btn gold" onclick="raAddModerator('${occ.uid}', '${occLabel}')">⭐ تعيين مشرف بالغرفة</button>`;
    }

    const kickButtons = targetIsOwner ? "" : `
      <button class="ra-btn" onclick="raKickFromSeat(${seatNum})">⬇ إنزال من الكرسي</button>
      <button class="ra-btn red" onclick="raKickFromRoom('${occ.uid}', '${occLabel}', ${seatNum})">🚫 طرد من الغرفة</button>
    `;

    seatPopup.innerHTML = `
      <div class="sa-popup-box">
        <div style="font-size:14px;font-weight:bold;color:#ffd700;margin-bottom:4px;text-align:center;">👤 ${occLabel} ${targetIsMod ? '🛡️' : ''}</div>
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

  window.raAddModerator = async function(targetUid, targetName) {
    seatPopup.classList.remove("open");
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomOwner(currentRoomObj)) return;
    await fbSet(`rooms/${rId}/mods/${targetUid}`, targetName || true);
    await fbSet(`rooms_directory/${rId}/mods/${targetUid}`, targetName || true).catch(() => {});
    if (!currentRoomObj.mods) currentRoomObj.mods = {};
    currentRoomObj.mods[targetUid] = targetName || true;
    await fbPost(`rooms/${rId}/chat`, { type: "gift", text: `🛡️ قام صاحب الغرفة بتعيين (${targetName}) مشرفاً في الغرفة!`, time: Date.now() });
    if (typeof loadChat === "function") loadChat();
    if (typeof showToast === "function") showToast(`🛡️ تم تعيين ${targetName} مشرفاً`);
  };

  window.raRemoveModerator = async function(targetUid) {
    seatPopup.classList.remove("open");
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomOwner(currentRoomObj)) return;
    await fbSet(`rooms/${rId}/mods/${targetUid}`, null);
    await fbSet(`rooms_directory/${rId}/mods/${targetUid}`, null).catch(() => {});
    if (currentRoomObj.mods) delete currentRoomObj.mods[targetUid];
    if (drawer.classList.contains("open")) await renderRoomAdminDrawer();
    if (typeof showToast === "function") showToast("✅ تم سحب الإشراف");
  };

  window.raSetRoomPassword = async function() {
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomOwner(currentRoomObj)) return;
    const pass = prompt("🔐 أدخل كلمة سر الغرفة (أرقام أو حروف):", currentRoomObj.password || "");
    if (pass === null || !pass.trim()) return;
    const clean = pass.trim();
    await fbSet(`rooms/${rId}/password`, clean);
    await fbSet(`rooms_directory/${rId}/password`, clean).catch(() => {});
    currentRoomObj.password = clean;
    sessionStorage.setItem("dola_rpass_" + rId, clean);
    await renderRoomAdminDrawer();
    if (typeof showToast === "function") showToast(`🔐 تم قفل الغرفة بكلمة السر: ${clean}`);
  };

  window.raClearRoomPassword = async function() {
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomOwner(currentRoomObj)) return;
    await fbSet(`rooms/${rId}/password`, null);
    await fbSet(`rooms_directory/${rId}/password`, null).catch(() => {});
    delete currentRoomObj.password;
    await renderRoomAdminDrawer();
    if (typeof showToast === "function") showToast("🔓 تم فتح الغرفة للجميع بدون كلمة سر");
  };

  window.raKickFromSeat = async function(seatNum) {
    seatPopup.classList.remove("open");
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomModerator(currentRoomObj)) return;
    await fbSet(`rooms/${rId}/seats/seat_${seatNum}`, null);
    if (typeof seatsData !== "undefined" && seatsData) delete seatsData["seat_" + seatNum];
    if (typeof renderSeatsAndTargets === "function") renderSeatsAndTargets();
    if (typeof showToast === "function") showToast("⬇ تم إنزال المتحدث من الكرسي");
  };

  window.raKickFromRoom = async function(targetUid, targetName, seatNum) {
    seatPopup.classList.remove("open");
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomModerator(currentRoomObj)) return;
    if (seatNum) await fbSet(`rooms/${rId}/seats/seat_${seatNum}`, null);
    await fbSet(`rooms/${rId}/kicked/${targetUid}`, Date.now());
    await fbPost(`rooms/${rId}/chat`, { type: "gift", text: `🚫 تم طرد (${targetName}) من الغرفة بواسطة الإدارة.`, time: Date.now() });
    if (typeof loadChat === "function") loadChat();
    if (typeof showToast === "function") showToast(`🚫 تم طرد ${targetName}`);
  };

  window.raToggleSingleSeatLock = async function(seatNum, lockState) {
    seatPopup.classList.remove("open");
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomModerator(currentRoomObj)) return;
    await fbSet(`rooms/${rId}/lockedSeats/seat_${seatNum}`, lockState ? true : null);
    if (!currentRoomObj.lockedSeats) currentRoomObj.lockedSeats = {};
    if (lockState) currentRoomObj.lockedSeats["seat_" + seatNum] = true;
    else delete currentRoomObj.lockedSeats["seat_" + seatNum];
    syncLockedSeatsVisuals();
    if (typeof showToast === "function") showToast(lockState ? "🔒 تم قفل الكرسي" : "🔓 تم فتح الكرسي");
  };

  window.raLockAllEmptySeats = async function(lockState) {
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomModerator(currentRoomObj)) return;
    const nextLocks = {};
    for (let i = 1; i <= 8; i++) {
      const occ = (typeof seatsData === "object" && seatsData) ? seatsData["seat_" + i] : null;
      if (lockState && (!occ || !occ.uid)) nextLocks["seat_" + i] = true;
    }
    await fbSet(`rooms/${rId}/lockedSeats`, lockState ? nextLocks : null);
    if (currentRoomObj) currentRoomObj.lockedSeats = lockState ? nextLocks : {};
    syncLockedSeatsVisuals();
    if (typeof showToast === "function") showToast(lockState ? "🔒 تم قفل جميع الكراسي الفارغة" : "🔓 تم فتح جميع الكراسي");
  };

  window.raClearRoomChat = async function() {
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomModerator(currentRoomObj)) return;
    await fbSet(`rooms/${rId}/chat`, null);
    await fbPost(`rooms/${rId}/chat`, { type: "gift", text: "🧹 تم مسح رسائل الغرفة بواسطة الإدارة.", time: Date.now() });
    if (typeof loadChat === "function") loadChat();
  };

  window.raSendRoomNotice = async function() {
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomModerator(currentRoomObj)) return;
    const msg = prompt("📢 اكتب رسالة التنبيه داخل الغرفة:");
    if (!msg || !msg.trim()) return;
    await fbPost(`rooms/${rId}/chat`, { type: "gift", text: `📢 [إدارة الغرفة]: ${msg.trim()}`, time: Date.now() });
    if (typeof loadChat === "function") loadChat();
  };

  async function saveRoomBgWithVersion(rId, bgData) {
    const ver = String(Date.now());
    lastCheckedRoomMeta = "";
    saveCachedRoomBg(rId, ver, bgData);
    await Promise.all([
      fbSet(`rooms/${rId}/bgVersion`, ver).catch(() => {}),
      fbSet(`rooms/${rId}/background`, bgData),
      fbSet(`rooms_directory/${rId}/background`, bgData).catch(() => {})
    ]);
    if (currentRoomObj) {
      currentRoomObj.background = bgData;
      currentRoomObj.bgVersion = ver;
    }
    applyRoomBackground(bgData);
  }

  window.raSetPresetBg = async function(idx) {
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomOwner(currentRoomObj)) return;
    const bg = PRESET_BACKGROUNDS[idx];
    if (!bg) return;
    await saveRoomBgWithVersion(rId, bg.css);
    if (typeof showToast === "function") showToast(`🎨 تم تفعيل خلفية: ${bg.name}`);
  };

  window.raSetUrlBg = async function() {
    const rId = getActiveRoomIdSafe();
    if (!rId || !isRoomOwner(currentRoomObj)) return;
    const url = prompt("🔗 الصق رابط الصورة المباشر:");
    if (!url || !url.trim()) return;
    await saveRoomBgWithVersion(rId, url.trim());
    if (typeof showToast === "function") showToast("🖼️ تم تفعيل خلفية الرابط!");
  };

  window.raUploadGalleryBg = function(inputEl) {
    const file = inputEl.files && inputEl.files[0];
    const rId = getActiveRoomIdSafe();
    if (!file || !rId || !isRoomOwner(currentRoomObj)) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
      const img = new Image();
      img.onload = async function() {
        const maxW = 540;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.65);
        await saveRoomBgWithVersion(rId, dataUrl);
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
      if (locks["seat_" + i] && (!occ || !occ.uid)) c.classList.add("seat-locked");
      else c.classList.remove("seat-locked");
    }
  }

  let roomSyncBusy = false;
  let lastAdmFetch = 0;
  setInterval(async () => {
    try {
      if (typeof userId === "undefined" || !userId || roomSyncBusy) return;
      roomSyncBusy = true;

      if (Date.now() - lastAdmFetch > 20000) {
        lastAdmFetch = Date.now();
        const adm = await fbGet("admin").catch(() => null);
        if (adm) {
          globalAgencyDefaults.target = Number(adm.globalAgencyTarget || 100000);
          globalAgencyDefaults.percent = Number(adm.globalAgencyPercent || 5);
        }
      }

      const rId = getActiveRoomIdSafe();
      if (rId) {
        const rObj = (await getMergedRoomData(rId)) || {
          id: rId,
          name: typeof activeRoomName !== "undefined" ? activeRoomName : rId,
          owner: typeof activeRoomOwner !== "undefined" ? activeRoomOwner : ""
        };
        currentRoomObj = rObj;

        if (typeof mySeat !== "undefined" && mySeat) {
          await deduplicateMySeats(rId, Number(mySeat));
        }

        if (!isAppSuperOwner() && isRoomOwner(rObj) && String(rObj.ownerId || "") !== String(userId)) {
          rObj.ownerId = String(userId);
          await fbSet(`rooms/${rId}/ownerId`, String(userId)).catch(() => {});
          await fbSet(`rooms_directory/${rId}/ownerId`, String(userId)).catch(() => {});
        }

        if (rObj.kicked && rObj.kicked[userId] && !isRoomOwner(rObj)) {
          const kickTime = Number(rObj.kicked[userId] || 0);
          if (Date.now() - kickTime < 5 * 60 * 1000) {
            alert("🚫 تم طردك من هذه الغرفة بواسطة الإدارة!");
            if (typeof exitCurrentRoom === "function") exitCurrentRoom();
            else if (typeof activeRoomId !== "undefined") activeRoomId = null;
            return;
          }
        }

        verifyRoomPasswordGate(rId, rObj);
        await fbSet(`rooms/${rId}/presence/${userId}`, Date.now()).catch(() => {});

        const bgVer = rObj.bgVersion || (rObj.background ? String(rObj.background.length) : "");
        let resolvedBg = rObj.background || "";
        if (resolvedBg && bgVer) {
          const cached = getCachedRoomBg(rId, bgVer);
          if (cached) {
            resolvedBg = cached;
          } else {
            saveCachedRoomBg(rId, bgVer, resolvedBg);
          }
        } else if (!resolvedBg) {
          clearCachedRoomBg(rId);
        }

        const metaSig = bgVer + "|" + (resolvedBg ? resolvedBg.slice(0, 32) : "") + "|" + JSON.stringify(rObj.lockedSeats || {});
        if (metaSig !== lastCheckedRoomMeta) {
          lastCheckedRoomMeta = metaSig;
          applyRoomBackground(resolvedBg);
        }
        syncLockedSeatsVisuals();
        ensureAdminNavButton();
        renderRoomTargetHeaderPill(rObj);
      } else {
        currentRoomObj = null;
        lastCheckedRoomMeta = "";
        drawer.classList.remove("open");
        passModal.classList.remove("open");
        targetDetailsModal.classList.remove("open");
        const subBar = document.getElementById("dola-room-subbar");
        if (subBar) subBar.remove();
        applyRoomBackground("");

        const dirRooms = await fbGet("rooms_directory").catch(() => null);
        const allRooms = await fbGet("rooms").catch(() => null);
        const keys = new Set([
          ...Object.keys(allRooms && typeof allRooms === "object" ? allRooms : {}),
          ...Object.keys(dirRooms && typeof dirRooms === "object" ? dirRooms : {})
        ]);
        const now = Date.now();
        for (const roomKey of keys) {
          const r = Object.assign({}, (dirRooms && dirRooms[roomKey]) || {}, (allRooms && allRooms[roomKey]) || {});
          const isOfficial = (r.owner || "").trim() === "الإدارة" || roomKey === "DolaRoom1" || roomKey === "official_room";
          if (isOfficial || r.isAgency === true) continue;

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
          if (!hasActiveUser && createdAt > 0 && (now - createdAt > 180000)) {
            await fbSet(`rooms/${roomKey}`, null).catch(() => {});
            await fbSet(`rooms_directory/${roomKey}`, null).catch(() => {});
          }
        }
      }
    } catch (e) {
    } finally {
      roomSyncBusy = false;
    }
  }, 2000);
