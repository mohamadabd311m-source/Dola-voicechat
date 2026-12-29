// Dola VoiceChat - VIP Store, Frames & Badges Module
(function() {
  const VIP_PLANS = {
    1: { name: "VIP 1 البرونزي", icon: "🥉", color: "#cd7f32", d3: 150, d7: 300, d30: 1000 },
    2: { name: "VIP 2 الفضي", icon: "🥈", color: "#e0e0e0", d3: 300, d7: 600, d30: 2000 },
    3: { name: "VIP 3 الذهبي", icon: "🥇", color: "#ffd700", d3: 450, d7: 900, d30: 3000 },
    4: { name: "VIP 4 الملكي", icon: "👑", color: "#ff0055", d3: 600, d7: 1200, d30: 4000 }
  };

  let myVipLevel = 0;
  let myVipExpire = 0;
  let selectedDuration = "d30";

  // Inject VIP CSS
  const style = document.createElement("style");
  style.innerHTML = `
    .vip-frame-1 { border: 3px solid #cd7f32 !important; box-shadow: 0 0 12px #cd7f32 !important; }
    .vip-frame-2 { border: 3px solid #e0e0e0 !important; box-shadow: 0 0 14px #ffffff !important; }
    .vip-frame-3 { border: 3px solid #ffd700 !important; box-shadow: 0 0 16px #ffd700 !important; animation: vipGlow3 1.5s infinite alternate; }
    .vip-frame-4 { border: 3px solid #ff0055 !important; box-shadow: 0 0 18px #ff0055, 0 0 8px #ffd700 !important; animation: vipGlow4 1.2s infinite alternate; }
    @keyframes vipGlow3 { from { box-shadow: 0 0 10px #ffd700; } to { box-shadow: 0 0 22px #ffae00; } }
    @keyframes vipGlow4 { from { box-shadow: 0 0 12px #ff0055; } to { box-shadow: 0 0 25px #ffd700; } }
    .vip-badge { display: inline-block; padding: 1px 6px; border-radius: 6px; font-size: 10px; font-weight: bold; margin-left: 4px; color: #000; }
    .vip-b-1 { background: linear-gradient(45deg, #cd7f32, #e6a15c); }
    .vip-b-2 { background: linear-gradient(45deg, #bdbdbd, #ffffff); }
    .vip-b-3 { background: linear-gradient(45deg, #ffb300, #fff176); }
    .vip-b-4 { background: linear-gradient(45deg, #ff0055, #ffd700); color: #fff; }
    .vip-store-box { margin-top: 14px; border-top: 1px solid #353555; padding-top: 12px; }
    .vip-dur-tabs { display: flex; gap: 6px; margin: 8px 0 10px; }
    .vip-dur-btn { flex: 1; padding: 6px; background: #252542; border: 1px solid #3e3e66; color: #ccc; border-radius: 10px; font-size: 11px; cursor: pointer; text-align: center; }
    .vip-dur-btn.active { background: #ffd700; color: #000; font-weight: bold; border-color: #ffd700; }
    .vip-cards-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .vip-plan-card { background: #121222; border: 1px solid #3e3e66; border-radius: 12px; padding: 10px; text-align: center; }
    .vip-buy-btn { width: 100%; margin-top: 6px; padding: 6px; border: none; border-radius: 10px; font-size: 11px; font-weight: bold; cursor: pointer; background: linear-gradient(90deg, #ff8c00, #ff0055); color: #fff; }
  `;
  document.head.appendChild(style);

  // Inject VIP Store container inside Profile Modal
  const profModal = document.getElementById("profile-modal");
  if (profModal) {
    const storeDiv = document.createElement("div");
    storeDiv.className = "vip-store-box";
    storeDiv.id = "vip-store-section";
    profModal.appendChild(storeDiv);
  }

  function getActiveVip(lvl, expire) {
    if (!lvl || lvl <= 0) return 0;
    if (expire && Date.now() > expire) return 0;
    return lvl;
  }

  function formatRemainingTime(expire) {
    const diff = expire - Date.now();
    if (diff <= 0) return "منتهي";
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return days > 0 ? `${days} يوم و ${hours} ساعة` : `${hours} ساعة`;
  }

  window.selectVipDuration = function(dur) {
    selectedDuration = dur;
    renderVipStore();
  };

  window.buyOrUpgradeVip = async function(targetLvl) {
    const activeLvl = getActiveVip(myVipLevel, myVipExpire);
    const plan = VIP_PLANS[targetLvl];
    const basePrice = plan[selectedDuration];
    const daysToAdd = selectedDuration === "d3" ? 3 : (selectedDuration === "d7" ? 7 : 30);
    const msToAdd = daysToAdd * 24 * 60 * 60 * 1000;

    if (activeLvl > targetLvl) {
      showToast("⚠️ لديك حالياً رتبة أعلى (" + VIP_PLANS[activeLvl].name + ")!");
      return;
    }

    let finalPrice = basePrice;
    let actionLabel = "شراء";
    let newExpire = Date.now() + msToAdd;

    if (activeLvl === targetLvl) {
      actionLabel = "تمديد";
      newExpire = Math.max(Date.now(), myVipExpire) + msToAdd;
    } else if (activeLvl > 0 && activeLvl < targetLvl) {
      const currentPlanPrice = VIP_PLANS[activeLvl][selectedDuration];
      finalPrice = Math.max(50, basePrice - currentPlanPrice);
      actionLabel = "ترقية (دفع الفرق)";
      newExpire = Math.max(Date.now() + msToAdd, myVipExpire);
    }

    if (currentCoins < finalPrice) {
      alert(`رصيدك لا يكفي! التكلفة المطلوبة: ${finalPrice} كوينز.`);
      return;
    }

    if (!confirm(`تأكيد ${actionLabel} إلى ${plan.name} مقابل ${finalPrice} كوينز؟`)) return;

    const newBal = currentCoins - finalPrice;
    myVipLevel = targetLvl;
    myVipExpire = newExpire;

    updateCoinsUI(newBal);
    await fbSet("users/" + userId + "/coins", newBal);
    await fbSet("users/" + userId + "/vip", myVipLevel);
    await fbSet("users/" + userId + "/vipExpire", myVipExpire);
    await updateSystemPool(Math.floor(finalPrice * 0.5), Math.floor(finalPrice * 0.5), 0);

    if (mySeat && activeRoomId && seatsData["seat_" + mySeat]) {
      seatsData["seat_" + mySeat].vip = myVipLevel;
      await fbSet("rooms/" + activeRoomId + "/seats/seat_" + mySeat + "/vip", myVipLevel);
      renderSeatsAndTargets();
    }

    renderVipStore();
    showToast(`👑 مبروك! تم تفعيل ${plan.name} بنجاح!`);
  };

  function renderVipStore() {
    const box = document.getElementById("vip-store-section");
    if (!box) return;
    const activeLvl = getActiveVip(myVipLevel, myVipExpire);
    let statusHtml = activeLvl > 0
      ? `<div style="font-size:11px;color:#00e676;margin-bottom:6px;">✅ عضويتك الحالية: <b>${VIP_PLANS[activeLvl].name}</b> (المتبقي: ${formatRemainingTime(myVipExpire)})</div>`
      : `<div style="font-size:11px;color:#aaa;margin-bottom:6px;">لا توجد عضوية VIP نشطة حالياً.</div>`;

    let cardsHtml = "";
    for (let lvl = 1; lvl <= 4; lvl++) {
      const p = VIP_PLANS[lvl];
      const basePrice = p[selectedDuration];
      let displayPrice = basePrice;
      let btnText = `شراء (${displayPrice} 🪙)`;

      if (activeLvl === lvl) {
        btnText = `تمديد (+${displayPrice} 🪙)`;
      } else if (activeLvl > 0 && activeLvl < lvl) {
        displayPrice = Math.max(50, basePrice - VIP_PLANS[activeLvl][selectedDuration]);
        btnText = `ترقية بالفرق (${displayPrice} 🪙)`;
      } else if (activeLvl > lvl) {
        btnText = "لديك أعلى";
      }

      cardsHtml += `
        <div class="vip-plan-card" style="border-color:${p.color};">
          <div style="font-size:20px;">${p.icon}</div>
          <div style="font-size:12px;font-weight:bold;color:${p.color};margin:2px 0;">${p.name}</div>
          <div style="font-size:10px;color:#bbb;">إطار مايك + شارة شات</div>
          <button class="vip-buy-btn" ${activeLvl > lvl ? "disabled style='opacity:0.4;'" : ""} onclick="buyOrUpgradeVip(${lvl})">${btnText}</button>
        </div>`;
    }

    box.innerHTML = `
      <div style="font-size:12px;color:#ffd700;font-weight:bold;">👑 متجر باقات VIP (إطارات + شارات):</div>
      ${statusHtml}
      <div class="vip-dur-tabs">
        <div class="vip-dur-btn ${selectedDuration === 'd3' ? 'active' : ''}" onclick="selectVipDuration('d3')">3 أيام</div>
        <div class="vip-dur-btn ${selectedDuration === 'd7' ? 'active' : ''}" onclick="selectVipDuration('d7')">أسبوع (7 أيام)</div>
        <div class="vip-dur-btn ${selectedDuration === 'd30' ? 'active' : ''}" onclick="selectVipDuration('d30')">شهر (30 يوم)</div>
      </div>
      <div class="vip-cards-grid">${cardsHtml}</div>
    `;
  }

  // Override toggleProfileModal to sync VIP data & render store
  const origToggleProfile = window.toggleProfileModal;
  window.toggleProfileModal = async function(show) {
    if (origToggleProfile) origToggleProfile(show);
    if (show && userId) {
      const u = (await fbGet("users/" + userId)) || {};
      myVipLevel = u.vip || 0;
      myVipExpire = u.vipExpire || 0;
      if (myVipLevel > 0 && getActiveVip(myVipLevel, myVipExpire) === 0) {
        myVipLevel = 0;
        await fbSet("users/" + userId + "/vip", 0);
      }
      renderVipStore();
    }
  };

  // Override renderSeatsAndTargets to apply VIP frames
  const origRenderSeats = window.renderSeatsAndTargets;
  window.renderSeatsAndTargets = function() {
    if (origRenderSeats) origRenderSeats();
    const circles = document.querySelectorAll("#mics-grid .mic-circle");
    for (let i = 1; i <= 8; i++) {
      const occ = seatsData["seat_" + i];
      if (occ && occ.vip && occ.vip >= 1 && occ.vip <= 4 && circles[i - 1]) {
        circles[i - 1].classList.add("vip-frame-" + occ.vip);
      }
    }
  };

  // Patch clickSeat & toggleMute so seat payload always carries active VIP level
  const origClickSeat = window.clickSeat;
  window.clickSeat = async function(seatNum) {
    await origClickSeat(seatNum);
    const activeLvl = getActiveVip(myVipLevel, myVipExpire);
    if (mySeat === seatNum && activeRoomId && activeLvl > 0) {
      seatsData["seat_" + seatNum].vip = activeLvl;
      renderSeatsAndTargets();
      await fbSet("rooms/" + activeRoomId + "/seats/seat_" + seatNum + "/vip", activeLvl);
    }
  };

  // Override sendChat & loadChat to include VIP badge
  window.sendChat = async function() {
    if (!activeRoomId) return;
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    const lvl = getLevelInfo(currentXP).lvl;
    const activeVip = getActiveVip(myVipLevel, myVipExpire);
    await fbPost("rooms/" + activeRoomId + "/chat", {
      uid: userId,
      uname: username,
      lvl: lvl,
      vip: activeVip,
      text: text,
      type: "normal",
      time: Date.now()
    });
    loadChat();
  };

  window.loadChat = async function() {
    if (!activeRoomId) return;
    const chatData = await fbGet("rooms/" + activeRoomId + "/chat");
    if (!chatData) return;
    const box = document.getElementById("chat-box");
    const msgs = Object.values(chatData).slice(-20);
    box.innerHTML = msgs.map(m => {
      if (m.type === "gift") return `<div class="chat-msg gift-log">${m.text}</div>`;
      const mLvl = m.lvl || 1;
      const bCls = "lvl-" + Math.min(6, mLvl);
      const vipBadge = (m.vip && m.vip >= 1 && m.vip <= 4)
        ? `<span class="vip-badge vip-b-${m.vip}">👑 VIP ${m.vip}</span>`
        : "";
      return `<div class="chat-msg">${vipBadge}<span class="lvl-badge ${bCls}">مستوى ${mLvl}</span><b style="color:#64b5f6;">${m.uname || m.uid}:</b> ${m.text}</div>`;
    }).join("");
    box.scrollTop = box.scrollHeight;
  };

  // Initial VIP load when user logs in
  setTimeout(async () => {
    if (userId) {
      const u = (await fbGet("users/" + userId)) || {};
      myVipLevel = u.vip || 0;
      myVipExpire = u.vipExpire || 0;
      if (myVipLevel > 0 && getActiveVip(myVipLevel, myVipExpire) === 0) {
        myVipLevel = 0;
        await fbSet("users/" + userId + "/vip", 0);
      }
    }
  }, 1500);
})();
