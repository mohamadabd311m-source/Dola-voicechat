// Dola VoiceChat - Super Admin Panel (v26 - Diamonds Management & Gift Kind Selector)
(function(){
  const OWNER_USERNAME="hamooda",OWNER_PIN="9704",$=id=>document.getElementById(id);
  function isSuperOwner(){
    if(typeof username!=="undefined"&&username&&String(username).trim().toLowerCase()===OWNER_USERNAME)return true;
    if(typeof userId!=="undefined"&&String(userId).trim()==="111111")return true;
    const c=$("dola-pro-profile-card");if(c&&(c.innerText.includes("111111")||c.innerText.toLowerCase().includes(OWNER_USERNAME)))return true;
    return document.body&&document.body.innerText.includes("ID: 111111");
  }

  let recoveryBusy=false;
  setInterval(async()=>{
    try{
      if(typeof userId==="undefined"||!userId||recoveryBusy)return;
      recoveryBusy=true;
      const uData=await fbGet("users/"+userId);
      if(uData&&uData.redirectedTo&&String(uData.redirectedTo)!==String(userId)){
        const tUid=String(uData.redirectedTo);
        Object.keys(localStorage).forEach(k=>{if(localStorage.getItem(k)===String(userId))localStorage.setItem(k,tUid);});
        await fbSet("users/"+userId,null).catch(()=>{});location.reload();return;
      }
      if(uData&&uData.banned===true){
        Object.keys(localStorage).forEach(k=>{if(/dola|user|uid|auth/.test(k))localStorage.removeItem(k);});
        alert("🚫 تم حظر حسابك من قِبل الإدارة!");location.reload();return;
      }
      if(!uData&&typeof username!=="undefined"&&username){
        const mapped=await fbGet("username_to_uid/"+encodeURIComponent(String(username).trim().toLowerCase()));
        if(mapped&&String(mapped)!==String(userId)){
          Object.keys(localStorage).forEach(k=>{if(localStorage.getItem(k)===String(userId))localStorage.setItem(k,String(mapped));});
          location.reload();
        }
      }
    }catch(e){}finally{recoveryBusy=false;}
  },3000);

  const style=document.createElement("style");
  style.textContent=`#sa-profile-entry-btn{display:block!important;width:100%!important;margin-top:10px!important;padding:12px!important;border-radius:12px!important;border:1.5px solid #ffd700!important;background:linear-gradient(90deg,#2a1b4d,#4a148c)!important;color:#ffd700!important;font-weight:bold!important;font-size:13px!important;cursor:pointer!important}#sa-pin-gate-modal,#sa-action-dialog-modal{display:none;position:fixed;inset:0;background:rgba(6,6,16,0.92);z-index:2147483647;align-items:center;justify-content:center;padding:16px;direction:rtl;overflow-y:auto}#sa-pin-gate-modal.open,#sa-action-dialog-modal.open{display:flex}.sa-pin-box{width:100%;max-width:340px;background:#181832;border:1.5px solid #ffd700;border-radius:18px;padding:16px;text-align:center;box-shadow:0 12px 35px rgba(0,0,0,0.95)}.sa-pin-field{width:100%;box-sizing:border-box;background:#0e0e1e;border:1.5px solid #55558a;color:#ffd700;padding:11px;border-radius:12px;font-size:20px;font-weight:bold;text-align:center;letter-spacing:6px;margin:12px 0;outline:none}.sa-dialog-inp,.sa-dialog-sel{width:100%;box-sizing:border-box;background:#0e0e1e;border:1.5px solid #55558a;color:#fff;padding:9px;border-radius:10px;font-size:13px;font-weight:bold;text-align:center;margin:4px 0 8px 0;outline:none}#dola-super-admin-modal{display:none;position:fixed;inset:0;background:rgba(6,6,16,0.96);z-index:2147483646;overflow-y:auto;padding:14px;direction:rtl}#dola-super-admin-modal.open{display:block}.sa-container{max-width:520px;margin:0 auto 40px auto;background:#15152b;border:1.5px solid #ffd700;border-radius:18px;padding:14px}.sa-header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #2e2e52;padding-bottom:10px;margin-bottom:12px}.sa-close-btn{background:#d32f2f;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:bold;font-size:12px;cursor:pointer}.sa-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px}.sa-tab{background:#222240;border:1px solid #3c3c68;color:#ccc;padding:9px 4px;border-radius:10px;font-size:12px;font-weight:bold;text-align:center;cursor:pointer}.sa-tab.active{background:linear-gradient(90deg,#ff512f,#dd2476);color:#fff;border-color:#ffd700}.sa-card{background:#1d1d38;border:1px solid #353560;border-radius:12px;padding:12px;margin-bottom:10px}.sa-input{width:100%;box-sizing:border-box;background:#101022;border:1px solid #444475;color:#fff;padding:9px 11px;border-radius:9px;font-size:13px;margin-bottom:8px}.sa-btn{background:linear-gradient(90deg,#00b09b,#96c93d);color:#000;border:none;border-radius:9px;padding:8px 12px;font-weight:bold;font-size:12px;cursor:pointer}.sa-btn.gold{background:linear-gradient(90deg,#ffd700,#ffa000);color:#000}.sa-btn.red{background:linear-gradient(90deg,#e53935,#b71c1c);color:#fff}.sa-btn.purple{background:linear-gradient(90deg,#7b1fa2,#4527a0);color:#fff}.sa-user-row{background:#141428;border:1px solid #2f2f54;border-radius:10px;padding:10px;margin-bottom:8px}.sa-user-row.agency-highlight{border-color:#ffd700;background:linear-gradient(180deg,#211a38 0%,#141428 100%)}.sa-user-actions{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.sa-mini-btn{background:#28284a;border:1px solid #4e4e85;color:#fff;padding:5px 8px;border-radius:7px;font-size:11px;cursor:pointer}.sa-mini-btn.danger{background:#4a151b;border-color:#ff5252;color:#ff8a80}.sa-mini-btn.frame{background:#361b4d;border-color:#ce93d8;color:#f3e5f5}.sa-mini-btn.custom-rtp{background:#1b3a4b;border-color:#00e5ff;color:#84ffff;font-weight:bold}.sa-mini-btn.gold-outline{background:#2c2210;border-color:#ffd700;color:#ffd700;font-weight:bold}.sa-mini-btn.green-outline{background:#122e22;border-color:#00e676;color:#69f0ae;font-weight:bold}.sa-agency-stats-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:8px}.sa-ag-box{background:#0f0f20;border:1px solid #2b2b4d;border-radius:8px;padding:6px 8px;font-size:11px}`;
  document.head.appendChild(style);

  const pinGate=document.createElement("div");pinGate.id="sa-pin-gate-modal";
  pinGate.innerHTML=`<div class="sa-pin-box"><div style="font-size:28px;margin-bottom:4px;">🔐</div><div style="font-size:15px;font-weight:bold;color:#ffd700;">أدخل رمز المالك السري</div><input type="password" inputmode="numeric" id="sa-pin-input" class="sa-pin-field" placeholder="••••" maxlength="10"><div id="sa-pin-err" style="color:#ff5252;font-size:12px;margin-bottom:8px;display:none;">❌ الرمز غير صحيح!</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><button type="button" class="sa-btn gold" style="padding:10px;" onclick="submitOwnerPinGate()">✅ دخول</button><button type="button" class="sa-btn red" style="padding:10px;" onclick="closeOwnerPinGate()">إلغاء</button></div></div>`;
  document.body.appendChild(pinGate);

  const actionDialog=document.createElement("div");actionDialog.id="sa-action-dialog-modal";
  actionDialog.onclick=e=>{if(e.target===actionDialog)closeSaActionDialog();};
  document.body.appendChild(actionDialog);

  function blurAllInputs(){actionDialog.querySelectorAll("input,select,textarea").forEach(el=>el.blur());if(document.activeElement)document.activeElement.blur();}
  window.closeSaActionDialog=()=>{blurAllInputs();setTimeout(()=>actionDialog.classList.remove("open"),40);};
  if($("sa-pin-input"))$("sa-pin-input").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();window.submitOwnerPinGate();}});

  const modal=document.createElement("div");modal.id="dola-super-admin-modal";
  modal.innerHTML=`<div class="sa-container"><div class="sa-header"><div><div style="font-size:15px;font-weight:bold;color:#ffd700;">🛡️ لوحة تحكم المالك الشاملة</div><div style="font-size:11px;color:#aaa;">الأعضاء، الدايموند، الوكالات، وهدايا الفيديو</div></div><button class="sa-close-btn" onclick="closeSuperAdminPanel()">إغلاق ✖</button></div><div class="sa-tabs"><div class="sa-tab active" id="satab-users" onclick="switchSaTab('users')">👥 الأعضاء</div><div class="sa-tab" id="satab-rooms" onclick="switchSaTab('rooms')">👑 الوكالات والغرف</div><div class="sa-tab" id="satab-economy" onclick="switchSaTab('economy')">🎰 الأرباح والحظ</div></div><div id="sa-body-content"></div></div>`;
  document.body.appendChild(modal);

  window.openSuperAdminPanel=()=>{if(!isSuperOwner())return;if($("sa-pin-err"))$("sa-pin-err").style.display="none";if($("sa-pin-input"))$("sa-pin-input").value="";pinGate.classList.add("open");setTimeout(()=>{if($("sa-pin-input"))$("sa-pin-input").focus();},80);};
  window.closeOwnerPinGate=()=>{if($("sa-pin-input"))$("sa-pin-input").blur();setTimeout(()=>pinGate.classList.remove("open"),40);};
  window.submitOwnerPinGate=()=>{const inp=$("sa-pin-input");if(!inp||inp.value.trim()!==OWNER_PIN){if($("sa-pin-err"))$("sa-pin-err").style.display="block";if(inp){inp.value="";inp.focus();}return;}inp.blur();setTimeout(()=>{pinGate.classList.remove("open");modal.classList.add("open");switchSaTab("users");},60);};
  window.closeSuperAdminPanel=()=>{blurAllInputs();modal.classList.remove("open");};

  let cachedUsers={},cachedMergedRooms={},cachedGlobalAgency={target:100000,percent:5};
  function formatVideoGiftBadge(g){
    if(!g)return"";
    const cat=g.category==="vip"?`👑 VIP ${g.reqValue||1}+`:g.category==="level"?`⭐ مستوى ${g.reqValue||1}+`:g.category==="private"?`🎬 خاص بـ ID: ${g.ownerUid||""}`:"🎁 عامة";
    const kind=g.giftKind==="exclusive"?"حصرية (100%💎 بلا أشرطة)":g.giftKind==="fixed"?"ثابتة (100%💎 + أشرطة)":"عادية (10%💎 + أشرطة)";
    return `${cat} • ${kind}`;
  }

  window.switchSaTab=async function(tab){
    document.querySelectorAll(".sa-tab").forEach(t=>t.classList.remove("active"));
    if($("satab-"+tab))$("satab-"+tab).classList.add("active");
    const body=$("sa-body-content");body.innerHTML=`<div style="text-align:center;padding:25px;color:#aaa;">⏳ جاري التحميل...</div>`;

    if(tab==="users"){
      cachedUsers=(await fbGet("users"))||{};
      body.innerHTML=`<input type="text" id="sa-user-search" class="sa-input" placeholder="🔍 ابحث بالاسم أو رقم الـ ID..." oninput="renderSaUsersList()"><div id="sa-users-list-wrap"></div>`;
      renderSaUsersList();
    }else if(tab==="rooms"){
      const[roomsData,dirData,adminData]=await Promise.all([fbGet("rooms").catch(()=>null),fbGet("rooms_directory").catch(()=>null),fbGet("admin").catch(()=>null)]);
      const adm=adminData||{};cachedGlobalAgency={target:Number(adm.globalAgencyTarget||100000),percent:Number(adm.globalAgencyPercent||5)};
      const merged={};new Set([...Object.keys(dirData||{}),...Object.keys(roomsData||{})]).forEach(k=>{merged[k]=Object.assign({},(dirData&&dirData[k])||{},(roomsData&&roomsData[k])||{});});
      cachedMergedRooms=merged;
      const entries=Object.entries(merged).sort((a,b)=>(a[1].isAgency===b[1].isAgency)?(Number(b[1].weeklyPoints||0)-Number(a[1].weeklyPoints||0)):(a[1].isAgency?-1:1));
      const d=new Date(),todayStr=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      const roomsHtml=entries.length?entries.map(([rId,r])=>{
        const isAg=r.isAgency===true,effT=Number(r.customTarget||(isAg?cachedGlobalAgency.target:10000)),effP=(r.customPercent!==undefined&&r.customPercent!==null&&r.customPercent!=="")?Number(r.customPercent):cachedGlobalAgency.percent;
        const hasC=!!(r.customTarget||(r.customPercent!==undefined&&r.customPercent!==null&&r.customPercent!=="")),dPts=(r.dailyDate===todayStr)?Number(r.dailyPoints||0):0,wPts=Number(r.weeklyPoints||0),tPts=Number(r.totalPoints||0),hProf=Number(r.agencyProfit||0),pct=effT>0?Math.min(100,Math.floor((wPts/effT)*100)):0;
        return `<div class="sa-user-row ${isAg?'agency-highlight':''}"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;"><div><div style="font-weight:bold;color:#fff;font-size:13px;">${r.password?'🔐 ':''}${r.name||rId} ${isAg?'<span style="background:#ffd700;color:#000;font-size:10px;padding:1px 6px;border-radius:6px;">👑 وكالة</span>':''}</div><div style="font-size:11px;color:#aaa;margin-top:2px;">المالك: <b style="color:#fff;">${r.owner||r.ownerName||'غير معروف'}</b> • ID: ${r.ownerId||'غير محدد'}</div><div style="font-size:10.5px;color:#84ffff;margin-top:2px;">التارجت: <b>${effT.toLocaleString()} 🪙</b> • النسبة: <b>${effP}%</b> ${hasC?'(مخصص)':'(موحد)'}</div></div><button class="sa-btn red" style="padding:5px 9px;font-size:11px;" onclick="saDeleteRoom('${rId}')">🗑️ حذف</button></div><div class="sa-agency-stats-grid"><div class="sa-ag-box"><span style="color:#aaa;">🔥 طش اليوم:</span><div style="font-weight:bold;color:#69f0ae;margin-top:2px;">${dPts.toLocaleString()} 🪙</div></div><div class="sa-ag-box"><span style="color:#aaa;">📅 طش الأسبوع (${pct}%):</span><div style="font-weight:bold;color:#00e5ff;margin-top:2px;">${wPts.toLocaleString()} 🪙</div></div><div class="sa-ag-box"><span style="color:#aaa;">💎 الطش الكلي:</span><div style="font-weight:bold;color:#ffd700;margin-top:2px;">${tPts.toLocaleString()} 🪙</div></div><div class="sa-ag-box"><span style="color:#aaa;">💰 ربح الإدارة:</span><div style="font-weight:bold;color:#ffab91;margin-top:2px;">${hProf.toLocaleString()} 🪙</div></div></div><div class="sa-user-actions"><button class="sa-mini-btn ${isAg?'danger':'gold-outline'}" onclick="saToggleAgencyStatus('${rId}',${!isAg})">${isAg?'❌ إلغاء الوكالة':'📌 ترقية إلى وكالة'}</button><button class="sa-mini-btn custom-rtp" onclick="saOpenRoomTargetOverrideModal('${rId}')">🎯 تخصيص تارجت/نسبة</button><button class="sa-mini-btn green-outline" onclick="saOpenAgencyPayoutModal('${rId}')">💰 صرف مكافأة الوكيل</button><button class="sa-mini-btn" onclick="saResetRoomWeeklyPoints('${rId}')">🔄 تصفير الأسبوع</button></div></div>`;
      }).join(""):`<div style="color:#888;text-align:center;padding:12px;">لا توجد غرف نشطة حالياً</div>`;
      body.innerHTML=`<div class="sa-card"><div style="font-size:13px;font-weight:bold;color:#ffd700;margin-bottom:8px;">📣 إرسال إعلان عالمي لكل الغرف</div><input type="text" id="sa-global-msg" class="sa-input" placeholder="اكتب نص الإعلان الذهبي هنا..."><button class="sa-btn gold" style="width:100%;" onclick="saSendGlobalBanner()">🚀 نشر الإعلان الآن</button></div><div class="sa-card" style="border-color:#ffd700;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:13px;font-weight:bold;color:#ffd700;">👑 إعدادات الوكالات العامة الموحدة</span><button class="sa-mini-btn gold-outline" onclick="saOpenGlobalAgencyDefaultsModal()">⚙️ تعديل الموحد</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">التارجت الأسبوعي الموحد</div><div style="font-size:14px;font-weight:bold;color:#00e5ff;">${cachedGlobalAgency.target.toLocaleString()} 🪙</div></div><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">نسبة مكافأة الوكيل الموحدة</div><div style="font-size:14px;font-weight:bold;color:#00e676;">${cachedGlobalAgency.percent}%</div></div></div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 8px 0;"><span style="font-size:13px;font-weight:bold;color:#fff;">🏠 الوكالات والغرف (${entries.length})</span>${entries.length?'<button class="sa-mini-btn danger" onclick="saCleanEmptyRooms()">🧹 تنظيف الغرف الفارغة</button>':''}</div>${roomsHtml}`;
    }else if(tab==="economy"){
      const[admRaw,vgRaw]=await Promise.all([fbGet("admin").catch(()=>null),fbGet("custom_video_gifts").catch(()=>null)]);
      const adm=admRaw||{};
      const gRtp=Number(adm.giftsRtp??adm.rtp??85),gPool=Math.floor(Number(adm.giftsPool??adm.prizePool??0)),gProf=Math.floor(Number(adm.giftsProfit??adm.houseProfit??0)),gOn=adm.giftsStripsEnabled!==false;
      const mRtp=Number(adm.gamesRtp??adm.rtp??85),mPool=Math.floor(Number(adm.gamesPool??adm.prizePool??0)),mProf=Math.floor(Number(adm.gamesProfit??adm.houseProfit??0)),mOn=adm.gamesEnabled!==false;
      const vgList=(vgRaw&&typeof vgRaw==="object")?Object.entries(vgRaw).filter(([_,g])=>g&&typeof g==="object"):[];
      const vgHtml=vgList.length?vgList.map(([gId,g])=>`<div style="display:flex;justify-content:space-between;align-items:center;background:#121226;border:1px solid #353560;border-radius:9px;padding:7px 9px;margin-top:6px;"><div><div style="font-size:12px;font-weight:bold;color:#fff;">🎬 ${g.name||gId} <span style="color:#ffd700;">(${Number(g.price||0).toLocaleString()} 🪙)</span></div><div style="font-size:10px;color:#84ffff;">${formatVideoGiftBadge(g)} • ملف: ${g.videoUrl||''}</div></div><button class="sa-mini-btn danger" onclick="saDeleteCustomVideoGift('${gId}')">🗑️ حذف</button></div>`).join(""):`<div style="font-size:11px;color:#888;text-align:center;margin-top:6px;">لا توجد هدايا فيديو مخصصة حالياً</div>`;
      body.innerHTML=`<div class="sa-card" style="border-color:#ff7043;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:14px;font-weight:bold;color:#ffab91;">🎁 قسم الهدايا وأشرطة الطش (5x-1000x)</span><button class="sa-btn ${gOn?'':'red'}" style="padding:5px 10px;font-size:11px;" onclick="saToggleFeature('giftsStripsEnabled',${!gOn})">${gOn?'✅ الأشرطة مفعّلة':'⛔ الأشرطة متوقفة'}</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;"><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">صندوق أشرطة الهدايا</div><div style="font-size:15px;font-weight:bold;color:#00e5ff;">${gPool.toLocaleString()} 🪙</div></div><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">صافي أرباح الهدايا</div><div style="font-size:15px;font-weight:bold;color:#00e676;">${gProf.toLocaleString()} 🪙</div></div></div><div style="font-size:12px;color:#ffd700;margin-bottom:6px;">🎯 نسبة حظ أشرطة الطش: <b>${gRtp}%</b></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;"><button class="sa-mini-btn" onclick="saSetSubRtp('giftsRtp',55)">صعب (55%)</button><button class="sa-mini-btn" onclick="saSetSubRtp('giftsRtp',85)">متوازن (85%)</button><button class="sa-mini-btn" onclick="saSetSubRtp('giftsRtp',110)">سخي (110%)</button><button class="sa-mini-btn custom-rtp" onclick="saOpenCustomRtpModal('giftsRtp',${gRtp},'أشرطة الطش')">🎛️ مخصص</button></div><button class="sa-btn gold" style="width:100%;" onclick="saOpenTopupPoolModal('giftsPool','صندوق أشرطة الهدايا')">➕ تغذية صندوق الهدايا</button></div><div class="sa-card" style="border-color:#ffd700;"><div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:13px;font-weight:bold;color:#ffd700;">🎬 هدايا الفيديو المخصصة (${vgList.length})</span><button class="sa-btn gold" style="padding:5px 10px;font-size:11px;" onclick="saOpenAddVideoGiftModal()">➕ إضافة هدية فيديو</button></div>${vgHtml}</div><div class="sa-card" style="border-color:#7c4dff;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:14px;font-weight:bold;color:#b388ff;">🎮 قسم الألعاب (صاروخ / مناجم / بلينكو)</span><button class="sa-btn ${mOn?'':'red'}" style="padding:5px 10px;font-size:11px;" onclick="saToggleFeature('gamesEnabled',${!mOn})">${mOn?'✅ الألعاب مفتوحة':'⛔ الألعاب مغلقة'}</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;"><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">صندوق جوائز الألعاب</div><div style="font-size:15px;font-weight:bold;color:#00e5ff;">${mPool.toLocaleString()} 🪙</div></div><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">صافي أرباح الألعاب</div><div style="font-size:15px;font-weight:bold;color:#00e676;">${mProf.toLocaleString()} 🪙</div></div></div><div style="font-size:12px;color:#ffd700;margin-bottom:6px;">🎯 نسبة حظ الألعاب: <b>${mRtp}%</b></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;"><button class="sa-mini-btn" onclick="saSetSubRtp('gamesRtp',50)">صعب (50%)</button><button class="sa-mini-btn" onclick="saSetSubRtp('gamesRtp',85)">متوازن (85%)</button><button class="sa-mini-btn" onclick="saSetSubRtp('gamesRtp',115)">سخي (115%)</button><button class="sa-mini-btn custom-rtp" onclick="saOpenCustomRtpModal('gamesRtp',${mRtp},'الألعاب')">🎛️ مخصص</button></div><button class="sa-btn purple" style="width:100%;" onclick="saOpenTopupPoolModal('gamesPool','صندوق جوائز الألعاب')">➕ تغذية صندوق الألعاب</button></div>`;
    }
  };

  function openDialogWithFocus(html,focusId){
    actionDialog.innerHTML=html;actionDialog.classList.add("open");
    if(focusId)setTimeout(()=>{const el=$(focusId);if(el){el.focus();if(el.select)el.select();}},70);
  }

  window.saOpenAddVideoGiftModal=()=>openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#ffd700;margin-bottom:8px;">🎬 إضافة هدية فيديو مخصصة</div><div style="font-size:11px;color:#aaa;text-align:right;">اسم الهدية:</div><input type="text" id="vg-name-inp" class="sa-dialog-inp" placeholder="مثال: أسد الملك" maxlength="22"><div style="font-size:11px;color:#aaa;text-align:right;">السعر بالكوينز:</div><input type="number" inputmode="numeric" id="vg-price-inp" class="sa-dialog-inp" value="5000"><div style="font-size:11px;color:#aaa;text-align:right;">نوع الهدية (الدايموند والأشرطة):</div><select id="vg-kind-sel" class="sa-dialog-sel"><option value="fixed">💎 ثابتة/فخمة (100% 💎 + أشرطة حظ)</option><option value="normal">🎁 عادية (10% 💎 + أشرطة حظ)</option><option value="exclusive">👑 حصرية (100% 💎 بدون أشرطة)</option></select><div style="font-size:11px;color:#aaa;text-align:right;">القسم في صندوق الهدايا:</div><select id="vg-cat-sel" class="sa-dialog-sel" onchange="saOnVideoGiftCatChange()"><option value="general">🎁 عامة للجميع</option><option value="vip">👑 قسم VIP</option><option value="level">⭐ قسم المستوى (Lv.)</option><option value="private">🎬 خاصة بـ ID لاعب محدد</option></select><div id="vg-cond-wrap" style="display:none;"><div id="vg-cond-label" style="font-size:11px;color:#ffd700;text-align:right;"></div><input type="text" id="vg-cond-inp" class="sa-dialog-inp"></div><div style="font-size:11px;color:#aaa;text-align:right;">اسم ملف الفيديو على GitHub (أو رابط MP4):</div><input type="text" id="vg-url-inp" class="sa-dialog-inp" placeholder="مثال: lion.mp4"><div style="font-size:11px;color:#aaa;text-align:right;">صورة غلاف اختيارية (اتركها فارغة للالتقاط من الفيديو):</div><input type="text" id="vg-thumb-inp" class="sa-dialog-inp" placeholder="اختياري: lion.png"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveCustomVideoGift()">💾 حفظ الهدية</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"vg-name-inp");

  window.saOnVideoGiftCatChange=()=>{
    const cat=$("vg-cat-sel")?.value||"general",wrap=$("vg-cond-wrap"),lbl=$("vg-cond-label"),inp=$("vg-cond-inp"),kindSel=$("vg-kind-sel");
    if(!wrap||!lbl||!inp)return;
    if(cat==="general"){wrap.style.display="none";inp.value="";if(kindSel)kindSel.value="normal";}
    else if(cat==="vip"){wrap.style.display="block";lbl.innerText="مستوى VIP المطلوب (1 إلى 4):";inp.value="1";if(kindSel)kindSel.value="fixed";}
    else if(cat==="level"){wrap.style.display="block";lbl.innerText="المستوى (Lv.) المطلوب لفتح الهدية:";inp.value="5";if(kindSel)kindSel.value="fixed";}
    else if(cat==="private"){wrap.style.display="block";lbl.innerText="رقم ID اللاعب المالك للهدية:";inp.value="";if(kindSel)kindSel.value="exclusive";}
  };

  window.saSaveCustomVideoGift=async()=>{
    const name=($("vg-name-inp")?.value||"").trim(),price=Math.floor(Number($("vg-price-inp")?.value||0)),giftKind=$("vg-kind-sel")?.value||"fixed",category=$("vg-cat-sel")?.value||"general",condRaw=($("vg-cond-inp")?.value||"").trim(),videoUrl=($("vg-url-inp")?.value||"").trim(),thumbUrl=($("vg-thumb-inp")?.value||"").trim();
    if(!name||price<=0||!videoUrl)return alert("⚠️ يرجى إدخال اسم الهدية والسعر واسم ملف الفيديو!");
    if(category==="private"&&!condRaw)return alert("⚠️ يرجى إدخال رقم ID اللاعب المالك لهذه الهدية!");
    const giftId="vg_"+Date.now();closeSaActionDialog();
    await fbSet("custom_video_gifts/"+giftId,{id:giftId,name,price,giftKind,category,videoUrl,thumbUrl:thumbUrl||"",reqValue:(category==="vip"||category==="level")?Math.max(1,parseInt(condRaw||"1",10)):0,ownerUid:category==="private"?condRaw:"",createdAt:Date.now()});
    switchSaTab("economy");
  };

  window.saDeleteCustomVideoGift=async gId=>{if(!confirm("🗑️ هل تريد حذف هدية الفيديو هذه؟"))return;await fbSet("custom_video_gifts/"+gId,null);switchSaTab("economy");};
  window.saOpenGlobalAgencyDefaultsModal=()=>openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#ffd700;margin-bottom:8px;">⚙️ إعدادات الوكالات العامة الموحدة</div><div style="font-size:11px;color:#aaa;text-align:right;">التارجت الأسبوعي العام (كوينز):</div><input type="number" inputmode="numeric" id="sa-glob-target-inp" class="sa-dialog-inp" value="${cachedGlobalAgency.target}"><div style="font-size:11px;color:#aaa;text-align:right;">نسبة مكافأة الوكيل الموحدة (%):</div><input type="number" inputmode="numeric" id="sa-glob-pct-inp" class="sa-dialog-inp" value="${cachedGlobalAgency.percent}" min="1" max="50"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveGlobalAgencyDefaults()">💾 حفظ الموحد</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-glob-target-inp");
  window.saSaveGlobalAgencyDefaults=async()=>{const tVal=Math.max(1000,Number($("sa-glob-target-inp")?.value||100000)),pVal=Math.max(0,Math.min(80,Number($("sa-glob-pct-inp")?.value||5)));closeSaActionDialog();await Promise.all([fbSet("admin/globalAgencyTarget",Math.floor(tVal)),fbSet("admin/globalAgencyPercent",pVal)]);switchSaTab("rooms");};
  window.saToggleAgencyStatus=async(rId,makeAg)=>{await Promise.all([fbSet("rooms/"+rId+"/isAgency",makeAg?true:null).catch(()=>{}),fbSet("rooms_directory/"+rId+"/isAgency",makeAg?true:null).catch(()=>{})]);switchSaTab("rooms");};
  window.saOpenRoomTargetOverrideModal=rId=>{const r=cachedMergedRooms[rId]||{};openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:14px;font-weight:bold;color:#00e5ff;margin-bottom:4px;">🎯 تخصيص تارجت ونسبة الغرفة</div><div style="font-size:11px;color:#bbb;margin-bottom:8px;">${r.name||rId}<br><small style="color:#888;">اتركه 0 للعودة للإعداد العام الموحد</small></div><div style="font-size:11px;color:#aaa;text-align:right;">التارجت الأسبوعي المخصص (0 = موحد):</div><input type="number" inputmode="numeric" id="sa-ov-target-inp" class="sa-dialog-inp" value="${Number(r.customTarget||0)}"><div style="font-size:11px;color:#aaa;text-align:right;">نسبة المكافأة المخصصة % (0 = موحد):</div><input type="number" inputmode="numeric" id="sa-ov-pct-inp" class="sa-dialog-inp" value="${Number(r.customPercent||0)}"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveRoomTargetOverride('${rId}')">💾 حفظ</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-ov-target-inp");};
  window.saSaveRoomTargetOverride=async rId=>{const tVal=Math.floor(Number($("sa-ov-target-inp")?.value||0)),pVal=Number($("sa-ov-pct-inp")?.value||0);closeSaActionDialog();const fT=tVal>0?tVal:null,fP=pVal>0?pVal:null;await Promise.all([fbSet("rooms/"+rId+"/customTarget",fT).catch(()=>{}),fbSet("rooms/"+rId+"/customPercent",fP).catch(()=>{}),fbSet("rooms_directory/"+rId+"/customTarget",fT).catch(()=>{}),fbSet("rooms_directory/"+rId+"/customPercent",fP).catch(()=>{})]);switchSaTab("rooms");};
  window.saOpenAgencyPayoutModal=rId=>{const r=cachedMergedRooms[rId]||{};if(!r.ownerId)return alert("⚠️ لا يوجد ID مسجّل لمالك هذه الغرفة بعد!");const wPts=Number(r.weeklyPoints||0),effP=(r.customPercent!==undefined&&r.customPercent!==null&&r.customPercent!=="")?Number(r.customPercent):cachedGlobalAgency.percent,autoCoins=Math.floor(wPts*(effP/100));openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#00e676;margin-bottom:6px;">💰 صرف مكافأة الوكيل</div><div style="font-size:12px;color:#fff;margin-bottom:4px;">الوكيل: <b>${r.owner||r.ownerId}</b> (ID: ${r.ownerId})</div><div style="background:#101020;border:1px solid #333;border-radius:10px;padding:8px;font-size:11px;color:#bbb;margin-bottom:8px;">طش الأسبوع: <b style="color:#00e5ff;">${wPts.toLocaleString()} 🪙</b> × النسبة: <b style="color:#ffd700;">${effP}%</b></div><div style="font-size:11px;color:#aaa;text-align:right;">المبلغ النهائي للإرسال (يمكنك تعديله يدوياً):</div><input type="number" inputmode="numeric" id="sa-payout-coins-inp" class="sa-dialog-inp" value="${autoCoins}"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn" onclick="saConfirmAgencyPayout('${rId}','${r.ownerId}')">✅ تأكيد الإرسال</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-payout-coins-inp");};
  window.saConfirmAgencyPayout=async(rId,ownerUid)=>{const sendAmt=Math.floor(Number($("sa-payout-coins-inp")?.value||0));if(sendAmt<=0||isNaN(sendAmt))return alert("⚠️ يرجى إدخال مبلغ صحيح أكبر من 0!");closeSaActionDialog();const ownerObj=await fbGet("users/"+ownerUid).catch(()=>null);if(!ownerObj||typeof ownerObj!=="object")return alert("❌ لم يتم العثور على حساب مالك الغرفة!");const nextCoins=Math.floor((ownerObj.coins||0)+sendAmt);await fbSet("users/"+ownerUid+"/coins",nextCoins);if(typeof userId!=="undefined"&&String(userId)===String(ownerUid)&&typeof updateCoinsUI==="function")updateCoinsUI(nextCoins);await fbPost("rooms/"+rId+"/chat",{type:"gift",text:`👑 [مكافأة الوكالة]: قامت الإدارة بصرف مكافأة ${sendAmt.toLocaleString()} كوينز لمالك الغرفة (${ownerObj.username||ownerUid})!`,time:Date.now()}).catch(()=>{});alert(`✅ تم إرسال ${sendAmt.toLocaleString()} كوينز إلى حساب الوكيل (${ownerObj.username||ownerUid}) بنجاح!`);};
  window.saResetRoomWeeklyPoints=async rId=>{if(!confirm("🔄 هل تريد تصفير عداد طش الأسبوع لهذه الغرفة؟"))return;await Promise.all([fbSet("rooms/"+rId+"/weeklyPoints",0).catch(()=>{}),fbSet("rooms_directory/"+rId+"/weeklyPoints",0).catch(()=>{})]);switchSaTab("rooms");};

  window.renderSaUsersList=function(){
    const wrap=$("sa-users-list-wrap");if(!wrap)return;
    const q=($("sa-user-search")?.value||"").trim().toLowerCase();
    const list=Object.entries(cachedUsers).filter(([uid,u])=>u&&typeof u==="object"&&!u.redirectedTo&&(!q||(u.username||"").toLowerCase().includes(q)||String(uid).toLowerCase().includes(q)));
    wrap.innerHTML=list.map(([uid,u])=>{
      const isBan=u.banned===true,rVip=Number(u.vip??u.vipLevel??0),rExp=Number(u.vipExpire??u.vipExpiry??0),vipLvl=(rVip>0&&(!rExp||Date.now()<=rExp))?rVip:0,cFrame=u.customIdFrame||"",isOwner=u.username&&u.username.trim().toLowerCase()===OWNER_USERNAME;
      return `<div class="sa-user-row" style="${isBan?'border-color:#ff5252;opacity:0.8;':''}"><div style="display:flex;justify-content:space-between;align-items:center;"><div><span style="font-weight:bold;color:#fff;font-size:13px;">${u.avatar||'😎'} ${u.username||'بدون اسم'}</span> <span style="background:#28284a;color:#00e5ff;padding:2px 6px;border-radius:6px;font-size:10px;">ID: ${uid}</span> ${vipLvl?`<span style="color:#ffd700;font-size:11px;font-weight:bold;">[VIP ${vipLvl}]</span>`:''} ${cFrame?`<span style="background:#4a148c;color:#f3e5f5;padding:1px 5px;border-radius:5px;font-size:10px;">🖼️ ${cFrame}</span>`:''} ${isBan?'<span style="color:#ff5252;font-size:11px;font-weight:bold;">[محظور]</span>':''}</div><div style="text-align:left;"><div style="font-size:12px;font-weight:bold;color:#ffd700;">${Math.floor(u.coins||0).toLocaleString()} 🪙</div><div style="font-size:11px;font-weight:bold;color:#00e5ff;">${Math.floor(u.diamonds||0).toLocaleString()} 💎</div></div></div><div style="font-size:11px;color:#999;margin-top:3px;">XP: ${Math.floor(u.xp||0).toLocaleString()}</div><div class="sa-user-actions"><button class="sa-mini-btn" onclick="saOpenEditCoinsModal('${uid}')">💰 الكوينز</button><button class="sa-mini-btn custom-rtp" onclick="saOpenEditDiamondsModal('${uid}')">💎 الدايموند</button><button class="sa-mini-btn" onclick="saOpenChangeIdModal('${uid}')">🆔 تغيير ID</button><button class="sa-mini-btn frame" onclick="saOpenCustomFrameModal('${uid}')">🖼️ إطار ID</button><button class="sa-mini-btn" onclick="saOpenGrantVipModal('${uid}')">👑 VIP</button>${isOwner?'':`<button class="sa-mini-btn" style="color:#ffab40;" onclick="saToggleBan('${uid}',${!isBan})">${isBan?'✅ فك الحظر':'🚫 حظر'}</button><button class="sa-mini-btn danger" onclick="saDeleteUserPermanently('${uid}')">🗑️ حذف</button>`}</div></div>`;
    }).join("")||`<div style="text-align:center;color:#888;padding:15px;">لا يوجد أعضاء مطابقون</div>`;
  };

  window.saOpenEditCoinsModal=uid=>{
    const u=cachedUsers[uid];if(!u)return;
    openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#ffd700;margin-bottom:4px;">💰 تعديل كوينز العضو</div><div style="font-size:12px;color:#bbb;margin-bottom:8px;">${u.username||uid} (ID: ${uid})<br>الكوينز الحالي: <b style="color:#ffd700;">${Math.floor(u.coins||0).toLocaleString()} 🪙</b></div><input type="number" inputmode="numeric" id="sa-edit-coins-inp" class="sa-dialog-inp" value="${Math.floor(u.coins||0)}"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveEditCoins('${uid}')">💾 حفظ الكوينز</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-edit-coins-inp");
  };
  window.saSaveEditCoins=async uid=>{
    const u=cachedUsers[uid];if(!u)return;
    const raw=$("sa-edit-coins-inp")?.value;
    if(raw===""||raw===null||isNaN(Number(raw)))return alert("⚠️ أدخل رقماً صحيحاً!");
    u.coins=Math.max(0,Math.floor(Number(raw)));closeSaActionDialog();
    await fbSet("users/"+uid+"/coins",u.coins);
    if(typeof userId!=="undefined"&&String(userId)===String(uid)&&typeof updateCoinsUI==="function")updateCoinsUI(u.coins);
    renderSaUsersList();
  };

  window.saOpenEditDiamondsModal=uid=>{
    const u=cachedUsers[uid];if(!u)return;
    openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#00e5ff;margin-bottom:4px;">💎 تعديل دايموند العضو</div><div style="font-size:12px;color:#bbb;margin-bottom:8px;">${u.username||uid} (ID: ${uid})<br>الدايموند الحالي: <b style="color:#00e5ff;">${Math.floor(u.diamonds||0).toLocaleString()} 💎</b></div><input type="number" inputmode="numeric" id="sa-edit-dia-inp" class="sa-dialog-inp" value="${Math.floor(u.diamonds||0)}"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveEditDiamonds('${uid}')">💾 حفظ الدايموند</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-edit-dia-inp");
  };
  window.saSaveEditDiamonds=async uid=>{
    const u=cachedUsers[uid];if(!u)return;
    const raw=$("sa-edit-dia-inp")?.value;
    if(raw===""||raw===null||isNaN(Number(raw)))return alert("⚠️ أدخل رقماً صحيحاً!");
    u.diamonds=Math.max(0,Math.floor(Number(raw)));closeSaActionDialog();
    await fbSet("users/"+uid+"/diamonds",u.diamonds);
    renderSaUsersList();
  };

  window.saOpenChangeIdModal=oldUid=>{
    const u=cachedUsers[oldUid];if(!u)return;
    openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#00e5ff;margin-bottom:4px;">🆔 تغيير رقم الـ ID</div><div style="font-size:12px;color:#bbb;margin-bottom:8px;">الحساب: <b>${u.username||oldUid}</b><br>الـ ID الحالي: <b style="color:#ffd700;">${oldUid}</b></div><input type="text" id="sa-new-uid-inp" class="sa-dialog-inp" placeholder="أدخل الـ ID الجديد..."><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveChangeUserId('${oldUid}')">✅ تغيير الآن</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-new-uid-inp");
  };
  window.saSaveChangeUserId=async oldUid=>{
    const u=cachedUsers[oldUid];if(!u)return;
    const newUid=($("sa-new-uid-inp")?.value||"").trim().replace(/[^a-zA-Z0-9_-]/g,"");
    if(!newUid||newUid===oldUid)return alert("⚠️ أدخل ID جديداً مختلفاً!");
    closeSaActionDialog();
    const ex=await fbGet("users/"+newUid);
    if(ex&&!ex.redirectedTo)return alert("❌ هذا الـ ID مستخدم بالفعل!");
    const cloned=Object.assign({},u);delete cloned.redirectedTo;
    await fbSet("users/"+newUid,cloned);
    if(cloned.username)await fbSet("username_to_uid/"+encodeURIComponent(String(cloned.username).trim().toLowerCase()),newUid).catch(()=>{});
    await fbSet("users/"+oldUid,{redirectedTo:newUid,redirectAt:Date.now()});
    delete cachedUsers[oldUid];cachedUsers[newUid]=cloned;renderSaUsersList();
    alert(`✅ تم تغيير الـ ID إلى (${newUid})!`);
  };

  window.saOpenCustomFrameModal=uid=>{
    const u=cachedUsers[uid];if(!u)return;
    openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#ce93d8;margin-bottom:4px;">🖼️ تعيين إطار ID مخصص</div><div style="font-size:11px;color:#bbb;margin-bottom:8px;">اسم الملف على GitHub (مثل x1.png) أو 0 لإزالة الإطار:</div><input type="text" id="sa-frame-inp" class="sa-dialog-inp" value="${u.customIdFrame||'x1.png'}"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveCustomIdFrame('${uid}')">💾 حفظ الإطار</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-frame-inp");
  };
  window.saSaveCustomIdFrame=async uid=>{
    const u=cachedUsers[uid];if(!u)return;
    const val=($("sa-frame-inp")?.value||"").trim();closeSaActionDialog();
    const finalF=(!val||val==="0")?null:val;
    await fbSet("users/"+uid+"/customIdFrame",finalF);
    if(finalF)u.customIdFrame=finalF;else delete u.customIdFrame;renderSaUsersList();
  };

  window.saOpenGrantVipModal=uid=>{
    const u=cachedUsers[uid];if(!u)return;
    const curVip=Number(u.vip??u.vipLevel??4)||4;
    openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#ffd700;margin-bottom:6px;">👑 منح أو إلغاء عضوية VIP</div><div style="font-size:11px;color:#aaa;text-align:right;">المستوى (0 لإلغاء VIP):</div><select id="sa-vip-lvl-sel" class="sa-dialog-sel"><option value="0" ${curVip===0?'selected':''}>0 - إلغاء الـ VIP</option><option value="1" ${curVip===1?'selected':''}>VIP 1 البرونزي</option><option value="2" ${curVip===2?'selected':''}>VIP 2 الفضي</option><option value="3" ${curVip===3?'selected':''}>VIP 3 الذهبي</option><option value="4" ${curVip===4?'selected':''}>VIP 4 الملكي</option></select><div style="font-size:11px;color:#aaa;text-align:right;">مدة الاشتراك بالأيام:</div><input type="number" inputmode="numeric" id="sa-vip-days-inp" class="sa-dialog-inp" value="30"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveGrantVip('${uid}')">✅ تطبيق</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-vip-days-inp");
  };
  window.saSaveGrantVip=async uid=>{
    const u=cachedUsers[uid];if(!u)return;
    const lvl=parseInt($("sa-vip-lvl-sel")?.value||"0",10),days=Math.max(1,parseInt($("sa-vip-days-inp")?.value||"30",10));
    closeSaActionDialog();
    if(lvl<=0){
      await Promise.all([fbSet("users/"+uid+"/vip",0),fbSet("users/"+uid+"/vipExpire",0),fbSet("users/"+uid+"/vipLevel",0),fbSet("users/"+uid+"/vipExpiry",0)]);
      u.vip=0;u.vipExpire=0;u.vipLevel=0;u.vipExpiry=0;
    }else{
      const exp=Date.now()+days*86400000;
      await Promise.all([fbSet("users/"+uid+"/vip",lvl),fbSet("users/"+uid+"/vipExpire",exp),fbSet("users/"+uid+"/vipLevel",lvl),fbSet("users/"+uid+"/vipExpiry",exp)]);
      u.vip=lvl;u.vipExpire=exp;u.vipLevel=lvl;u.vipExpiry=exp;
    }
    renderSaUsersList();
  };

  window.saOpenCustomRtpModal=(k,cur,lbl)=>openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#00e5ff;margin-bottom:4px;">🎛️ نسبة حظ مخصصة (${lbl})</div><div style="font-size:11px;color:#bbb;margin-bottom:8px;">أدخل رقماً من 10 إلى 200 (%):</div><input type="number" inputmode="numeric" id="sa-rtp-inp" class="sa-dialog-inp" value="${cur||85}" min="10" max="200"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveCustomRtp('${k}')">💾 حفظ</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-rtp-inp");
  window.saSaveCustomRtp=async k=>{const num=parseInt($("sa-rtp-inp")?.value||"",10);if(isNaN(num)||num>200||num<10)return alert("❌ أدخل رقماً بين 10 و 200!");closeSaActionDialog();await fbSet("admin/"+k,num);switchSaTab("economy");};

  window.saOpenTopupPoolModal=(k,lbl)=>openDialogWithFocus(`<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#ffd700;margin-bottom:4px;">➕ تغذية ${lbl}</div><div style="font-size:11px;color:#bbb;margin-bottom:8px;">أدخل كمية الكوينز المراد إضافتها للصندوق:</div><input type="number" inputmode="numeric" id="sa-pool-inp" class="sa-dialog-inp" value="10000"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveTopupPool('${k}')">➕ إضافة الآن</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>`,"sa-pool-inp");
  window.saSaveTopupPool=async k=>{const add=Number($("sa-pool-inp")?.value||0);if(!add||isNaN(add)||add<=0)return alert("⚠️ أدخل مبلغاً أكبر من 0!");closeSaActionDialog();const cur=Number((await fbGet("admin/"+k))||0);await fbSet("admin/"+k,Math.floor(cur+add));switchSaTab("economy");};

  window.saToggleBan=async(uid,st)=>{if(cachedUsers[uid]){await fbSet("users/"+uid+"/banned",st);cachedUsers[uid].banned=st;renderSaUsersList();}};
  window.saDeleteUserPermanently=async uid=>{if(cachedUsers[uid]&&confirm("⚠️ حذف الحساب نهائياً؟")){await fbSet("users/"+uid,null);delete cachedUsers[uid];renderSaUsersList();}};
  window.saSendGlobalBanner=async()=>{const inp=$("sa-global-msg");if(inp&&inp.value.trim()){inp.blur();await fbSet("global_banner",{text:"👑 [إعلان الإدارة]: "+inp.value.trim(),time:Date.now()});inp.value="";alert("✅ تم النشر!");}};
  window.saDeleteRoom=async rId=>{if(confirm("حذف الغرفة نهائياً؟")){await Promise.all([fbSet("rooms/"+rId,null).catch(()=>{}),fbSet("rooms_directory/"+rId,null).catch(()=>{})]);switchSaTab("rooms");}};
  window.saCleanEmptyRooms=async()=>{
    const[allR,dirR]=await Promise.all([fbGet("rooms").catch(()=>null),fbGet("rooms_directory").catch(()=>null)]);let cnt=0;const now=Date.now();
    for(const k of new Set([...Object.keys(dirR||{}),...Object.keys(allR||{})])){
      const r=Object.assign({},(dirR&&dirR[k])||{},(allR&&allR[k])||{});
      if((r.owner||"").trim()==="الإدارة"||k==="DolaRoom1"||k==="official_room"||r.isAgency===true)continue;
      let act=false;if(r.seats)for(let i=1;i<=8;i++)if(r.seats["seat_"+i]?.uid)act=true;
      if(!act&&r.presence)for(const ts of Object.values(r.presence))if(now-Number(ts||0)<=30000)act=true;
      if(!act){await Promise.all([fbSet("rooms/"+k,null).catch(()=>{}),fbSet("rooms_directory/"+k,null).catch(()=>{})]);cnt++;}
    }
    alert(`🧹 تم حذف (${cnt}) غرفة فارغة!`);switchSaTab("rooms");
  };
  window.saToggleFeature=async(k,st)=>{await fbSet("admin/"+k,st);switchSaTab("economy");};
  window.saSetSubRtp=async(k,v)=>{await fbSet("admin/"+k,v);switchSaTab("economy");};

  function injectOwnerButton(){
    if(!isSuperOwner())return;
    const profModal=$("profile-modal"),logoutBtn=$("dola-profile-logout-btn"),parent=logoutBtn?logoutBtn.parentNode:profModal;
    if(!parent)return;
    let btn=$("sa-profile-entry-btn");
    if(!btn){btn=document.createElement("button");btn.id="sa-profile-entry-btn";btn.type="button";btn.innerText="🛡️ لوحة تحكم المالك (Super Admin)";btn.onclick=openSuperAdminPanel;}
    if(logoutBtn&&logoutBtn.parentNode===parent){if(logoutBtn.nextSibling!==btn)parent.insertBefore(btn,logoutBtn.nextSibling);}
    else if(btn.parentNode!==parent)parent.appendChild(btn);
  }
  injectOwnerButton();setInterval(injectOwnerButton,400);

  let taps=0,tapT=null;
  document.addEventListener("click",e=>{if(!isSuperOwner()||!e.target.closest(".pro-id-frame-wrap"))return;taps++;clearTimeout(tapT);tapT=setTimeout(()=>{taps=0;},1200);if(taps>=3){taps=0;openSuperAdminPanel();}});
})();
