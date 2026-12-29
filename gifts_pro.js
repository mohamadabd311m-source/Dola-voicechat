(function(){
  const style = document.createElement("style");
  style.innerHTML = `
    .target-chip.all-chip {
      background: linear-gradient(45deg, #ff8f00, #ff0055);
      border-color: #ffd700;
      color: #fff;
      font-weight: bold;
    }
    .target-chip.all-chip.selected {
      box-shadow: 0 0 10px rgba(255, 215, 0, 0.8);
      transform: scale(1.04);
    }
    .seat-hearts {
      font-size: 9px;
      color: #ff80ab;
      background: rgba(255, 64, 129, 0.14);
      border: 1px solid rgba(255, 64, 129, 0.35);
      padding: 1px 6px;
      border-radius: 8px;
      margin-top: 2px;
      font-weight: bold;
    }
    .mic-circle.gift-hit {
      animation: micGiftPulse 0.6s ease-out;
    }
    @keyframes micGiftPulse {
      0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.9); }
      50% { transform: scale(1.16); box-shadow: 0 0 16px 4px rgba(255, 215, 0, 0.85); }
      100% { transform: scale(1); box-shadow: 0 0 10px rgba(0, 230, 118, 0.4); }
    }
    .pro-flying-gift {
      position: fixed;
      font-size: 32px;
      z-index: 9998;
      pointer-events: none;
      transition: left 0.65s cubic-bezier(0.22, 1, 0.36, 1), top 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s ease-out, opacity 0.25s ease-in;
      filter: drop-shadow(0 0 8px rgba(255, 215, 0, 0.85));
    }
    #dola-combo-btn {
      display: none;
      position: fixed;
      bottom: 118px;
      left: 16px;
      width: 68px;
      height: 68px;
      border-radius: 50%;
      background: radial-gradient(circle at top, #ffd700, #ff6f00, #d50000);
      border: 3px solid #fff;
      color: #fff;
      z-index: 9990;
      box-shadow: 0 0 20px rgba(255, 145, 0, 0.9);
      cursor: pointer;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      user-select: none;
      animation: comboPop 0.25s ease-out;
    }
    #dola-combo-btn:active {
      transform: scale(0.9);
    }
    @keyframes comboPop {
      0% { transform: scale(0.4); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }
    #combo-count-text {
      font-size: 16px;
      font-weight: bold;
      line-height: 1.1;
      text-shadow: 0 1px 3px rgba(0,0,0,0.7);
    }
    #combo-timer-text {
      font-size: 9px;
      color: #fff8e1;
      margin-top: 2px;
    }
    #combo-float-banner {
      display: none;
      position: fixed;
      top: 135px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(90deg, rgba(156,39,176,0.92), rgba(255,0,85,0.92));
      border: 1.5px solid #ffd700;
      color: #fff;
      padding: 4px 14px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      z-index: 9991;
      pointer-events: none;
      box-shadow: 0 4px 15px rgba(0,0,0,0.5);
    }
  `;
  document.head.appendChild(style);

  // Inject Combo Button and Banner
  const comboBtn = document.createElement("div");
  comboBtn.id = "dola-combo-btn";
  comboBtn.innerHTML = `<div id="combo-icon-top" style="font-size:16px;">🌹</div><div id="combo-count-text">x1</div><div id="combo-timer-text">4.0s</div>`;
  document.body.appendChild(comboBtn);

  const comboBanner = document.createElement("div");
  comboBanner.id = "combo-float-banner";
  document.body.appendChild(comboBanner);

  let comboState = {
    active: false,
    giftName: "",
    icon: "",
    price: 0,
    target: null,
    count: 0,
    timeLeft: 0,
    timerId: null
  };

  let lastProFlightTime = 0;

  function getSeatCenter(seatNum) {
    const seats = document.querySelectorAll("#mics-grid .mic-seat");
    const el = seats[seatNum - 1];
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2 - 16,
      y: rect.top + 10,
      circle: el.querySelector(".mic-circle")
    };
  }

  function getDefaultOrigin() {
    const panel = document.querySelector(".gifts-panel");
    if (panel) {
      const rect = panel.getBoundingClientRect();
      return { x: rect.left + rect.width / 2 - 16, y: rect.top };
    }
    return { x: window.innerWidth / 2 - 16, y: window.innerHeight - 120 };
  }

  function animateGiftTrajectory(icon, fromSeat, toSeats) {
    const startPos = (fromSeat && getSeatCenter(fromSeat)) || getDefaultOrigin();
    toSeats.forEach((sNum, idx) => {
      setTimeout(() => {
        const dest = getSeatCenter(sNum);
        if (!dest) return;
        const fly = document.createElement("div");
        fly.className = "pro-flying-gift";
        fly.innerText = icon;
        fly.style.left = startPos.x + "px";
        fly.style.top = startPos.y + "px";
        fly.style.transform = "scale(0.6)";
        fly.style.opacity = "1";
        document.body.appendChild(fly);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            fly.style.left = dest.x + "px";
            fly.style.top = dest.y + "px";
            fly.style.transform = "scale(1.15)";
          });
        });

        setTimeout(() => {
          if (dest.circle) {
            dest.circle.classList.remove("gift-hit");
            void dest.circle.offsetWidth;
            dest.circle.classList.add("gift-hit");
          }
          fly.style.opacity = "0";
          fly.style.transform = "scale(1.35)";
        }, 650);

        setTimeout(() => fly.remove(), 950);
      }, idx * 90);
    });
  }

  function showComboBanner(senderName, icon, count) {
    comboBanner.innerHTML = `${icon} <b>${senderName}</b> أرسل كومبو <span style="color:#ffd700;">x${count}</span>!`;
    comboBanner.style.display = "block";
    clearTimeout(window._comboBannerHide);
    window._comboBannerHide = setTimeout(() => {
      comboBanner.style.display = "none";
    }, 2500);
  }

  function startOrUpdateCombo(giftName, icon, price, target) {
    if (comboState.active && comboState.giftName === giftName && comboState.target === target) {
      comboState.count += 1;
    } else {
      comboState.active = true;
      comboState.giftName = giftName;
      comboState.icon = icon;
      comboState.price = price;
      comboState.target = target;
      comboState.count = 1;
    }
    comboState.timeLeft = 40; // 4.0 seconds (in 0.1s ticks)
    document.getElementById("combo-icon-top").innerText = icon;
    document.getElementById("combo-count-text").innerText = "x" + comboState.count;
    document.getElementById("combo-timer-text").innerText = "4.0s";
    comboBtn.style.display = "flex";

    if (comboState.timerId) clearInterval(comboState.timerId);
    comboState.timerId = setInterval(() => {
      comboState.timeLeft -= 1;
      if (comboState.timeLeft <= 0) {
        clearInterval(comboState.timerId);
        comboState.active = false;
        comboState.count = 0;
        comboBtn.style.display = "none";
      } else {
        document.getElementById("combo-timer-text").innerText = (comboState.timeLeft / 10).toFixed(1) + "s";
      }
    }, 100);
  }

  comboBtn.onclick = function() {
    if (!comboState.active) return;
    window.sendGift(comboState.giftName, comboState.icon, comboState.price, true);
  };

  // Override renderSeatsAndTargets to inject "ALL" chip and Seat Hearts counter
  const origRender = window.renderSeatsAndTargets;
  if (typeof origRender === "function") {
    window.renderSeatsAndTargets = function() {
      origRender.apply(this, arguments);

      // 1. Add Hearts counter under each occupied seat
      const seatDivs = document.querySelectorAll("#mics-grid .mic-seat");
      for (let i = 1; i <= 8; i++) {
        const occ = window.seatsData && window.seatsData["seat_" + i];
        const sDiv = seatDivs[i - 1];
        if (occ && occ.uid && sDiv) {
          let hBadge = sDiv.querySelector(".seat-hearts");
          if (!hBadge) {
            hBadge = document.createElement("div");
            hBadge.className = "seat-hearts";
            sDiv.appendChild(hBadge);
          }
          hBadge.innerText = "❤️ " + (occ.hearts || 0);
        }
      }

      // 2. Add "ALL (طش)" chip in target-row when there is at least 1 occupied mic
      const targetRow = document.getElementById("target-row");
      if (!targetRow) return;
      const occupiedSeats = [];
      for (let i = 1; i <= 8; i++) {
        if (window.seatsData && window.seatsData["seat_" + i] && window.seatsData["seat_" + i].uid) {
          occupiedSeats.push(window.seatsData["seat_" + i]);
        }
      }
      if (occupiedSeats.length > 0) {
        const isAllSelected = (window.selectedTarget === "ALL");
        if (isAllSelected) {
          targetRow.querySelectorAll(".target-chip").forEach(c => c.classList.remove("selected"));
        }
        const labelSpan = targetRow.querySelector("span");
        if (labelSpan && !targetRow.querySelector(".all-chip")) {
          const allChip = document.createElement("div");
          allChip.className = "target-chip all-chip" + (isAllSelected ? " selected" : "");
          allChip.innerText = "🌟 الكل (" + occupiedSeats.length + ")";
          allChip.onclick = () => window.selectTarget("ALL");
          labelSpan.insertAdjacentElement("afterend", allChip);
        }
      }
    };
  }

  // Override sendGift to support ALL target, seat-to-seat trajectory, hearts, and combo
  window.sendGift = async function(giftName, icon, price, fromCombo) {
    if (!window.activeRoomId) return;
    if (!window.selectedTarget) {
      if (typeof showToast === "function") showToast("⚠️ اصعد على مايك أولاً أو اختر شخصاً على المايك لإرسال الهدية!");
      return;
    }

    // Gather target seats
    let targets = [];
    for (let i = 1; i <= 8; i++) {
      const occ = window.seatsData && window.seatsData["seat_" + i];
      if (occ && occ.uid) {
        if (window.selectedTarget === "ALL" || occ.uid === window.selectedTarget) {
          targets.push({ seat: i, uid: occ.uid, uname: occ.uname || occ.uid, hearts: occ.hearts || 0 });
        }
      }
    }

    if (targets.length === 0) {
      if (typeof showToast === "function") showToast("⚠️ الشخص المختار غادر المايك!");
      return;
    }

    const totalCost = price * targets.length;
    if (window.currentCoins < totalCost) {
      alert(`رصيدك لا يكفي! التكلفة الإجمالية (${totalCost} 🪙) لعدد (${targets.length}) على المايك.`);
      return;
    }

    let newBalance = window.currentCoins - totalCost;
    const receiverSharePerPerson = Math.floor(price * 0.50);
    const totalReceiverShare = receiverSharePerPerson * targets.length;
    const jackpotShare = Math.floor(totalCost * 0.35);
    const adminShare = totalCost - totalReceiverShare - jackpotShare;

    // Distribute coins and hearts to each target
    for (const t of targets) {
      if (t.uid === window.userId) {
        newBalance += receiverSharePerPerson;
      } else {
        const tCoins = (await fbGet("users/" + t.uid + "/coins")) || 0;
        await fbSet("users/" + t.uid + "/coins", tCoins + receiverSharePerPerson);
      }
      const updatedHearts = (t.hearts || 0) + price;
      if (window.seatsData["seat_" + t.seat]) {
        window.seatsData["seat_" + t.seat].hearts = updatedHearts;
      }
      await fbSet("rooms/" + window.activeRoomId + "/seats/seat_" + t.seat + "/hearts", updatedHearts);
    }

    // Luck multiplier calculation on totalCost
    const chance = Math.floor(Math.random() * 1000) + 1;
    let multiplier = 0;
    if (chance === 1000) multiplier = 1000;
    else if (chance >= 985) multiplier = 100;
    else if (chance >= 700) multiplier = 2;

    const winAmount = totalCost * multiplier;
    newBalance += winAmount;

    const oldLvl = getLevelInfo(window.currentXP).lvl;
    window.currentXP += totalCost;
    const newLvl = getLevelInfo(window.currentXP).lvl;

    updateCoinsUI(newBalance);
    updateProfileUI();
    renderSeatsAndTargets();

    await fbSet("users/" + window.userId + "/coins", newBalance);
    await fbSet("users/" + window.userId + "/xp", window.currentXP);
    await updateSystemPool(jackpotShare, adminShare, winAmount);

    // Update Combo state
    startOrUpdateCombo(giftName, icon, price, window.selectedTarget);
    const currentComboCount = comboState.count;

    // Play sound if available
    if (typeof window.playDolaSound === "function") {
      window.playDolaSound(multiplier > 0 ? "win" : "gift");
    }

    // Trajectory animation locally + broadcast to room
    const targetSeatNums = targets.map(t => t.seat);
    const flightPayload = {
      icon: icon,
      fromSeat: window.mySeat || 0,
      toSeats: targetSeatNums,
      sender: window.username,
      combo: currentComboCount,
      time: Date.now()
    };
    lastProFlightTime = flightPayload.time;
    animateGiftTrajectory(flightPayload.icon, flightPayload.fromSeat, flightPayload.toSeats);
    if (currentComboCount >= 2) showComboBanner(window.username, icon, currentComboCount);

    await fbSet("rooms/" + window.activeRoomId + "/pro_gift_flight", flightPayload);

    // Chat log
    const targetLabel = (window.selectedTarget === "ALL")
      ? `الجميع على المايك (${targets.length} أشخاص)`
      : `(${targets[0].uname})`;
    const comboTag = currentComboCount > 1 ? ` [كومبو x${currentComboCount} 🔥]` : "";
    await fbPost("rooms/" + window.activeRoomId + "/chat", {
      type: "gift",
      text: `${icon} قام (${window.username}) بإهداء ${giftName} إلى ${targetLabel}${comboTag}`,
      time: Date.now()
    });
    loadChat();

    if (newLvl > oldLvl) {
      showToast(`🎊 مبروك! ارتفع مستواك إلى (مستوى ${newLvl})!`);
    } else if (multiplier > 0) {
      showToast(`🎉 كفو! أرسلت ${giftName} وربحت ${multiplier}x (${winAmount} كوينز)!`);
      if (multiplier >= 100) {
        await triggerGlobalBanner(`🔥 أسطورة! اللاعب (${window.username}) طش ${giftName} وشال شريط ${multiplier}x بـ (${winAmount} كوينز) في ${window.activeRoomName}! 🔥`);
      }
    }
  };

  // Sync incoming gift trajectories for other users in the room
  setInterval(async () => {
    try {
      if (!window.activeRoomId) return;
      const flight = await fbGet("rooms/" + window.activeRoomId + "/pro_gift_flight");
      if (flight && flight.time && flight.time !== lastProFlightTime && (Date.now() - flight.time < 4500)) {
        lastProFlightTime = flight.time;
        animateGiftTrajectory(flight.icon, flight.fromSeat, flight.toSeats || []);
        if (flight.combo >= 2) showComboBanner(flight.sender || "لاعب", flight.icon, flight.combo);
      }
    } catch (e) {}
  }, 1500);
})();
