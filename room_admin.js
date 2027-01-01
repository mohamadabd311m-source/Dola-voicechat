// Dola VoiceChat - Room Admin Panel, Pre-Entry Password Gate & Flicker-Free Agency/Trend Badges (v33)
(function(){
  let roomAdminData={lockedSeats:{},mutedUsers:{},kickedUsers:{},mods:{},bgUrl:"",bgTheme:"default",password:"",roomName:"",ownerId:""};
  let isCurrentUserOwner=false,isCurrentUserMod=false,isApplyingBg=false,lastAppliedBgUrl="",lastAppliedBgTheme="";
  const PRESET_THEMES={
    default:{bg:"#1a1a2e",label:"ملكي داكن"},
    gold:{bg:"radial-gradient(circle at top, #3d2c10 0%, #14101c 100%)",label:"ليلي ذهبي"},
    nebula:{bg:"radial-gradient(circle at top, #281442 0%, #0f1024 100%)",label:"مجرة زرقاء"},
    crimson:{bg:"radial-gradient(circle at top, #421222 0%, #140d18 100%)",label:"مخملي"}
  };

  const style=document.createElement("style");
  style.textContent=
    '.room-nav-btn.admin-trigger{background:linear-gradient(90deg,#6a1b9a,#ab47bc)!important;border:1px solid #ffd700!important;color:#fff!important}'+
    '#dola-room-admin-modal{display:none;position:fixed;bottom:64px;left:8px;right:8px;max-height:74vh;overflow-y:auto;background:rgba(16,16,32,0.98);border:1.5px solid #ffd700;border-radius:16px;padding:12px;z-index:2147483638;box-shadow:0 -10px 30px rgba(0,0,0,0.92);direction:rtl}'+
    '#dola-room-admin-modal.open{display:block;animation:drawerSlideUp 0.2s ease-out}'+
    '.radmin-sec{background:#121226;border:1px solid #2e2e52;border-radius:12px;padding:10px;margin-bottom:10px}'+
    '.radmin-sec-title{font-size:12px;font-weight:bold;color:#ffd700;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}'+
    '.radmin-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}'+
    '.radmin-btn{background:#232342;border:1px solid #404070;color:#fff;padding:8px 6px;border-radius:9px;font-size:11.5px;font-weight:bold;cursor:pointer;text-align:center}'+
    '.radmin-btn.danger{background:#451822;border-color:#ff5252;color:#ff8a80}'+
    '.radmin-btn.gold{background:linear-gradient(90deg,#ffd700,#ff8f00);color:#000;border:none}'+
    '.radmin-seats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}'+
    '.radmin-seat-chip{background:#1d1d38;border:1px solid #3c3c68;color:#fff;padding:6px 2px;border-radius:8px;font-size:11px;font-weight:bold;text-align:center;cursor:pointer}'+
    '.radmin-seat-chip.locked{background:#4a151b;border-color:#ff5252;color:#ff8a80}'+
    '.radmin-user-pill{display:flex;justify-content:space-between;align-items:center;background:#1c1c36;border:1px solid #353560;padding:6px 9px;border-radius:8px;margin-bottom:5px;font-size:11.5px}'+
    '.radmin-mini-act{background:#2c2c54;border:1px solid #55558a;color:#fff;padding:3px 7px;border-radius:6px;font-size:10.5px;cursor:pointer;margin-right:3px}'+
    '.radmin-mini-act.red{background:#4a151b;border-color:#ff5252;color:#ff8a80}'+
    '#dola-room-pass-modal,#ra-prompt-modal{display:none;position:fixed;inset:0;background:rgba(5,5,15,0.92);z-index:2147483647;align-items:center;justify-content:center;padding:16px;direction:rtl}'+
    '#dola-room-pass-modal.open,#ra-prompt-modal.open{display:flex}'+
    '.rpass-box{width:100%;max-width:310px;background:#181832;border:1.5px solid #ffd700;border-radius:18px;padding:16px;text-align:center;box-shadow:0 12px 35px rgba(0,0,0,0.95)}'+
    '.rpass-inp{width:100%;box-sizing:border-box;background:#0e0e1e;border:1.5px solid #55558a;color:#ffd700;padding:10px;border-radius:11px;font-size:15px;font-weight:bold;text-align:center;margin:10px 0;outline:none}'+
    '.trend-top1-room-card{border:2px solid #ffd700!important;background:linear-gradient(135deg,#2e2110 0%,#1a1530 100%)!important;box-shadow:0 4px 18px rgba(255,215,0,0.35)!important;position:relative}'+
    '.dola-room-badges-bar{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px}'+
    '.trend-top1-badge{display:inline-flex;align-items:center;gap:3px;background:linear-gradient(90deg,#ff1744,#ff8f00);color:#fff;font-size:10px;font-weight:bold;padding:2px 8px;border-radius:9px;border:1px solid #ffd700}'+
    '.agency-room-badge{display:inline-flex;align-items:center;gap:3px;background:linear-gradient(90deg,#ffd700,#ffa000);color:#000;font-size:10px;font-weight:bold;padding:2px 8px;border-radius:9px}'+
    '.locked-room-badge{display:inline-flex;align-items:center;gap:3px;background:rgba(255,82,82,0.22);border:1px solid #ff5252;color:#ff8a80;font-size:10px;font-weight:bold;padding:2px 7px;border-radius:9px}';
  document.head.appendChild(style);

  const adminModal=document.createElement("div");adminModal.id="dola-room-admin-modal";document.body.appendChild(adminModal);

  const passModal=document.createElement("div");passModal.id="dola-room-pass-modal";
  passModal.innerHTML='<div class="rpass-box"><div style="font-size:28px;margin-bottom:4px;">🔐</div><div style="font-size:15px;font-weight:bold;color:#ffd700;">غرفة محمية بكلمة سر</div><div id="rpass-room-title" style="font-size:11px;color:#bbb;margin-top:3px;">أدخل كلمة سر الغرفة للدخول</div><input type="password" id="rpass-input" class="rpass-inp" placeholder="••••••" onkeydown="if(event.key===\'Enter\') submitRoomPasswordGate()"><div id="rpass-err" style="color:#ff5252;font-size:11px;margin-bottom:8px;display:none;">❌ كلمة السر غير صحيحة!</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><button type="button" class="radmin-btn gold" style="padding:9px;" onclick="submitRoomPasswordGate()">✅ دخول</button><button type="button" class="radmin-btn danger" style="padding:9px;" onclick="cancelRoomPasswordGate()">إلغاء</button></div></div>';
  document.body.appendChild(passModal);

  const raPromptModal=document.createElement("div");raPromptModal.id="ra-prompt-modal";
  raPromptModal.innerHTML='<div class="rpass-box"><div id="ra-pm-title" style="font-size:15px;font-weight:bold;color:#ffd700;">...</div><div id="ra-pm-sub" style="font-size:11px;color:#bbb;margin-top:3px;"></div><input type="text" id="ra-pm-inp" class="rpass-inp" style="color:#fff;font-size:13px;" onkeydown="if(event.key===\'Enter\') submitRaCustomPrompt()"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><button type="button" class="radmin-btn gold" style="padding:9px;" onclick="submitRaCustomPrompt()">✅ اعتماد</button><button type="button" class="radmin-btn danger" style="padding:9px;" onclick="closeRaCustomPrompt()">إلغاء</button></div></div>';
  document.body.appendChild(raPromptModal);

  let raPromptCallback=null;
  function openRaCustomPrompt(title,sub,placeholder,defVal,cb){
    raPromptCallback=cb;
    document.getElementById("ra-pm-title").innerText=title;
    document.getElementById("ra-pm-sub").innerText=sub||"";
    const inp=document.getElementById("ra-pm-inp");
    inp.placeholder=placeholder||"";
    inp.value=defVal||"";
    raPromptModal.classList.add("open");
    setTimeout(()=>{inp.focus();},70);
  }
  window.closeRaCustomPrompt=()=>{
    const inp=document.getElementById("ra-pm-inp");if(inp)inp.blur();
    if(document.activeElement)document.activeElement.blur();
    setTimeout(()=>raPromptModal.classList.remove("open"),40);
  };
  window.submitRaCustomPrompt=()=>{
    const val=document.getElementById("ra-pm-inp")?.value||"";
    window.closeRaCustomPrompt();
    if(typeof raPromptCallback==="function")raPromptCallback(val);
  };

  function checkSuperAdmin(){
    const u=(typeof username!=="undefined"&&username)?String(username).trim().toLowerCase():"",id=(typeof userId!=="undefined"&&userId)?String(userId).trim():"";
    return u==="hamooda"||id==="111111";
  }

  function evaluatePermissions(){
    const uid=(typeof userId!=="undefined"&&userId)?String(userId).trim():"",uClean=(typeof username!=="undefined"&&username)?String(username).trim().toLowerCase():"";
    const rOwnerName=(typeof activeRoomOwner!=="undefined"&&activeRoomOwner)?String(activeRoomOwner).trim().toLowerCase():"";
    const dbOwnerId=roomAdminData.ownerId?String(roomAdminData.ownerId).trim():"";
    isCurrentUserOwner=checkSuperAdmin()||(dbOwnerId&&dbOwnerId===uid)||(rOwnerName&&uClean&&rOwnerName===uClean);
    isCurrentUserMod=isCurrentUserOwner||!!(roomAdminData.mods&&roomAdminData.mods[uid]);
    const roomNav=document.getElementById("dola-room-nav");
    if(roomNav){
      let btn=document.getElementById("rnav-admin-btn");
      if(isCurrentUserMod){
        if(!btn){btn=document.createElement("div");btn.id="rnav-admin-btn";btn.className="room-nav-btn admin-trigger";btn.innerHTML="⚙️ الإدارة";btn.onclick=()=>window.toggleRoomAdminDrawer();roomNav.appendChild(btn);}
      }else if(btn){btn.remove();adminModal.classList.remove("open");}
    }
  }

  let pendingEntryArgs=null,expectedRoomPassword="",verifiedRoomIdForSession="";
  window.cancelRoomPasswordGate=()=>{
    const inp=document.getElementById("rpass-input");if(inp)inp.blur();
    if(document.activeElement)document.activeElement.blur();
    setTimeout(()=>{passModal.classList.remove("open");pendingEntryArgs=null;expectedRoomPassword="";},40);
  };

  window.submitRoomPasswordGate=async()=>{
    const inp=document.getElementById("rpass-input"),val=(inp?.value||"").trim();
    if(val!==expectedRoomPassword){
      document.getElementById("rpass-err").style.display="block";
      if(inp){inp.value="";inp.focus();}
      return;
    }
    const args=pendingEntryArgs;
    verifiedRoomIdForSession=args?String(args[0]):"";
    if(inp)inp.blur();
    if(document.activeElement)document.activeElement.blur();
    setTimeout(async()=>{
      passModal.classList.remove("open");
      pendingEntryArgs=null;
      if(args&&typeof origEnterRoom==="function")await origEnterRoom.apply(window,args);
    },50);
  };

  const origEnterRoom=window.enterRoom;
  if(typeof origEnterRoom==="function"){
    window.enterRoom=async function(rId,rName,rOwner){
      const idStr=String(rId||"").trim();
      if(idStr&&!checkSuperAdmin()&&verifiedRoomIdForSession!==idStr&&typeof fbGet==="function"){
        try{
          const[r1,r2]=await Promise.all([fbGet("rooms/"+idStr).catch(()=>null),fbGet("rooms_directory/"+idStr).catch(()=>null)]);
          const rObj=Object.assign({},r2||{},r1||{});
          const uidStr=(typeof userId!=="undefined"&&userId)?String(userId).trim():"";
          const uClean=(typeof username!=="undefined"&&username)?String(username).trim().toLowerCase():"";
          const isOwner=uidStr&&(String(rObj.ownerId||"")===uidStr||(rObj.owner&&String(rObj.owner).trim().toLowerCase()===uClean));
          if(!isOwner){
            if(rObj.kickedUsers&&uidStr&&rObj.kickedUsers[uidStr]){
              alert("🚫 تم طردك وحظرك من دخول هذه الغرفة!");
              return;
            }
            const pass=(rObj.password!==undefined&&rObj.password!==null)?String(rObj.password).trim():"";
            if(pass.length>0){
              pendingEntryArgs=[rId,rName,rOwner];
              expectedRoomPassword=pass;
              const titleEl=document.getElementById("rpass-room-title");
              if(titleEl)titleEl.innerText="غرفة: "+(rObj.name||rName||idStr);
              document.getElementById("rpass-err").style.display="none";
              const inp=document.getElementById("rpass-input");if(inp)inp.value="";
              passModal.classList.add("open");
              setTimeout(()=>{if(inp)inp.focus();},70);
              return;
            }
          }
        }catch(e){}
      }
      verifiedRoomIdForSession="";
      return origEnterRoom.apply(this,arguments);
    };
  }

  function applyRoomBackgroundVisuals(){
    if(isApplyingBg)return;
    const screen=document.getElementById("room-screen")||document.querySelector(".room-container")||document.body;if(!screen)return;
    const targetUrl=(typeof activeRoomId!=="undefined"&&activeRoomId)?(roomAdminData.bgUrl||""):"",targetTheme=(typeof activeRoomId!=="undefined"&&activeRoomId)?(roomAdminData.bgTheme||"default"):"default";
    if(targetUrl===lastAppliedBgUrl&&targetTheme===lastAppliedBgTheme)return;
    isApplyingBg=true;lastAppliedBgUrl=targetUrl;lastAppliedBgTheme=targetTheme;
    try{
      if(targetUrl){screen.style.backgroundImage=`linear-gradient(rgba(10,10,20,0.45),rgba(10,10,20,0.68)), url("${targetUrl}")`;screen.style.backgroundSize="cover";screen.style.backgroundPosition="center";screen.style.backgroundAttachment="fixed";}
      else{screen.style.backgroundImage="none";screen.style.background=(PRESET_THEMES[targetTheme]||PRESET_THEMES.default).bg;}
    }finally{isApplyingBg=false;}
  }

  const origClickSeat=window.clickSeat;
  window.clickSeat=async function(seatNum){
    if(typeof activeRoomId!=="undefined"&&activeRoomId){
      const occ=(typeof seatsData==="object"&&seatsData)?seatsData["seat_"+seatNum]:null;
      if(!occ||!occ.uid){
        if(roomAdminData.lockedSeats&&roomAdminData.lockedSeats["seat_"+seatNum]&&!isCurrentUserMod){if(typeof showToast==="function")showToast("🔒 هذا الكرسي مقفل من قِبل الإدارة!");return;}
        const uid=(typeof userId!=="undefined"&&userId)?String(userId):"";
        if(uid&&roomAdminData.mutedUsers&&roomAdminData.mutedUsers[uid]){if(typeof showToast==="function")showToast("🔇 أنت مكتوم من المايك في هذه الغرفة!");return;}
      }
    }
    if(typeof origClickSeat==="function")return origClickSeat.apply(this,arguments);
  };

  window.toggleRoomAdminDrawer=function(force){
    if(!isCurrentUserMod)return;
    const open=(typeof force==="boolean")?force:!adminModal.classList.contains("open");
    if(open){if(typeof toggleGiftsDrawer==="function")toggleGiftsDrawer(false);renderRoomAdminPanel();adminModal.classList.add("open");}
    else adminModal.classList.remove("open");
  };

  function renderRoomAdminPanel(){
    if(!isCurrentUserMod)return;
    let seatsHtml="";
    for(let i=1;i<=8;i++){const l=!!(roomAdminData.lockedSeats&&roomAdminData.lockedSeats["seat_"+i]);seatsHtml+=`<div class="radmin-seat-chip ${l?"locked":""}" onclick="raToggleLockSeat(${i})">${l?"🔒":"🔓"} مايك ${i}</div>`;}
    let spHtml="";
    for(let i=1;i<=8;i++){const o=typeof seatsData==="object"&&seatsData&&seatsData["seat_"+i];if(o&&o.uid){const isM=!!(roomAdminData.mutedUsers&&roomAdminData.mutedUsers[o.uid]),isMod=!!(roomAdminData.mods&&roomAdminData.mods[o.uid]),isTargetOwner=(roomAdminData.ownerId&&String(roomAdminData.ownerId)===String(o.uid))||String(o.uname).toLowerCase()==="hamooda";spHtml+=`<div class="radmin-user-pill"><span>🎤 #${i} <b>${o.uname}</b> ${isMod?"🛡️":""}</span><div>${!isTargetOwner?`<button class="radmin-mini-act" onclick="raToggleMuteUser('${o.uid}','${o.uname}')">${isM?"🔊 فك":"🔇 كتم"}</button><button class="radmin-mini-act" onclick="raKickFromSeat(${i})">⬇ إنزال</button><button class="radmin-mini-act red" onclick="raKickFromRoom('${o.uid}','${o.uname}',${i})">🚫 طرد</button>`:`<span style="color:#ffd700;font-size:10px;">المالك</span>`}</div></div>`;}}
    if(!spHtml)spHtml='<div style="font-size:11px;color:#888;text-align:center;padding:6px;">لا يوجد متحدثون على الكراسي حالياً</div>';

    let modsHtml="";
    if(isCurrentUserOwner){
      const mList=Object.entries(roomAdminData.mods||{});
      modsHtml=`<div class="radmin-sec"><div class="radmin-sec-title"><span>🛡️ مشرفو الغرفة (${mList.length})</span></div>${mList.length?mList.map(([u,n])=>`<div class="radmin-user-pill"><span>🛡️ ${n} (${u})</span><button class="radmin-mini-act red" onclick="raRemoveModerator('${u}')">❌ إزالة</button></div>`).join(""):'<div style="font-size:11px;color:#888;text-align:center;">اضغط على صورة أي عضو جالس لتعيينه مشرفاً</div>'}</div>`;
    }

    const kickedList=Object.entries(roomAdminData.kickedUsers||{});
    const kickedHtml=kickedList.length?`<div class="radmin-sec"><div class="radmin-sec-title"><span>🚫 المطرودون من الغرفة (${kickedList.length})</span></div>${kickedList.map(([u,n])=>`<div class="radmin-user-pill"><span>🚫 ${n} (${u})</span><button class="radmin-mini-act" onclick="raUnbanFromRoom('${u}')">✅ سماح بالدخول</button></div>`).join("")}</div>`:"";
    const hasPass=!!(roomAdminData.password&&String(roomAdminData.password).trim().length>0);

    adminModal.innerHTML=`
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #2e2e52;padding-bottom:8px;margin-bottom:10px;">
        <span style="font-size:14px;font-weight:bold;color:#ffd700;">👑 لوحة ${isCurrentUserOwner?"صاحب الغرفة":"مشرف الغرفة"}</span>
        <button onclick="toggleRoomAdminDrawer(false)" style="background:#d32f2f;color:#fff;border:none;border-radius:8px;padding:4px 10px;font-size:11px;font-weight:bold;cursor:pointer;">إغلاق ✖</button>
      </div>
      <div class="radmin-sec">
        <div class="radmin-sec-title"><span>🎛️ التحكم بالمايكات والدردشة</span></div>
        <div class="radmin-grid" style="margin-bottom:8px;">
          <button class="radmin-btn" onclick="raLockAllSeats(true)">🔒 قفل كل المايكات</button>
          <button class="radmin-btn" onclick="raLockAllSeats(false)">🔓 فتح كل المايكات</button>
          <button class="radmin-btn danger" onclick="raClearRoomChat()">🧹 مسح الدردشة</button>
          <button class="radmin-btn" onclick="raSendRoomNotice()">📢 تنبيه بالغرفة</button>
          <button class="radmin-btn" style="grid-column:span 2;border-color:#00e5ff;color:#84ffff;" onclick="raCleanGhostSeats()">🧽 تنظيف الكراسي المعلقة</button>
        </div>
        <div class="radmin-seats-row">${seatsHtml}</div>
      </div>
      <div class="radmin-sec"><div class="radmin-sec-title"><span>👥 المتحدثون الآن</span></div>${spHtml}</div>
      ${modsHtml}
      ${isCurrentUserOwner?`
      <div class="radmin-sec">
        <div class="radmin-sec-title"><span>🔐 خصوصية الغرفة</span></div>
        <div class="radmin-grid">
          <button class="radmin-btn ${hasPass?'gold':''}" onclick="raSetRoomPassword()">${hasPass?'🔑 تغيير كلمة السر ('+roomAdminData.password+')':'🔐 قفل الغرفة بكلمة سر'}</button>
          <button class="radmin-btn danger" onclick="raRemoveRoomPassword()">🔓 إلغاء كلمة السر</button>
        </div>
      </div>
      <div class="radmin-sec">
        <div class="radmin-sec-title"><span>🖼️ خلفية الغرفة الكاملة</span></div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;">
          ${Object.entries(PRESET_THEMES).map(([k,v])=>`<button class="radmin-btn" style="font-size:10.5px;padding:6px 2px;" onclick="raApplyPresetTheme('${k}')">${v.label}</button>`).join("")}
        </div>
        <div class="radmin-grid">
          <button class="radmin-btn" onclick="raSetBgByUrl()">🔗 رابط صورة</button>
          <label class="radmin-btn" style="display:block;margin:0;">📷 من الاستوديو<input type="file" accept="image/*" style="display:none;" onchange="raUploadBgFromDevice(this)"></label>
        </div>
      </div>`:""}
      ${kickedHtml}
    `;
  }

  window.raCleanGhostSeats=async()=>{
    if(!activeRoomId||!isCurrentUserMod)return;
    const[sObj,pObj]=await Promise.all([fbGet("rooms/"+activeRoomId+"/seats").catch(()=>null),fbGet("rooms/"+activeRoomId+"/presence").catch(()=>null)]);
    if(!sObj)return;
    const now=Date.now();let cleaned=0;
    for(let i=1;i<=8;i++){
      const occ=sObj["seat_"+i];
      if(occ&&occ.uid){
        const lastSeen=pObj?Number(pObj[occ.uid]||0):0;
        if(!lastSeen||(now-lastSeen>25000)){
          if(typeof seatsData!=="undefined"&&seatsData)delete seatsData["seat_"+i];
          await fbSet("rooms/"+activeRoomId+"/seats/seat_"+i,null).catch(()=>{});
          cleaned++;
        }
      }
    }
    if(typeof renderSeatsAndTargets==="function")renderSeatsAndTargets();
    renderRoomAdminPanel();
    if(typeof showToast==="function")showToast(cleaned>0?`🧽 تم تنظيف (${cleaned}) كرسي معلّق بنجاح!`:"✅ جميع الكراسي نشطة ولا يوجد كرسي معلّق");
  };

  window.raToggleLockSeat=async s=>{if(!activeRoomId||!isCurrentUserMod)return;const k="seat_"+s,nx=!(roomAdminData.lockedSeats&&roomAdminData.lockedSeats[k]);await fbSet(`rooms/${activeRoomId}/lockedSeats/${k}`,nx?true:null);roomAdminData.lockedSeats=roomAdminData.lockedSeats||{};if(nx)roomAdminData.lockedSeats[k]=true;else delete roomAdminData.lockedSeats[k];renderRoomAdminPanel();};
  window.raLockAllSeats=async l=>{if(!activeRoomId||!isCurrentUserMod)return;const o={};if(l)for(let i=1;i<=8;i++)o["seat_"+i]=true;await fbSet(`rooms/${activeRoomId}/lockedSeats`,l?o:null);roomAdminData.lockedSeats=o;renderRoomAdminPanel();};
  window.raKickFromSeat=async s=>{if(!activeRoomId||!isCurrentUserMod)return;if(typeof seatsData!=="undefined"&&seatsData)delete seatsData["seat_"+s];await fbSet(`rooms/${activeRoomId}/seats/seat_${s}`,null);if(typeof renderSeatsAndTargets==="function")renderSeatsAndTargets();renderRoomAdminPanel();};
  window.raToggleMuteUser=async(u,n)=>{if(!activeRoomId||!isCurrentUserMod)return;const nx=!(roomAdminData.mutedUsers&&roomAdminData.mutedUsers[u]);await fbSet(`rooms/${activeRoomId}/mutedUsers/${u}`,nx?true:null);roomAdminData.mutedUsers=roomAdminData.mutedUsers||{};if(nx)roomAdminData.mutedUsers[u]=true;else delete roomAdminData.mutedUsers[u];renderRoomAdminPanel();};
  window.raKickFromRoom=async(u,n,s)=>{if(!activeRoomId||!isCurrentUserMod)return;if(s)await raKickFromSeat(s);await fbSet(`rooms/${activeRoomId}/kickedUsers/${u}`,n||u);await fbPost(`rooms/${activeRoomId}/chat`,{type:"gift",text:`🚫 قامت إدارة الغرفة بطرد (${n||u}) من الغرفة.`,time:Date.now()});renderRoomAdminPanel();};
  window.raUnbanFromRoom=async u=>{if(!activeRoomId||!isCurrentUserMod)return;await fbSet(`rooms/${activeRoomId}/kickedUsers/${u}`,null);if(roomAdminData.kickedUsers)delete roomAdminData.kickedUsers[u];renderRoomAdminPanel();};
  window.raAddModerator=async(u,n)=>{if(!activeRoomId||!isCurrentUserOwner)return;await fbSet(`rooms/${activeRoomId}/mods/${u}`,n||u);roomAdminData.mods=roomAdminData.mods||{};roomAdminData.mods[u]=n||u;await fbPost(`rooms/${activeRoomId}/chat`,{type:"gift",text:`⭐ قام صاحب الغرفة بتعيين (${n||u}) مشرفاً في الغرفة!`,time:Date.now()});renderRoomAdminPanel();};
  window.raRemoveModerator=async u=>{if(!activeRoomId||!isCurrentUserOwner)return;await fbSet(`rooms/${activeRoomId}/mods/${u}`,null);if(roomAdminData.mods)delete roomAdminData.mods[u];renderRoomAdminPanel();};
  window.raClearRoomChat=async()=>{if(!activeRoomId||!isCurrentUserMod)return;await fbSet(`rooms/${activeRoomId}/chat`,null);const cb=document.getElementById("chat-box");if(cb)cb.innerHTML="";await fbPost(`rooms/${activeRoomId}/chat`,{type:"gift",text:"🧹 قامت إدارة الغرفة بمسح سجل الدردشة.",time:Date.now()});};

  window.raSendRoomNotice=()=>{
    if(!activeRoomId||!isCurrentUserMod)return;
    openRaCustomPrompt("📢 تنبيه داخل الغرفة","اكتب الرسالة التي ستظهر للجميع في الدردشة:","اكتب التنبيه هنا...","",async(m)=>{
      if(m&&m.trim())await fbPost(`rooms/${activeRoomId}/chat`,{type:"gift",text:`👑 [إدارة الغرفة]: ${m.trim()}`,time:Date.now()});
    });
  };

  window.raSetRoomPassword=()=>{
    if(!activeRoomId||!isCurrentUserOwner)return;
    openRaCustomPrompt("🔐 قفل الغرفة بكلمة سر","أدخل كلمة السر الجديدة للغرفة:","مثال: 1234",roomAdminData.password||"",async(p)=>{
      if(p!==null&&p.trim()){
        const clean=p.trim();
        await Promise.all([fbSet(`rooms/${activeRoomId}/password`,clean).catch(()=>{}),fbSet(`rooms_directory/${activeRoomId}/password`,clean).catch(()=>{})]);
        roomAdminData.password=clean;
        renderRoomAdminPanel();
        if(typeof showToast==="function")showToast("🔐 تم تفعيل كلمة سر الغرفة بنجاح!");
      }
    });
  };

  window.raRemoveRoomPassword=async()=>{if(!activeRoomId||!isCurrentUserOwner)return;await Promise.all([fbSet(`rooms/${activeRoomId}/password`,null).catch(()=>{}),fbSet(`rooms_directory/${activeRoomId}/password`,null).catch(()=>{})]);roomAdminData.password="";renderRoomAdminPanel();if(typeof showToast==="function")showToast("🔓 تم إلغاء كلمة سر الغرفة");};
  window.raApplyPresetTheme=async t=>{if(!activeRoomId||!isCurrentUserOwner)return;await Promise.all([fbSet(`rooms/${activeRoomId}/bgUrl`,null),fbSet(`rooms/${activeRoomId}/bgTheme`,t)]);roomAdminData.bgUrl="";roomAdminData.bgTheme=t;applyRoomBackgroundVisuals();};

  window.raSetBgByUrl=()=>{
    if(!activeRoomId||!isCurrentUserOwner)return;
    openRaCustomPrompt("🔗 رابط صورة الخلفية","الصق رابط الصورة المباشر (https://...):","https://...","",async(u)=>{
      if(u&&u.trim().startsWith("http")){
        await fbSet(`rooms/${activeRoomId}/bgUrl`,u.trim());
        roomAdminData.bgUrl=u.trim();
        applyRoomBackgroundVisuals();
      }
    });
  };

  window.raUploadBgFromDevice=inp=>{if(!activeRoomId||!isCurrentUserOwner)return;const f=inp.files&&inp.files[0];if(!f)return;const rd=new FileReader();rd.onload=ev=>{const im=new Image();im.onload=async()=>{const c=document.createElement("canvas");c.width=480;c.height=800;c.getContext("2d").drawImage(im,0,0,480,800);const d=c.toDataURL("image/jpeg",0.65);await fbSet(`rooms/${activeRoomId}/bgUrl`,d);roomAdminData.bgUrl=d;applyRoomBackgroundVisuals();};im.src=ev.target.result;};rd.readAsDataURL(f);inp.value="";};

  // Cached Lobby Metadata (Trend #1 + Agency Badge + Password Badge) - Zero Flicker
  let cachedRoomsMetaMap={},cachedTopTrendRoom=null,lastTrendFetchTs=0;

  function applyCachedLobbyBadgesDom(){
    const lobbyList=document.getElementById("rooms-list");
    if(!lobbyList)return;
    const cards=lobbyList.querySelectorAll(".room-card, [onclick*='enterRoom']");
    let topCardNode=null;

    cards.forEach(card=>{
      const oc=card.getAttribute("onclick")||"";
      let matchedId="",matchedMeta=null;
      for(const[rId,meta]of Object.entries(cachedRoomsMetaMap)){
        if(oc.includes("'"+rId+"'")||oc.includes('"'+rId+'"')||(meta.name&&card.innerText.includes(meta.name))){
          matchedId=rId;matchedMeta=meta;break;
        }
      }
      if(!matchedMeta)return;

      const isTop1=cachedTopTrendRoom&&cachedTopTrendRoom.id===matchedId&&cachedTopTrendRoom.pts>0;
      const isAgency=matchedMeta.isAgency===true;
      const isLocked=!!(matchedMeta.password&&String(matchedMeta.password).trim().length>0);

      if(isTop1){
        card.classList.add("trend-top1-room-card");
        topCardNode=card;
      }

      if(isTop1||isAgency||isLocked){
        let bar=card.querySelector(".dola-room-badges-bar");
        if(!bar){
          bar=document.createElement("div");
          bar.className="dola-room-badges-bar";
          card.insertBefore(bar,card.firstChild);
        }
        let html="";
        if(isTop1)html+=`<span class="trend-top1-badge">🔥 ترند #1 (${cachedTopTrendRoom.pts.toLocaleString()} 🪙)</span>`;
        if(isAgency)html+=`<span class="agency-room-badge">👑 وكالة معتمدة</span>`;
        if(isLocked)html+=`<span class="locked-room-badge">🔐 محمية</span>`;
        if(bar.innerHTML!==html)bar.innerHTML=html;
      }
    });

    if(topCardNode&&lobbyList.firstChild!==topCardNode){
      lobbyList.insertBefore(topCardNode,lobbyList.firstChild);
    }
  }

  async function refreshLobbyRoomsMetaCache(){
    if(Date.now()-lastTrendFetchTs<7000){applyCachedLobbyBadgesDom();return;}
    lastTrendFetchTs=Date.now();
    try{
      const[dirR,allR]=await Promise.all([fbGet("rooms_directory").catch(()=>null),fbGet("rooms").catch(()=>null)]);
      const merged={};
      new Set([...Object.keys(dirR||{}),...Object.keys(allR||{})]).forEach(k=>{merged[k]=Object.assign({},(dirR&&dirR[k])||{},(allR&&allR[k])||{});});
      cachedRoomsMetaMap=merged;
      let topRoom=null,maxPts=0;
      for(const[id,r]of Object.entries(merged)){
        const pts=Number(r.weeklyPoints||r.totalPoints||0);
        if(pts>maxPts){maxPts=pts;topRoom={id,name:r.name||id,pts};}
      }
      if(topRoom&&maxPts>0)cachedTopTrendRoom=topRoom;
      applyCachedLobbyBadgesDom();
    }catch(e){}
  }

  const origLoadRoomsList=window.loadRoomsList;
  if(typeof origLoadRoomsList==="function"){
    window.loadRoomsList=async function(){
      const res=await origLoadRoomsList.apply(this,arguments);
      applyCachedLobbyBadgesDom();
      refreshLobbyRoomsMetaCache();
      return res;
    };
  }

  const lobbyObsTarget=document.getElementById("rooms-list");
  if(lobbyObsTarget){
    const obs=new MutationObserver(()=>applyCachedLobbyBadgesDom());
    obs.observe(lobbyObsTarget,{childList:true});
  }

  let lastSync=0;
  setInterval(async()=>{
    try{
      if(window.isPlayingGame)return;
      if(typeof activeRoomId==="undefined"||!activeRoomId){
        isCurrentUserOwner=false;isCurrentUserMod=false;
        roomAdminData={lockedSeats:{},mutedUsers:{},kickedUsers:{},mods:{},bgUrl:"",bgTheme:"default",password:"",roomName:"",ownerId:""};
        adminModal.classList.remove("open");applyRoomBackgroundVisuals();
        refreshLobbyRoomsMetaCache();
        return;
      }
      evaluatePermissions();applyRoomBackgroundVisuals();
      const uid=(typeof userId!=="undefined"&&userId)?String(userId):"";
      if(uid&&roomAdminData.kickedUsers&&roomAdminData.kickedUsers[uid]&&!checkSuperAdmin()){alert("🚫 تم طردك وحظرك من هذه الغرفة!");if(typeof exitCurrentRoom==="function")exitCurrentRoom();return;}
      if(uid&&roomAdminData.mutedUsers&&roomAdminData.mutedUsers[uid]&&typeof mySeat!=="undefined"&&mySeat&&!isCurrentUserMod){if(typeof leaveMic==="function")await leaveMic();}
      if(Date.now()-lastSync>3000&&typeof fbGet==="function"){
        lastSync=Date.now();
        const[r1,r2]=await Promise.all([fbGet("rooms/"+activeRoomId).catch(()=>null),fbGet("rooms_directory/"+activeRoomId).catch(()=>null)]);
        const r=Object.assign({},r2||{},r1||{});
        if(r&&typeof r==="object"){
          roomAdminData.lockedSeats=r.lockedSeats||{};roomAdminData.mutedUsers=r.mutedUsers||{};roomAdminData.kickedUsers=r.kickedUsers||{};roomAdminData.mods=r.mods||{};
          roomAdminData.bgUrl=r.bgUrl||"";roomAdminData.bgTheme=r.bgTheme||"default";roomAdminData.password=r.password||"";
          roomAdminData.ownerId=r.ownerId||"";
          if(r.name)roomAdminData.roomName=r.name;
          if(!r.ownerId&&isCurrentUserOwner&&uid)fbSet("rooms/"+activeRoomId+"/ownerId",uid).catch(()=>{});
          if(uid)fbSet(`rooms/${activeRoomId}/presence/${uid}`,Date.now()).catch(()=>{});
          evaluatePermissions();applyRoomBackgroundVisuals();
        }
      }
    }catch(e){}
  },500);
})();
