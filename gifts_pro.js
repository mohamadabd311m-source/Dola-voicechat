// Dola VoiceChat - Pro Gifts + 4 Tabs + Glass Floating Video Stage + Agency Tracker (v20)
(function() {
  let seatHearts = {}, prevSeatOccupants = {}, sendAllMode = false, giftQty = 1;
  let comboCount = 0, comboTimer = null, lastComboPayload = null, activeComboMsgKey = null;
  let chatUpdateDebounceTimer = null, lastSeenAnimStamp = "", lastSeenVideoStamp = "";
  let chatFilterMode = "all", currentGiftTab = "general";
  let liveCoins = null, liveXp = null, pendingQueueCount = 0, syncQueue = Promise.resolve(), lastFirebaseSyncTime = 0;

  let customVideoGifts = [], thumbCache = {}, myUserMeta = { vip: 0, xp: 0 }, lastMetaSync = 0;

  const GIFTS_CATALOG = [
    { name: "وردة", icon: "🌹", price: 10 },
    { name: "قلب", icon: "💖", price: 50 },
    { name: "تاج", icon: "👑", price: 100 },
    { name: "سيارة", icon: "🏎️", price: 500 }
  ];

  const DEFAULT_VIDEO_THUMB = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://w3.org" viewBox="0 0 80 80"><rect width="80" height="80" rx="14" fill="#1e1838"/><polygon points="32,24 56,40 32,56" fill="#ffd700"/></svg>'
  );

  const style = document.createElement("style");
  style.textContent = `
    .heart-counter-badge{background:linear-gradient(90deg,#ff1744,#d500f9);color:#fff;font-size:10px;font-weight:bold;padding:2px 8px;border-radius:10px;margin-top:3px;box-shadow:0 2px 6px rgba(255,23,68,0.55);display:inline-flex;align-items:center;justify-content:center;gap:3px}
    .target-pill.all-pill{background:linear-gradient(90deg,#ff8f00,#ff0055)!important;color:#fff!important;border:1.5px solid #ffd700!important;font-weight:bold!important;flex-shrink:0!important}
    .target-pill.all-pill.active{box-shadow:0 0 12px #ffd700!important;transform:scale(1.05)}
    #dola-chat-filter-bar{display:flex;justify-content:flex-end;gap:6px;margin-bottom:5px}
    .chat-filter-pill{background:rgba(20,20,38,0.72);border:1px solid rgba(255,255,255,0.16);color:#bbb;font-size:11px;font-weight:bold;padding:3px 10px;border-radius:12px;cursor:pointer;user-select:none}
    .chat-filter-pill.active{background:linear-gradient(90deg,#ff8f00,#ff0055);border-color:#ffd700;color:#fff}
    #chat-box.only-chat .gift-log{display:none!important}
    .personal-win-floater{position:fixed;left:50%;bottom:185px;transform:translateX(-50%) translateY(0) scale(0.85);background:rgba(12,28,20,0.85);border:1px solid #00e676;color:#69f0ae;font-size:14px;font-weight:bold;padding:4px 12px;border-radius:16px;box-shadow:0 4px 14px rgba(0,230,118,0.35);z-index:2147483647!important;pointer-events:none;white-space:nowrap;opacity:0;transition:transform 0.9s ease,opacity 0.9s ease}
    .personal-win-floater.show{opacity:1;transform:translateX(-50%) translateY(-48px) scale(1.08)}

    #dola-gift-cat-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:5px 0}
    .gcat-tab-btn{background:#181830;border:1px solid #353560;color:#bbb;font-size:11px;font-weight:bold;padding:5px 2px;border-radius:9px;text-align:center;cursor:pointer;user-select:none}
    .gcat-tab-btn.active{background:linear-gradient(90deg,#ffd700,#ff8f00);border-color:#fff;color:#000}

    #dola-custom-vgifts-grid{display:none;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:4px;max-height:145px;overflow-y:auto}
    #dola-custom-vgifts-grid.active{display:grid}
    .vgift-card{background:#191934;border:1px solid #3e3e6e;border-radius:11px;padding:6px 4px;text-align:center;cursor:pointer;position:relative;user-select:none}
    .vgift-card:active{transform:scale(0.95)}
    .vgift-card.locked{opacity:0.65;border-color:#555}
    .vgift-thumb-box{width:42px;height:42px;margin:0 auto 4px auto;border-radius:9px;overflow:hidden;position:relative;border:1px solid #ffd700;background:#0d0d1a}
    .vgift-thumb-box img{width:100%;height:100%;object-fit:cover;display:block}
    .vgift-play-tag{position:absolute;bottom:1px;right:1px;background:rgba(0,0,0,0.75);color:#ffd700;font-size:8px;padding:0 3px;border-radius:4px}
    .vgift-lock-overlay{position:absolute;inset:0;background:rgba(10,10,20,0.82);border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ffd700;font-size:10px;font-weight:bold}

    #dola-qty-bar{display:flex!important;align-items:center;justify-content:space-between;gap:5px;margin:5px 0 6px 0;padding:4px;background:rgba(14,14,28,0.94);border:1px solid #35355e;border-radius:12px;width:100%;box-sizing:border-box}
    .qty-pill-btn{flex:1;padding:5px 4px;border-radius:8px;border:1px solid #3c3c66;background:#1e1e38;color:#ccc;font-size:12px;font-weight:bold;text-align:center;cursor:pointer;user-select:none}
    .qty-pill-btn.active{background:linear-gradient(90deg,#ff8f00,#ff0055);border-color:#ffd700;color:#fff}

    /* Full-Bleed Edge-to-Edge Video Stage with Transparent Glass Overlay */
    #dola-video-gift-stage{display:none;position:fixed;top:43%;left:50%;transform:translate(-50%,-50%);width:92vw;max-width:410px;background:#000;border:2px solid #ffd700;border-radius:18px;box-shadow:0 0 28px rgba(255,215,0,0.75),0 0 50px rgba(255,0,85,0.45);z-index:2147483630;overflow:hidden;animation:stageGlowPulse 1.4s infinite alternate}
    #dola-video-gift-stage.open{display:block}
    @keyframes stageGlowPulse{from{box-shadow:0 0 18px rgba(255,215,0,0.65)}to{box-shadow:0 0 34px rgba(255,215,0,0.98),0 0 16px #ff0055}}
    .vstage-topbar{position:absolute;top:0;left:0;right:0;z-index:5;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(180deg,rgba(0,0,0,0.65) 0%,rgba(0,0,0,0) 100%);padding:7px 9px;direction:rtl;pointer-events:none}
    .vstage-caption-pill{background:rgba(15,15,28,0.42);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);border:1px solid rgba(255,215,0,0.32);border-radius:12px;padding:2px 9px;font-size:10.5px;font-weight:bold;color:#ffd700;text-shadow:0 1px 4px rgba(0,0,0,0.95);max-width:78%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .vstage-close-btn{pointer-events:auto;background:rgba(20,20,35,0.52);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);color:#fff;border:1px solid rgba(255,255,255,0.28);border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:bold;cursor:pointer;padding:0;box-shadow:0 2px 6px rgba(0,0,0,0.6)}
    .vstage-close-btn:active{transform:scale(0.9);background:rgba(211,47,47,0.85)}
    #dola-stage-video-el{width:100%;max-height:46vh;object-fit:contain;background:#000;display:block}

    #dola-combo-wrap{position:fixed!important;bottom:85px!important;left:50%!important;transform:translate3d(-50%,0,0)!important;display:none;flex-direction:column;align-items:center;gap:6px;z-index:2147483645!important;transition:transform 0.22s ease-out!important}
    #dola-combo-wrap.above-drawer{transform:translate3d(-50%,-255px,0)!important}
    #dola-combo-coins-pill{background:rgba(15,15,30,0.58);backdrop-filter:blur(4px);border:1px solid rgba(255,215,0,0.5);color:#ffd700;font-size:12px;font-weight:bold;padding:3px 12px;border-radius:20px;pointer-events:none}
    #dola-pro-combo-circle{width:76px;height:76px;border-radius:50%;background:radial-gradient(circle,#ffeb3b 0%,#ff9800 50%,#ff0055 100%);border:3px solid #fff;box-shadow:0 0 25px rgba(255,152,0,0.9);color:#fff;font-weight:bold;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;user-select:none;touch-action:manipulation}
    .flying-gift-item{position:fixed;font-size:40px;z-index:2147483647!important;pointer-events:none;transition:transform 0.85s ease,opacity 0.85s ease}
  `;
  document.head.appendChild(style);

  let comboWrap = document.getElementById("dola-combo-wrap");
  if (!comboWrap) {
    comboWrap = document.createElement("div");
    comboWrap.id = "dola-combo-wrap";
    comboWrap.innerHTML = `<div id="dola-combo-coins-pill">🪙 0</div><div id="dola-pro-combo-circle"><span style="font-size:15px;">كومبو</span><span id="combo-count-txt" style="font-size:12px;">x1</span></div>`;
    document.body.appendChild(comboWrap);
  }
  const comboBtn = document.getElementById("dola-pro-combo-circle");

  const videoStage = document.createElement("div");
  videoStage.id = "dola-video-gift-stage";
  videoStage.innerHTML = `
    <div class="vstage-topbar">
      <span id="vstage-caption" class="vstage-caption-pill">🎬 هدية مميزة</span>
      <button type="button" class="vstage-close-btn" onclick="closeVideoGiftStage()" title="إغلاق">✖</button>
    </div>
    <video id="dola-stage-video-el" playsinline webkit-playsinline></video>
  `;
  document.body.appendChild(videoStage);

  window.closeVideoGiftStage = function() {
    const vid = document.getElementById("dola-stage-video-el");
    if (vid) { try { vid.pause(); vid.removeAttribute("src"); vid.load(); } catch (e) {} }
    videoStage.classList.remove("open");
  };

  window.playVideoGiftOnStage = function(videoUrl, captionText) {
    const vid = document.getElementById("dola-stage-video-el");
    const cap = document.getElementById("vstage-caption");
    if (!vid || !videoUrl) return;
    if (cap) cap.innerText = captionText || "🎬 عرض هدية مميزة";
    vid.muted = false;
    vid.src = videoUrl;
    videoStage.classList.add("open");
    vid.onended = () => window.closeVideoGiftStage();
    vid.onerror = () => window.closeVideoGiftStage();
    vid.play().catch(() => {
      vid.muted = true;
      vid.play().catch(() => window.closeVideoGiftStage());
    });
  };

  function resolveGiftThumbnail(g) {
    if (g.thumbUrl) return g.thumbUrl;
    if (thumbCache[g.id]) return thumbCache[g.id];
    try {
      const saved = localStorage.getItem("dola_vgt_" + g.id);
      if (saved) { thumbCache[g.id] = saved; return saved; }
    } catch (e) {}

    thumbCache[g.id] = DEFAULT_VIDEO_THUMB;
    if (g.videoUrl) {
      const tmpVid = document.createElement("video");
      tmpVid.crossOrigin = "anonymous";
      tmpVid.muted = true;
      tmpVid.preload = "metadata";
      tmpVid.src = g.videoUrl;
      tmpVid.onloadeddata = () => {
        try { tmpVid.currentTime = Math.min(0.6, (tmpVid.duration || 1) * 0.25); } catch (e) {}
      };
      tmpVid.onseeked = () => {
        try {
          const c = document.createElement("canvas");
          c.width = 84; c.height = 84;
          c.getContext("2d").drawImage(tmpVid, 0, 0, 84, 84);
          const dataUrl = c.toDataURL("image/jpeg", 0.65);
          if (dataUrl && dataUrl.length > 200) {
            thumbCache[g.id] = dataUrl;
            try { localStorage.setItem("dola_vgt_" + g.id, dataUrl); } catch (e) {}
            renderCustomVideoGiftsGrid();
          }
        } catch (e) {}
      };
    }
    return thumbCache[g.id];
  }

  function showPersonalWinFloater(winCoins, mult) {
    const el = document.createElement("div");
    el.className = "personal-win-floater";
    el.style.left = `calc(50% + ${Math.floor(Math.random() * 44) - 22}px)`;
    if (isGiftsDrawerCurrentlyOpen()) el.style.bottom = "415px";
    el.innerText = `+${winCoins.toLocaleString()} 🪙 (${mult}x)`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => { el.style.opacity = "0"; setTimeout(() => el.remove(), 350); }, 850);
  }

  function ensureChatFilterBar() {
    const chatBox = document.getElementById("chat-box");
    if (!chatBox || !chatBox.parentElement) return;
    let bar = document.getElementById("dola-chat-filter-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "dola-chat-filter-bar";
      bar.innerHTML = `<div class="chat-filter-pill active" id="cfilter-all" onclick="setDolaChatFilter('all')">الكل</div><div class="chat-filter-pill" id="cfilter-chat" onclick="setDolaChatFilter('chat')">💬 الدردشة فقط</div>`;
      chatBox.parentElement.insertBefore(bar, chatBox);
    }
    chatBox.classList.toggle("only-chat", chatFilterMode === "chat");
  }

  window.setDolaChatFilter = mode => {
    chatFilterMode = mode === "chat" ? "chat" : "all";
    if (document.getElementById("cfilter-all")) document.getElementById("cfilter-all").classList.toggle("active", chatFilterMode === "all");
    if (document.getElementById("cfilter-chat")) document.getElementById("cfilter-chat").classList.toggle("active", chatFilterMode === "chat");
    const chatBox = document.getElementById("chat-box");
    if (chatBox) { chatBox.classList.toggle("only-chat", chatFilterMode === "chat"); chatBox.scrollTop = chatBox.scrollHeight; }
  };

  function enqueueSync(taskFn) {
    pendingQueueCount++;
    syncQueue = syncQueue.then(taskFn).catch(() => {}).finally(() => { pendingQueueCount = Math.max(0, pendingQueueCount - 1); });
    return syncQueue;
  }

  function updateAllCoinsDisplays(coinsVal) {
    if (typeof coinsVal === "number") {
      liveCoins = coinsVal;
      const pill = document.getElementById("dola-combo-coins-pill");
      if (pill) pill.innerText = `🪙 ${coinsVal.toLocaleString()}`;
      if (typeof updateCoinsUI === "function") updateCoinsUI(coinsVal);
    }
  }

  function readCurrentCoinsFromDOM() {
    const balEl = document.getElementById("user-coins") || document.getElementById("drawer-coins-val");
    const digits = balEl ? balEl.innerText.replace(/[^\d]/g, "") : "";
    return digits ? Number(digits) : null;
  }

  function getSeatElementsList() {
    const byId = document.querySelectorAll("#mics-grid .mic-seat, #seats-grid .mic-seat, .mic-seat");
    if (byId && byId.length >= 8) return Array.from(byId).slice(0, 8);
    const circles = document.querySelectorAll(".mic-circle");
    return (circles && circles.length >= 8) ? Array.from(circles).slice(0, 8).map(c => c.parentElement || c) : [];
  }

  function findGiftCardsRow() {
    if (typeof activeRoomId === "undefined" || !activeRoomId) return null;
    for (const el of document.querySelectorAll("div, button")) {
      const txt = (el.innerText || "").trim();
      if (txt.includes("وردة") && txt.includes("10") && txt.length <= 30) {
        const row = el.parentElement;
        if (row && row.children.length >= 3 && row.parentElement) return row;
      }
    }
    return null;
  }

  function isGiftsDrawerCurrentlyOpen() {
    const panel = document.querySelector(".gifts-panel");
    return panel ? panel.classList.contains("drawer-open") : false;
  }

  function syncComboPositionAndCoins(coinsVal) {
    const eff = (typeof coinsVal === "number") ? coinsVal : (typeof liveCoins === "number" ? liveCoins : readCurrentCoinsFromDOM());
    if (typeof eff === "number" && document.getElementById("dola-combo-coins-pill")) {
      document.getElementById("dola-combo-coins-pill").innerText = `🪙 ${eff.toLocaleString()}`;
    }
    comboWrap.classList.toggle("above-drawer", isGiftsDrawerCurrentlyOpen());
  }

  function ensureAllTargetPill() {
    if (typeof activeRoomId === "undefined" || !activeRoomId) return;
    const targetBar = document.getElementById("target-row");
    if (!targetBar) return;
    let activeSpeakers = [];
    for (let i = 1; i <= 8; i++) {
      const occ = typeof seatsData === "object" && seatsData && seatsData["seat_" + i];
      if (occ && occ.uid) activeSpeakers.push({ seat: i, ...occ });
    }
    let allBtn = targetBar.querySelector(".all-pill");
    if (activeSpeakers.length > 0) {
      if (!allBtn) {
        allBtn = document.createElement("div");
        allBtn.className = "target-chip target-pill all-pill" + (sendAllMode || selectedTarget === "ALL" ? " selected active" : "");
        allBtn.onclick = e => {
          e.stopPropagation();
          sendAllMode = true; selectedTarget = "ALL";
          document.querySelectorAll("#target-row .target-chip:not(.all-pill)").forEach(p => p.classList.remove("selected", "active"));
          allBtn.classList.add("selected", "active");
        };
        if (targetBar.children.length > 1) targetBar.insertBefore(allBtn, targetBar.children[1]);
        else targetBar.appendChild(allBtn);
      }
      allBtn.innerText = `🌟 الكل (${activeSpeakers.length})`;
      allBtn.classList.toggle("selected", sendAllMode || selectedTarget === "ALL");
      allBtn.classList.toggle("active", sendAllMode || selectedTarget === "ALL");
    } else {
      sendAllMode = false;
      if (selectedTarget === "ALL") selectedTarget = null;
      if (allBtn) allBtn.remove();
    }
  }

  function ensureGiftCategoryTabsAndGrid() {
    const giftsRow = findGiftCardsRow();
    if (!giftsRow || !giftsRow.parentElement) return;

    let tabsBar = document.getElementById("dola-gift-cat-tabs");
    if (!tabsBar) {
      tabsBar = document.createElement("div");
      tabsBar.id = "dola-gift-cat-tabs";
      tabsBar.innerHTML = `
        <div class="gcat-tab-btn active" id="gcat-general" onclick="switchDolaGiftTab('general')">🎁 عامة</div>
        <div class="gcat-tab-btn" id="gcat-vip" onclick="switchDolaGiftTab('vip')">👑 VIP</div>
        <div class="gcat-tab-btn" id="gcat-level" onclick="switchDolaGiftTab('level')">⭐ المستوى</div>
        <div class="gcat-tab-btn" id="gcat-private" onclick="switchDolaGiftTab('private')">🎬 خاصتي</div>
      `;
      giftsRow.parentElement.insertBefore(tabsBar, giftsRow);
    }

    let vGrid = document.getElementById("dola-custom-vgifts-grid");
    if (!vGrid) {
      vGrid = document.createElement("div");
      vGrid.id = "dola-custom-vgifts-grid";
      giftsRow.parentElement.insertBefore(vGrid, giftsRow.nextSibling);
    }
  }

  window.switchDolaGiftTab = function(tab) {
    currentGiftTab = tab;
    ["general", "vip", "level", "private"].forEach(t => {
      const el = document.getElementById("gcat-" + t);
      if (el) el.classList.toggle("active", t === tab);
    });
    const giftsRow = findGiftCardsRow();
    const qtyBar = document.getElementById("dola-qty-bar");
    if (giftsRow) giftsRow.style.display = (tab === "general") ? "" : "none";
    if (qtyBar) qtyBar.style.setProperty("display", (tab === "general") ? "flex" : "none", "important");
    renderCustomVideoGiftsGrid();
  };

  function renderCustomVideoGiftsGrid() {
    const vGrid = document.getElementById("dola-custom-vgifts-grid");
    if (!vGrid) return;

    const myUidStr = (typeof userId !== "undefined" && userId) ? String(userId) : "";
    const myLvl = (typeof getLevelInfo === "function") ? (getLevelInfo(myUserMeta.xp || 0).lvl || 1) : 1;
    const myVip = myUserMeta.vip || 0;

    const filtered = customVideoGifts.filter(g => {
      if (currentGiftTab === "general") return g.category === "general";
      if (currentGiftTab === "vip") return g.category === "vip";
      if (currentGiftTab === "level") return g.category === "level";
      if (currentGiftTab === "private") return g.category === "private" && String(g.ownerUid) === myUidStr;
      return false;
    });

    if (currentGiftTab === "general" && filtered.length === 0) {
      vGrid.classList.remove("active");
      vGrid.innerHTML = "";
      return;
    }

    vGrid.classList.add("active");
    if (filtered.length === 0) {
      vGrid.style.display = "block";
      vGrid.innerHTML = `<div style="text-align:center;color:#888;font-size:11px;padding:18px;">لا توجد هدايا في هذا القسم حالياً</div>`;
      return;
    }
    vGrid.style.display = "grid";

    vGrid.innerHTML = filtered.map(g => {
      let isLocked = false, lockReason = "";
      if (g.category === "vip" && myVip <= (g.reqValue - 1)) { isLocked = true; lockReason = `🔒 VIP ${g.reqValue}`; }
      if (g.category === "level" && myLvl <= (g.reqValue - 1)) { isLocked = true; lockReason = `🔒 Lv.${g.reqValue}`; }
      const thumb = resolveGiftThumbnail(g);
      return `
        <div class="vgift-card ${isLocked ? 'locked' : ''}" onclick="triggerCustomVideoGift('${g.id}')">
          <div class="vgift-thumb-box"><img src="${thumb}" alt=""><span class="vgift-play-tag">▶</span></div>
          <div style="font-size:10.5px;font-weight:bold;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${g.name}</div>
          <div style="font-size:10px;color:#ffd700;font-weight:bold;">${Number(g.price).toLocaleString()} 🪙</div>
          ${isLocked ? `<div class="vgift-lock-overlay">${lockReason}</div>` : ''}
        </div>
      `;
    }).join("");
  }

  window.triggerCustomVideoGift = function(giftId) {
    const g = customVideoGifts.find(x => x.id === giftId);
    if (!g) return;
    const myLvl = (typeof getLevelInfo === "function") ? (getLevelInfo(myUserMeta.xp || 0).lvl || 1) : 1;
    if (g.category === "vip" && (myUserMeta.vip || 0) <= (g.reqValue - 1)) {
      return alert(`👑 هذه الهدية تتطلب اشتراك VIP ${g.reqValue} أو أعلى!`);
    }
    if (g.category === "level" && myLvl <= (g.reqValue - 1)) {
      return alert(`⭐ هذه الهدية تفتح عند الوصول إلى المستوى ${g.reqValue}!`);
    }
    window.executeDolaProGift(g.name, "🎬", Number(g.price || 0), false, 1, g);
  };

  function ensureQtyBar() {
    if (typeof activeRoomId === "undefined" || !activeRoomId) {
      const stray = document.getElementById("dola-qty-bar");
      if (stray) stray.remove();
      return;
    }
    ensureGiftCategoryTabsAndGrid();
    const giftsRow = findGiftCardsRow();
    if (!giftsRow) return;
    const existing = document.getElementById("dola-qty-bar");
    if (existing) {
      if (currentGiftTab !== "general") existing.style.setProperty("display", "none", "important");
      return;
    }
    const qtyBar = document.createElement("div");
    qtyBar.id = "dola-qty-bar";
    qtyBar.innerHTML = `
      <div class="qty-pill-btn active" data-qty="1" onclick="setDolaGiftQty(1)">x1</div>
      <div class="qty-pill-btn" data-qty="7" onclick="setDolaGiftQty(7)">x7</div>
      <div class="qty-pill-btn" data-qty="17" onclick="setDolaGiftQty(17)">x17</div>
      <div class="qty-pill-btn" data-qty="77" onclick="setDolaGiftQty(77)">x77</div>
      <div class="qty-pill-btn" id="qty-custom-btn" data-qty="custom" onclick="promptCustomGiftQty()">✏️</div>
    `;
    giftsRow.parentElement.insertBefore(qtyBar, giftsRow);
  }

  function updateQtyBarUI() {
    ensureQtyBar();
    const presets = [1, 7, 17, 77];
    document.querySelectorAll("#dola-qty-bar .qty-pill-btn").forEach(el => el.classList.remove("active"));
    if (presets.includes(giftQty)) {
      const m = document.querySelector(`#dola-qty-bar .qty-pill-btn[data-qty="${giftQty}"]`);
      if (m) m.classList.add("active");
      if (document.getElementById("qty-custom-btn")) document.getElementById("qty-custom-btn").innerText = "✏️";
    } else if (document.getElementById("qty-custom-btn")) {
      document.getElementById("qty-custom-btn").classList.add("active");
      document.getElementById("qty-custom-btn").innerText = "✏️ x" + giftQty;
    }
  }

  window.setDolaGiftQty = val => { const n = parseInt(val, 10); if (!isNaN(n) && n >= 1 && n <= 999) { giftQty = n; updateQtyBarUI(); } };
  window.promptCustomGiftQty = () => {
    const raw = prompt("أدخل عدد الهدايا (1 إلى 999):", String(giftQty > 1 ? giftQty : 10));
    if (raw === null) return;
    const n = parseInt(raw.trim(), 10);
    if (isNaN(n) || n <= 0 || n > 999) return alert("⚠️ أدخل رقماً بين 1 و 999.");
    giftQty = n; updateQtyBarUI();
  };

  window.flyGiftAnimation = function(icon, targetSeatNum, qtyCount) {
    const seatEls = getSeatElementsList();
    let targetEl = seatEls[targetSeatNum - 1];
    let endX = window.innerWidth / 2 - 20, endY = 170;
    if (targetEl) {
      const r = targetEl.getBoundingClientRect();
      if (r.width > 0) { endX = r.left + r.width / 2 - 20; endY = r.top + r.height / 2 - 20; }
    }
    const swarm = Math.min(qtyCount || 1, 6);
    for (let k = 0; k < swarm; k++) {
      setTimeout(() => {
        const sX = window.innerWidth / 2 - 20 + (Math.random() * 54 - 27), sY = window.innerHeight - 130;
        const f = document.createElement("div");
        f.className = "flying-gift-item"; f.innerText = icon; f.style.left = sX + "px"; f.style.top = sY + "px";
        document.body.appendChild(f);
        requestAnimationFrame(() => { f.style.transform = `translate(${endX - sX}px,${endY - sY}px) scale(1.4)`; setTimeout(() => f.style.opacity = "0", 620); });
        setTimeout(() => f.remove(), 980);
      }, k * 65);
    }
  };

  function checkAndResetLeftSeatHearts() {
    if (!activeRoomId || typeof seatsData !== "object" || !seatsData) return;
    for (let i = 1; i <= 8; i++) {
      const k = "seat_" + i, prev = prevSeatOccupants[k] || null, curr = seatsData[k]?.uid || null;
      if (prev && prev !== curr) { delete seatHearts[prev]; fbSet(`rooms/${activeRoomId}/hearts/${prev}`, null).catch(() => {}); }
      prevSeatOccupants[k] = curr;
    }
  }

  function renderHeartsBadgesOnSeats() {
    checkAndResetLeftSeatHearts();
    const seatEls = getSeatElementsList();
    for (let i = 1; i <= 8; i++) {
      const occ = seatsData && seatsData["seat_" + i], seatDiv = seatEls[i - 1];
      if (!seatDiv) continue;
      const old = seatDiv.querySelector(".heart-counter-badge"); if (old) old.remove();
      if (occ && occ.uid && (seatHearts[occ.uid] || 0) > 0) {
        const b = document.createElement("div"); b.className = "heart-counter-badge"; b.innerHTML = `${seatHearts[occ.uid].toLocaleString()} ❤️`;
        seatDiv.appendChild(b);
      }
    }
  }

  const origRenderSeats = window.renderSeatsAndTargets;
  window.renderSeatsAndTargets = function() { if (origRenderSeats) origRenderSeats(); ensureQtyBar(); updateQtyBarUI(); renderHeartsBadgesOnSeats(); ensureAllTargetPill(); };

  const origSelectTarget = window.selectTarget;
  window.selectTarget = function(uid) {
    if (uid === "ALL") { sendAllMode = true; selectedTarget = "ALL"; ensureAllTargetPill(); return; }
    sendAllMode = false; if (origSelectTarget) origSelectTarget(uid); ensureAllTargetPill();
  };

  function activateCombo(payload, currentCoins) {
    lastComboPayload = payload; comboCount++;
    const txtEl = document.getElementById("combo-count-txt");
    if (txtEl) txtEl.innerText = payload.qty > 1 ? `x${comboCount} (×${payload.qty})` : `x${comboCount}`;
    syncComboPositionAndCoins(currentCoins);
    comboWrap.style.display = "flex";
    clearTimeout(comboTimer);
    comboTimer = setTimeout(() => { comboWrap.style.display = "none"; comboCount = 0; lastComboPayload = null; activeComboMsgKey = null; }, 4500);
  }

  comboBtn.onclick = e => { e.stopPropagation(); if (lastComboPayload) window.executeDolaProGift(lastComboPayload.giftName, lastComboPayload.icon, lastComboPayload.price, true, lastComboPayload.qty); };

  function rollYulaStripMultiplier(rtpPercent, availablePool, totalCost) {
    if (availablePool <= 0 || totalCost <= 0) return 0;
    const scale = Math.max(0.1, Math.min(2.4, rtpPercent / 85)), r = Math.random() * 100;
    if (r <= (0.45 * scale) && availablePool >= totalCost * 25) return 25;
    if (r <= (2.05 * scale) && availablePool >= totalCost * 10) return 10;
    if (r <= (8.55 * scale) && availablePool >= totalCost * 3) return 3;
    if (r <= (24.55 * scale) && availablePool >= Math.floor(totalCost * 1.5)) return 1.5;
    return 0;
  }

  function getTodayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  async function updateRoomAndAgencyStats(roomId, totalGiftCoins, houseProfitCoins, admObj) {
    if (!roomId || totalGiftCoins <= 0) return;
    try {
      const [rData, dirData] = await Promise.all([fbGet(`rooms/${roomId}`).catch(() => null), fbGet(`rooms_directory/${roomId}`).catch(() => null)]);
      const roomObj = Object.assign({}, dirData || {}, rData || {});
      const todayKey = getTodayDateKey();
      const nextDaily = ((roomObj.dailyDate === todayKey) ? Number(roomObj.dailyPoints || 0) : 0) + totalGiftCoins;
      const nextWeekly = Number(roomObj.weeklyPoints || 0) + totalGiftCoins;
      const nextTotal = Number(roomObj.totalPoints || 0) + totalGiftCoins;
      const nextAgencyProfit = Number(roomObj.agencyProfit || 0) + houseProfitCoins;

      const isAgency = roomObj.isAgency === true;
      const roomTarget = Number(roomObj.customTarget || (isAgency ? Number(admObj.globalAgencyTarget || 100000) : 10000));
      const prevLevel = Math.max(1, Number(roomObj.roomLevel || 1));
      let nextLevel = prevLevel, autoRewardCoins = 0;

      if (!isAgency && roomTarget > 0) {
        const compLvl = Math.floor(nextTotal / roomTarget) + 1;
        if (compLvl > prevLevel) { nextLevel = compLvl; autoRewardCoins = Math.floor(roomTarget * 0.02) * (compLvl - prevLevel); }
      } else if (isAgency && roomTarget > 0) {
        nextLevel = Math.floor(nextWeekly / roomTarget) + 1;
      }

      const writes = [
        fbSet(`rooms/${roomId}/dailyDate`, todayKey),
        fbSet(`rooms/${roomId}/dailyPoints`, nextDaily),
        fbSet(`rooms/${roomId}/weeklyPoints`, nextWeekly),
        fbSet(`rooms/${roomId}/totalPoints`, nextTotal),
        fbSet(`rooms/${roomId}/agencyProfit`, nextAgencyProfit),
        fbSet(`rooms/${roomId}/roomLevel`, nextLevel),
        fbSet(`rooms_directory/${roomId}/weeklyPoints`, nextWeekly),
        fbSet(`rooms_directory/${roomId}/totalPoints`, nextTotal),
        fbSet(`rooms_directory/${roomId}/roomLevel`, nextLevel)
      ];

      if (!isAgency && autoRewardCoins > 0 && roomObj.ownerId) {
        const ownerObj = await fbGet(`users/${roomObj.ownerId}`).catch(() => null);
        if (ownerObj && typeof ownerObj === "object") {
          writes.push(fbSet(`users/${roomObj.ownerId}/coins`, Math.floor((ownerObj.coins || 0) + autoRewardCoins)));
          if (String(roomObj.ownerId) === String(userId)) { liveCoins = (liveCoins || 0) + autoRewardCoins; updateAllCoinsDisplays(liveCoins); }
          writes.push(fbPost(`rooms/${roomId}/chat`, { type: "gift", text: `🎉 مبروك! ارتقت الغرفة إلى المستوى ${nextLevel} وحصل صاحب الغرفة على مكافأة ${autoRewardCoins.toLocaleString()} كوينز!`, time: Date.now() }));
        }
      }
      await Promise.all(writes);
    } catch (e) {}
  }

  window.executeDolaProGift = async function(giftName, icon, price, fromCombo = false, forcedQty = null, videoGiftObj = null) {
    if (!activeRoomId) return;
    const isVideoGift = !!(videoGiftObj && videoGiftObj.videoUrl);
    const currentQty = isVideoGift ? 1 : (forcedQty || giftQty || 1);

    let targets = [];
    if (sendAllMode || selectedTarget === "ALL") {
      for (let i = 1; i <= 8; i++) {
        const occ = seatsData && seatsData["seat_" + i];
        if (occ && occ.uid) targets.push({ seat: i, uid: occ.uid, uname: occ.uname });
      }
      if (targets.length === 0) return alert("⚠️ لا يوجد أحد على المايكات حالياً!");
    } else {
      if (!selectedTarget) return alert("⚠️ اختر مستلم الهدية أولاً من الأعلى!");
      let tSeat = 1, tName = selectedTarget;
      for (let i = 1; i <= 8; i++) {
        const occ = seatsData && seatsData["seat_" + i];
        if (occ && occ.uid === selectedTarget) { tSeat = i; tName = occ.uname; break; }
      }
      targets.push({ seat: tSeat, uid: selectedTarget, uname: tName });
    }

    if (liveCoins === null) {
      const domVal = readCurrentCoinsFromDOM();
      if (domVal !== null) liveCoins = domVal;
      else { const uInit = await fbGet("users/" + userId); liveCoins = uInit ? (uInit.coins || 0) : 0; liveXp = uInit ? (uInit.xp || 0) : 0; }
    }

    const totalCost = price * currentQty * targets.length;
    if (liveCoins <= (totalCost - 1)) {
      comboWrap.style.display = "none"; activeComboMsgKey = null;
      return alert(`❌ رصيدك لا يكفي! التكلفة الإجمالية: ${totalCost.toLocaleString()} كوينز`);
    }

    const targetSig = targets.map(t => t.uid).join(",");
    const isSameCombo = !isVideoGift && activeComboMsgKey && comboCount > 0 && lastComboPayload && lastComboPayload.giftName === giftName && lastComboPayload.qty === currentQty && lastComboPayload.targetSig === targetSig;
    if (!isSameCombo) { comboCount = 0; activeComboMsgKey = "combo_" + userId + "_" + Date.now(); }

    liveCoins -= totalCost;
    liveXp = (liveXp || 0) + totalCost;

    const singleTargetCost = price * currentQty, receiverShare = Math.floor(singleTargetCost * 0.30), updatedHearts = {};
    for (const t of targets) {
      if (String(t.uid) === String(userId)) liveCoins += receiverShare;
      if (!isVideoGift) flyGiftAnimation(icon, t.seat, currentQty);
      const nextH = (seatHearts[t.uid] || 0) + singleTargetCost;
      seatHearts[t.uid] = nextH; updatedHearts[t.uid] = nextH;
    }

    updateAllCoinsDisplays(liveCoins);
    renderHeartsBadgesOnSeats();

    if (isVideoGift) {
      comboWrap.style.display = "none";
      comboCount = 0;
      activeComboMsgKey = null;
      if (typeof toggleGiftsDrawer === "function") toggleGiftsDrawer(false);
    } else {
      activateCombo({ giftName, icon, price, qty: currentQty, targetSig }, liveCoins);
    }

    const currCombo = comboCount, msgKey = activeComboMsgKey;
    const comboText = (!isVideoGift && currCombo > 1) ? ` (كومبو x${currCombo})` : "";
    const qtyLabel = currentQty > 1 ? ` ${currentQty}x` : "";
    const targetNames = targets.length > 1 ? `الجميع (${targets.length} على المايك)` : targets[0].uname;
    const chatLine = `${icon} قام (${username}) بإهداء${qtyLabel} ${giftName} إلى (${targetNames})${comboText}`;

    if (isVideoGift) {
      window.playVideoGiftOnStage(videoGiftObj.videoUrl, `🎬 (${username}) أرسل ${giftName} إلى (${targetNames})`);
    }

    const roomSnap = activeRoomId, targetsSnap = targets.map(t => ({ ...t }));
    const chatPayload = {
      type: "gift", text: chatLine,
      giftAnim: isVideoGift ? null : { icon, seats: targetsSnap.map(t => t.seat), qty: currentQty, sender: username, combo: currCombo },
      videoGiftAnim: isVideoGift ? { videoUrl: videoGiftObj.videoUrl, caption: `🎬 (${username}) أرسل ${giftName} إلى (${targetNames})`, sender: username } : null,
      time: Date.now()
    };

    if (isVideoGift || currCombo === 1) {
      fbSet(`rooms/${roomSnap}/chat/${msgKey}`, chatPayload).then(() => { if (typeof loadChat === "function") loadChat(); }).catch(() => {});
    } else {
      clearTimeout(chatUpdateDebounceTimer);
      chatUpdateDebounceTimer = setTimeout(() => { fbSet(`rooms/${roomSnap}/chat/${msgKey}`, chatPayload).then(() => { if (typeof loadChat === "function") loadChat(); }).catch(() => {}); }, 280);
    }

    enqueueSync(async () => {
      try {
        const [userObj, adminRaw] = await Promise.all([fbGet("users/" + userId), fbGet("admin")]);
        const dbCoins = userObj ? (userObj.coins || 0) : 0, dbXp = userObj ? (userObj.xp || 0) : 0, adm = adminRaw || {};
        const stripsOn = adm.giftsStripsEnabled !== false;
        const gRtp = Number(adm.giftsRtp ?? adm.rtp ?? 85);
        let gPool = Number(adm.giftsPool ?? adm.prizePool ?? 5000);
        let gProfit = Number(adm.giftsProfit ?? adm.houseProfit ?? 0);

        const houseShare = Math.floor(totalCost * 0.15);
        gPool += Math.floor(totalCost * 0.55);
        gProfit += houseShare;

        let baseMult = 0, winCoins = 0;
        if (stripsOn) baseMult = rollYulaStripMultiplier(gRtp, Math.floor(gPool * 0.90), totalCost);
        if (baseMult > 0) {
          winCoins = Math.floor(totalCost * baseMult);
          gPool = Math.max(0, gPool - winCoins);
          liveCoins += winCoins;
          updateAllCoinsDisplays(liveCoins);
          showPersonalWinFloater(winCoins, baseMult);
        }

        let selfGain = 0; const recUpdates = [];
        for (const t of targetsSnap) {
          if (String(t.uid) === String(userId)) selfGain += receiverShare;
          else recUpdates.push(fbGet("users/" + t.uid).then(ro => ro && fbSet("users/" + t.uid + "/coins", (ro.coins || 0) + receiverShare)));
        }

        await Promise.all([
          fbSet("users/" + userId + "/coins", Math.max(0, dbCoins - totalCost + selfGain + winCoins)),
          fbSet("users/" + userId + "/xp", dbXp + totalCost),
          fbSet("admin/giftsProfit", gProfit),
          fbSet("admin/giftsPool", gPool),
          ...recUpdates,
          ...targetsSnap.map(t => fbSet(`rooms/${roomSnap}/hearts/${t.uid}`, Math.max(seatHearts[t.uid] || 0, updatedHearts[t.uid] || 0))),
          updateRoomAndAgencyStats(roomSnap, totalCost, houseShare, adm)
        ]);
        lastFirebaseSyncTime = Date.now();

        if (winCoins > 0 && baseMult >= 10) {
          const winMsg = `🎰 كفووو! (${username}) شال شريط مضاعف ${baseMult}x من هدية${qtyLabel} ${giftName} وربح ${winCoins.toLocaleString()} كوينز!`;
          await fbPost(`rooms/${roomSnap}/chat`, { type: "gift", text: winMsg, time: Date.now() });
          if ((baseMult >= 25 || winCoins >= 500) && typeof triggerGlobalBanner === "function") triggerGlobalBanner(winMsg);
          if (typeof loadChat === "function") loadChat();
        }
      } catch (err) {}
    });
  };

  window.sendGift = window.executeDolaProGift;
  window.sendSelectedGift = window.executeDolaProGift;

  document.addEventListener("click", e => {
    if (typeof activeRoomId === "undefined" || !activeRoomId) return;
    if (e.target.closest("#dola-qty-bar") || e.target.closest("#target-row") || e.target.closest("#dola-gift-cat-tabs") || e.target.closest("#dola-custom-vgifts-grid")) return;
    const giftsRow = findGiftCardsRow();
    if (!giftsRow || !giftsRow.contains(e.target)) return;
    let node = e.target;
    for (let depth = 0; depth <= 3 && node && node !== giftsRow; depth++) {
      const txt = (node.innerText || "").trim();
      for (const g of GIFTS_CATALOG) {
        if (txt.includes(g.name) && txt.includes(String(g.price)) && txt.length <= 40) {
          e.preventDefault(); e.stopImmediatePropagation();
          window.executeDolaProGift(g.name, g.icon, g.price, false, giftQty);
          return;
        }
      }
      node = node.parentElement;
    }
  }, true);

  setInterval(async () => {
    ensureChatFilterBar(); ensureQtyBar(); updateQtyBarUI(); ensureAllTargetPill(); syncComboPositionAndCoins();

    if (typeof userId !== "undefined" && userId && Date.now() - lastMetaSync > 12000) {
      lastMetaSync = Date.now();
      Promise.all([fbGet("users/" + userId).catch(() => null), fbGet("custom_video_gifts").catch(() => null)]).then(([u, vg]) => {
        if (u) {
          const rVip = Number(u.vip ?? u.vipLevel ?? 0), rExp = Number(u.vipExpire ?? u.vipExpiry ?? 0);
          myUserMeta.vip = (rVip > 0 && (!rExp || Date.now() <= rExp)) ? rVip : 0;
          myUserMeta.xp = Number(u.xp || 0);
        }
        customVideoGifts = (vg && typeof vg === "object") ? Object.values(vg).filter(x => x && typeof x === "object") : [];
        renderCustomVideoGiftsGrid();
      });
    }

    if (typeof activeRoomId === "undefined" || !activeRoomId) {
      seatHearts = {}; prevSeatOccupants = {}; comboWrap.style.display = "none"; activeComboMsgKey = null;
      window.closeVideoGiftStage();
      return;
    }

    if (typeof userId !== "undefined" && userId && pendingQueueCount === 0 && comboCount === 0 && Date.now() - lastFirebaseSyncTime > 5000) {
      fbGet("users/" + userId).then(u => { if (u && typeof u.coins === "number" && pendingQueueCount === 0 && comboCount === 0) { liveCoins = u.coins; liveXp = u.xp || 0; syncComboPositionAndCoins(liveCoins); } }).catch(() => {});
    }

    checkAndResetLeftSeatHearts();
    if (pendingQueueCount === 0 && comboCount === 0) {
      const remoteHearts = await fbGet(`rooms/${activeRoomId}/hearts`);
      const activeUids = new Set();
      for (let i = 1; i <= 8; i++) if (seatsData && seatsData["seat_" + i]?.uid) activeUids.add(seatsData["seat_" + i].uid);
      let changed = false;
      if (remoteHearts) {
        for (const [uid, val] of Object.entries(remoteHearts)) {
          if (!activeUids.has(uid)) { delete seatHearts[uid]; fbSet(`rooms/${activeRoomId}/hearts/${uid}`, null).catch(() => {}); changed = true; }
          else if (typeof val === "number" && val > (seatHearts[uid] || 0)) { seatHearts[uid] = val; changed = true; }
        }
      }
      for (const uid of Object.keys(seatHearts)) if (!activeUids.has(uid)) { delete seatHearts[uid]; changed = true; }
      if (changed) renderHeartsBadgesOnSeats();
    }

    const chatData = await fbGet(`rooms/${activeRoomId}/chat`);
    if (chatData) {
      const entries = Object.entries(chatData);
      if (entries.length > 0) {
        const [lastKey, lastMsg] = entries[entries.length - 1];
        const animStamp = lastKey + "_" + (lastMsg.giftAnim ? lastMsg.giftAnim.combo : 0);
        if (animStamp !== lastSeenAnimStamp && lastMsg.giftAnim && (Date.now() - lastMsg.time <= 4000)) {
          lastSeenAnimStamp = animStamp;
          if (lastMsg.giftAnim.sender !== username) lastMsg.giftAnim.seats.forEach(s => flyGiftAnimation(lastMsg.giftAnim.icon, s, lastMsg.giftAnim.qty || 1));
        }
        if (lastKey !== lastSeenVideoStamp && lastMsg.videoGiftAnim && (Date.now() - lastMsg.time <= 5000)) {
          lastSeenVideoStamp = lastKey;
          if (lastMsg.videoGiftAnim.sender !== username) {
            window.playVideoGiftOnStage(lastMsg.videoGiftAnim.videoUrl, lastMsg.videoGiftAnim.caption);
          }
        }
      }
    }
  }, 500);
})();
