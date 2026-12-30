// Dola VoiceChat - Super Admin Dashboard (Dual Gifts/Games Economy + Exclusive ID Frames + Permanent Delete)
(function() {
  const OWNER_NAME = "hamooda";
  const ADMIN_PIN = "9704";
  let saUnlocked = false;
  let saUsersCache = {};
  let saRoomsCache = {};
  let saActiveTab = "users";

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
    #sa-profile-entry-btn:active { transform: scale(0.98); }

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
    #dola-super-admin-modal.open { display: block; }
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
      grid-template-columns: repeat(3, 1fr);
      gap: 5px;
    }
    .sa-mini-btn {
      padding: 7px 4px;
      border-radius: 8px;
      border: 1px solid #454575;
      background: #22223d;
      color: #fff;
      font-size: 11px;
      font-weight: bold;
      text-align: center;
      cursor: pointer;
    }
    .sa-mini-btn.gold { border-color: #ffd700; color: #ffd700; }
    .sa-mini-btn.cyan { border-color: #00e5ff; color: #00e5ff; }
    .sa-mini-btn.purple { border-color: #e040fb; color: #e040fb; }
    .sa-mini-btn.orange { border-color: #ff9100; color: #ffab40; }
    .sa-mini-btn.red { border-color: #ff5252; color: #ff8a80; }
    .sa-mini-btn.del { background: #3b0d16; border-color: #ff1744; color: #ff5252; }
    .sa-mini-btn.green { border-color: #00e676; color: #69f0ae; }

    .sa-panel-box {
      background: #16162b;
      border: 1.5px solid #2e2e52;
      border-radius: 14px;
      padding: 12px;
      margin-bottom: 12px;
    }
    .sa-panel-box.gifts-theme { border-color: #ff0055; }
    .sa-panel-box.games-theme { border-color: #00b0ff; }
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
      padding: 9px;
      text-align: center;
    }
    .sa-full-btn {
      width: 100%;
      padding: 9px;
      margin-top: 7px;
      border-radius: 10px;
      border: none;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
      color: #fff;
      background: linear-gradient(90deg, #00897b, #00acc1);
    }
  `;
  document.head.appendChild(style);

  const modal = document.createElement("div");
  modal.id = "dola-super-admin-modal";
  modal.innerHTML = `
    <div class="sa-top-bar">
      <div>
        <div style="font-size:15px;font-weight:bold;color:#ffd700;">🛡️ لوحة تحكم المالك الشاملة</div>
        <div style="font-size:11px;color:#aaa;">إدارة الأعضاء، الإطارات الحصرية، الهدايا، والألعاب</div>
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

  function injectProfileOwnerButton() {
    const profModal = document.getElementById("profile-modal");
    if (!profModal) return;

    let btn = document.getElementById("sa-profile-entry-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "sa-profile-entry-btn";
      btn.innerHTML = `🛡️ لوحة تحكم المالك (Super Admin)`;
      btn.onclick = function() { window.saOpenModal(); };
      const logoutBtn = document.getElementById("dola-profile-logout-btn");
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
      if (!u || typeof u !== "object" || u.redirectedTo) return false;
      if (!q) return true;
      const uname = (u.username || u.name || "").toLowerCase();
      return uid.toLowerCase().includes(q) || uname.includes(q);
    });

    let listHtml = entries.map(([uid, u]) => {
      const uname = u.username || u.name || "بدون اسم";
      const coins = Number(u.coins || 0);
      const vipLvl = (u.vip && (!u.vipExpire || Date.now() <= u.vipExpire)) ? u.vip : 0;
      const isBanned = !!u.banned;
      const customFrame = u.customIdFrame || "";

      return `
        <div class="sa-user-card ${isBanned ? 'banned' : ''}">
          <div class="sa-user-head">
            <span style="font-size:14px;font-weight:bold;color:#fff;">
              ${uname}
              ${vipLvl > 0 ? `<span style="color:#ffd700;font-size:11px;">[VIP ${vipLvl}]</span>` : ''}
              ${customFrame ? `<span style="color:#ffab40;font-size:10px;">[🖼️ ${customFrame}]</span>` : ''}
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
            <div class="sa-mini-btn cyan" onclick="saChangeUserId('${uid}')">🆔 تغيير ID</div>
            <div class="sa-mini-btn orange" onclick="saSetCustomIdFrame('${uid}')">🖼️ إطار ID</div>
            <div class="sa-mini-btn purple" onclick="saSetUserVip('${uid}')">👑 VIP</div>
            <div class="sa-mini-btn ${isBanned ? 'green' : 'red'}" onclick="saToggleBanUser('${uid}', ${!isBanned})">
              ${isBanned ? '✅ فك حظر' : '🚫 حظر'}
            </div>
            <div class="sa-mini-btn del" onclick="saDeleteUserPermanently('${uid}')">🗑️ حذف</div>
          </div>
        </div>
      `;
    }).join("");

    if (!listHtml) {
      listHtml = `<div style="text-align:center;color:#888;padding:20px;">لا يوجد أعضاء مطابقون للبحث.</div>`;
    }

    const searchInput = document.getElementById("sa-user-search-inp");
    if (!searchInput) {
      container.innerHTML = `
        <input type="text" id="sa-user-search-inp" class="sa-search-box" placeholder="🔍 ابحث بالاسم أو رقم الـ ID..." oninput="saRenderUsersTab(this.value)" value="${filterText || ''}">
        <div style="font-size:11px;color:#aaa;margin-bottom:8px;">إجمالي الحسابات: <b>${entries.length}</b></div>
        <div id="sa-users-list-wrap">${listHtml}</div>
      `;
    } else {
      const wrap = document.getElementById("sa-users-list-wrap");
      if (wrap) wrap.innerHTML = listHtml;
    }
  };

  window.saSetCustomIdFrame = async function(uid) {
    const u = saUsersCache[uid];
    if (!u) return;
    const currentFrame = u.customIdFrame || "";
    const choice = prompt(
      `تخصيص إطار ID حصري للمستخدم (${u.username || uid})\nالإطار الحالي: ${currentFrame || "تلقائي حسب VIP"}\n\nأدخل اسم ملف الصورة المرفوع على GitHub:\n• id_vip4.png (إطار الأسد الملكي)\n• أو أي اسم إطار حصري رفعته (مثل id_admin.png)\n• أو اكتب 0 لإزالة الإطار الحصري والعودة للتلقائي:`,
      currentFrame || "id_vip4.png"
    );
    if (choice === null) return;
    const clean = choice.trim();
    const nextVal = (clean === "" || clean === "0") ? null : clean;

    await fbSet(`users/${uid}/customIdFrame`, nextVal);
    if (nextVal) saUsersCache[uid].customIdFrame = nextVal;
    else delete saUsersCache[uid].customIdFrame;

    const q = document.getElementById("sa-user-search-inp")?.value || "";
    saRenderUsersTab(q);
    if (typeof showToast === "function") {
      showToast(nextVal ? `🖼️ تم منح إطار (${nextVal}) للعضو` : "✅ تمت إزالة الإطار الحصري");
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
    if (typeof userId !== "undefined" && userId === uid && typeof updateBalanceUI === "function") {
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

    if (saUsersCache[newUid] && !saUsersCache[newUid].redirectedTo) {
      return alert("❌ هذا الـ ID مستخدم بالفعل لحساب آخر! اختر رقماً غيره.");
    }

    const uname = (u.username || u.name || "").trim();
    const clonedUser = { ...u, uid: newUid, id: newUid };
    delete clonedUser.redirectedTo;
    delete clonedUser.redirectAt;

    await fbSet(`users/${newUid}`, clonedUser);
    if (uname) {
      await fbSet(`username_to_uid/${encodeURIComponent(uname.toLowerCase())}`, newUid);
    }
    await fbSet(`users/${oldUid}`, {
      redirectedTo: newUid,
      redirectAt: Date.now()
    });

    delete saUsersCache[oldUid];
    saUsersCache[newUid] = clonedUser;

    if (typeof userId !== "undefined" && userId === oldUid) {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && localStorage.getItem(k) === oldUid) localStorage.setItem(k, newUid);
        }
        localStorage.setItem("dola_uid", newUid);
        localStorage.setItem("userId", newUid);
      } catch (e) {}
      alert(`✅ تم تغيير رقم ID حسابك إلى (${newUid}). سيتم تحديث الصفحة الآن لتفعيل الرقم الجديد.`);
      window.location.href = window.location.pathname + "?id_updated=" + Date.now();
      return;
    }

    const q = document.getElementById("sa-user-search-inp")?.value || "";
    saRenderUsersTab(q);
    if (typeof showToast === "function") showToast(`✅ تم نقل الحساب إلى ID: ${newUid} وسيتم تحديثه تلقائياً عند اللاعب`);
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
    const uname = (u.username || u.name || uid).trim();
    if (uname === OWNER_NAME) return alert("⚠️ لا يمكن حذف حساب المالك الأساسي!");

    const confirmed = confirm(
      `⚠️ تحذير: حذف نهائي!\n\nهل أنت متأكد من حذف حساب (${uname}) [ID: ${uid}] نهائياً من قاعدة البيانات؟\nسيتم مسح رصيده وبياناته وطرده من أي غرفة حالية.`
    );
    if (!confirmed) return;

    try {
      await fbSet(`users/${uid}`, null);
      if (uname) {
        await fbSet(`username_to_uid/${encodeURIComponent(uname.toLowerCase())}`, null);
      }
      const rooms = (await fbGet("rooms")) || {};
      for (const [rId, rObj] of Object.entries(rooms)) {
        if (!rObj || typeof rObj !== "object") continue;
        if (rObj.presence && rObj.presence[uid]) {
          await fbSet(`rooms/${rId}/presence/${uid}`, null);
        }
        if (rObj.hearts && rObj.hearts[uid]) {
          await fbSet(`rooms/${rId}/hearts/${uid}`, null);
        }
        if (rObj.seats && typeof rObj.seats === "object") {
          for (let i = 1; i <= 8; i++) {
            const s = rObj.seats["seat_" + i];
            if (s && s.uid === uid) {
              await fbSet(`rooms/${rId}/seats/seat_${i}`, null);
            }
          }
        }
      }

      delete saUsersCache[uid];
      const q = document.getElementById("sa-user-search-inp")?.value || "";
      saRenderUsersTab(q);
      if (typeof showToast === "function") showToast(`🗑️ تم حذف حساب (${uname}) نهائياً`);
    } catch (e) {
      alert("❌ حدث خطأ أثناء الحذف، حاول مرة أخرى.");
    }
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
            <div style="font-size:13px;font-weight:bold;color:#fff;">🎙 ${r.name || rId} ${r.password ? '🔒' : ''}</div>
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

  function saRenderStatsTab(adm) {
    const container = document.getElementById("sa-body-container");
    if (!container) return;

    const giftsProfit = Number(adm.giftsProfit !== undefined ? adm.giftsProfit : (adm.houseProfit || 0));
    const giftsPool = Number(adm.giftsPool !== undefined ? adm.giftsPool : (adm.prizePool || 5000));
    const giftsRtp = Number(adm.giftsRtp !== undefined ? adm.giftsRtp : (adm.rtp || 85));
    const giftsEnabled = adm.giftsStripsEnabled !== false;

    const gamesProfit = Number(adm.gamesProfit || 0);
    const gamesPool = Number(adm.gamesPool !== undefined ? adm.gamesPool : 5000);
    const gamesRtp = Number(adm.gamesRtp !== undefined ? adm.gamesRtp : (adm.rtp || 80));
    const gamesEnabled = adm.gamesEnabled !== false;

    container.innerHTML = `
      <!-- 1. GIFTS & STRIPS SYSTEM -->
      <div class="sa-panel-box gifts-theme">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:14px;font-weight:bold;color:#ff4081;">🎁 نظام الهدايا وأشرطة الطش</span>
          <button class="sa-mini-btn ${giftsEnabled ? 'green' : 'red'}" style="padding:4px 10px;" onclick="saToggleSystem('giftsStripsEnabled', ${!giftsEnabled})">
            ${giftsEnabled ? '✅ الأشرطة مفعّلة' : '⛔ الأشرطة متوقفة'}
          </button>
        </div>
        <div class="sa-stat-grid">
          <div class="sa-stat-tile">
            <div style="font-size:10px;color:#aaa;">💰 أرباح الهدايا (15%)</div>
            <div style="font-size:16px;font-weight:bold;color:#00e676;margin-top:3px;">${giftsProfit.toLocaleString()} 🪙</div>
          </div>
          <div class="sa-stat-tile">
            <div style="font-size:10px;color:#aaa;">🎰 صندوق أشرطة الهدايا (55%)</div>
            <div style="font-size:16px;font-weight:bold;color:#ffd700;margin-top:3px;">${giftsPool.toLocaleString()} 🪙</div>
          </div>
        </div>
        <div style="font-size:12px;color:#fff;margin-bottom:6px;">🎛️ حظ أشرطة الطش (RTP): <b style="color:#ff80ab;">${giftsRtp}%</b></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
          <button class="sa-mini-btn red" onclick="saUpdateAdminField('giftsRtp', 55)">صعب 55%</button>
          <button class="sa-mini-btn gold" onclick="saUpdateAdminField('giftsRtp', 85)">متوازن 85%</button>
          <button class="sa-mini-btn green" onclick="saUpdateAdminField('giftsRtp', 115)">سخي 115%</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:6px;">
          <button class="sa-full-btn" style="margin-top:0;" onclick="saTopUpPoolField('giftsPool', 10000)">➕ شحن الصندوق +10k</button>
          <button class="sa-full-btn" style="margin-top:0;background:#3a1c24;border:1px solid #ff5252;color:#ff8a80;" onclick="saUpdateAdminField('giftsProfit', 0)">🔄 تصفير الأرباح</button>
        </div>
      </div>

      <!-- 2. GAMES SYSTEM -->
      <div class="sa-panel-box games-theme">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:14px;font-weight:bold;color:#40c4ff;">🎮 نظام الألعاب (صاروخ / مناجم / بلينكو)</span>
          <button class="sa-mini-btn ${gamesEnabled ? 'green' : 'red'}" style="padding:4px 10px;" onclick="saToggleSystem('gamesEnabled', ${!gamesEnabled})">
            ${gamesEnabled ? '✅ الألعاب مفتوحة' : '⛔ الألعاب مغلقة'}
          </button>
        </div>
        <div class="sa-stat-grid">
          <div class="sa-stat-tile">
            <div style="font-size:10px;color:#aaa;">💰 أرباح الألعاب</div>
            <div style="font-size:16px;font-weight:bold;color:#00e676;margin-top:3px;">${gamesProfit.toLocaleString()} 🪙</div>
          </div>
          <div class="sa-stat-tile">
            <div style="font-size:10px;color:#aaa;">🏆 صندوق جوائز الألعاب</div>
            <div style="font-size:16px;font-weight:bold;color:#ffd700;margin-top:3px;">${gamesPool.toLocaleString()} 🪙</div>
          </div>
        </div>
        <div style="font-size:12px;color:#fff;margin-bottom:6px;">🎛️ نسبة حظ اللاعبين بالألعاب: <b style="color:#40c4ff;">${gamesRtp}%</b></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
          <button class="sa-mini-btn red" onclick="saUpdateAdminField('gamesRtp', 50)">صعب 50%</button>
          <button class="sa-mini-btn gold" onclick="saUpdateAdminField('gamesRtp', 80)">متوازن 80%</button>
          <button class="sa-mini-btn green" onclick="saUpdateAdminField('gamesRtp', 95)">سخي 95%</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:6px;">
          <button class="sa-full-btn" style="margin-top:0;background:linear-gradient(90deg,#0288d1,#00b0ff);" onclick="saTopUpPoolField('gamesPool', 10000)">➕ شحن الصندوق +10k</button>
          <button class="sa-full-btn" style="margin-top:0;background:#3a1c24;border:1px solid #ff5252;color:#ff8a80;" onclick="saUpdateAdminField('gamesProfit', 0)">🔄 تصفير الأرباح</button>
        </div>
      </div>
    `;
  }

  window.saToggleSystem = async function(field, state) {
    await fbSet(`admin/${field}`, state);
    await saSwitchTab("stats");
    if (typeof showToast === "function") showToast(state ? "✅ تم تفعيل القسم" : "⛔ تم إيقاف القسم");
  };

  window.saUpdateAdminField = async function(field, val) {
    await fbSet(`admin/${field}`, val);
    await saSwitchTab("stats");
    if (typeof showToast === "function") showToast("✅ تم تحديث إعدادات القسم بنجاح");
  };

  window.saTopUpPoolField = async function(poolField, amount) {
    const adm = (await fbGet("admin")) || {};
    const nextPool = Number(adm[poolField] || 0) + amount;
    await fbSet(`admin/${poolField}`, nextPool);
    await saSwitchTab("stats");
    if (typeof showToast === "function") showToast(`✅ تمت إضافة ${amount.toLocaleString()} للصندوق`);
  };

  function applyRedirectToDevice(oldUid, newUid) {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && localStorage.getItem(k) === oldUid) localStorage.setItem(k, newUid);
      }
      localStorage.setItem("dola_uid", newUid);
      localStorage.setItem("userId", newUid);
    } catch (e) {}
    window.location.href = window.location.pathname + "?id_migrated=" + Date.now();
  }

  let checkInFlight = false;
  setInterval(async () => {
    try {
      injectProfileOwnerButton();
      if (typeof userId === "undefined" || !userId || checkInFlight) return;
      checkInFlight = true;

      const uData = await fbGet(`users/${userId}`);

      if (uData && uData.redirectedTo && uData.redirectedTo !== userId) {
        const targetUid = uData.redirectedTo;
        await fbSet(`users/${userId}`, null).catch(() => {});
        applyRedirectToDevice(userId, targetUid);
        return;
      }

      const curName = (typeof username !== "undefined" && username) ? username.trim() : "";
      const isGhostRecord = !uData || (uData.username === undefined && uData.name === undefined && uData.xp === undefined);
      if (curName && isGhostRecord) {
        const mappedUid = await fbGet(`username_to_uid/${encodeURIComponent(curName.toLowerCase())}`);
        if (mappedUid && mappedUid !== userId) {
          applyRedirectToDevice(userId, mappedUid);
          return;
        }
        const allUsers = await fbGet("users");
        if (allUsers && typeof allUsers === "object") {
          for (const [kUid, kObj] of Object.entries(allUsers)) {
            if (kUid !== userId && kObj && typeof kObj === "object" && !kObj.redirectedTo) {
              const dbUname = (kObj.username || kObj.name || "").trim().toLowerCase();
              if (dbUname === curName.toLowerCase()) {
                await fbSet(`username_to_uid/${encodeURIComponent(dbUname)}`, kUid).catch(() => {});
                applyRedirectToDevice(userId, kUid);
                return;
              }
            }
          }
        }
      }

      if (uData && curName && !uData.redirectedTo) {
        fbSet(`username_to_uid/${encodeURIComponent(curName.toLowerCase())}`, userId).catch(() => {});
      }

      if (uData && uData.banned && !isCurrentUserOwner()) {
        alert("🚫 تم حظر حسابك من قِبل إدارة التطبيق!");
        if (typeof window.executeDolaUniversalLogout === "function") window.executeDolaUniversalLogout();
        else if (typeof logout === "function") logout();
        else location.reload();
      }
    } catch (e) {
    } finally {
      checkInFlight = false;
    }
  }, 2200);
})();
