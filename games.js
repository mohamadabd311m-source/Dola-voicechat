// Dola VoiceChat - Games Module (Crash, Mines, Plinko + Custom Pen Bet Input v2)
(function(){
  const ADMIN_PIN = "9704";
  let gameWinRate = 75;
  let gamesEnabled = true;
  let activeNewGame = "crash";
  let gBet = 10;

  // Crash state
  let crashRunning = false;
  let crashMult = 1.00;
  let crashPoint = 1.00;
  let crashInterval = null;
  let crashBetPlaced = 0;

  // Mines state
  let minesRunning = false;
  let minesBombsCount = 3;
  let minesGrid = [];
  let minesRevealed = [];
  let minesMult = 1.00;
  let minesBetPlaced = 0;

  // Plinko state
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
    '.crash-rocket{position:absolute;bottom:10px;left:15px;font-size:28px;transition:transform 0.1s linear}'+
    '.mines-board{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;width:100%;max-width:240px;margin:8px auto}'+
    '.mine-cell{aspect-ratio:1;background:#252542;border:1px solid #4a4a7a;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px;cursor:pointer;user-select:none;transition:0.15s}'+
    '.mine-cell:active{transform:scale(0.92)}'+
    '.mine-cell.safe{background:#1b3b2b;border-color:#00e676}'+
    '.mine-cell.bomb{background:#4a1515;border-color:#ff5252}'+
    '.plinko-slots{display:flex;gap:3px;width:100%;justify-content:center;margin-top:8px}'+
    '.plinko-slot{flex:1;padding:5px 2px;border-radius:6px;font-size:10px;font-weight:bold;color:#fff;text-align:center}'+
    '.admin-lock-btn{background:none;border:none;color:#666;font-size:14px;cursor:pointer;padding:2px 6px}'+
    '#admin-panel-box{display:none;background:#18182c;border:2px solid #ffd700;border-radius:14px;padding:12px;margin-bottom:10px;text-align:right}'+
    '#games-maintenance-overlay{display:none;background:#1c1426;border:1.5px solid #ff5252;border-radius:14px;padding:24px 14px;text-align:center;margin:8px 0}';
  document.head.appendChild(style);

  async function syncIndependentGamesPool(poolDelta, profitDelta, payoutDelta) {
    try {
      if (typeof fbGet !== "function" || typeof fbSet !== "function") return;
      const adm = (await fbGet("admin")) || {};
      let curPool = typeof adm.gamesPool === "number" ? adm.gamesPool : 5000;
      let curProfit = typeof adm.gamesProfit === "number" ? adm.gamesProfit : 0;
      curPool = Math.max(0, curPool + (poolDelta || 0) - (payoutDelta || 0));
      curProfit = Math.max(0, curProfit + (profitDelta || 0));
      await Promise.all([fbSet("admin/gamesPool", curPool), fbSet("admin/gamesProfit", curProfit)]);
    } catch (e) {}
  }

  function applyGamesMaintenanceUI() {
    const maint = document.getElementById("games-maintenance-overlay");
    const activeBody = document.getElementById("games-active-wrapper");
    if (!maint || !activeBody) return;
    maint.style.display = gamesEnabled ? "none" : "block";
    activeBody.style.display = gamesEnabled ? "block" : "none";
  }

  async function syncGamesSettings() {
    try {
      if (typeof fbGet === "function") {
        const adm = (await fbGet("admin")) || {};
        gamesEnabled = adm.gamesEnabled !== false;
        applyGamesMaintenanceUI();
        const rate = typeof adm.gamesRtp === "number" ? adm.gamesRtp : (typeof adm.rtp === "number" ? adm.rtp : 75);
        if (rate >= 10 && rate <= 120) {
          gameWinRate = rate;
          const slider = document.getElementById("admin-rtp-slider");
          const valLabel = document.getElementById("admin-rtp-val");
          const edgeLabel = document.getElementById("admin-edge-val");
          if (slider) slider.value = Math.min(95, rate);
          if (valLabel) valLabel.innerText = rate + "%";
          if (edgeLabel) edgeLabel.innerText = Math.max(5, 100 - rate) + "%";
        }
      }
    } catch (e) {}
  }

  function initNewGamesUI(){
    const modal = document.getElementById("games-modal");
    if(!modal) return;
    modal.innerHTML =
      '<div class="modal-header">'+
        '<div style="display:flex;align-items:center;gap:6px;">'+
          '<span style="font-weight:bold;color:#ffd700;font-size:13px;">🎮 صالة الألعاب (رصيدك: <span id="modal-coins">'+(typeof currentCoins!=="undefined"?currentCoins:0)+'</span> 🪙)</span>'+
          '<button class="admin-lock-btn" onclick="openAdminControlPrompt()" title="إدارة الألعاب">🔒</button>'+
        '</div>'+
        '<button onclick="toggleGamesModal(false)" style="background:#d32f2f;color:#fff;border:none;border-radius:10px;padding:4px 10px;cursor:pointer;font-size:11px;">إغلاق ✖</button>'+
      '</div>'+
      '<div id="admin-panel-box">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">'+
          '<span style="color:#ffd700;font-weight:bold;font-size:12px;">⚙️ تحكم الألعاب المستقل (Games RTP)</span>'+
          '<button onclick="document.getElementById(\'admin-panel-box\').style.display=\'none\'" style="background:#444;color:#fff;border:none;border-radius:6px;padding:2px 8px;font-size:10px;cursor:pointer;">إخفاء</button>'+
        '</div>'+
        '<div style="font-size:11px;color:#ccc;margin-bottom:4px;">نسبة حظ الألعاب: <b id="admin-rtp-val" style="color:#00e676;">'+gameWinRate+'%</b> (ربح النظام: <span id="admin-edge-val">'+Math.max(5, 100-gameWinRate)+'%</span>)</div>'+
        '<input type="range" id="admin-rtp-slider" min="10" max="95" value="'+Math.min(95, gameWinRate)+'" style="width:100%;margin-bottom:8px;" oninput="previewAdminRTP(this.value)">'+
        '<button onclick="saveAdminRTP()" style="width:100%;background:#00c853;color:#000;font-weight:bold;border:none;padding:6px;border-radius:8px;font-size:12px;cursor:pointer;margin-bottom:8px;">💾 حفظ نسبة الألعاب للجميع</button>'+
        '<div id="admin-pool-stats" style="font-size:11px;color:#ffd700;background:#10101e;padding:6px;border-radius:8px;text-align:center;">جاري جلب أرباح صالة الألعاب...</div>'+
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

  window.promptCustomNewBet = function(){
    if(crashRunning || minesRunning || plinkoDropping) return;
    const raw = prompt("✏️ اكتب مبلغ الرهان الذي تريده بالكوينز:", String(gBet));
    if(raw === null) return;
    const val = Math.floor(Number(raw.trim()));
    if(!val || isNaN(val) || val < 1){
      alert("⚠️ يرجى كتابة رقم صحيح أكبر من 0!");
      return;
    }
    if(typeof currentCoins === "number" && val > currentCoins){
      alert("❌ مبلغ الرهان أكبر من رصيدك الحالي (" + currentCoins.toLocaleString() + " 🪙)!");
      return;
    }
    window.selectNewBet(val);
  };

  // --- CRASH GAME LOGIC ---
  function computeCrashPoint(){
    const factor = Math.min(1.1, gameWinRate / 100);
    const r = Math.random();
    const instantCrashProb = Math.max(0.04, 0.35 * (1 - factor));
    if(r < instantCrashProb) return 1.00;
    const raw = (0.95 * factor) / (1 - Math.random() * 0.92);
    return Math.min(25.0, Math.max(1.03, parseFloat(raw.toFixed(2))));
  }

  window.handleCrashAction = async function(){
    if(!gamesEnabled){ alert("🛠️ صالة الألعاب مغلقة حالياً للصيانة!"); return; }
    if(!crashRunning){
      if(typeof currentCoins === "undefined" || currentCoins < gBet){ alert("رصيدك لا يكفي للرهان!"); return; }
      crashRunning = true;
      window.isPlayingGame = true;
      crashBetPlaced = gBet;
      let newBal = currentCoins - crashBetPlaced;
      updateCoinsUI(newBal);
      await fbSet("users/"+userId+"/coins", newBal);
      await syncIndependentGamesPool(Math.floor(crashBetPlaced*0.8), Math.floor(crashBetPlaced*0.2), 0);

      crashMult = 1.00;
      crashPoint = computeCrashPoint();
      const disp = document.getElementById("crash-mult-display");
      const rocket = document.getElementById("crash-rocket-icon");
      const btn = document.getElementById("crash-action-btn");
      const status = document.getElementById("crash-status");

      disp.style.color = "#00e676";
      disp.innerText = "1.00x";
      rocket.innerText = "🚀";
      rocket.style.transform = "translate(0px, 0px)";
      status.innerText = "الصاروخ ينطلق... اضغط سحب قبل الانفجار!";
      btn.style.background = "linear-gradient(90deg,#ffd700,#ff8c00)";
      btn.style.color = "#000";
      btn.innerText = "💰 سحب (" + crashBetPlaced.toLocaleString() + " 🪙)";

      let step = 0;
      crashInterval = setInterval(async ()=>{
        step++;
        const inc = crashMult < 1.5 ? 0.02 : (crashMult < 3 ? 0.04 : 0.08);
        crashMult = parseFloat((crashMult + inc).toFixed(2));
        disp.innerText = crashMult.toFixed(2) + "x";
        const moveX = Math.min(210, step * 4);
        const moveY = Math.min(65, step * 1.3);
        rocket.style.transform = "translate(" + moveX + "px, -" + moveY + "px)";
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
      }, 160);
    } else {
      clearInterval(crashInterval);
      crashRunning = false;
      window.isPlayingGame = false;
      const winAmt = Math.floor(crashBetPlaced * crashMult);
      let newBal = currentCoins + winAmt;
      updateCoinsUI(newBal);
      await fbSet("users/"+userId+"/coins", newBal);
      await syncIndependentGamesPool(0, 0, winAmt);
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
        await triggerGlobalBanner("🚀 طيار محترف! (" + username + ") سحب الصاروخ عند " + crashMult.toFixed(2) + "x وربح " + winAmt.toLocaleString() + " كوينز!");
      }
    }
  };

  // --- MINES GAME LOGIC ---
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

  window.handleMinesAction = async function(){
    if(!gamesEnabled){ alert("🛠️ صالة الألعاب مغلقة حالياً للصيانة!"); return; }
    if(!minesRunning){
      if(typeof currentCoins === "undefined" || currentCoins < gBet){ alert("رصيدك لا يكفي للرهان!"); return; }
      minesRunning = true;
      window.isPlayingGame = true;
      minesBetPlaced = gBet;
      minesBombsCount = parseInt(document.getElementById("mines-bombs-select").value) || 3;
      let newBal = currentCoins - minesBetPlaced;
      updateCoinsUI(newBal);
      await fbSet("users/"+userId+"/coins", newBal);
      await syncIndependentGamesPool(Math.floor(minesBetPlaced*0.8), Math.floor(minesBetPlaced*0.2), 0);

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
      let newBal = currentCoins + winAmt;
      updateCoinsUI(newBal);
      await fbSet("users/"+userId+"/coins", newBal);
      await syncIndependentGamesPool(0, 0, winAmt);
      if(typeof playSoundEffect === "function") playSoundEffect("win", winAmt >= 500);

      revealAllMines();
      document.getElementById("mines-status").innerHTML = '<span style="color:#00e676;font-weight:bold;">💎 مبروك! سحبت ' + winAmt.toLocaleString() + ' كوينز (' + minesMult + 'x)!</span>';
      const btn = document.getElementById("mines-action-btn");
      btn.style.background = "linear-gradient(90deg,#00c853,#009624)";
      btn.style.color = "#fff";
      btn.innerText = "💣 ابدأ اللعب (" + gBet.toLocaleString() + " 🪙)";

      if(winAmt >= 500 && typeof triggerGlobalBanner === "function"){
        await triggerGlobalBanner("💎 صائد الألماس! (" + username + ") ربح " + winAmt.toLocaleString() + " كوينز في لعبة المناجم!");
      }
    }
  };

  window.clickMineCell = async function(idx){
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

  // --- PLINKO GAME LOGIC ---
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

  window.playPlinko = async function(){
    if(!gamesEnabled){ alert("🛠️ صالة الألعاب مغلقة حالياً للصيانة!"); return; }
    if(plinkoDropping) return;
    if(typeof currentCoins === "undefined" || currentCoins < gBet){ alert("رصيدك لا يكفي للرهان!"); return; }
    plinkoDropping = true;
    window.isPlayingGame = true;
    const bet = gBet;
    let newBal = currentCoins - bet;
    updateCoinsUI(newBal);
    await fbSet("users/"+userId+"/coins", newBal);
    await syncIndependentGamesPool(Math.floor(bet*0.8), Math.floor(bet*0.2), 0);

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

    const anim = setInterval(async ()=>{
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
        newBal = currentCoins + winAmt;
        updateCoinsUI(newBal);
        await fbSet("users/"+userId+"/coins", newBal);
        await syncIndependentGamesPool(0, 0, winAmt);

        if(mult >= 1.0){
          if(typeof playSoundEffect === "function") playSoundEffect("win", winAmt >= 500);
          status.innerHTML = '<span style="color:#00e676;font-weight:bold;">⚪ نزلت في خانة ' + mult + 'x! ربحت ' + winAmt.toLocaleString() + ' كوينز!</span>';
          if(winAmt >= 500 && typeof triggerGlobalBanner === "function"){
            await triggerGlobalBanner("⚪ ضربة بلينكو! (" + username + ") أسقط الكرة في " + mult + "x وربح " + winAmt.toLocaleString() + " كوينز!");
          }
        } else {
          status.innerHTML = '<span style="color:#ff9800;">نزلت في الوسط (' + mult + 'x) — استرديت ' + winAmt.toLocaleString() + ' كوينز.</span>';
        }
        plinkoDropping = false;
        window.isPlayingGame = false;
      }
    }, 65);
  };

  window.openAdminControlPrompt = function(){
    const pin = prompt("🔐 أدخل رمز الإدارة السري:");
    if(pin === ADMIN_PIN) showAdminPanel();
    else if(pin !== null) alert("❌ الرمز السري غير صحيح!");
  };

  async function showAdminPanel(){
    const modal = document.getElementById("games-modal");
    if(modal && modal.style.display !== "block" && typeof toggleGamesModal === "function") toggleGamesModal(true);
    const box = document.getElementById("admin-panel-box");
    if(box) box.style.display = "block";
    await syncGamesSettings();
    try{
      const adm = (await fbGet("admin")) || {};
      const statsEl = document.getElementById("admin-pool-stats");
      if(statsEl){
        const gProfit = typeof adm.gamesProfit === "number" ? adm.gamesProfit : 0;
        const gPool = typeof adm.gamesPool === "number" ? adm.gamesPool : 5000;
        statsEl.innerHTML = '💰 أرباح الألعاب: <b>' + gProfit.toLocaleString() + ' 🪙</b> | 🏆 صندوق الألعاب: <b>' + gPool.toLocaleString() + ' 🪙</b>';
      }
    }catch(e){}
  }

  window.previewAdminRTP = function(val){
    document.getElementById("admin-rtp-val").innerText = val + "%";
    document.getElementById("admin-edge-val").innerText = (100 - val) + "%";
  };

  window.saveAdminRTP = async function(){
    const val = parseInt(document.getElementById("admin-rtp-slider").value);
    gameWinRate = val;
    await fbSet("admin/gamesRtp", val);
    if(typeof showToast === "function") showToast("✅ تم تحديث نسبة حظ الألعاب إلى " + val + "% للجميع!");
  };

  function hookSecretChatCommand(){
    if(typeof window.sendChat === "function" && !window._adminChatHooked){
      window._adminChatHooked = true;
      const origSendChat = window.sendChat;
      window.sendChat = async function(){
        const input = document.getElementById("chat-input");
        if(input && input.value.trim() === "/admin" + ADMIN_PIN){
          input.value = "";
          await showAdminPanel();
          return;
        }
        return origSendChat.apply(this, arguments);
      };
    }
  }

  initNewGamesUI();
  syncGamesSettings();
  hookSecretChatCommand();
  setInterval(syncGamesSettings, 8000);
})();
