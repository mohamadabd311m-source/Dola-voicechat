// Dola VoiceChat - Super Admin Dashboard (super_admin.js - Split Gifts & Games Systems + Delete Account + Auto ID Recovery)
(function() {
  const OWNER_NAME = "hamooda";
  const ADMIN_PIN = "9704";
  let saUnlocked = false;
  let saUsersCache = {};
  let saRoomsCache = {};
  let saActiveTab = "users";
  let migrationInProgress = false;

  const style = document.createElement("style");
  style.innerHTML = `
    #sa-profile-entry-btn {
      width: 100%;
      padding: 12px;
      margin-top: 10px;
      border-radius: 12px;
      border: 1.5px solid #ffd700;
      background: linear-gradient(90deg, #311b92, #6a1b9a, #ad1457);
      color: #fff;
      font-size: 14px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(173, 20, 87, 0.45);
      display: none;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    #sa-profile-entry-btn:active {
      transform: scale(0.98);
    }

    #dola-super-admin-modal {
      display: none;
      position: fixed;
      inset: 0;
      background: #0d0d1a;
      z-index: 2147483647;
      overflow-y: auto;
      padding: 14px 12px 40px 12px;
      box-sizing: border-box;
      direction: rtl;
    }
    #dola-super-admin-modal.open {
      display: block;
    }
    .sa-top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #17172b;
      border: 1px solid #ffd700;
      border-radius: 14px;
      padding: 10px 12px;
      margin-bottom: 12px;
    }
    .sa-close-btn {
      background: #ff1744;
      color: #fff;
      border: none;
      border-radius: 10px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
    }
    .sa-tabs-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-bottom: 12px;
    }
    .sa-tab-btn {
      background: #1a1a30;
      border: 1px solid #35355e;
      color: #bbb;
      padding: 9px 4px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: bold;
      text-align: center;
      cursor: pointer;
    }
    .sa-tab-btn.active {
      background: linear-gradient(90deg, #ff8f00, #ff0055);
      border-color: #ffd700;
      color: #fff;
    }
    .sa-search-box {
      width: 100%;
      box-sizing: border-box;
      background: #16162a;
      border: 1px solid #4a4a7a;
      color: #fff;
      padding: 10px 12px;
      border-radius: 12px;
      font-size: 13px;
      margin-bottom: 10px;
    }
    .sa-user-card {
      background: #16162b;
      border: 1px solid #2e2e52;
      border-radius: 14px;
      padding: 10px;
      margin-bottom: 10px;
    }
    .sa-user-card.banned {
      border-color: #ff1744;
      background: #26141c;
    }
    .sa-user-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .sa-user-meta {
      font-size: 11px;
      color: #bbb;
      margin-bottom: 8px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .sa-actions-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 4px;
    }
    .sa-mini-btn {
      padding: 7px 2px;
      border-radius: 8px;
      border: 1px solid #454575;
      background: #22223d;
      color: #fff;
      font-size: 10.5px;
      font-weight: bold;
      text-align: center;
      cursor: pointer;
      white-space: nowrap;
    }
    .sa-mini-btn.gold { border-color: #ffd700; color: #ffd700; }
    .sa-mini-btn.cyan { border-color: #00e5ff; color: #00e5ff; }
    .sa-mini-btn.purple { border-color: #e040fb; color: #e040fb; }
    .sa-mini-btn.red { border-color: #ff5252; color: #ff8a80; }
    .sa-mini-btn.del { border-color: #ff1744; background: #3a121e; color: #ff5252; }
    .sa-mini-btn.green { border-color: #00e676; color: #69f0ae; }

    .sa-panel-box {
      background: #16162b;
      border: 1px solid #2e2e52;
      border-radius: 14px;
      padding: 12px;
      margin-bottom: 12px;
    }
    .sa-stat-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-bottom: 10px;
    }
    .sa-stat-tile {
      background: #101020;
      border: 1px solid #35355e;
      border-radius: 12px;
      padding: 10px;
      text-align: center;
    }
    .sa-full-btn {
      width: 100%;
      padding: 10px;
      margin-top: 8px;
      border-radius: 10px;
      border: none;
      font-size: 12.5px;
      font-weight: bold;
      cursor: pointer;
      color: #fff;
      background: linear-gradient(90deg, #00897b, #00acc1);
    }
    .sa-sec-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 1px solid #2e2e52;
    }
    .sa-toggle-pill {
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: bold;
      cursor: pointer;
      border: 1px solid;
    }
    .sa-toggle-pill.on {
      background: rgba(0, 230, 118, 0.16);
      border-color: #00e676;
      color: #69f0ae;
    }
    .sa-toggle-pill.off {
      background: rgba(255, 82, 82, 0.16);
      border-color: #ff5252;
      color: #ff8a80;
    }
  `;
  document.head.appendChild(style);

  const modal = document.createElement("div");
  modal.id = "dola-super-admin-modal";
  modal.innerHTML = `
    <div class="sa-top-bar">
      <div>
        <div style="font-size:15px;font-weight:bold;color:#ffd700;">🛡️ لوحة تحكم المالك الشاملة</div>
        <div style="font-size:11px;color:#aaa;">إدارة الأعضاء، الأرصدة، الـ ID المميز، والغرف</div>
      </div>
      <button class="sa-close-btn" onclick="saCloseModal()">إغلاق ✖</button>
    </div>

    <div class="sa-tabs-row">
      <div class="sa-tab-btn active" id="sa-tab-users" onclick="saSwitchTab('users')">👥 الأعضاء</div>
      <div class="sa-tab-btn" id="sa-tab-rooms" onclick="saSwitchTab('rooms')">📢 البث والغرف</div>
      <div class="sa-tab-btn" id="sa-tab-stats" onclick="saSwitchTab('stats')">🎰 الأرباح والحظ</div>
    </div>

    <div id="sa-body-container"></div>
  `;
  document.body.appendChild(modal);

  function isCurrentUserOwner() {
    if (typeof username !== "undefined" && username === OWNER_NAME) return true;
    return false;
  }

  function applyLocalStorageIdSwap(oldId, newId, userDataObj) {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        const v = localStorage.getItem(k);
        if (v === String(oldId)) {
          localStorage.setItem(k, String(newId));
        } else if (v && v.includes(String(oldId))) {
          try {
            const parsed = JSON.parse(v);
            if (parsed && typeof parsed === "object") {
              if ("uid" in parsed) parsed.uid = String(newId);
              if ("id" in parsed) parsed.id = String(newId);
              if ("userId" in parsed) parsed.userId = String(newId);
              if (userDataObj) {
                if ("coins" in parsed && typeof userDataObj.coins === "number") parsed.coins = userDataObj.coins;
                if ("xp" in parsed && typeof userDataObj.xp === "number") parsed.xp = userDataObj.xp;
                if ("vip" in parsed && typeof userDataObj.vip === "number") parsed.vip = userDataObj.vip;
              }
              localStorage.setItem(k, JSON.stringify(parsed));
            } else {
              localStorage.setItem(k, v.split(String(oldId)).join(String(newId)));
            }
          } catch (e) {
            localStorage.setItem(k, v.split(String(oldId)).join(String(newId)));
          }
        }
      }
      localStorage.setItem("dola_uid", String(newId));
      localStorage.setItem("userId", String(newId));
    } catch (e) {}
  }

  function injectProfileOwnerButton() {
    const profModal = document.getElementById("profile-modal");
    if (!profModal) return;

    let btn = document.getElementById("sa-profile-entry-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "sa-profile-entry-btn";
      btn.innerHTML = `🛡️ لوحة تحكم المالك (Super Admin)`;
      btn.onclick = function() { window.saOpenModal(); };
      const logoutBtn = document.getElementById("pro-logout-btn") || document.getElementById("dola-profile-logout-btn");
      if (logoutBtn && logoutBtn.parentElement) {
        logoutBtn.parentElement.insertBefore(btn, logoutBtn);
      } else {
        profModal.appendChild(btn);
      }
    }
    btn.style.display = isCurrentUserOwner() ? "flex" : "none";
  }

  window.saOpenModal = async function() {
    if (!isCurrentUserOwner()) return;
    if (!saUnlocked) {
      const pin = prompt("🔐 أدخل رمز المالك السري:");
      if (pin !== ADMIN_PIN) {
        alert("❌ الرمز غير صحيح!");
        return;
      }
      saUnlocked = true;
    }
    modal.classList.add("open");
    await saSwitchTab(saActiveTab);
  };

  window.saCloseModal = function() {
    modal.classList.remove("open");
  };

  window.saSwitchTab = async function(tabName) {
    saActiveTab = tabName;
    document.querySelectorAll(".sa-tab-btn").forEach(b => b.classList.remove("active"));
    const activeBtn = document.getElementById("sa-tab-" + tabName);
    if (activeBtn) activeBtn.classList.add("active");

    const container = document.getElementById("sa-body-container");
    if (!container) return;
    container.innerHTML = `<div style="text-align:center;color:#aaa;padding:30px;">⏳ جاري تحميل البيانات...</div>`;

    if (tabName === "users") {
      saUsersCache = (await fbGet("users")) || {};
      saRenderUsersTab("");
    } else if (tabName === "rooms") {
      saRoomsCache = (await fbGet("rooms")) || {};
      saRenderRoomsTab();
    } else if (tabName === "stats") {
      const adm = (await fbGet("admin")) || {};
      saRenderStatsTab(adm);
    }
  };

  window.saRenderUsersTab = function(filterText) {
    const container = document.getElementById("sa-body-container");
    if (!container) return;
    const q = (filterText || "").trim().toLowerCase();

    const entries = Object.entries(saUsersCache).filter(([uid, u]) => {
      if (!u || typeof u !== "object") return false;
      if (u.redirectedTo || u.deletedForce) return false;
      if (!q) return true;
      const uname = (u.username || u.name || "").toLowerCase();
      return uid.toLowerCase().includes(q) || uname.includes(q);
    });

    let listHtml = entries.map(([uid, u]) => {
      const uname = u.username || u.name || "بدون اسم";
      const coins = Number(u.coins || 0);
      const vipLvl = (u.vip && (!u.vipExpire || Date.now() <= u.vipExpire)) ? u.vip : 0;
      const isBanned = !!u.banned;

      return `
        <div class="sa-user-card ${isBanned ? 'banned' : ''}">
          <div class="sa-user-head">
            <span style="font-size:14px;font-weight:bold;color:#fff;">
              ${uname} ${vipLvl > 0 ? `<span style="color:#ffd700;font-size:11px;">[VIP ${vipLvl}]</span>` : ''}
            </span>
            <span style="font-size:11px;color:#00e5ff;background:#101020;padding:2px 8px;border-radius:8px;">ID: ${uid}</span>
          </div>
          <div class="sa-user-meta">
            <span>🪙 الرصيد: <b style="color:#ffd700;">${coins.toLocaleString()}</b></span>
            <span>⭐ XP: <b>${Number(u.xp || 0).toLocaleString()}</b></span>
            ${isBanned ? `<span style="color:#ff5252;font-weight:bold;">🚫 محظور</span>` : `<span style="color:#69f0ae;">● نشط</span>`}
          </div>
          <div class="sa-actions-grid">
            <div class="sa-mini-btn gold" onclick="saEditUserCoins('${uid}')">🪙 رصيد</div>
            <div class="sa-mini-btn cyan" onclick="saChangeUserId('${uid}')">🆔 ID</div>
            <div class="sa-mini-btn purple" onclick="saSetUserVip('${uid}')">👑 VIP</div>
            <div class="sa-mini-btn ${isBanned ? 'green' : 'red'}" onclick="saToggleBanUser('${uid}', ${!isBanned})">
              ${isBanned ? '✅ فك' : '🚫 حظر'}
            </div>
            <div class="sa-mini-btn del" onclick="saDeleteUserPermanently('${uid}')">🗑️ حذف</div>
          </div>
        </div>
      `;
    }).join("");

    if (!listHtml) {
      listHtml = `<div style="text-align:center;color:#888;padding:20px;">لا يوجد أعضاء مطابقون للبحث.</div>`;
    }

    const activeCount = Object.values(saUsersCache).filter(u => u && typeof u === "object" && !u.redirectedTo && !u.deletedForce).length;
    const searchInput = document.getElementById("sa-user-search-inp");
    if (!searchInput) {
      container.innerHTML = `
        <input type="text" id="sa-user-search-inp" class="sa-search-box" placeholder="🔍 ابحث بالاسم أو رقم الـ ID..." oninput="saRenderUsersTab(this.value)" value="${filterText || ''}">
        <div style="font-size:11px;color:#aaa;margin-bottom:8px;">إجمالي المسجلين: <b>${activeCount}</b></div>
        <div id="sa-users-list-wrap">${listHtml}</div>
      `;
    } else {
      const wrap = document.getElementById("sa-users-list-wrap");
      if (wrap) wrap.innerHTML = listHtml;
    }
  };

  window.saEditUserCoins = async function(uid) {
    const u = saUsersCache[uid];
    if (!u) return;
    const current = Number(u.coins || 0);
    const input = prompt(
      `تعديل رصيد (${u.username || uid})\nالرصيد الحالي: ${current.toLocaleString()}\n\nاكتب +رقم للشحن (مثل +5000)\nأو -رقم للخصم (مثل -1000)\nأو رقم مباشر لتعيينه:`,
      "+10000"
    );
    if (input === null) return;
    const clean = input.trim();
    if (!clean) return;

    let nextCoins = current;
    if (clean.startsWith("+")) {
      const add = parseInt(clean.slice(1), 10);
      if (isNaN(add)) return alert("⚠️ رقم غير صحيح");
      nextCoins = current + add;
    } else if (clean.startsWith("-")) {
      const sub = parseInt(clean.slice(1), 10);
      if (isNaN(sub)) return alert("⚠️ رقم غير صحيح");
      nextCoins = Math.max(0, current - sub);
    } else {
      const exact = parseInt(clean, 10);
      if (isNaN(exact) || exact < 0) return alert("⚠️ رقم غير صحيح");
      nextCoins = exact;
    }

    await fbSet(`users/${uid}/coins`, nextCoins);
    saUsersCache[uid].coins = nextCoins;
    if (typeof userId !== "undefined" && String(userId) === String(uid) && typeof updateBalanceUI === "function") {
      updateBalanceUI(nextCoins, u.xp || 0);
    }
    const q = document.getElementById("sa-user-search-inp")?.value || "";
    saRenderUsersTab(q);
    if (typeof showToast === "function") showToast(`✅ أصبح رصيد ${u.username || uid}: ${nextCoins.toLocaleString()}`);
  };

  window.saChangeUserId = async function(oldUid) {
    const u = saUsersCache[oldUid];
    if (!u) return;
    const rawNewId = prompt(`تغيير الـ ID للمستخدم (${u.username || oldUid})\nالـ ID الحالي: ${oldUid}\n\nأدخل الـ ID الجديد المميز (أرقام أو حروف بدون مسافات):`);
    if (rawNewId === null) return;
    const newUid = rawNewId.trim().replace(/[^a-zA-Z0-9_-]/g, "");
    if (!newUid || newUid === oldUid) return;

    const freshUser = (await fbGet(`users/${oldUid}`)) || u;
    const existingTarget = await fbGet(`users/${newUid}`);
    if (existingTarget && !existingTarget.redirectedTo && !existingTarget.deletedForce) {
      return alert("❌ هذا الـ ID مستخدم بالفعل لحساب آخر! اختر رقماً غيره.");
    }

    const clonedUser = { ...freshUser, uid: newUid, id: newUid };
    delete clonedUser.redirectedTo;
    delete clonedUser.redirectAt;
    delete clonedUser.deletedForce;

    await fbSet(`users/${newUid}`, clonedUser);
    await fbSet(`users/${oldUid}`, {
      redirectedTo: newUid,
      redirectAt: Date.now()
    });

    delete saUsersCache[oldUid];
    saUsersCache[newUid] = clonedUser;

    if (typeof userId !== "undefined" && String(userId) === String(oldUid)) {
      applyLocalStorageIdSwap(oldUid, newUid, clonedUser);
      await fbSet(`users/${oldUid}`, null);
      alert(`✅ تم تغيير رقم ID حسابك إلى (${newUid}) مع كامل رصيدك (${Number(clonedUser.coins || 0).toLocaleString()} 🪙). سيتم تحديث الصفحة الآن.`);
      location.reload();
      return;
    }

    const q = document.getElementById("sa-user-search-inp")?.value || "";
    saRenderUsersTab(q);
    if (typeof showToast === "function") showToast(`✅ تم نقل الحساب ورصيده إلى ID: ${newUid}`);
  };

  window.saSetUserVip = async function(uid) {
    const u = saUsersCache[uid];
    if (!u) return;
    const choice = prompt(
      `منح رتبة VIP للمستخدم (${u.username || uid}):\nأدخل رقم الرتبة من 1 إلى 4\nأو أدخل 0 لإلغاء الـ VIP:`,
      "4"
    );
    if (choice === null) return;
    const lvl = parseInt(choice.trim(), 10);
    if (isNaN(lvl) || lvl < 0 || lvl > 4) return alert("⚠️ أدخل رقماً بين 0 و 4.");

    const expireTime = lvl > 0 ? (Date.now() + 30 * 24 * 60 * 60 * 1000) : 0;
    await fbSet(`users/${uid}/vip`, lvl);
    await fbSet(`users/${uid}/vipExpire`, expireTime);

    saUsersCache[uid].vip = lvl;
    saUsersCache[uid].vipExpire = expireTime;
    const q = document.getElementById("sa-user-search-inp")?.value || "";
    saRenderUsersTab(q);
    if (typeof showToast === "function") showToast(lvl > 0 ? `👑 تم منح VIP ${lvl} لمدة 30 يوماً` : "❌ تم إلغاء الـ VIP");
  };

  window.saToggleBanUser = async function(uid, banState) {
    const u = saUsersCache[uid];
    if (!u) return;
    if ((u.username || "") === OWNER_NAME) return alert("⚠️ لا يمكن حظر حساب المالك!");
    const ok = confirm(banState ? `هل تريد حظر (${u.username || uid}) ومنعه من دخول التطبيق؟` : `هل تريد فك الحظر عن (${u.username || uid})؟`);
    if (!ok) return;

    await fbSet(`users/${uid}/banned`, banState);
    saUsersCache[uid].banned = banState;
    const q = document.getElementById("sa-user-search-inp")?.value || "";
    saRenderUsersTab(q);
    if (typeof showToast === "function") showToast(banState ? "🚫 تم حظر الحساب" : "✅ تم فك الحظر");
  };

  window.saDeleteUserPermanently = async function(uid) {
    const u = saUsersCache[uid];
    if (!u) return;
    const uname = u.username || u.name || uid;
    if (uname === OWNER_NAME || (typeof userId !== "undefined" && String(userId) === String(uid))) {
      return alert("⚠️ لا يمكن حذف حساب المالك أو حسابك الحالي!");
    }

    const ok = confirm(
      `⚠️ تحذير: حذف نهائي!\n\nهل أنت متأكد من حذف حساب (${uname} | ID: ${uid}) نهائياً من قاعدة البيانات؟\nسيتم مسح رصيده (${Number(u.coins || 0).toLocaleString()} 🪙) وبياناته بالكامل ولا يمكن التراجع!`
    );
    if (!ok) return;

    await fbSet(`users/${uid}`, { deletedForce: true, deletedAt: Date.now() });

    try {
      const rooms = await fbGet("rooms");
      if (rooms && typeof rooms === "object") {
        for (const [rId, rObj] of Object.entries(rooms)) {
          if (rObj && rObj.seats) {
            for (let s = 1; s <= 8; s++) {
              if (rObj.seats["seat_" + s] && String(rObj.seats["seat_" + s].uid) === String(uid)) {
                await fbSet(`rooms/${rId}/seats/seat_${s}`, null);
              }
            }
          }
          if (rObj && rObj.presence && rObj.presence[uid]) {
            await fbSet(`rooms/${rId}/presence/${uid}`, null);
          }
        }
      }
    } catch (e) {}

    setTimeout(async () => {
      try { await fbSet(`users/${uid}`, null); } catch (e) {}
    }, 2500);

    delete saUsersCache[uid];
    const q = document.getElementById("sa-user-search-inp")?.value || "";
    saRenderUsersTab(q);
    if (typeof showToast === "function") showToast(`🗑️ تم حذف حساب (${uname}) نهائياً!`);
  };

  function saRenderRoomsTab() {
    const container = document.getElementById("sa-body-container");
    if (!container) return;

    const roomEntries = Object.entries(saRoomsCache).filter(([_, r]) => r && typeof r === "object");
    let roomsHtml = roomEntries.map(([rId, r]) => {
      const isOfficial = (r.owner || "").trim() === "الإدارة" || rId === "official_room" || rId === "room_admin";
      return `
        <div class="sa-user-card" style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:13px;font-weight:bold;color:#fff;">🎙 ${r.name || rId}</div>
            <div style="font-size:11px;color:#aaa;">المالك: ${r.owner || "غير معروف"}</div>
          </div>
          ${isOfficial
            ? `<span style="font-size:11px;color:#ffd700;">رسمية دائمة</span>`
            : `<button class="sa-mini-btn red" style="padding:7px 12px;" onclick="saDeleteRoom('${rId}', '${r.name || rId}')">🗑️ حذف</button>`
          }
        </div>
      `;
    }).join("");

    if (!roomsHtml) roomsHtml = `<div style="color:#888;text-align:center;padding:15px;">لا توجد غرف نشطة حالياً.</div>`;

    container.innerHTML = `
      <div class="sa-panel-box">
        <div style="font-size:13px;font-weight:bold;color:#ffd700;margin-bottom:8px;">📢 إرسال إعلان عالمي لكل الغرف</div>
        <input type="text" id="sa-global-msg-inp" class="sa-search-box" style="margin-bottom:4px;" placeholder="اكتب نص الإعلان الذهبي هنا...">
        <button class="sa-full-btn" style="background:linear-gradient(90deg,#ff8f00,#ff0055);" onclick="saSendGlobalAnnouncement()">🚀 نشر الإعلان الآن</button>
      </div>
      <div style="font-size:13px;font-weight:bold;color:#fff;margin-bottom:8px;">🏠 الغرف الموجودة (${roomEntries.length})</div>
      ${roomsHtml}
    `;
  }

  window.saSendGlobalAnnouncement = async function() {
    const inp = document.getElementById("sa-global-msg-inp");
    const txt = inp ? inp.value.trim() : "";
    if (!txt) return;
    const fullMsg = `📢 [إعلان الإدارة]: ${txt}`;
    if (typeof triggerGlobalBanner === "function") triggerGlobalBanner(fullMsg);
    if (typeof activeRoomId !== "undefined" && activeRoomId) {
      await fbPost(`rooms/${activeRoomId}/chat`, { type: "gift", text: fullMsg, time: Date.now() });
      if (typeof loadChat === "function") loadChat();
    }
    inp.value = "";
    if (typeof showToast === "function") showToast("✅ تم إرسال الإعلان العالمي");
  };

  window.saDeleteRoom = async function(rId, rName) {
    if (!confirm(`هل تريد حذف غرفة (${rName}) نهائياً؟`)) return;
    await fbSet(`rooms/${rId}`, null);
    delete saRoomsCache[rId];
    saRenderRoomsTab();
    if (typeof loadRooms === "function") loadRooms();
    if (typeof showToast === "function") showToast("🗑️ تم حذف الغرفة");
  };

  // Split Stats & RTP Control: Independent Gifts System vs Independent Games System
  function saRenderStatsTab(adm) {
    const container = document.getElementById("sa-body-container");
    if (!container) return;

    const giftsEnabled = adm.giftsStripsEnabled !== false;
    const giftsRtp = typeof adm.giftsRtp === "number" ? adm.giftsRtp : (typeof adm.rtp === "number" ? adm.rtp : 85);
    const giftsProfit = Number(adm.giftsProfit !== undefined ? adm.giftsProfit : (adm.houseProfit || 0));
    const giftsPool = Number(adm.giftsPool !== undefined ? adm.giftsPool : (adm.prizePool || 5000));

    const gamesEnabled = adm.gamesEnabled !== false;
    const gamesRtp = typeof adm.gamesRtp === "number" ? adm.gamesRtp : (typeof adm.rtp === "number" ? adm.rtp : 75);
    const gamesProfit = Number(adm.gamesProfit || 0);
    const gamesPool = Number(adm.gamesPool || 5000);

    container.innerHTML = `
      <!-- 1. INDEPENDENT GIFTS & STRIPS SYSTEM -->
      <div class="sa-panel-box" style="border-color:#ffd700;">
        <div class="sa-sec-header">
          <span style="font-size:14px;font-weight:bold;color:#ffd700;">🎁 نظام الهدايا وأشرطة الطش</span>
          <button class="sa-toggle-pill ${giftsEnabled ? 'on' : 'off'}" onclick="saUpdateAdminField('giftsStripsEnabled', ${!giftsEnabled})">
            ${giftsEnabled ? '✅ الأشرطة مفعّلة' : '⛔ الأشرطة متوقفة'}
          </button>
        </div>

        <div class="sa-stat-grid">
          <div class="sa-stat-tile">
            <div style="font-size:11px;color:#aaa;">💰 أرباح الهدايا</div>
            <div style="font-size:17px;font-weight:bold;color:#00e676;margin-top:4px;">${giftsProfit.toLocaleString()} 🪙</div>
          </div>
          <div class="sa-stat-tile">
            <div style="font-size:11px;color:#aaa;">🎰 صندوق أشرطة الهدايا</div>
            <div style="font-size:17px;font-weight:bold;color:#ffd700;margin-top:4px;">${giftsPool.toLocaleString()} 🪙</div>
          </div>
        </div>

        <div style="font-size:12.5px;font-weight:bold;color:#fff;margin-bottom:8px;">
          🎛️ نسبة شيل الأشرطة (Gifts RTP): <span style="color:#00e5ff;">${giftsRtp}%</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
          <button class="sa-mini-btn red" onclick="saUpdateAdminField('giftsRtp', 55)">صعب 55%</button>
          <button class="sa-mini-btn gold" onclick="saUpdateAdminField('giftsRtp', 85)">متوازن 85%</button>
          <button class="sa-mini-btn green" onclick="saUpdateAdminField('giftsRtp', 110)">سخي 110%</button>
        </div>
        <button class="sa-full-btn" onclick="saTopUpSpecificPool('giftsPool', ${giftsPool})">➕ تغذية صندوق الهدايا (+10,000 🪙)</button>
        <button class="sa-full-btn" style="background:#3a1c24;border:1px solid #ff5252;color:#ff8a80;" onclick="saUpdateAdminField('giftsProfit', 0)">🔄 تصفير أرباح الهدايا</button>
      </div>

      <!-- 2. INDEPENDENT GAMES SYSTEM -->
      <div class="sa-panel-box" style="border-color:#00b0ff;">
        <div class="sa-sec-header">
          <span style="font-size:14px;font-weight:bold;color:#00e5ff;">🎮 نظام الألعاب (صاروخ / مناجم / بلينكو)</span>
          <button class="sa-toggle-pill ${gamesEnabled ? 'on' : 'off'}" onclick="saUpdateAdminField('gamesEnabled', ${!gamesEnabled})">
            ${gamesEnabled ? '✅ الألعاب مفتوحة' : '⛔ الألعاب مغلقة'}
          </button>
        </div>

        <div class="sa-stat-grid">
          <div class="sa-stat-tile">
            <div style="font-size:11px;color:#aaa;">💰 أرباح الألعاب</div>
            <div style="font-size:17px;font-weight:bold;color:#00e676;margin-top:4px;">${gamesProfit.toLocaleString()} 🪙</div>
          </div>
          <div class="sa-stat-tile">
            <div style="font-size:11px;color:#aaa;">🏆 صندوق جوائز الألعاب</div>
            <div style="font-size:17px;font-weight:bold;color:#00e5ff;margin-top:4px;">${gamesPool.toLocaleString()} 🪙</div>
          </div>
        </div>

        <div style="font-size:12.5px;font-weight:bold;color:#fff;margin-bottom:8px;">
          🎛️ نسبة حظ الألعاب (Games RTP): <span style="color:#00e5ff;">${gamesRtp}%</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
          <button class="sa-mini-btn red" onclick="saUpdateAdminField('gamesRtp', 50)">صعب 50%</button>
          <button class="sa-mini-btn gold" onclick="saUpdateAdminField('gamesRtp', 75)">متوازن 75%</button>
          <button class="sa-mini-btn green" onclick="saUpdateAdminField('gamesRtp', 95)">سخي 95%</button>
        </div>
        <button class="sa-full-btn" style="background:linear-gradient(90deg,#0288d1,#2979ff);" onclick="saTopUpSpecificPool('gamesPool', ${gamesPool})">➕ تغذية صندوق الألعاب (+10,000 🪙)</button>
        <button class="sa-full-btn" style="background:#3a1c24;border:1px solid #ff5252;color:#ff8a80;" onclick="saUpdateAdminField('gamesProfit', 0)">🔄 تصفير أرباح الألعاب</button>
      </div>
    `;
  }

  window.saUpdateAdminField = async function(field, val) {
    await fbSet(`admin/${field}`, val);
    await saSwitchTab("stats");
    if (typeof showToast === "function") showToast("✅ تم تحديث إعدادات النظام بنجاح");
  };

  window.saTopUpSpecificPool = async function(poolKey, currentVal) {
    const adm = (await fbGet("admin")) || {};
    const base = typeof adm[poolKey] === "number" ? adm[poolKey] : Number(currentVal || 0);
    const nextPool = base + 10000;
    await fbSet(`admin/${poolKey}`, nextPool);
    await saSwitchTab("stats");
    if (typeof showToast === "function") showToast("✅ تمت إضافة 10,000 كوينز للصندوق");
  };

  setInterval(async () => {
    try {
      injectProfileOwnerButton();
      if (typeof userId !== "undefined" && userId && !migrationInProgress) {
        const curUidStr = String(userId);
        const uNode = await fbGet(`users/${curUidStr}`);

        if (uNode && uNode.deletedForce) {
          migrationInProgress = true;
          await fbSet(`users/${curUidStr}`, null);
          alert("🗑️ تم حذف هذا الحساب نهائياً من قِبل إدارة التطبيق.");
          if (typeof window.executeDolaUniversalLogout === "function") {
            window.executeDolaUniversalLogout();
          } else {
            try { localStorage.clear(); } catch (e) {}
            location.reload();
          }
          return;
        }

        if (uNode && uNode.redirectedTo) {
          migrationInProgress = true;
          const targetNewId = String(uNode.redirectedTo);
          const targetObj = await fbGet(`users/${targetNewId}`);
          applyLocalStorageIdSwap(curUidStr, targetNewId, targetObj);
          await fbSet(`users/${curUidStr}`, null);
          alert(`🆔 تم تحديث رقم حسابك (ID) من الإدارة إلى (${targetNewId}) مع كامل رصيدك! سيتم تحديث التطبيق الآن.`);
          location.reload();
          return;
        }

        const curName = (typeof username !== "undefined" && username) ? String(username).trim() : "";
        if (curName && (!uNode || (!uNode.username && !uNode.name) || (Number(uNode.coins || 0) <= 100 && Number(uNode.xp || 0) === 0))) {
          const allUsers = await fbGet("users");
          if (allUsers && typeof allUsers === "object") {
            for (const [candidateId, candidateData] of Object.entries(allUsers)) {
              if (candidateId === curUidStr || !candidateData || typeof candidateData !== "object" || candidateData.redirectedTo || candidateData.deletedForce) continue;
              const candName = String(candidateData.username || candidateData.name || "").trim();
              if (candName && candName === curName) {
                const candScore = Number(candidateData.coins || 0) + Number(candidateData.xp || 0) + (Number(candidateData.vip || 0) * 1000);
                const curScore = uNode ? (Number(uNode.coins || 0) + Number(uNode.xp || 0)) : 0;
                if (candScore > curScore || !uNode) {
                  migrationInProgress = true;
                  applyLocalStorageIdSwap(curUidStr, candidateId, candidateData);
                  if (uNode && curScore <= 100) {
                    await fbSet(`users/${curUidStr}`, null);
                  }
                  alert(`✅ مرحباً (${curName})! تم ربط جهازك برقم حسابك المميز (${candidateId}) واستعادة رصيدك (${Number(candidateData.coins || 0).toLocaleString()} 🪙).`);
                  location.reload();
                  return;
                }
              }
            }
          }
        }

        if (!isCurrentUserOwner() && uNode && uNode.banned) {
          alert("🚫 تم حظر حسابك من قِبل إدارة التطبيق!");
          if (typeof window.executeDolaUniversalLogout === "function") {
            window.executeDolaUniversalLogout();
          } else {
            try { localStorage.clear(); } catch (e) {}
            location.reload();
          }
        }
      }
    } catch (e) {}
  }, 2000);
})();
