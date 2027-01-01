// Dola VoiceChat - Games Module (Crash, Mines, Plinko + Rapid-Tap Lock & Keyboard-Safe Bet Modal v4)
(function(){
  let gameWinRate = 75;
  let gamesEnabled = true;
  let activeNewGame = "crash";
  let gBet = 10;

  let crashRunning = false, crashMult = 1.00, crashPoint = 1.00, crashInterval = null, crashBetPlaced = 0, crashClickLock = false;
  let minesRunning = false, minesBombsCount = 3, minesGrid = [], minesRevealed = [], minesMult = 1.00, minesBetPlaced = 0, minesClickLock = false;
  let plinkoDropping = false;

  const style = document.createElement("style");
  style.innerHTML =
    '.new-games-tabs{display:flex;gap:6px;margin-bottom:10px}'+
    '.ng-tab{flex:1;padding:8px 4px;background:#252542;border:1px solid #3e3e66;color:#ccc;border-radius:10px;font-size:12px;cursor:pointer;text-align:center;font-weight:bold}'+
    '.ng-tab.active{background:linear-gradient(90deg,#ff8c00,#ff0055);color:#fff;border-color:#ff8c00}'+
    '.ng-bet-row{display:flex;justify-content:center;gap:5px;margin-bottom:10px;align-items:center;font-size:11px;flex-wrap:wrap}'+
    '.ng-bet-chip{background:#2a2a4a;border:1px solid #555;color:#ffd700;padding:4px 9px;border-radius:10px;cursor:pointer;font-weight:bold}'+
    '.ng-bet-chip.selected{background:#ffd700;color:#000}'+
    '.ng-stage{background:#121222;border:1px solid #2e2e4d;border-radius:15px;padding:12px;text-align:center;min-height:175px;display:flex;flex-direction:column;justify-content:center;align-items:center;position:relative}'+
    '.crash-sky{width:100%;height:110px;background:radial-gradient(circle at bottom,#1b2845,#0d0d1a);border-radius:12px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;margin-bottom:8px;border:1px solid #2c3e50}'+
    '.crash-mult-text{font-size:32px;font-weight:bold;color:#00e676;z-index:2;text-shadow:0 0 12px rgba(0,230,118,0.6)}'+
    '.crash-rocket{position:absolute;bottom:10px;left:15px;font-size:28px;will-change:transform}'+
    '.mines-board{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;width:100%;max-width:240px;margin:8px auto}'+
    '.mine-cell{aspect-ratio:1;background:#252542;border:1px solid #4a4a7a;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer;user-select:none;transition:0.12s}'+
    '.mine-cell:active{transform:scale(0.92)}'+
    '.mine-cell.safe{background:#1b3b2b;border-color:#00e676}'+
    '.mine-cell.bomb{background:#4a1515;border-color:#ff5252}'+
    '.plinko-slots{display:flex;gap:3px;width:100%;justify-content:center;margin-top:8px}'+
    '.plinko-slot{flex:1;padding:5px 2px;border-radius:6px;font-size:10px;font-weight:bold;color:#fff;text-align:center}'+
    '#games-maintenance-overlay{display:none;background:#1c1426;border:1.5px solid #ff5252;border-radius:14px;padding:24px 14px;text-align:center;margin:8px 0}'+
    '#ng-custom-bet-modal{display:none;position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:2147483647;align-items:center;justify-content:center;padding:16px;direction:rtl}'+
    '#ng-custom-bet-modal.open{display:flex}'+
    '.ng-cb-box{width:100%;max-width:300px;background:#181832;border:1.5px solid #ffd700;border-radius:16px;padding:16px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,0.95)}'+
    '.ng-cb-inp{width:100%;box-sizing:border-box;background:#0e0e1e;border:1.5px solid #ffd700;color:#fff;padding:10px;border-radius:11px;font-size:16px;font-weight:bold;text-align:center;margin:10px 0;outline:none}';
  document.head.appendChild(style);

  const customBetModal = document.createElement("div");
  customBetModal.id = "ng-custom-bet-modal";
  customBetModal.innerHTML =
    '<div class="ng-cb-box">'+
      '<div style="font-size:15px;font-weight:bold;color:#ffd700;">✏️ تحديد مبلغ الرهان</div>'+
      '<div style="font-size:11px;color:#bbb;margin-top:3px;">اكتب المبلغ الذي تريد المراهنة به:</div>'+
      '<input type="number" inputmode="numeric" id="ng-cb-input" class="ng-cb-inp" placeholder="مثال: 25" onkeydown="if(event.key===\'Enter\') submitCustomNewBetModal()">'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">'+
        '<button type="button" class="play-btn" style="margin:0;padding:8px;" onclick="submitCustomNewBetModal()">✅ اعتماد</button>'+
        '<button type="button" class="play-btn" style="margin:0;padding:8px;background:#d32f2f;" onclick="closeCustomNewBetModal()">إلغاء</button>'+
      '</div>'+
    '</div>';
  document.body.appendChild(customBetModal);

  window.closeCustomNewBetModal = function(){
    const inp = document.getElementById("ng-cb-input");
    if(inp) inp.blur();
    if(document.activeElement) document.activeElement.blur();
    setTimeout(()=>{ customBetModal.classList.remove("open"); }, 40);
  };

  window.promptCustomNewBet = function(){
    if(crashRunning || minesRunning || plinkoDropping) return;
    const inp = document.getElementById("ng-cb-input");
    if(inp) inp.value = String(gBet);
    customBetModal.classList.add("open");
    setTimeout(()=>{ if(inp){ inp.focus(); inp.select(); } }, 70);
  };

  window.submitCustomNewBetModal = function(){
    const inp = document.getElementById("ng-cb-input");
    const val = Math.floor(Number(inp ? inp.value : 0));
    if(!val || isNaN(val) || val < 1){
      alert("⚠️ يرجى كتابة رقم صحيح أكبر من 0!");
      return;
    }
    if(typeof currentCoins === "number" && val > currentCoins){
      alert("❌ مبلغ الرهان أكبر من رصيدك الحالي (" + currentCoins.toLocaleString() + " 🪙)!");
      return;
    }
    window.closeCustomNewBetModal();
    window.selectNewBet(val);
  };

  function syncIndependentGamesPool(poolDelta, profitDelta, payoutDelta) {
    if (typeof fbGet !== "function" || typeof fbSet !== "function") return;
    fbGet("admin").then(admRaw=>{
      const adm = admRaw || {};
      let curPool = typeof adm.gamesPool === "number" ? adm.gamesPool : 5000;
      let curProfit = typeof adm.gamesProfit === "number" ? adm.gamesProfit : 0;
      curPool = Math.max(0, curPool + (poolDelta || 0) - (payoutDelta || 0));
      curProfit = Math.max(0, curProfit + (profitDelta || 0));
      fbSet("admin/gamesPool", curPool).catch(()=>{});
      fbSet("admin/gamesProfit", curProfit).catch(()=>{});
    }).catch(()=>{});
  }

  function applyGamesMaintenanceUI() {
    const maint = document.getElementById("games-maintenance-overlay");
    const activeBody = document.getElementById("games-active-wrapper");
    if (!maint || !activeBody) return;
    maint.style.display = gamesEnabled ? "none" : "block";
    activeBody.style.display = gamesEnabled ? "block" : "none";
  }

  async function syncGamesSettings() {
    if(window.isPlayingGame) return;
    try {
      if (typeof fbGet === "function") {
        const adm = (await fbGet("admin")) || {};
        gamesEnabled = adm.gamesEnabled !== false;
        applyGamesMaintenanceUI();
        const rate = typeof adm.gamesRtp === "number" ? adm.gamesRtp : (typeof adm.rtp === "number" ? adm.rtp : 75);
        if (rate >= 10 && rate <= 120) gameWinRate = rate;
      }
    } catch (e) {}
  }

  function initNewGamesUI(){
    const modal = document.getElementById("games-modal");
    if(!modal) return;
    const fmtBal = (typeof currentCoins !== "undefined") ? Math.floor(currentCoins).toLocaleString() : "0";
    modal.innerHTML =
      '<div class="modal-header">'+
        '<div style="display:flex;align-items:center;gap:6px;">'+
          '<span style="font-weight:bold;color:#ffd700;font-size:13px;">🎮 صالة الألعاب (رصيدك: <span id="modal-coins">'+fmtBal+'</span> 🪙)</span>'+
        '</div>'+
        '<button onclick="toggleGamesModal(false)" style="background:#d32f2f;color:#fff;border:none;border-radius:10px;padding:4px 10px;cursor:pointer;font-size:11px;">إغلاق ✖</button>'+
      '</div>'+
      '<div id="games-maintenance-overlay">'+
        '<div style="font-size:32px;margin-bottom:8px;">🛠️</div>'+
        '<div style="font-size:14px;font-weight:bold;color:#ff8a80;margin-bottom:4px;">صالة الألعاب مغلقة مؤقتاً للصيانة</div>'+
        '<div style="font-size:11px;color:#bbb;">يرجى المحاولة لاحقاً، يمكنك الاستمتاع بالبث والهدايا داخل الغرف!</div>'+
      '</div>'+
      '<div id="games-active-wrapper">'+
        '<div class="new-games-tabs">'+
          '<div class="ng-tab active" id="ng-tab-crash" onclick="switchNewGame(\'crash\')">🚀 الصاروخ</div>'+
          '<div class="ng-tab" id="ng-tab-mines" onclick="switchNewGame(\'mines\')">💣 المناجم</div>'+
          '<div class="ng-tab" id="ng-tab-plinko" onclick="switchNewGame(\'plinko\')">⚪ بلينكو</div>'+
        '</div>'+
        '<div class="ng-bet-row">'+
          '<span>الرهان:</span>'+
          '<div class="ng-bet-chip selected" id="ng-bet-10" onclick="selectNewBet(10)">10 🪙</div>'+
          '<div class="ng-bet-chip" id="ng-bet-50" onclick="selectNewBet(50)">50 🪙</div>'+
          '<div class="ng-bet-chip" id="ng-bet-100" onclick="selectNewBet(100)">100 🪙</div>'+
          '<div class="ng-bet-chip" id="ng-bet-500" onclick="selectNewBet(500)">500 🪙</div>'+
          '<div class="ng-bet-chip" id="ng-bet-custom" onclick="promptCustomNewBet()" title="اكتب مبلغ الرهان">✏️</div>'+
        '</div>'+
        '<div class="ng-stage" id="ng-stage-crash">'+
          '<div class="crash-sky"><div class="crash-mult-text" id="crash-mult-display">1.00x</div><div class="crash-rocket" id="crash-rocket-icon">🚀</div></div>'+
          '<div id="crash-status" style="font-size:11px;color:#ccc;margin-bottom:8px;">اسحب أرباحك قبل انفجار الصاروخ!</div>'+
          '<button class="play-btn" id="crash-action-btn" onclick="handleCrashAction()">🚀 ابدأ الرهان (10 🪙)</button>'+
        '</div>'+
        '<div class="ng-stage" id="ng-stage-mines" style="display:none;">'+
          '<div style="display:flex;justify-content:space-between;width:100%;font-size:11px;margin-bottom:4px;">'+
            '<span>عدد القنابل: <select id="mines-bombs-select" style="background:#252542;color:#ffd700;border:1px solid #555;border-radius:6px;padding:2px 6px;"><option value="3">3 قنابل</option><option value="5">5 قنابل</option><option value="10">10 قنابل</option></select></span>'+
            '<span style="color:#00e676;font-weight:bold;">المضاعف: <span id="mines-mult-display">1.00x</span></span>'+
          '</div>'+
          '<div class="mines-board" id="mines-board"></div>'+
          '<div id="mines-status" style="font-size:11px;color:#ccc;margin-bottom:6px;">اختر عدد القنابل واضغط ابدأ اللعب</div>'+
          '<button class="play-btn" id="mines-action-btn" onclick="handleMinesAction()">💣 ابدأ اللعب (10 🪙)</button>'+
        '</div>'+
        '<div class="ng-stage" id="ng-stage-plinko" style="display:none;">'+
          '<canvas id="plinko-canvas" width="260" height="145" style="background:#0d0d1a;border-radius:10px;border:1px solid #2e2e4d;"></canvas>'+
          '<div class="plinko-slots">'+
            '<div class="plinko-slot" style="background:#d32f2f;">5x</div>'+
            '<div class="plinko-slot" style="background:#f57c00;">1.8x</div>'+
            '<div class="plinko-slot" style="background:#388e3c;">1.1x</div>'+
            '<div class="plinko-slot" style="background:#455a64;">0.3x</div>'+
            '<div class="plinko-slot" style="background:#388e3c;">1.1x</div>'+
            '<div class="plinko-slot" style="background:#f57c00;">1.8x</div>'+
            '<div class="plinko-slot" style="background:#d32f2f;">5x</div>'+
          '</div>'+
          '<div id="plinko-status" style="font-size:11px;color:#ccc;margin:6px 0;">أسقط الكرة واربح حتى 5x!</div>'+
          '<button class="play-btn" id="plinko-btn" onclick="playPlinko()">⚪ إسقاط كرة (10 🪙)</button>'+
        '</div>'+
      '</div>';
    renderEmptyMinesBoard();
    drawPlinkoBoard(null, null);
    applyGamesMaintenanceUI();
  }

  window.switchNewGame = function(name){
    if(crashRunning || minesRunning || plinkoDropping){
      if(typeof showToast === "function") showToast("⚠️ أكمل الجولة الحالية أولاً!");
      return;
    }
    activeNewGame = name;
    ["crash","mines","plinko"].forEach(g=>{
      document.getElementById("ng-tab-"+g).className = (g===name) ? "ng-tab active" : "ng-tab";
      document.getElementById("ng-stage-"+g).style.display = (g===name) ? "flex" : "none";
    });
  };

  window.selectNewBet = function(amt){
    if(crashRunning || minesRunning || plinkoDropping) return;
    gBet = amt;
    const presets = [10,50,100,500];
    presets.forEach(b=>{
      const el = document.getElementById("ng-bet-"+b);
      if(el) el.className = (b===amt) ? "ng-bet-chip selected" : "ng-bet-chip";
    });
    const customChip = document.getElementById("ng-bet-custom");
    if(customChip){
      if(presets.includes(amt)){
        customChip.className = "ng-bet-chip";
        customChip.innerText = "✏️";
      }else{
        customChip.className = "ng-bet-chip selected";
        customChip.innerText = "✏️ " + amt.toLocaleString() + " 🪙";
      }
    }
    const fmt = gBet.toLocaleString();
    document.getElementById("crash-action-btn").innerText = "🚀 ابدأ الرهان (" + fmt + " 🪙)";
    document.getElementById("mines-action-btn").innerText = "💣 ابدأ اللعب (" + fmt + " 🪙)";
    document.getElementById("plinko-btn").innerText = "⚪ إسقاط كرة (" + fmt + " 🪙)";
  };

  function computeCrashPoint(){
    const factor = Math.min(1.1, gameWinRate / 100);
    const r = Math.random();
    const instantCrashProb = Math.max(0.04, 0.35 * (1 - factor));
    if(r < instantCrashProb) return 1.00;
    const raw = (0.95 * factor) / (1 - Math.random() * 0.92);
    return Math.min(25.0, Math.max(1.03, parseFloat(raw.toFixed(2))));
  }

  window.handleCrashAction = function(){
    if(crashClickLock) return;
    if(!gamesEnabled){ alert("🛠️ صالة الألعاب مغلقة حالياً للصيانة!"); return; }

    crashClickLock = true;
    setTimeout(()=>{ crashClickLock = false; }, 220);

    if(!crashRunning){
      if(typeof currentCoins === "undefined" || currentCoins < gBet){ alert("رصيدك لا يكفي للرهان!"); return; }
      clearInterval(crashInterval);
      crashRunning = true;
      window.isPlayingGame = true;
      crashBetPlaced = gBet;
      const newBal = currentCoins - crashBetPlaced;
      updateCoinsUI(newBal);
      fbSet("users/"+userId+"/coins", newBal).catch(()=>{});
      syncIndependentGamesPool(Math.floor(crashBetPlaced*0.8), Math.floor(crashBetPlaced*0.2), 0);

      crashMult = 1.00;
      crashPoint = computeCrashPoint();
      const disp = document.getElementById("crash-mult-display");
      const rocket = document.getElementById("crash-rocket-icon");
      const btn = document.getElementById("crash-action-btn");
      const status = document.getElementById("crash-status");

      disp.style.color = "#00e676";
      disp.innerText = "1.00x";
      rocket.innerText = "🚀";
      rocket.style.transform = "translate3d(0px, 0px, 0)";
      status.innerText = "الصاروخ ينطلق... اضغط سحب قبل الانفجار!";
      btn.style.background = "linear-gradient(90deg,#ffd700,#ff8c00)";
      btn.style.color = "#000";
      btn.innerText = "💰 سحب (" + crashBetPlaced.toLocaleString() + " 🪙)";

      let step = 0;
      crashInterval = setInterval(()=>{
        if(!crashRunning){ clearInterval(crashInterval); return; }
        step++;
        const inc = crashMult < 1.5 ? 0.02 : (crashMult < 3 ? 0.04 : 0.08);
        crashMult = parseFloat((crashMult + inc).toFixed(2));
        disp.innerText = crashMult.toFixed(2) + "x";
        const moveX = Math.min(210, step * 4);
        const moveY = Math.min(65, step * 1.3);
        rocket.style.transform = "translate3d(" + moveX + "px, -" + moveY + "px, 0)";
        const potentialWin = Math.floor(crashBetPlaced * crashMult);
        btn.innerText = "💰 سحب الأرباح (" + potentialWin.toLocaleString() + " 🪙)";

        if(crashMult >= crashPoint){
          clearInterval(crashInterval);
          crashRunning = false;
          window.isPlayingGame = false;
          disp.style.color = "#ff5252";
          disp.innerText = "💥 " + crashPoint.toFixed(2) + "x";
          rocket.innerText = "💥";
          status.innerHTML = '<span style="color:#ff5252;">انفجر الصاروخ عند ' + crashPoint.toFixed(2) + 'x! حظ أوفر.</span>';
          btn.style.background = "linear-gradient(90deg,#00c853,#009624)";
          btn.style.color = "#fff";
          btn.innerText = "🚀 ابدأ الرهان (" + gBet.toLocaleString() + " 🪙)";
        }
      }, 135);
    } else {
      clearInterval(crashInterval);
      crashRunning = false;
      window.isPlayingGame = false;
      const winAmt = Math.floor(crashBetPlaced * crashMult);
      const newBal = currentCoins + winAmt;
      updateCoinsUI(newBal);
      fbSet("users/"+userId+"/coins", newBal).catch(()=>{});
      syncIndependentGamesPool(0, 0, winAmt);
      if(typeof playSoundEffect === "function") playSoundEffect("win", winAmt >= 500);

      const disp = document.getElementById("crash-mult-display");
      const btn = document.getElementById("crash-action-btn");
      const status = document.getElementById("crash-status");
      disp.style.color = "#ffd700";
      status.innerHTML = '<span style="color:#00e676;font-weight:bold;">🎉 كفو! سحبت عند ' + crashMult.toFixed(2) + 'x وربحت ' + winAmt.toLocaleString() + ' كوينز!</span>';
      btn.style.background = "linear-gradient(90deg,#00c853,#009624)";
      btn.style.color = "#fff";
      btn.innerText = "🚀 ابدأ الرهان (" + gBet.toLocaleString() + " 🪙)";

      if(winAmt >= 500 && typeof triggerGlobalBanner === "function"){
        triggerGlobalBanner("🚀 طيار محترف! (" + username + ") سحب الصاروخ عند " + crashMult.toFixed(2) + "x وربح " + winAmt.toLocaleString() + " كوينز!").catch(()=>{});
      }
    }
  };

  function renderEmptyMinesBoard(){
    const board = document.getElementById("mines-board");
    if(!board) return;
    let html = "";
    for(let i=0;i<25;i++) html += '<div class="mine-cell" onclick="clickMineCell('+i+')">❓</div>';
    board.innerHTML = html;
  }

  function calcMinesMultiplier(gemsFound, bombs){
    const baseStep = bombs === 3 ? 0.11 : (bombs === 5 ? 0.20 : 0.48);
    let m = 1.0;
    for(let i=0;i<gemsFound;i++) m += baseStep * (1 + i * 0.14);
    return parseFloat(m.toFixed(2));
  }

  window.handleMinesAction = function(){
    if(minesClickLock) return;
    if(!gamesEnabled){ alert("🛠️ صالة الألعاب مغلقة حالياً للصيانة!"); return; }

    minesClickLock = true;
    setTimeout(()=>{ minesClickLock = false; }, 220);

    if(!minesRunning){
      if(typeof currentCoins === "undefined" || currentCoins < gBet){ alert("رصيدك لا يكفي للرهان!"); return; }
      minesRunning = true;
      window.isPlayingGame = true;
      minesBetPlaced = gBet;
      minesBombsCount = parseInt(document.getElementById("mines-bombs-select").value) || 3;
      const newBal = currentCoins - minesBetPlaced;
      updateCoinsUI(newBal);
      fbSet("users/"+userId+"/coins", newBal).catch(()=>{});
      syncIndependentGamesPool(Math.floor(minesBetPlaced*0.8), Math.floor(minesBetPlaced*0.2), 0);

      minesGrid = Array(25).fill("gem");
      let placed = 0;
      while(placed < minesBombsCount){
        const idx = Math.floor(Math.random()*25);
        if(minesGrid[idx] !== "bomb"){ minesGrid[idx] = "bomb"; placed++; }
      }
      minesRevealed = Array(25).fill(false);
      minesMult = 1.00;
      document.getElementById("mines-mult-display").innerText = "1.00x";
      document.getElementById("mines-status").innerText = "افتح المربعات بحذر وابحث عن الجواهر 💎!";
      const btn = document.getElementById("mines-action-btn");
      btn.style.background = "linear-gradient(90deg,#ffd700,#ff8c00)";
      btn.style.color = "#000";
      btn.innerText = "💰 سحب (" + minesBetPlaced.toLocaleString() + " 🪙)";
      renderEmptyMinesBoard();
    } else {
      const gemsCount = minesRevealed.filter(Boolean).length;
      if(gemsCount === 0){
        if(typeof showToast === "function") showToast("⚠️ افتح مربعاً واحداً على الأقل قبل السحب!");
        return;
      }
      minesRunning = false;
      window.isPlayingGame = false;
      const winAmt = Math.floor(minesBetPlaced * minesMult);
      const newBal = currentCoins + winAmt;
      updateCoinsUI(newBal);
      fbSet("users/"+userId+"/coins", newBal).catch(()=>{});
      syncIndependentGamesPool(0, 0, winAmt);
      if(typeof playSoundEffect === "function") playSoundEffect("win", winAmt >= 500);

      revealAllMines();
      document.getElementById("mines-status").innerHTML = '<span style="color:#00e676;font-weight:bold;">💎 مبروك! سحبت ' + winAmt.toLocaleString() + ' كوينز (' + minesMult + 'x)!</span>';
      const btn = document.getElementById("mines-action-btn");
      btn.style.background = "linear-gradient(90deg,#00c853,#009624)";
      btn.style.color = "#fff";
      btn.innerText = "💣 ابدأ اللعب (" + gBet.toLocaleString() + " 🪙)";

      if(winAmt >= 500 && typeof triggerGlobalBanner === "function"){
        triggerGlobalBanner("💎 صائد الألماس! (" + username + ") ربح " + winAmt.toLocaleString() + " كوينز في لعبة المناجم!").catch(()=>{});
      }
    }
  };

  window.clickMineCell = function(idx){
    if(!minesRunning || minesRevealed[idx]) return;
    const houseBias = Math.max(0, (80 - gameWinRate) / 140);
    if(minesGrid[idx] === "gem" && Math.random() < houseBias){
      const hiddenBombIdx = minesGrid.findIndex((v, i) => v === "bomb" && !minesRevealed[i]);
      if(hiddenBombIdx !== -1){ minesGrid[hiddenBombIdx] = "gem"; minesGrid[idx] = "bomb"; }
    }
    minesRevealed[idx] = true;
    const cells = document.querySelectorAll("#mines-board .mine-cell");
    if(minesGrid[idx] === "bomb"){
      minesRunning = false;
      window.isPlayingGame = false;
      revealAllMines();
      document.getElementById("mines-status").innerHTML = '<span style="color:#ff5252;">💥 بوم! دست على قنبلة وخسرت الرهان.</span>';
      const btn = document.getElementById("mines-action-btn");
      btn.style.background = "linear-gradient(90deg,#00c853,#009624)";
      btn.style.color = "#fff";
      btn.innerText = "💣 ابدأ اللعب (" + gBet.toLocaleString() + " 🪙)";
    } else {
      cells[idx].className = "mine-cell safe";
      cells[idx].innerText = "💎";
      const gemsCount = minesRevealed.filter(Boolean).length;
      minesMult = calcMinesMultiplier(gemsCount, minesBombsCount);
      document.getElementById("mines-mult-display").innerText = minesMult.toFixed(2) + "x";
      const curWin = Math.floor(minesBetPlaced * minesMult);
      document.getElementById("mines-action-btn").innerText = "💰 سحب الأرباح (" + curWin.toLocaleString() + " 🪙)";
    }
  };

  function revealAllMines(){
    const cells = document.querySelectorAll("#mines-board .mine-cell");
    for(let i=0;i<25;i++){
      if(minesGrid[i] === "bomb"){ cells[i].className = "mine-cell bomb"; cells[i].innerText = "💣"; }
      else if(!minesRevealed[i]){ cells[i].innerText = "💎"; cells[i].style.opacity = "0.5"; }
    }
  }

  function drawPlinkoBoard(ballX, ballY){
    const canvas = document.getElementById("plinko-canvas");
    if(!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#aaa";
    const rows = 6;
    for(let r=0; r<rows; r++){
      const pegsInRow = r + 3, spacing = 30;
      const startX = (canvas.width - (pegsInRow - 1) * spacing) / 2;
      const y = 22 + r * 20;
      for(let p=0; p<pegsInRow; p++){
        ctx.beginPath(); ctx.arc(startX + p * spacing, y, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    if(ballX !== null && ballY !== null){
      ctx.fillStyle = "#ffd700";
      ctx.beginPath(); ctx.arc(ballX, ballY, 6, 0, Math.PI * 2); ctx.fill();
    }
  }

  window.playPlinko = function(){
    if(!gamesEnabled){ alert("🛠️ صالة الألعاب مغلقة حالياً للصيانة!"); return; }
    if(plinkoDropping) return;
    if(typeof currentCoins === "undefined" || currentCoins < gBet){ alert("رصيدك لا يكفي للرهان!"); return; }
    plinkoDropping = true;
    window.isPlayingGame = true;
    const bet = gBet;
    const newBal = currentCoins - bet;
    updateCoinsUI(newBal);
    fbSet("users/"+userId+"/coins", newBal).catch(()=>{});
    syncIndependentGamesPool(Math.floor(bet*0.8), Math.floor(bet*0.2), 0);

    const status = document.getElementById("plinko-status");
    status.innerText = "الكرة تسقط...";

    const slotMults = [5.0, 1.8, 1.1, 0.3, 1.1, 1.8, 5.0];
    let slotIndex = 0;
    const edgePull = Math.min(0.49, (gameWinRate / 100) * 0.5);
    for(let step=0; step<6; step++){
      const centerBias = (slotIndex < step/2) ? (0.5 + (0.5 - edgePull)) : (0.5 - (0.5 - edgePull));
      if(Math.random() < centerBias) slotIndex++;
    }

    let curStep = 0, curX = 130, curY = 12;
    const targetX = 22 + slotIndex * 36;

    const anim = setInterval(()=>{
      curStep++;
      const progress = curStep / 12;
      const jitter = (curStep < 12) ? (Math.random() - 0.5) * 18 : 0;
      curX = 130 + (targetX - 130) * progress + jitter;
      curY = 12 + progress * 126;
      drawPlinkoBoard(curX, curY);

      if(curStep >= 12){
        clearInterval(anim);
        const mult = slotMults[slotIndex];
        const winAmt = Math.floor(bet * mult);
        const afterBal = currentCoins + winAmt;
        updateCoinsUI(afterBal);
        fbSet("users/"+userId+"/coins", afterBal).catch(()=>{});
        syncIndependentGamesPool(0, 0, winAmt);

        if(mult >= 1.0){
          if(typeof playSoundEffect === "function") playSoundEffect("win", winAmt >= 500);
          status.innerHTML = '<span style="color:#00e676;font-weight:bold;">⚪ نزلت في خانة ' + mult + 'x! ربحت ' + winAmt.toLocaleString() + ' كوينز!</span>';
          if(winAmt >= 500 && typeof triggerGlobalBanner === "function"){
            triggerGlobalBanner("⚪ ضربة بلينكو! (" + username + ") أسقط الكرة في " + mult + "x وربح " + winAmt.toLocaleString() + " كوينز!").catch(()=>{});
          }
        } else {
          status.innerHTML = '<span style="color:#ff9800;">نزلت في الوسط (' + mult + 'x) — استرديت ' + winAmt.toLocaleString() + ' كوينز.</span>';
        }
        plinkoDropping = false;
        window.isPlayingGame = false;
      }
    }, 65);
  };

  initNewGamesUI();
  syncGamesSettings();
  setInterval(syncGamesSettings, 10000);
})();
