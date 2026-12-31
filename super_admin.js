// Dola VoiceChat - Super Admin Panel (v16 - Fixed Owner Button Inside Pro Profile)
(function() {
  const OWNER_USERNAME = "hamooda";
  const OWNER_PIN = "9704";

  function isSuperOwner() {
    return (typeof username !== "undefined" && username && String(username).trim().toLowerCase() === OWNER_USERNAME);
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
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            const v = localStorage.getItem(k);
            if (v === String(userId)) localStorage.setItem(k, realUid);
          }
          location.reload();
          return;
        }
        const allUsers = await fbGet("users");
        if (allUsers && typeof allUsers === "object") {
          for (const [kUid, obj] of Object.entries(allUsers)) {
            if (obj && obj.username && String(obj.username).trim().toLowerCase() === cleanName && String(kUid) !== String(userId)) {
              for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                const v = localStorage.getItem(k);
                if (v === String(userId)) localStorage.setItem(k, String(kUid));
              }
              await fbSet(`username_to_uid/${encodeURIComponent(cleanName)}`, String(kUid)).catch(() => {});
              location.reload();
              return;
            }
          }
        }
      }
    } catch (e) {
    } finally {
      recoveryBusy = false;
    }
  }, 2500);

  const style = document.createElement("style");
  style.innerHTML = `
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
    .sa-user-actions { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
    .sa-mini-btn {
      background: #28284a; border: 1px solid #4e4e85; color: #fff;
      padding: 5px 8px; border-radius: 7px; font-size: 11px; cursor: pointer;
    }
    .sa-mini-btn.danger { background: #4a151b; border-color: #ff5252; color: #ff8a80; }
    .sa-mini-btn.frame { background: #361b4d; border-color: #ce93d8; color: #f3e5f5; }
  `;
  document.head.appendChild(style);

  const modal = document.createElement("div");
  modal.id = "dola-super-admin-modal";
  modal.innerHTML = `
    <div class="sa-container">
      <div class="sa-header">
        <div>
          <div style="font-size:15px;font-weight:bold;color:#ffd700;">🛡️ لوحة تحكم المالك الشاملة</div>
          <div style="font-size:11px;color:#aaa;">إدارة الأعضاء، الإطارات الحصرية، الهدايا، والألعاب</div>
        </div>
        <button class="sa-close-btn" onclick="closeSuperAdminPanel()">إغلاق ✖</button>
      </div>
      <div class="sa-tabs">
        <div class="sa-tab active" id="satab-users" onclick="switchSaTab('users')">👥 الأعضاء</div>
        <div class="sa-tab" id="satab-rooms" onclick="switchSaTab('rooms')">📢 البث والغرف</div>
        <div class="sa-tab" id="satab-economy" onclick="switchSaTab('economy')">🎰 الأرباح والحظ</div>
      </div>
      <div id="sa-body-content"></div>
    </div>
  `;
  document.body.appendChild(modal);

  window.openSuperAdminPanel = function() {
    if (!isSuperOwner()) return;
    const pin = prompt("🔐 أدخل رمز المالك السري:");
    if (pin !== OWNER_PIN) {
      if (pin !== null) alert("❌ الرمز غير صحيح!");
      return;
    }
    modal.classList.add("open");
    switchSaTab("users");
  };

  window.closeSuperAdminPanel = function() {
    modal.classList.remove("open");
  };

  let cachedUsers = {};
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
      const [roomsData, dirData] = await Promise.all([
        fbGet("rooms").catch(() => null),
        fbGet("rooms_directory").catch(() => null)
      ]);
      const mergedRooms = {};
      const allKeys = new Set([
        ...Object.keys(dirData && typeof dirData === "object" ? dirData : {}),
        ...Object.keys(roomsData && typeof roomsData === "object" ? roomsData : {})
      ]);
      for (const k of allKeys) {
        mergedRooms[k] = Object.assign({}, (dirData && dirData[k]) || {}, (roomsData && roomsData[k]) || {});
      }
      const entries = Object.entries(mergedRooms);

      let roomsHtml = entries.length ? entries.map(([rId, r]) => `
        <div class="sa-user-row" style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-weight:bold;color:#fff;font-size:13px;">
              ${r.password ? '🔐 ' : ''}${r.name || rId} 🎙️
            </div>
            <div style="font-size:11px;color:#aaa;">
              المالك: ${r.owner || r.ownerName || r.ownerId || "غير معروف"} • المعرف: ${rId}
            </div>
          </div>
          <button class="sa-btn red" onclick="saDeleteRoom('${rId}')">🗑️ حذف</button>
        </div>
      `).join("") : `<div style="color:#888;text-align:center;padding:12px;">لا توجد غرف نشطة حالياً</div>`;

      body.innerHTML = `
        <div class="sa-card">
          <div style="font-size:13px;font-weight:bold;color:#ffd700;margin-bottom:8px;">📣 إرسال إعلان عالمي لكل الغرف</div>
          <input type="text" id="sa-global-msg" class="sa-input" placeholder="اكتب نص الإعلان الذهبي هنا...">
          <button class="sa-btn gold" style="width:100%;" onclick="saSendGlobalBanner()">🚀 نشر الإعلان الآن</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 8px 0;">
          <span style="font-size:13px;font-weight:bold;color:#fff;">🏠 الغرف الموجودة (${entries.length})</span>
          ${entries.length ? `<button class="sa-mini-btn danger" onclick="saCleanEmptyRooms()">🧹 تنظيف الغرف الفارغة</button>` : ''}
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
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
            <button class="sa-mini-btn" onclick="saSetSubRtp('giftsRtp', 55)">صعب (55%)</button>
            <button class="sa-mini-btn" onclick="saSetSubRtp('giftsRtp', 85)">متوازن (85%)</button>
            <button class="sa-mini-btn" onclick="saSetSubRtp('giftsRtp', 110)">سخي (110%)</button>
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
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
            <button class="sa-mini-btn" onclick="saSetSubRtp('gamesRtp', 50)">صعب (50%)</button>
            <button class="sa-mini-btn" onclick="saSetSubRtp('gamesRtp', 85)">متوازن (85%)</button>
            <button class="sa-mini-btn" onclick="saSetSubRtp('gamesRtp', 115)">سخي (115%)</button>
          </div>
          <button class="sa-btn purple" style="width:100%;" onclick="saTopupSubPool('gamesPool', 'صندوق جوائز الألعاب')">➕ تغذية صندوق الألعاب</button>
        </div>
      `;
    }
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
      const vipLvl = u.vipLevel || 0;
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
    if (typeof userId !== "undefined" && String(userId) === String(uid)) {
      if (typeof userData === "object" && userData) userData.customIdFrame = finalFrame;
    }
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
      coins = Math.floor(num);
      if (typeof updateUI === "function") updateUI();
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

    const [allRooms, dirRooms] = await Promise.all([
      fbGet("rooms").catch(() => null),
      fbGet("rooms_directory").catch(() => null)
    ]);
    const rKeys = new Set([
      ...Object.keys(allRooms && typeof allRooms === "object" ? allRooms : {}),
      ...Object.keys(dirRooms && typeof dirRooms === "object" ? dirRooms : {})
    ]);
    for (const rKey of rKeys) {
      const r = Object.assign({}, (dirRooms && dirRooms[rKey]) || {}, (allRooms && allRooms[rKey]) || {});
      if (String(r.ownerId || "") === String(oldUid)) {
        await fbSet(`rooms/${rKey}/ownerId`, newUid).catch(() => {});
        await fbSet(`rooms_directory/${rKey}/ownerId`, newUid).catch(() => {});
      }
      if (r.mods && r.mods[oldUid]) {
        const modVal = r.mods[oldUid];
        await fbSet(`rooms/${rKey}/mods/${newUid}`, modVal).catch(() => {});
        await fbSet(`rooms/${rKey}/mods/${oldUid}`, null).catch(() => {});
        await fbSet(`rooms_directory/${rKey}/mods/${newUid}`, modVal).catch(() => {});
        await fbSet(`rooms_directory/${rKey}/mods/${oldUid}`, null).catch(() => {});
      }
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
    const lvlStr = prompt(`منح VIP لـ (${u.username || uid})\nأدخل مستوى الـ VIP (من 1 إلى 4، أو 0 للإلغاء):`, u.vipLevel || 4);
    if (lvlStr === null) return;
    const lvl = parseInt(lvlStr, 10);
    if (isNaN(lvl) || lvl < 0 || lvl > 4) return alert("❌ أدخل رقماً بين 0 و 4");
    if (lvl === 0) {
      await fbSet(`users/${uid}/vipLevel`, 0);
      await fbSet(`users/${uid}/vipExpiry`, 0);
      u.vipLevel = 0; u.vipExpiry = 0;
    } else {
      const daysStr = prompt("أدخل عدد الأيام (مثلاً: 7 أو 30):", "30");
      const days = Math.max(1, parseInt(daysStr || "30", 10));
      const exp = Date.now() + days * 24 * 60 * 60 * 1000;
      await fbSet(`users/${uid}/vipLevel`, lvl);
      await fbSet(`users/${uid}/vipExpiry`, exp);
      u.vipLevel = lvl; u.vipExpiry = exp;
    }
    renderSaUsersList();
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
    if (!confirm(`⚠️ هل أنت متأكد من حذف الحساب نهائياً؟\n\nالحساب: ${label}\nسيتم مسح بياناته ورصيده بالكامل من قاعدة البيانات!`)) return;

    await fbSet(`users/${uid}`, null);
    if (u.username) {
      const cleanName = String(u.username).trim().toLowerCase();
      await fbSet(`username_to_uid/${encodeURIComponent(cleanName)}`, null).catch(() => {});
    }
    const allRooms = await fbGet("rooms").catch(() => null);
    if (allRooms && typeof allRooms === "object") {
      for (const [rKey, r] of Object.entries(allRooms)) {
        if (r && r.seats && typeof r.seats === "object") {
          for (let i = 1; i <= 8; i++) {
            if (r.seats["seat_" + i] && String(r.seats["seat_" + i].uid) === String(uid)) {
              await fbSet(`rooms/${rKey}/seats/seat_${i}`, null).catch(() => {});
            }
          }
        }
      }
    }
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
      if (isOfficial) continue;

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

  window.saTopupSubPool = async function(key, label) {
    const addStr = prompt(`كم كوينز تريد إضافته إلى (${label})؟`, "10000");
    const add = Number(addStr);
    if (!add || isNaN(add) || add <= 0) return;
    const cur = Number((await fbGet(`admin/${key}`)) || 0);
    await fbSet(`admin/${key}`, Math.floor(cur + add));
    switchSaTab("economy");
  };

  // Inject Super Admin Button directly inside #pro-profile-wrap above logout button
  setInterval(() => {
    if (!isSuperOwner()) return;
    const proWrap = document.getElementById("pro-profile-wrap");
    const logoutBtn = document.getElementById("pro-logout-btn");
    const profileModal = document.getElementById("profile-modal");
    const container = proWrap || profileModal;
    if (!container) return;

    let btn = document.getElementById("dola-owner-open-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "dola-owner-open-btn";
      btn.innerText = "🛡️ لوحة تحكم المالك (Super Admin)";
      btn.style.cssText = "width:100%;margin-top:10px;padding:12px;border-radius:12px;border:1.5px solid #ffd700;background:linear-gradient(90deg,#2a1b4d,#4a148c);color:#ffd700;font-weight:bold;font-size:13px;cursor:pointer;display:block;box-shadow:0 4px 12px rgba(0,0,0,0.5);";
      btn.onclick = openSuperAdminPanel;
    }
    if (logoutBtn && logoutBtn.parentNode === container) {
      if (btn.nextSibling !== logoutBtn) container.insertBefore(btn, logoutBtn);
    } else if (btn.parentNode !== container) {
      container.appendChild(btn);
    }
  }, 800);
})();
