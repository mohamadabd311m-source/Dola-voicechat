// Dola VoiceChat - Super Admin Panel (v23 - Full Agency System, Global & Custom Targets, Auto-Calc Payout & Smooth Modals)
(function() {
  const OWNER_USERNAME = "hamooda";
  const OWNER_PIN = "9704";

  function isSuperOwner() {
    if (typeof username !== "undefined" && username && String(username).trim().toLowerCase() === OWNER_USERNAME) return true;
    if (typeof userId !== "undefined" && String(userId).trim() === "111111") return true;
    const proCard = document.getElementById("dola-pro-profile-card");
    if (proCard && proCard.innerText && (proCard.innerText.includes("111111") || proCard.innerText.toLowerCase().includes(OWNER_USERNAME))) return true;
    const bodyTxt = document.body ? document.body.innerText : "";
    if (bodyTxt.includes("ID: 111111")) return true;
    return false;
  }

  let recoveryBusy = false;
  setInterval(async () => {
    try {
      if (typeof userId === "undefined" || !userId || recoveryBusy) return;
      recoveryBusy = true;

      const uData = await fbGet(`users/${userId}`);
      if (uData && uData.redirectedTo && String(uData.redirectedTo) !== String(userId)) {
        const targetUid = String(uData.redirectedTo);
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          const v = localStorage.getItem(k);
          if (v === String(userId)) localStorage.setItem(k, targetUid);
        }
        await fbSet(`users/${userId}`, null).catch(() => {});
        location.reload();
        return;
      }

      if (uData && uData.banned === true) {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k && (k.includes("dola") || k.includes("user") || k.includes("uid") || k.includes("auth"))) localStorage.removeItem(k);
        }
        alert("🚫 تم حظر حسابك من قِبل الإدارة!");
        location.reload();
        return;
      }

      if (!uData && typeof username !== "undefined" && username) {
        const cleanName = String(username).trim().toLowerCase();
        const mappedUid = await fbGet(`username_to_uid/${encodeURIComponent(cleanName)}`);
        if (mappedUid && String(mappedUid) !== String(userId)) {
          const realUid = String(mappedUid);
          for (let i = localStorage.length; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            const v = localStorage.getItem(k);
            if (v === String(userId)) localStorage.setItem(k, realUid);
          }
          location.reload();
          return;
        }
      }
    } catch (e) {
    } finally {
      recoveryBusy = false;
    }
  }, 3000);

  const style = document.createElement("style");
  style.innerHTML = `
    #sa-profile-entry-btn {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 100% !important;
      margin-top: 10px !important;
      padding: 12px !important;
      border-radius: 12px !important;
      border: 1.5px solid #ffd700 !important;
      background: linear-gradient(90deg, #2a1b4d, #4a148c) !important;
      color: #ffd700 !important;
      font-weight: bold !important;
      font-size: 13px !important;
      cursor: pointer !important;
      box-shadow: 0 4px 12px rgba(0,0,0,0.5) !important;
    }
    #sa-pin-gate-modal, #sa-action-dialog-modal {
      display: none; position: fixed; inset: 0; background: rgba(6, 6, 16, 0.92);
      z-index: 2147483647; align-items: center; justify-content: center; padding: 16px; direction: rtl;
    }
    #sa-pin-gate-modal.open, #sa-action-dialog-modal.open { display: flex; }
    .sa-pin-box {
      width: 100%; max-width: 330px; background: #181832; border: 1.5px solid #ffd700;
      border-radius: 18px; padding: 18px; text-align: center; box-shadow: 0 12px 35px rgba(0,0,0,0.95);
    }
    .sa-pin-field {
      width: 100%; box-sizing: border-box; background: #0e0e1e; border: 1.5px solid #55558a;
      color: #ffd700; padding: 11px; border-radius: 12px; font-size: 20px; font-weight: bold;
      text-align: center; letter-spacing: 6px; margin: 12px 0; outline: none;
    }
    .sa-dialog-inp {
      width: 100%; box-sizing: border-box; background: #0e0e1e; border: 1.5px solid #55558a;
      color: #fff; padding: 10px; border-radius: 10px; font-size: 15px; font-weight: bold;
      text-align: center; margin: 6px 0 10px 0; outline: none;
    }
    #dola-super-admin-modal {
      display: none; position: fixed; inset: 0; background: rgba(6, 6, 16, 0.96);
      z-index: 2147483646; overflow-y: auto; padding: 14px; direction: rtl;
    }
    #dola-super-admin-modal.open { display: block; }
    .sa-container {
      max-width: 520px; margin: 0 auto 40px auto; background: #15152b;
      border: 1.5px solid #ffd700; border-radius: 18px; padding: 14px;
      box-shadow: 0 10px 35px rgba(0,0,0,0.9);
    }
    .sa-header {
      display: flex; justify-content: space-between; align-items: center;
      border-bottom: 1px solid #2e2e52; padding-bottom: 10px; margin-bottom: 12px;
    }
    .sa-close-btn {
      background: #d32f2f; color: #fff; border: none; border-radius: 8px;
      padding: 6px 12px; font-weight: bold; font-size: 12px; cursor: pointer;
    }
    .sa-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 12px; }
    .sa-tab {
      background: #222240; border: 1px solid #3c3c68; color: #ccc;
      padding: 9px 4px; border-radius: 10px; font-size: 12px; font-weight: bold;
      text-align: center; cursor: pointer;
    }
    .sa-tab.active {
      background: linear-gradient(90deg, #ff512f, #dd2476); color: #fff; border-color: #ffd700;
    }
    .sa-card {
      background: #1d1d38; border: 1px solid #353560; border-radius: 12px;
      padding: 12px; margin-bottom: 10px;
    }
    .sa-input {
      width: 100%; box-sizing: border-box; background: #101022; border: 1px solid #444475;
      color: #fff; padding: 9px 11px; border-radius: 9px; font-size: 13px; margin-bottom: 8px;
    }
    .sa-btn {
      background: linear-gradient(90deg, #00b09b, #96c93d); color: #000; border: none;
      border-radius: 9px; padding: 8px 12px; font-weight: bold; font-size: 12px; cursor: pointer;
    }
    .sa-btn.gold { background: linear-gradient(90deg, #ffd700, #ffa000); color: #000; }
    .sa-btn.red { background: linear-gradient(90deg, #e53935, #b71c1c); color: #fff; }
    .sa-btn.purple { background: linear-gradient(90deg, #7b1fa2, #4527a0); color: #fff; }
    .sa-user-row {
      background: #141428; border: 1px solid #2f2f54; border-radius: 10px;
      padding: 10px; margin-bottom: 8px;
    }
    .sa-user-row.agency-highlight {
      border-color: #ffd700;
      background: linear-gradient(180deg, #211a38 0%, #141428 100%);
    }
    .sa-user-actions { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
    .sa-mini-btn {
      background: #28284a; border: 1px solid #4e4e85; color: #fff;
      padding: 5px 8px; border-radius: 7px; font-size: 11px; cursor: pointer;
    }
    .sa-mini-btn.danger { background: #4a151b; border-color: #ff5252; color: #ff8a80; }
    .sa-mini-btn.frame { background: #361b4d; border-color: #ce93d8; color: #f3e5f5; }
    .sa-mini-btn.custom-rtp { background: #1b3a4b; border-color: #00e5ff; color: #84ffff; font-weight: bold; }
    .sa-mini-btn.gold-outline { background: #2c2210; border-color: #ffd700; color: #ffd700; font-weight: bold; }
    .sa-mini-btn.green-outline { background: #122e22; border-color: #00e676; color: #69f0ae; font-weight: bold; }
    .sa-agency-stats-grid {
      display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-top: 8px;
    }
    .sa-ag-box {
      background: #0f0f20; border: 1px solid #2b2b4d; border-radius: 8px; padding: 6px 8px;
      font-size: 11px;
    }
  `;
  document.head.appendChild(style);

  const pinGate = document.createElement("div");
  pinGate.id = "sa-pin-gate-modal";
  pinGate.innerHTML = `
    <div class="sa-pin-box">
      <div style="font-size:28px;margin-bottom:4px;">🔐</div>
      <div style="font-size:15px;font-weight:bold;color:#ffd700;">أدخل رمز المالك السري</div>
      <input type="password" inputmode="numeric" id="sa-pin-input" class="sa-pin-field" placeholder="••••" maxlength="10">
      <div id="sa-pin-err" style="color:#ff5252;font-size:12px;margin-bottom:8px;display:none;">❌ الرمز غير صحيح!</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button type="button" class="sa-btn gold" style="padding:10px;" onclick="submitOwnerPinGate()">✅ دخول</button>
        <button type="button" class="sa-btn red" style="padding:10px;" onclick="closeOwnerPinGate()">إلغاء</button>
      </div>
    </div>
  `;
  document.body.appendChild(pinGate);

  const actionDialog = document.createElement("div");
  actionDialog.id = "sa-action-dialog-modal";
  actionDialog.onclick = function(e) {
    if (e.target === actionDialog) closeSaActionDialog();
  };
  document.body.appendChild(actionDialog);

  window.closeSaActionDialog = function() {
    if (document.activeElement) document.activeElement.blur();
    actionDialog.classList.remove("open");
  };

  const pinInputEl = document.getElementById("sa-pin-input");
  if (pinInputEl) {
    pinInputEl.addEventListener("keydown", function(e) {
      if (e.key === "Enter") {
        e.preventDefault();
        window.submitOwnerPinGate();
      }
    });
  }

  const modal = document.createElement("div");
  modal.id = "dola-super-admin-modal";
  modal.innerHTML = `
    <div class="sa-container">
      <div class="sa-header">
        <div>
          <div style="font-size:15px;font-weight:bold;color:#ffd700;">🛡️ لوحة تحكم المالك الشاملة</div>
          <div style="font-size:11px;color:#aaa;">إدارة الأعضاء، الوكالات وتارجت الغرف، الهدايا، والألعاب</div>
        </div>
        <button class="sa-close-btn" onclick="closeSuperAdminPanel()">إغلاق ✖</button>
      </div>
      <div class="sa-tabs">
        <div class="sa-tab active" id="satab-users" onclick="switchSaTab('users')">👥 الأعضاء</div>
        <div class="sa-tab" id="satab-rooms" onclick="switchSaTab('rooms')">👑 الوكالات والغرف</div>
        <div class="sa-tab" id="satab-economy" onclick="switchSaTab('economy')">🎰 الأرباح والحظ</div>
      </div>
      <div id="sa-body-content"></div>
    </div>
  `;
  document.body.appendChild(modal);

  window.openSuperAdminPanel = function() {
    if (!isSuperOwner()) return;
    const inp = document.getElementById("sa-pin-input");
    const err = document.getElementById("sa-pin-err");
    if (err) err.style.display = "none";
    if (inp) inp.value = "";
    pinGate.classList.add("open");
    setTimeout(() => { if (inp) inp.focus(); }, 80);
  };

  window.closeOwnerPinGate = function() {
    const inp = document.getElementById("sa-pin-input");
    if (inp) inp.blur();
    if (document.activeElement) document.activeElement.blur();
    pinGate.classList.remove("open");
  };

  window.submitOwnerPinGate = function() {
    const inp = document.getElementById("sa-pin-input");
    const err = document.getElementById("sa-pin-err");
    const val = inp ? inp.value.trim() : "";
    if (val !== OWNER_PIN) {
      if (err) err.style.display = "block";
      if (inp) { inp.value = ""; inp.focus(); }
      return;
    }
    if (inp) inp.blur();
    if (document.activeElement) document.activeElement.blur();
    pinGate.classList.remove("open");
    setTimeout(() => {
      modal.classList.add("open");
      switchSaTab("users");
    }, 60);
  };

  window.closeSuperAdminPanel = function() {
    if (document.activeElement) document.activeElement.blur();
    modal.classList.remove("open");
  };

  let cachedUsers = {};
  let cachedMergedRooms = {};
  let cachedGlobalAgency = { target: 100000, percent: 5 };

  window.switchSaTab = async function(tab) {
    document.querySelectorAll(".sa-tab").forEach(t => t.classList.remove("active"));
    const activeEl = document.getElementById("satab-" + tab);
    if (activeEl) activeEl.classList.add("active");

    const body = document.getElementById("sa-body-content");
    body.innerHTML = `<div style="text-align:center;padding:25px;color:#aaa;">⏳ جاري التحميل...</div>`;

    if (tab === "users") {
      cachedUsers = (await fbGet("users")) || {};
      body.innerHTML = `
        <input type="text" id="sa-user-search" class="sa-input" placeholder="🔍 ابحث بالاسم أو رقم الـ ID..." oninput="renderSaUsersList()">
        <div id="sa-users-list-wrap"></div>
      `;
      renderSaUsersList();
    } else if (tab === "rooms") {
      const [roomsData, dirData, adminData] = await Promise.all([
        fbGet("rooms").catch(() => null),
        fbGet("rooms_directory").catch(() => null),
        fbGet("admin").catch(() => null)
      ]);
      const adm = adminData || {};
      cachedGlobalAgency = {
        target: Number(adm.globalAgencyTarget || 100000),
        percent: Number(adm.globalAgencyPercent || 5)
      };

      const mergedRooms = {};
      const allKeys = new Set([
        ...Object.keys(dirData && typeof dirData === "object" ? dirData : {}),
        ...Object.keys(roomsData && typeof roomsData === "object" ? roomsData : {})
      ]);
      for (const k of allKeys) {
        mergedRooms[k] = Object.assign({}, (dirData && dirData[k]) || {}, (roomsData && roomsData[k]) || {});
      }
      cachedMergedRooms = mergedRooms;

      const entries = Object.entries(mergedRooms).sort((a, b) => {
        const aAg = a[1].isAgency === true;
        const bAg = b[1].isAgency === true;
        if (aAg !== bAg) return aAg ? -1 : 1;
        return Number(b[1].weeklyPoints || 0) - Number(a[1].weeklyPoints || 0);
      });

      const d = new Date();
      const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

      let roomsHtml = entries.length ? entries.map(([rId, r]) => {
        const isAgency = r.isAgency === true;
        const effTarget = Number(r.customTarget || (isAgency ? cachedGlobalAgency.target : 10000));
        const effPct = (r.customPercent !== undefined && r.customPercent !== null && r.customPercent !== "")
          ? Number(r.customPercent)
          : cachedGlobalAgency.percent;
        const hasCustom = !!(r.customTarget || (r.customPercent !== undefined && r.customPercent !== null && r.customPercent !== ""));

        const dailyPts = (r.dailyDate === todayStr) ? Number(r.dailyPoints || 0) : 0;
        const weeklyPts = Number(r.weeklyPoints || 0);
        const totalPts = Number(r.totalPoints || 0);
        const houseProfit = Number(r.agencyProfit || 0);
        const progressPct = effTarget > 0 ? Math.min(100, Math.floor((weeklyPts / effTarget) * 100)) : 0;

        return `
          <div class="sa-user-row ${isAgency ? "agency-highlight" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
              <div>
                <div style="font-weight:bold;color:#fff;font-size:13px;">
                  ${r.password ? "🔐 " : ""}${r.name || rId}
                  ${isAgency ? `<span style="background:#ffd700;color:#000;font-size:10px;padding:1px 6px;border-radius:6px;margin-right:4px;">👑 وكالة</span>` : ""}
                </div>
                <div style="font-size:11px;color:#aaa;margin-top:2px;">
                  المالك: <b style="color:#fff;">${r.owner || r.ownerName || "غير معروف"}</b> • ID المالك: ${r.ownerId || "غير محدد"}
                </div>
                <div style="font-size:10.5px;color:#84ffff;margin-top:2px;">
                  التارجت: <b>${effTarget.toLocaleString()} 🪙</b> • النسبة: <b>${effPct}%</b> ${hasCustom ? "(مخصص)" : "(موحد)"}
                </div>
              </div>
              <button class="sa-btn red" style="padding:5px 9px;font-size:11px;flex-shrink:0;" onclick="saDeleteRoom('${rId}')">🗑️ حذف</button>
            </div>

            <div class="sa-agency-stats-grid">
              <div class="sa-ag-box">
                <span style="color:#aaa;">🔥 طش اليوم:</span>
                <div style="font-weight:bold;color:#69f0ae;margin-top:2px;">${dailyPts.toLocaleString()} 🪙</div>
              </div>
              <div class="sa-ag-box">
                <span style="color:#aaa;">📅 طش الأسبوع (${progressPct}%):</span>
                <div style="font-weight:bold;color:#00e5ff;margin-top:2px;">${weeklyPts.toLocaleString()} 🪙</div>
              </div>
              <div class="sa-ag-box">
                <span style="color:#aaa;">💎 الطش الكلي:</span>
                <div style="font-weight:bold;color:#ffd700;margin-top:2px;">${totalPts.toLocaleString()} 🪙</div>
              </div>
              <div class="sa-ag-box">
                <span style="color:#aaa;">💰 ربح الإدارة (15%):</span>
                <div style="font-weight:bold;color:#ffab91;margin-top:2px;">${houseProfit.toLocaleString()} 🪙</div>
              </div>
            </div>

            <div class="sa-user-actions">
              <button class="sa-mini-btn ${isAgency ? "danger" : "gold-outline"}" onclick="saToggleAgencyStatus('${rId}', ${!isAgency})">
                ${isAgency ? "❌ إلغاء الوكالة" : "📌 ترقية إلى وكالة"}
              </button>
              <button class="sa-mini-btn custom-rtp" onclick="saOpenRoomTargetOverrideModal('${rId}')">🎯 تخصيص تارجت/نسبة</button>
              <button class="sa-mini-btn green-outline" onclick="saOpenAgencyPayoutModal('${rId}')">💰 صرف مكافأة الوكيل</button>
              <button class="sa-mini-btn" onclick="saResetRoomWeeklyPoints('${rId}')">🔄 تصفير الأسبوع</button>
            </div>
          </div>
        `;
      }).join("") : `<div style="color:#888;text-align:center;padding:12px;">لا توجد غرف نشطة حالياً</div>`;

      body.innerHTML = `
        <div class="sa-card">
          <div style="font-size:13px;font-weight:bold;color:#ffd700;margin-bottom:8px;">📣 إرسال إعلان عالمي لكل الغرف</div>
          <input type="text" id="sa-global-msg" class="sa-input" placeholder="اكتب نص الإعلان الذهبي هنا...">
          <button class="sa-btn gold" style="width:100%;" onclick="saSendGlobalBanner()">🚀 نشر الإعلان الآن</button>
        </div>

        <div class="sa-card" style="border-color:#ffd700;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:13px;font-weight:bold;color:#ffd700;">👑 إعدادات الوكالات العامة الموحدة</span>
            <button class="sa-mini-btn gold-outline" onclick="saOpenGlobalAgencyDefaultsModal()">⚙️ تعديل الموحد</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div style="background:#121226;padding:8px;border-radius:9px;text-align:center;">
              <div style="font-size:10px;color:#aaa;">التارجت الأسبوعي الموحد</div>
              <div style="font-size:14px;font-weight:bold;color:#00e5ff;">${cachedGlobalAgency.target.toLocaleString()} 🪙</div>
            </div>
            <div style="background:#121226;padding:8px;border-radius:9px;text-align:center;">
              <div style="font-size:10px;color:#aaa;">نسبة مكافأة الوكيل الموحدة</div>
              <div style="font-size:14px;font-weight:bold;color:#00e676;">${cachedGlobalAgency.percent}%</div>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 8px 0;">
          <span style="font-size:13px;font-weight:bold;color:#fff;">🏠 الوكالات والغرف (${entries.length})</span>
          ${entries.length ? `<button class="sa-mini-btn danger" onclick="saCleanEmptyRooms()">🧹 تنظيف الغرف الفارغة</button>` : ""}
        </div>
        ${roomsHtml}
      `;
    } else if (tab === "economy") {
      const adminData = (await fbGet("admin")) || {};
      const giftsRtp = Number(adminData.giftsRtp ?? adminData.rtp ?? 85);
      const giftsPool = Math.floor(Number(adminData.giftsPool ?? adminData.prizePool ?? 0));
      const giftsProfit = Math.floor(Number(adminData.giftsProfit ?? adminData.houseProfit ?? 0));
      const giftsStripsOn = adminData.giftsStripsEnabled !== false;

      const gamesRtp = Number(adminData.gamesRtp ?? adminData.rtp ?? 85);
      const gamesPool = Math.floor(Number(adminData.gamesPool ?? adminData.prizePool ?? 0));
      const gamesProfit = Math.floor(Number(adminData.gamesProfit ?? adminData.houseProfit ?? 0));
      const gamesOn = adminData.gamesEnabled !== false;

      body.innerHTML = `
        <div class="sa-card" style="border-color:#ff7043;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:14px;font-weight:bold;color:#ffab91;">🎁 قسم الهدايا وأشرطة الطش</span>
            <button class="sa-btn ${giftsStripsOn ? '' : 'red'}" style="padding:5px 10px;font-size:11px;" onclick="saToggleFeature('giftsStripsEnabled', ${!giftsStripsOn})">
              ${giftsStripsOn ? '✅ الأشرطة مفعّلة' : '⛔ الأشرطة متوقفة'}
            </button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
            <div style="background:#121226;padding:8px;border-radius:9px;text-align:center;">
              <div style="font-size:10px;color:#aaa;">صندوق أشرطة الهدايا</div>
              <div style="font-size:15px;font-weight:bold;color:#00e5ff;">${giftsPool.toLocaleString()} 🪙</div>
            </div>
            <div style="background:#121226;padding:8px;border-radius:9px;text-align:center;">
              <div style="font-size:10px;color:#aaa;">صافي أرباح الهدايا</div>
              <div style="font-size:15px;font-weight:bold;color:#00e676;">${giftsProfit.toLocaleString()} 🪙</div>
            </div>
          </div>
          <div style="font-size:12px;color:#ffd700;margin-bottom:6px;">🎯 نسبة حظ أشرطة الطش: <b>${giftsRtp}%</b></div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;">
            <button class="sa-mini-btn" onclick="saSetSubRtp('giftsRtp', 55)">صعب (55%)</button>
            <button class="sa-mini-btn" onclick="saSetSubRtp('giftsRtp', 85)">متوازن (85%)</button>
            <button class="sa-mini-btn" onclick="saSetSubRtp('giftsRtp', 110)">سخي (110%)</button>
            <button class="sa-mini-btn custom-rtp" onclick="saPromptCustomRtp('giftsRtp', ${giftsRtp}, 'أشرطة الطش')">🎛️ مخصص</button>
          </div>
          <button class="sa-btn gold" style="width:100%;" onclick="saTopupSubPool('giftsPool', 'صندوق أشرطة الهدايا')">➕ تغذية صندوق الهدايا</button>
        </div>

        <div class="sa-card" style="border-color:#7c4dff;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:14px;font-weight:bold;color:#b388ff;">🎮 قسم الألعاب (صاروخ / مناجم / بلينكو)</span>
            <button class="sa-btn ${gamesOn ? '' : 'red'}" style="padding:5px 10px;font-size:11px;" onclick="saToggleFeature('gamesEnabled', ${!gamesOn})">
              ${gamesOn ? '✅ الألعاب مفتوحة' : '⛔ الألعاب مغلقة'}
            </button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
            <div style="background:#121226;padding:8px;border-radius:9px;text-align:center;">
              <div style="font-size:10px;color:#aaa;">صندوق جوائز الألعاب</div>
              <div style="font-size:15px;font-weight:bold;color:#00e5ff;">${gamesPool.toLocaleString()} 🪙</div>
            </div>
            <div style="background:#121226;padding:8px;border-radius:9px;text-align:center;">
              <div style="font-size:10px;color:#aaa;">صافي أرباح الألعاب</div>
              <div style="font-size:15px;font-weight:bold;color:#00e676;">${gamesProfit.toLocaleString()} 🪙</div>
            </div>
          </div>
          <div style="font-size:12px;color:#ffd700;margin-bottom:6px;">🎯 نسبة حظ الألعاب: <b>${gamesRtp}%</b></div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;">
            <button class="sa-mini-btn" onclick="saSetSubRtp('gamesRtp', 50)">صعب (50%)</button>
            <button class="sa-mini-btn" onclick="saSetSubRtp('gamesRtp', 85)">متوازن (85%)</button>
            <button class="sa-mini-btn" onclick="saSetSubRtp('gamesRtp', 115)">سخي (115%)</button>
            <button class="sa-mini-btn custom-rtp" onclick="saPromptCustomRtp('gamesRtp', ${gamesRtp}, 'الألعاب')">🎛️ مخصص</button>
          </div>
          <button class="sa-btn purple" style="width:100%;" onclick="saTopupSubPool('gamesPool', 'صندوق جوائز الألعاب')">➕ تغذية صندوق الألعاب</button>
        </div>
      `;
    }
  };

  window.saOpenGlobalAgencyDefaultsModal = function() {
    actionDialog.innerHTML = `
      <div class="sa-pin-box">
        <div style="font-size:15px;font-weight:bold;color:#ffd700;margin-bottom:8px;">⚙️ إعدادات الوكالات العامة الموحدة</div>
        <div style="font-size:11px;color:#aaa;text-align:right;">التارجت الأسبوعي العام (كوينز):</div>
        <input type="number" id="sa-glob-target-inp" class="sa-dialog-inp" value="${cachedGlobalAgency.target}">
        <div style="font-size:11px;color:#aaa;text-align:right;">نسبة مكافأة الوكيل الموحدة (%):</div>
        <input type="number" id="sa-glob-pct-inp" class="sa-dialog-inp" value="${cachedGlobalAgency.percent}" min="1" max="50">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
          <button type="button" class="sa-btn gold" onclick="saSaveGlobalAgencyDefaults()">💾 حفظ الموحد</button>
          <button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button>
        </div>
      </div>
    `;
    actionDialog.classList.add("open");
  };

  window.saSaveGlobalAgencyDefaults = async function() {
    const tVal = Math.max(1000, Number(document.getElementById("sa-glob-target-inp")?.value || 100000));
    const pVal = Math.max(0, Math.min(80, Number(document.getElementById("sa-glob-pct-inp")?.value || 5)));
    closeSaActionDialog();
    await Promise.all([
      fbSet("admin/globalAgencyTarget", Math.floor(tVal)),
      fbSet("admin/globalAgencyPercent", pVal)
    ]);
    switchSaTab("rooms");
  };

  window.saToggleAgencyStatus = async function(rId, makeAgency) {
    await Promise.all([
      fbSet(`rooms/${rId}/isAgency`, makeAgency ? true : null).catch(() => {}),
      fbSet(`rooms_directory/${rId}/isAgency`, makeAgency ? true : null).catch(() => {})
    ]);
    switchSaTab("rooms");
  };

  window.saOpenRoomTargetOverrideModal = function(rId) {
    const r = cachedMergedRooms[rId] || {};
    actionDialog.innerHTML = `
      <div class="sa-pin-box">
        <div style="font-size:14px;font-weight:bold;color:#00e5ff;margin-bottom:4px;">🎯 تخصيص تارجت ونسبة الغرفة</div>
        <div style="font-size:11px;color:#bbb;margin-bottom:8px;">${r.name || rId}<br><small style="color:#888;">اتركه 0 للعودة للإعداد العام الموحد</small></div>
        <div style="font-size:11px;color:#aaa;text-align:right;">التارجت الأسبوعي المخصص (0 = موحد):</div>
        <input type="number" id="sa-ov-target-inp" class="sa-dialog-inp" value="${Number(r.customTarget || 0)}">
        <div style="font-size:11px;color:#aaa;text-align:right;">نسبة المكافأة المخصصة % (0 = موحد):</div>
        <input type="number" id="sa-ov-pct-inp" class="sa-dialog-inp" value="${Number(r.customPercent || 0)}">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
          <button type="button" class="sa-btn gold" onclick="saSaveRoomTargetOverride('${rId}')">💾 حفظ</button>
          <button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button>
        </div>
      </div>
    `;
    actionDialog.classList.add("open");
  };

  window.saSaveRoomTargetOverride = async function(rId) {
    const tVal = Math.floor(Number(document.getElementById("sa-ov-target-inp")?.value || 0));
    const pVal = Number(document.getElementById("sa-ov-pct-inp")?.value || 0);
    closeSaActionDialog();
    const finalT = tVal > 0 ? tVal : null;
    const finalP = pVal > 0 ? pVal : null;
    await Promise.all([
      fbSet(`rooms/${rId}/customTarget`, finalT).catch(() => {}),
      fbSet(`rooms/${rId}/customPercent`, finalP).catch(() => {}),
      fbSet(`rooms_directory/${rId}/customTarget`, finalT).catch(() => {}),
      fbSet(`rooms_directory/${rId}/customPercent`, finalP).catch(() => {})
    ]);
    switchSaTab("rooms");
  };

  window.saOpenAgencyPayoutModal = function(rId) {
    const r = cachedMergedRooms[rId] || {};
    if (!r.ownerId) {
      alert("⚠️ لا يوجد ID مسجّل لمالك هذه الغرفة بعد!");
      return;
    }
    const weeklyPts = Number(r.weeklyPoints || 0);
    const effPct = (r.customPercent !== undefined && r.customPercent !== null && r.customPercent !== "")
      ? Number(r.customPercent)
      : cachedGlobalAgency.percent;
    const autoCoins = Math.floor(weeklyPts * (effPct / 100));

    actionDialog.innerHTML = `
      <div class="sa-pin-box">
        <div style="font-size:15px;font-weight:bold;color:#00e676;margin-bottom:6px;">💰 صرف مكافأة الوكيل</div>
        <div style="font-size:12px;color:#fff;margin-bottom:4px;">الوكيل: <b>${r.owner || r.ownerId}</b> (ID: ${r.ownerId})</div>
        <div style="background:#101020;border:1px solid #333;border-radius:10px;padding:8px;font-size:11px;color:#bbb;margin-bottom:8px;">
          طش الأسبوع: <b style="color:#00e5ff;">${weeklyPts.toLocaleString()} 🪙</b> × النسبة: <b style="color:#ffd700;">${effPct}%</b>
        </div>
        <div style="font-size:11px;color:#aaa;text-align:right;">المبلغ النهائي للإرسال (يمكنك تعديله يدوياً):</div>
        <input type="number" id="sa-payout-coins-inp" class="sa-dialog-inp" value="${autoCoins}">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
          <button type="button" class="sa-btn" onclick="saConfirmAgencyPayout('${rId}', '${r.ownerId}')">✅ تأكيد الإرسال</button>
          <button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button>
        </div>
      </div>
    `;
    actionDialog.classList.add("open");
  };

  window.saConfirmAgencyPayout = async function(rId, ownerUid) {
    const sendAmt = Math.floor(Number(document.getElementById("sa-payout-coins-inp")?.value || 0));
    if (sendAmt <= 0) {
      alert("⚠️ يرجى إدخال مبلغ صحيح أكبر من 0!");
      return;
    }
    closeSaActionDialog();
    const ownerObj = await fbGet(`users/${ownerUid}`).catch(() => null);
    if (!ownerObj || typeof ownerObj !== "object") {
      alert("❌ لم يتم العثور على حساب مالك الغرفة!");
      return;
    }
    const nextCoins = Math.floor((ownerObj.coins || 0) + sendAmt);
    await fbSet(`users/${ownerUid}/coins`, nextCoins);
    if (typeof userId !== "undefined" && String(userId) === String(ownerUid)) {
      if (typeof updateCoinsUI === "function") updateCoinsUI(nextCoins);
    }
    await fbPost(`rooms/${rId}/chat`, {
      type: "gift",
      text: `👑 [مكافأة الوكالة]: قامت الإدارة بصرف مكافأة ${sendAmt.toLocaleString()} كوينز لمالك الغرفة (${ownerObj.username || ownerUid})!`,
      time: Date.now()
    }).catch(() => {});
    alert(`✅ تم إرسال ${sendAmt.toLocaleString()} كوينز إلى حساب الوكيل (${ownerObj.username || ownerUid}) بنجاح!`);
  };

  window.saResetRoomWeeklyPoints = async function(rId) {
    if (!confirm("🔄 هل تريد تصفير عداد طش الأسبوع لهذه الغرفة وبدء أسبوع جديد؟")) return;
    await Promise.all([
      fbSet(`rooms/${rId}/weeklyPoints`, 0).catch(() => {}),
      fbSet(`rooms_directory/${rId}/weeklyPoints`, 0).catch(() => {})
    ]);
    switchSaTab("rooms");
  };

  window.renderSaUsersList = function() {
    const wrap = document.getElementById("sa-users-list-wrap");
    if (!wrap) return;
    const q = (document.getElementById("sa-user-search")?.value || "").trim().toLowerCase();
    const list = Object.entries(cachedUsers).filter(([uid, u]) => {
      if (!u || typeof u !== "object" || u.redirectedTo) return false;
      const name = (u.username || "").toLowerCase();
      return !q || name.includes(q) || String(uid).toLowerCase().includes(q);
    });

    wrap.innerHTML = list.map(([uid, u]) => {
      const isBanned = u.banned === true;
      const rawVip = Number(u.vip ?? u.vipLevel ?? 0);
      const rawExp = Number(u.vipExpire ?? u.vipExpiry ?? 0);
      const vipLvl = (rawVip > 0 && (!rawExp || Date.now() <= rawExp)) ? rawVip : 0;
      const customFrame = u.customIdFrame || "";
      const isSelfOwner = (u.username && u.username.trim().toLowerCase() === OWNER_USERNAME);
      return `
        <div class="sa-user-row" style="${isBanned ? 'border-color:#ff5252;opacity:0.8;' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <span style="font-weight:bold;color:#fff;font-size:13px;">${u.avatar || "😎"} ${u.username || "بدون اسم"}</span>
              <span style="background:#28284a;color:#00e5ff;padding:2px 6px;border-radius:6px;font-size:10px;margin-right:4px;">ID: ${uid}</span>
              ${vipLvl ? `<span style="color:#ffd700;font-size:11px;font-weight:bold;">[VIP ${vipLvl}]</span>` : ''}
              ${customFrame ? `<span style="background:#4a148c;color:#f3e5f5;padding:1px 5px;border-radius:5px;font-size:10px;">🖼️ ${customFrame}</span>` : ''}
              ${isBanned ? `<span style="color:#ff5252;font-size:11px;font-weight:bold;">[محظور]</span>` : ''}
            </div>
            <div style="font-size:12px;font-weight:bold;color:#ffd700;">${Math.floor(u.coins || 0).toLocaleString()} 🪙</div>
          </div>
          <div style="font-size:11px;color:#999;margin-top:3px;">XP: ${Math.floor(u.xp || 0).toLocaleString()}</div>
          <div class="sa-user-actions">
            <button class="sa-mini-btn" onclick="saEditCoins('${uid}')">💰 تعديل الرصيد</button>
            <button class="sa-mini-btn" onclick="saChangeUserId('${uid}')">🆔 تغيير ID</button>
            <button class="sa-mini-btn frame" onclick="saSetCustomIdFrame('${uid}')">🖼️ إطار ID</button>
            <button class="sa-mini-btn" onclick="saGrantVip('${uid}')">👑 منح VIP</button>
            ${isSelfOwner ? '' : `<button class="sa-mini-btn" style="color:#ffab40;" onclick="saToggleBan('${uid}', ${!isBanned})">${isBanned ? '✅ فك الحظر' : '🚫 حظر'}</button>`}
            ${isSelfOwner ? '' : `<button class="sa-mini-btn danger" onclick="saDeleteUserPermanently('${uid}')">🗑️ حذف</button>`}
          </div>
        </div>
      `;
    }).join("") || `<div style="text-align:center;color:#888;padding:15px;">لا يوجد أعضاء مطابقون</div>`;
  };

  window.saSetCustomIdFrame = async function(uid) {
    const u = cachedUsers[uid];
    if (!u) return;
    const currentF = u.customIdFrame || "";
    const inp = prompt(
      `🖼️ تخصيص إطار ID حصري للعضو (${u.username || uid}):\n` +
      `• اكتب اسم ملف الإطار المرفوع على GitHub (مثلاً: x1.png)\n` +
      `• أو اكتب 0 لإلغاء الإطار الحصري والعودة لإطارات الـ VIP العادية:`,
      currentF || "x1.png"
    );
    if (inp === null) return;
    const val = inp.trim();
    const finalFrame = (!val || val === "0") ? null : val;
    await fbSet(`users/${uid}/customIdFrame`, finalFrame);
    if (finalFrame) u.customIdFrame = finalFrame;
    else delete u.customIdFrame;
    renderSaUsersList();
    alert(finalFrame ? `✅ تم تركيب الإطار الحصري (${finalFrame}) للعضو ${u.username || uid}` : "✅ تم إلغاء الإطار الحصري");
  };

  window.saEditCoins = async function(uid) {
    const u = cachedUsers[uid];
    if (!u) return;
    const newVal = prompt(`الرصيد الحالي لـ (${u.username || uid}): ${u.coins || 0}\nأدخل الرصيد الجديد:`, u.coins || 0);
    if (newVal === null) return;
    const num = Number(newVal);
    if (isNaN(num) || num < 0) return alert("❌ أدخل رقماً صحيحاً!");
    await fbSet(`users/${uid}/coins`, Math.floor(num));
    u.coins = Math.floor(num);
    if (typeof userId !== "undefined" && String(userId) === String(uid)) {
      if (typeof updateCoinsUI === "function") updateCoinsUI(Math.floor(num));
    }
    renderSaUsersList();
  };

  window.saChangeUserId = async function(oldUid) {
    const u = cachedUsers[oldUid];
    if (!u) return;
    const newUidRaw = prompt(`تغيير الـ ID للعضو (${u.username || oldUid})\nالـ ID الحالي: ${oldUid}\nأدخل الـ ID المميز الجديد:`, "");
    if (!newUidRaw) return;
    const newUid = newUidRaw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    if (!newUid || newUid === oldUid) return;
    const existing = await fbGet(`users/${newUid}`);
    if (existing && !existing.redirectedTo) return alert("❌ هذا الـ ID مستخدم بالفعل لعضو آخر!");

    const clonedUser = Object.assign({}, u);
    delete clonedUser.redirectedTo;
    await fbSet(`users/${newUid}`, clonedUser);
    if (clonedUser.username) {
      const cleanName = String(clonedUser.username).trim().toLowerCase();
      await fbSet(`username_to_uid/${encodeURIComponent(cleanName)}`, newUid).catch(() => {});
    }
    await fbSet(`users/${oldUid}`, { redirectedTo: newUid, redirectAt: Date.now() });
    delete cachedUsers[oldUid];
    cachedUsers[newUid] = clonedUser;
    renderSaUsersList();
    alert(`✅ تم تغيير الـ ID إلى (${newUid}) بنجاح!`);
  };

  window.saGrantVip = async function(uid) {
    const u = cachedUsers[uid];
    if (!u) return;
    const currentVip = Number(u.vip ?? u.vipLevel ?? 4);
    const lvlStr = prompt(`منح VIP لـ (${u.username || uid})\nأدخل مستوى الـ VIP (من 1 إلى 4، أو 0 للإلغاء):`, currentVip || 4);
    if (lvlStr === null) return;
    const lvl = parseInt(lvlStr, 10);
    if (isNaN(lvl) || lvl < 0 || lvl > 4) return alert("❌ أدخل رقماً بين 0 و 4");
    if (lvl === 0) {
      await Promise.all([
        fbSet(`users/${uid}/vip`, 0),
        fbSet(`users/${uid}/vipExpire`, 0),
        fbSet(`users/${uid}/vipLevel`, 0),
        fbSet(`users/${uid}/vipExpiry`, 0)
      ]);
      u.vip = 0; u.vipExpire = 0; u.vipLevel = 0; u.vipExpiry = 0;
    } else {
      const daysStr = prompt("أدخل عدد الأيام (مثلاً: 7 أو 30):", "30");
      const days = Math.max(1, parseInt(daysStr || "30", 10));
      const exp = Date.now() + days * 24 * 60 * 60 * 1000;
      await Promise.all([
        fbSet(`users/${uid}/vip`, lvl),
        fbSet(`users/${uid}/vipExpire`, exp),
        fbSet(`users/${uid}/vipLevel`, lvl),
        fbSet(`users/${uid}/vipExpiry`, exp)
      ]);
      u.vip = lvl; u.vipExpire = exp; u.vipLevel = lvl; u.vipExpiry = exp;
    }
    renderSaUsersList();
    alert(lvl > 0 ? `✅ تم منح VIP ${lvl} للعضو (${u.username || uid}) بنجاح!` : "✅ تم إلغاء VIP العضو.");
  };

  window.saToggleBan = async function(uid, banState) {
    const u = cachedUsers[uid];
    if (!u) return;
    await fbSet(`users/${uid}/banned`, banState);
    u.banned = banState;
    renderSaUsersList();
  };

  window.saDeleteUserPermanently = async function(uid) {
    const u = cachedUsers[uid];
    if (!u) return;
    const label = `${u.username || "بدون اسم"} (ID: ${uid})`;
    if (!confirm(`⚠️ هل أنت متأكد من حذف الحساب نهائياً؟\n\nالحساب: ${label}`)) return;
    await fbSet(`users/${uid}`, null);
    delete cachedUsers[uid];
    renderSaUsersList();
    alert(`🗑️ تم حذف الحساب (${label}) نهائياً!`);
  };

  window.saSendGlobalBanner = async function() {
    const inp = document.getElementById("sa-global-msg");
    const txt = inp ? inp.value.trim() : "";
    if (!txt) return;
    await fbSet("global_banner", { text: `👑 [إعلان الإدارة]: ${txt}`, time: Date.now() });
    inp.value = "";
    alert("✅ تم نشر الإعلان الذهبي في جميع الغرف!");
  };

  window.saDeleteRoom = async function(rId) {
    if (!confirm(`هل تريد حذف الغرفة (${rId}) نهائياً؟`)) return;
    await fbSet(`rooms/${rId}`, null).catch(() => {});
    await fbSet(`rooms_directory/${rId}`, null).catch(() => {});
    switchSaTab("rooms");
  };

  window.saCleanEmptyRooms = async function() {
    const [allRooms, dirRooms] = await Promise.all([
      fbGet("rooms").catch(() => null),
      fbGet("rooms_directory").catch(() => null)
    ]);
    const allKeys = new Set([
      ...Object.keys(dirRooms && typeof dirRooms === "object" ? dirRooms : {}),
      ...Object.keys(allRooms && typeof allRooms === "object" ? allRooms : {})
    ]);
    let deletedCount = 0;
    const now = Date.now();
    for (const k of allKeys) {
      const r = Object.assign({}, (dirRooms && dirRooms[k]) || {}, (allRooms && allRooms[k]) || {});
      const isOfficial = (r.owner || "").trim() === "الإدارة" || k === "DolaRoom1" || k === "official_room";
      if (isOfficial || r.isAgency === true) continue;
      let active = false;
      if (r.seats && typeof r.seats === "object") {
        for (let i = 1; i <= 8; i++) {
          if (r.seats["seat_" + i] && r.seats["seat_" + i].uid) { active = true; break; }
        }
      }
      if (!active && r.presence && typeof r.presence === "object") {
        for (const ts of Object.values(r.presence)) {
          if (now - Number(ts || 0) < 30000) { active = true; break; }
        }
      }
      if (!active) {
        await fbSet(`rooms/${k}`, null).catch(() => {});
        await fbSet(`rooms_directory/${k}`, null).catch(() => {});
        deletedCount++;
      }
    }
    alert(`🧹 تم حذف (${deletedCount}) غرفة فارغة!`);
    switchSaTab("rooms");
  };

  window.saToggleFeature = async function(key, newState) {
    await fbSet(`admin/${key}`, newState);
    switchSaTab("economy");
  };

  window.saSetSubRtp = async function(key, val) {
    await fbSet(`admin/${key}`, val);
    switchSaTab("economy");
  };

  window.saPromptCustomRtp = async function(key, currentVal, label) {
    const raw = prompt(
      `🎛️ تحديد نسبة حظ مخصصة لقسم (${label}):\n` +
      `• النسبة الحالية: ${currentVal}%\n` +
      `• أدخل رقماً من 10 إلى 200 (مثال: 35 لتهدئة السستم، 150 لتوليع السستم):`,
      String(currentVal || 85)
    );
    if (raw === null) return;
    const num = parseInt(raw.trim(), 10);
    if (isNaN(num) || num < 10 || num > 200) {
      return alert("❌ يرجى إدخال رقم صحيح بين 10 و 200!");
    }
    await fbSet(`admin/${key}`, num);
    switchSaTab("economy");
  };

  window.saTopupSubPool = async function(key, label) {
    const addStr = prompt(`كم كوينز تريد إضافته إلى (${label})؟`, "10000");
    const add = Number(addStr);
    if (!add || isNaN(add) || add <= 0) return;
    const cur = Number((await fbGet(`admin/${key}`)) || 0);
    await fbSet(`admin/${key}`, Math.floor(cur + add));
    switchSaTab("economy");
  };

  function injectOwnerButton() {
    if (!isSuperOwner()) return;
    const profModal = document.getElementById("profile-modal");
    const logoutBtn = document.getElementById("dola-profile-logout-btn");
    const targetParent = logoutBtn ? logoutBtn.parentNode : profModal;
    if (!targetParent) return;

    let btn = document.getElementById("sa-profile-entry-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "sa-profile-entry-btn";
      btn.type = "button";
      btn.innerText = "🛡️ لوحة تحكم المالك (Super Admin)";
      btn.onclick = openSuperAdminPanel;
    }
    if (logoutBtn && logoutBtn.parentNode === targetParent) {
      if (logoutBtn.nextSibling !== btn) {
        targetParent.insertBefore(btn, logoutBtn.nextSibling);
      }
    } else if (btn.parentNode !== targetParent) {
      targetParent.appendChild(btn);
    }
  }

  injectOwnerButton();
  setInterval(injectOwnerButton, 400);

  let idTapCount = 0;
  let idTapTimer = null;
  document.addEventListener("click", function(e) {
    if (!isSuperOwner()) return;
    const idWrap = e.target.closest(".pro-id-frame-wrap");
    if (idWrap) {
      idTapCount++;
      clearTimeout(idTapTimer);
      idTapTimer = setTimeout(() => { idTapCount = 0; }, 1200);
      if (idTapCount >= 3) {
        idTapCount = 0;
        openSuperAdminPanel();
      }
    }
  });
})();
