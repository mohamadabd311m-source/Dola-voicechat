// Dola VoiceChat - Trend & Leaderboards Module (Top Agencies, Top Gifters & Top Receivers v1)
(function(){
  let currentTrendSub = "agencies";

  const style = document.createElement("style");
  style.textContent =
    '#dola-trend-screen{display:none;padding:4px 2px 24px 2px;direction:rtl}'+
    '#dola-trend-screen.open{display:block}'+
    '.trend-banner-head{background:linear-gradient(135deg,#2a163d 0%,#4a154b 50%,#1b1b38 100%);border:1.5px solid #ffd700;border-radius:16px;padding:14px;text-align:center;margin-bottom:12px;box-shadow:0 6px 20px rgba(0,0,0,0.65)}'+
    '.trend-sub-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px}'+
    '.trend-sub-btn{background:#1c1c36;border:1px solid #353560;color:#bbb;padding:9px 4px;border-radius:11px;font-size:11.5px;font-weight:bold;text-align:center;cursor:pointer;transition:0.15s}'+
    '.trend-sub-btn.active{background:linear-gradient(90deg,#ffd700,#ff8f00);color:#000;border-color:#fff;box-shadow:0 3px 10px rgba(255,215,0,0.35)}'+
    '.trend-rank-card{background:#16162c;border:1px solid #2e2e54;border-radius:13px;padding:10px 12px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px}'+
    '.trend-rank-card.rank-1{border:1.5px solid #ffd700;background:linear-gradient(90deg,#2e2210,#181832);box-shadow:0 4px 14px rgba(255,215,0,0.2)}'+
    '.trend-rank-card.rank-2{border-color:#cfd8dc;background:linear-gradient(90deg,#212730,#181832)}'+
    '.trend-rank-card.rank-3{border-color:#d7ccc8;background:linear-gradient(90deg,#291e1a,#181832)}'+
    '.trend-num-badge{width:30px;height:30px;border-radius:50%;background:#252545;color:#fff;font-weight:bold;font-size:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0}'+
    '.trend-rank-card.rank-1 .trend-num-badge{background:linear-gradient(135deg,#ffd700,#ff8f00);color:#000;font-size:15px}'+
    '.trend-rank-card.rank-2 .trend-num-badge{background:#cfd8dc;color:#000}'+
    '.trend-rank-card.rank-3 .trend-num-badge{background:#bcaaa4;color:#000}';
  document.head.appendChild(style);

  const screen = document.createElement("div");
  screen.id = "dola-trend-screen";
  screen.innerHTML =
    '<div class="trend-banner-head">'+
      '<div style="font-size:26px;margin-bottom:2px;">🏆🔥</div>'+
      '<div style="font-size:16px;font-weight:bold;color:#ffd700;">قائمة الترند والصدارة في Dola</div>'+
      '<div style="font-size:11px;color:#ccc;margin-top:3px;">أقوى الوكالات، كبار الداعمين، ونجوم الاستقبال</div>'+
    '</div>'+
    '<div class="trend-sub-tabs">'+
      '<div class="trend-sub-btn active" id="tsub-agencies" onclick="switchTrendSubTab(\'agencies\')">👑 الوكالات والغرف</div>'+
      '<div class="trend-sub-btn" id="tsub-gifters" onclick="switchTrendSubTab(\'gifters\')">🔥 كبار الداعمين</div>'+
      '<div class="trend-sub-btn" id="tsub-receivers" onclick="switchTrendSubTab(\'receivers\')">💎 نجوم الاستقبال</div>'+
    '</div>'+
    '<div id="dola-trend-list-box"><div style="text-align:center;color:#888;padding:24px;">⏳ جاري تحميل الصدارة...</div></div>';

  const lobbyEl = document.getElementById("lobby-screen");
  if(lobbyEl && lobbyEl.parentNode){
    lobbyEl.parentNode.insertBefore(screen, lobbyEl.nextSibling);
  }else{
    document.body.appendChild(screen);
  }

  window.toggleTrendView = function(show){
    screen.classList.toggle("open", !!show);
    if(show) window.loadTrendLeaderboard();
  };

  window.switchTrendSubTab = function(sub){
    currentTrendSub = sub;
    ["agencies","gifters","receivers"].forEach(t=>{
      const el = document.getElementById("tsub-"+t);
      if(el) el.classList.toggle("active", t===sub);
    });
    window.loadTrendLeaderboard();
  };

  function rankMedal(idx){
    if(idx===0) return "🥇";
    if(idx===1) return "🥈";
    if(idx===2) return "🥉";
    return String(idx+1);
  }

  window.loadTrendLeaderboard = async function(){
    const box = document.getElementById("dola-trend-list-box");
    if(!box) return;
    box.innerHTML = '<div style="text-align:center;color:#aaa;padding:22px;">⏳ جاري تحديث الترتيب...</div>';

    try{
      if(currentTrendSub === "agencies"){
        const [dirR, allR] = await Promise.all([fbGet("rooms_directory").catch(()=>null), fbGet("rooms").catch(()=>null)]);
        const merged = {};
        new Set([...Object.keys(dirR||{}), ...Object.keys(allR||{})]).forEach(k=>{
          merged[k] = Object.assign({}, (dirR&&dirR[k])||{}, (allR&&allR[k])||{});
        });
        const list = Object.entries(merged)
          .map(([id, r])=>({
            id,
            name: r.name || id,
            owner: r.owner || "الإدارة",
            isAgency: r.isAgency === true,
            pts: Number(r.weeklyPoints || r.totalPoints || 0)
          }))
          .filter(x => x.pts > 0)
          .sort((a,b) => b.pts - a.pts)
          .slice(0, 15);

        if(!list.length){
          box.innerHTML = '<div style="text-align:center;color:#888;padding:24px;">لا توجد نقاط دعم مسجلة للوكالات والغرف بعد</div>';
          return;
        }

        box.innerHTML = list.map((item, idx)=>{
          const rCls = idx < 3 ? ("rank-"+(idx+1)) : "";
          const safeName = item.name.replace(/'/g,"");
          const safeOwner = item.owner.replace(/'/g,"");
          return '<div class="trend-rank-card '+rCls+'" onclick="enterRoom(\''+item.id+'\',\''+safeName+'\',\''+safeOwner+'\')" style="cursor:pointer;">'+
            '<div style="display:flex;align-items:center;gap:10px;min-width:0;">'+
              '<div class="trend-num-badge">'+rankMedal(idx)+'</div>'+
              '<div style="min-width:0;">'+
                '<div style="font-size:13px;font-weight:bold;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">'+item.name+' '+(item.isAgency?'<span style="background:#ffd700;color:#000;font-size:9.5px;padding:1px 5px;border-radius:5px;">وكالة</span>':'')+'</div>'+
                '<div style="font-size:10.5px;color:#aaa;margin-top:2px;">المالك: '+item.owner+' • اضغط للدخول 🎙️</div>'+
              '</div>'+
            '</div>'+
            '<div style="text-align:left;flex-shrink:0;">'+
              '<div style="font-size:13px;font-weight:bold;color:#ffd700;">'+item.pts.toLocaleString()+' 🪙</div>'+
              '<div style="font-size:9.5px;color:#69f0ae;">نقاط الدعم</div>'+
            '</div>'+
          '</div>';
        }).join("");

      } else if(currentTrendSub === "gifters"){
        const users = (await fbGet("users").catch(()=>null)) || {};
        const list = Object.entries(users)
          .filter(([_, u]) => u && typeof u === "object" && !u.redirectedTo && Number(u.totalSent || 0) > 0)
          .map(([uid, u]) => ({
            uid,
            name: u.username || uid,
            avatar: u.avatar || "😎",
            sent: Math.floor(Number(u.totalSent || 0))
          }))
          .sort((a,b) => b.sent - a.sent)
          .slice(0, 15);

        if(!list.length){
          box.innerHTML = '<div style="text-align:center;color:#888;padding:24px;">ابدأ بإرسال الهدايا لتتصدر قائمة كبار الداعمين! 🔥</div>';
          return;
        }

        box.innerHTML = list.map((u, idx)=>{
          const rCls = idx < 3 ? ("rank-"+(idx+1)) : "";
          return '<div class="trend-rank-card '+rCls+'">'+
            '<div style="display:flex;align-items:center;gap:10px;min-width:0;">'+
              '<div class="trend-num-badge">'+rankMedal(idx)+'</div>'+
              '<div style="min-width:0;">'+
                '<div style="font-size:13px;font-weight:bold;color:#fff;">'+u.avatar+' '+u.name+'</div>'+
                '<div style="font-size:10px;color:#00e5ff;margin-top:2px;">ID: '+u.uid+'</div>'+
              '</div>'+
            '</div>'+
            '<div style="text-align:left;flex-shrink:0;">'+
              '<div style="font-size:13px;font-weight:bold;color:#ffab40;">'+u.sent.toLocaleString()+' 🪙</div>'+
              '<div style="font-size:9.5px;color:#aaa;">إجمالي الطش</div>'+
            '</div>'+
          '</div>';
        }).join("");

      } else if(currentTrendSub === "receivers"){
        const users = (await fbGet("users").catch(()=>null)) || {};
        const list = Object.entries(users)
          .filter(([_, u]) => u && typeof u === "object" && !u.redirectedTo && Number(u.totalReceived || 0) > 0)
          .map(([uid, u]) => ({
            uid,
            name: u.username || uid,
            avatar: u.avatar || "😎",
            rec: Math.floor(Number(u.totalReceived || 0))
          }))
          .sort((a,b) => b.rec - a.rec)
          .slice(0, 15);

        if(!list.length){
          box.innerHTML = '<div style="text-align:center;color:#888;padding:24px;">اصعد على المايك واستقبل الهدايا لتتصدر القائمة! 💎</div>';
          return;
        }

        box.innerHTML = list.map((u, idx)=>{
          const rCls = idx < 3 ? ("rank-"+(idx+1)) : "";
          return '<div class="trend-rank-card '+rCls+'">'+
            '<div style="display:flex;align-items:center;gap:10px;min-width:0;">'+
              '<div class="trend-num-badge">'+rankMedal(idx)+'</div>'+
              '<div style="min-width:0;">'+
                '<div style="font-size:13px;font-weight:bold;color:#fff;">'+u.avatar+' '+u.name+'</div>'+
                '<div style="font-size:10px;color:#aaa;margin-top:2px;">ID: '+u.uid+'</div>'+
              '</div>'+
            '</div>'+
            '<div style="text-align:left;flex-shrink:0;">'+
              '<div style="font-size:13px;font-weight:bold;color:#00e5ff;">'+u.rec.toLocaleString()+' 💎</div>'+
              '<div style="font-size:9.5px;color:#aaa;">دايموند مكتسب</div>'+
            '</div>'+
          '</div>';
        }).join("");
      }
    }catch(e){
      box.innerHTML = '<div style="text-align:center;color:#ff5252;padding:20px;">حدث خطأ أثناء تحميل القائمة</div>';
    }
  };
})();
