// Dola VoiceChat - Full-Screen Tab Views, VIP Store Safe, Unified Formatting & Smooth Performance (v22)
(function(){
  let currentLobbyTab="rooms",myProfilePhoto="",myCurrentVip=0,myCustomIdFrame="",myDiamonds=0,myAgencyInfo=null,myPendingAgencyInvite=null,userPhotosCache={},userMetaCache={},lastPhotoFetchTime=0,lastSeenReactionId="",trackedRoomForReaction="";
  const DEFAULT_AVATAR_SVG="data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="#1e2436"/><circle cx="60" cy="45" r="21" fill="#8fa3b8"/><path d="M22 106 C22 79, 98 79, 98 106 Z" fill="#8fa3b8"/></svg>');
  const SEAT_REACTIONS=["😂","❤️","🔥","👏","😍","😭","👑","🎉"];

  if(!document.getElementById("dola-ui-pro-css")){
    const lnk=document.createElement("link");
    lnk.id="dola-ui-pro-css";lnk.rel="stylesheet";lnk.href="ui_pro.css?v="+Date.now();
    document.head.appendChild(lnk);
  }

  function loadPhotoFromStorage(u){if(!u)return"";if(userPhotosCache[u])return userPhotosCache[u];try{const s=localStorage.getItem("dola_pimg_"+u);if(s){userPhotosCache[u]=s;return s;}}catch(e){}return"";}
  function savePhotoToStorage(u,d){if(!u||!d)return;userPhotosCache[u]=d;try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("dola_pimg_"))ks.push(k);}if(ks.length>15)localStorage.removeItem(ks[0]);localStorage.setItem("dola_pimg_"+u,d);}catch(e){}}

  let vpMeta=document.querySelector('meta[name="viewport"]');
  if(!vpMeta){vpMeta=document.createElement("meta");vpMeta.name="viewport";document.head.appendChild(vpMeta);}
  vpMeta.content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover";

  const slimTop=document.createElement("div");slimTop.id="dola-slim-top";slimTop.style.display="none";
  slimTop.innerHTML='<div class="slim-brand">🎙 Dola VoiceChat</div><div class="slim-coins" onclick="switchLobbyTab(\'profile\')">🪙 <span id="slim-coins-val">0</span> • 💎 <span id="slim-dia-val">0</span></div>';
  document.body.insertBefore(slimTop,document.body.firstChild);

  const miniProfileModal=document.createElement("div");miniProfileModal.id="dola-mini-profile-modal";
  miniProfileModal.onclick=e=>{if(e.target===miniProfileModal)miniProfileModal.classList.remove("open");};
  document.body.appendChild(miniProfileModal);

  const diaExchangeModal=document.createElement("div");diaExchangeModal.id="dola-dia-exchange-modal";
  diaExchangeModal.onclick=e=>{if(e.target===diaExchangeModal)closeDiamondExchangeModal();};
  document.body.appendChild(diaExchangeModal);

  const lobbyNav=document.createElement("div");lobbyNav.id="dola-lobby-nav";
  lobbyNav.innerHTML='<div class="nav-tab-item active" id="ltab-rooms" onclick="switchLobbyTab(\'rooms\')"><span class="nav-ico">🏠</span><span>الغرف</span></div>'+
    '<div class="nav-tab-item" id="ltab-trend" onclick="switchLobbyTab(\'trend\')"><span class="nav-ico">🏆</span><span>الترند</span></div>'+
    '<div class="nav-tab-item" id="ltab-games" onclick="switchLobbyTab(\'games\')"><span class="nav-ico">🎮</span><span>الألعاب</span></div>'+
    '<div class="nav-tab-item" id="ltab-messages" onclick="switchLobbyTab(\'messages\')"><span class="nav-unread-dot" id="dm-unread-dot"></span><span class="nav-ico">💬</span><span>الرسائل</span></div>'+
    '<div class="nav-tab-item" id="ltab-profile" onclick="switchLobbyTab(\'profile\')"><span class="nav-ico">👤</span><span>بروفايل</span></div>';
  document.body.appendChild(lobbyNav);

  const roomNav=document.createElement("div");roomNav.id="dola-room-nav";
  roomNav.innerHTML='<div class="room-nav-btn" id="rnav-mic-btn" style="display:none;" onclick="triggerRoomMicToggle()">🎤 مفتوح</div>'+
    '<div class="room-nav-btn leave-mic-btn" id="rnav-leave-mic" style="display:none;" onclick="triggerRoomLeaveSeat()">⬇ نزول</div>'+
    '<div class="room-nav-btn emoji-trigger" onclick="toggleSeatEmojiPicker()" title="تفاعل إيموجي">😊</div>'+
    '<div class="room-nav-btn gift-trigger" onclick="toggleGiftsDrawer()">🎁 الهدايا</div>'+
    '<div class="room-nav-btn game-trigger" onclick="toggleRoomGamesDrawer()">🎮 الألعاب</div>';
  document.body.appendChild(roomNav);

  const emojiPickerBar=document.createElement("div");emojiPickerBar.id="dola-emoji-picker-bar";
  emojiPickerBar.innerHTML=SEAT_REACTIONS.map(em=>'<span class="emoji-pick-item" onclick="sendSeatReaction(\''+em+'\')">'+em+'</span>').join("");
  document.body.appendChild(emojiPickerBar);

  window.toggleSeatEmojiPicker=function(force){
    const willOpen=(typeof force==="boolean")?force:!emojiPickerBar.classList.contains("open");
    if(willOpen){if(typeof toggleGiftsDrawer==="function")toggleGiftsDrawer(false);emojiPickerBar.classList.add("open");}
    else emojiPickerBar.classList.remove("open");
  };

  function showReactionOverSeat(seatNum,emoji){
    const seats=document.querySelectorAll("#mics-grid .mic-seat"),target=seats[seatNum-1];if(!target)return;
    target.querySelectorAll(".seat-reaction-floater").forEach(x=>x.remove());
    const el=document.createElement("div");el.className="seat-reaction-floater";el.innerText=emoji;target.appendChild(el);
    setTimeout(()=>el.remove(),2100);
  }

  window.sendSeatReaction=async function(emoji){
    emojiPickerBar.classList.remove("open");
    if(typeof activeRoomId==="undefined"||!activeRoomId)return;
    if(typeof mySeat==="undefined"||!mySeat){if(typeof showToast==="function")showToast("👆 اصعد على كرسي أولاً لإظهار التفاعل فوقك!");return;}
    const rId="rx_"+userId+"_"+Date.now();lastSeenReactionId=rId;
    showReactionOverSeat(Number(mySeat),emoji);
    await fbSet("rooms/"+activeRoomId+"/last_reaction",{id:rId,seat:Number(mySeat),emoji,uid:String(userId),time:Date.now()}).catch(()=>{});
  };

  window.closeDiamondExchangeModal=()=>{const inp=document.getElementById("dia-ex-inp");if(inp)inp.blur();if(document.activeElement)document.activeElement.blur();setTimeout(()=>diaExchangeModal.classList.remove("open"),40);};

  window.openDiamondExchangeModal=async()=>{
    if(typeof userId==="undefined"||!userId)return;
    const u=(await fbGet("users/"+userId).catch(()=>null))||{};
    myDiamonds=Math.floor(Number(u.diamonds||0));const maxCoins=Math.floor(myDiamonds/2);
    diaExchangeModal.innerHTML='<div class="mini-prof-card" style="border-color:#00e5ff;"><button class="mini-prof-close" onclick="closeDiamondExchangeModal()">✖</button><div style="font-size:28px;margin-bottom:4px;">💎 ➔ 🪙</div><div style="font-size:15px;font-weight:bold;color:#00e5ff;">تحويل الدايموند إلى كوينز</div><div style="font-size:11px;color:#bbb;margin-top:3px;">سعر الصرف: كل <b style="color:#00e5ff;">2 💎 دايموند</b> = <b style="color:#ffd700;">1 🪙 كوينز</b></div><div style="background:#0e0e1e;border:1px solid #353560;border-radius:10px;padding:8px;margin:8px 0;font-size:12px;">رصيدك المتاح: <b style="color:#00e5ff;">'+myDiamonds.toLocaleString()+' 💎</b> (يعادل <b>'+maxCoins.toLocaleString()+' 🪙</b>)</div><input type="number" inputmode="numeric" id="dia-ex-inp" class="dia-inp" placeholder="أدخل كمية الدايموند" value="'+(myDiamonds>=2?myDiamonds:'')+'" oninput="previewDiamondExchange()"><div id="dia-ex-preview" style="font-size:12px;color:#69f0ae;font-weight:bold;margin-bottom:10px;">ستحصل على: '+maxCoins.toLocaleString()+' 🪙 كوينز</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><button type="button" class="pro-w-btn ex" style="padding:10px;" onclick="confirmDiamondExchange()">✅ تحويل الآن</button><button type="button" style="background:#3a1c24;border:1px solid #ff5252;color:#ff8a80;border-radius:11px;font-weight:bold;cursor:pointer;" onclick="closeDiamondExchangeModal()">إلغاء</button></div></div>';
    diaExchangeModal.classList.add("open");setTimeout(()=>{const inp=document.getElementById("dia-ex-inp");if(inp)inp.focus();},70);
  };

  window.previewDiamondExchange=()=>{const val=Math.floor(Number(document.getElementById("dia-ex-inp")?.value||0)),prev=document.getElementById("dia-ex-preview");if(prev)prev.innerText="ستحصل على: "+Math.max(0,Math.floor(val/2)).toLocaleString()+" 🪙 كوينز";};

  window.confirmDiamondExchange=async()=>{
    const inp=document.getElementById("dia-ex-inp"),reqDia=Math.floor(Number(inp?.value||0));
    if(reqDia<2)return alert("⚠️ الحد الأدنى للتحويل هو 2 دايموند!");
    const u=(await fbGet("users/"+userId).catch(()=>null))||{};
    const actualDia=Math.floor(Number(u.diamonds||0)),actualCoins=Math.floor(Number(u.coins||0));
    if(reqDia>actualDia)return alert("❌ رصيد الدايموند لديك غير كافٍ!");
    const evenDia=reqDia-(reqDia%2),gainedCoins=Math.floor(evenDia/2),nextDia=actualDia-evenDia,nextCoins=actualCoins+gainedCoins;
    closeDiamondExchangeModal();
    await Promise.all([fbSet("users/"+userId+"/diamonds",nextDia),fbSet("users/"+userId+"/coins",nextCoins)]);
    myDiamonds=nextDia;if(typeof updateCoinsUI==="function")updateCoinsUI(nextCoins);buildProProfileCard();
    if(typeof showToast==="function")showToast("✅ تم تحويل "+evenDia.toLocaleString()+" 💎 إلى "+gainedCoins.toLocaleString()+" 🪙 بنجاح!");
  };

  window.requestDiamondCashout=()=>{
    if(!myAgencyInfo){alert("🔒 ميزة سحب الأرباح متاحة فقط لأصحاب الوكالات أو الأعضاء المسجلين داخل وكالة معتمدة!\n\nيمكنك تحويل الدايموند إلى كوينز أو الانضمام لإحدى الوكالات لتفعيل السحب.");return;}
    const uName=(typeof username!=="undefined"&&username)?username:"غير معروف",uId=(typeof userId!=="undefined"&&userId)?userId:"---",agLabel=myAgencyInfo.name||myAgencyInfo.id||"وكالة معتمدة";
    const msg=encodeURIComponent("مرحباً إدارة Dola VoiceChat، أرغب بطلب سحب أرباح الدايموند:\nالاسم: "+uName+"\nرقم الحساب (ID): "+uId+"\nالوكالة التابع لها: "+agLabel+"\nرصيد الدايموند الحالي: "+myDiamonds.toLocaleString()+" 💎");
    window.open("https"+"://wa."+"me/963945453305?text="+msg,"_blank");
  };

  window.acceptAgencyInvite=async function(){
    if(!myPendingAgencyInvite||!userId)return;
    const inv=myPendingAgencyInvite,memberObj={uid:String(userId),uname:String(username||userId),joinedAt:Date.now()};
    await Promise.all([
      fbSet("users/"+userId+"/agencyId",inv.agencyId),
      fbSet("users/"+userId+"/agencyName",inv.agencyName),
      fbSet("users/"+userId+"/agencyInvite",null),
      fbSet("rooms/"+inv.agencyId+"/agencyMembers/"+userId,memberObj).catch(()=>{}),
      fbSet("rooms_directory/"+inv.agencyId+"/agencyMembers/"+userId,memberObj).catch(()=>{})
    ]);
    myPendingAgencyInvite=null;myAgencyInfo={id:inv.agencyId,name:inv.agencyName,role:"member"};buildProProfileCard();
    if(typeof showToast==="function")showToast("👑 مبروك! تم انضمامك إلى ("+inv.agencyName+") وتفعيل سحب الأرباح!");
  };

  window.declineAgencyInvite=async function(){if(!userId)return;await fbSet("users/"+userId+"/agencyInvite",null).catch(()=>{});myPendingAgencyInvite=null;buildProProfileCard();};
  window.copyDolaUserId=u=>{const c=String(u||"");if(!c)return;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c).catch(()=>{});else{const t=document.createElement("textarea");t.value=c;document.body.appendChild(t);t.select();try{document.execCommand("copy");}catch(e){}t.remove();}if(typeof showToast==="function")showToast("📋 تم نسخ الـ ID: "+c);};
  window.sendGiftToMiniTarget=t=>{miniProfileModal.classList.remove("open");if(typeof selectTarget==="function")selectTarget(String(t));else window.selectedTarget=String(t);window.toggleGiftsDrawer(true);};
  window.openPrivateChatFromCard=function(tUid,tName){miniProfileModal.classList.remove("open");if(typeof window.openDolaPrivateConversation==="function")window.openDolaPrivateConversation(String(tUid),String(tName||tUid));};

  function buildIdFrameBadgeHtml(uid,vipLvl,customFrame){
    if(customFrame){const cls=/^x\d+/i.test(customFrame)?"custom-crest":"custom-std";return '<div class="pro-id-frame-wrap '+cls+'"><img class="pro-id-frame-img" src="'+customFrame+'" alt=""><span class="pro-id-text">ID: '+uid+'</span></div>';}
    if(vipLvl>=1&&vipLvl<=4)return '<div class="pro-id-frame-wrap vip-'+vipLvl+'"><img class="pro-id-frame-img" src="id_vip'+vipLvl+'.png" alt=""><span class="pro-id-text">ID: '+uid+'</span></div>';
    return '<div class="pro-id-frame-wrap no-vip"><span class="pro-id-text">ID: '+uid+'</span></div>';
  }

  window.openSpeakerMiniProfile=async function(seatNum,occ){
    if(!occ||!occ.uid)return;
    const tUid=String(occ.uid),isSelf=(typeof userId!=="undefined"&&tUid===String(userId)),tName=occ.uname||occ.name||tUid;
    const cachedPhoto=(isSelf&&myProfilePhoto)?myProfilePhoto:(occ.photoUrl||loadPhotoFromStorage(tUid)||DEFAULT_AVATAR_SVG);
    const seatDiv=document.querySelectorAll("#mics-grid .mic-seat")[seatNum-1],heartEl=seatDiv?seatDiv.querySelector(".heart-counter-badge"):null,heartsTxt=heartEl?heartEl.innerText.trim():"0 ❤️";
    let canManage=false,ownerMode=false,roomObj=null;
    try{
      if(typeof activeRoomId!=="undefined"&&activeRoomId&&typeof fbGet==="function"){
        const[r1,r2]=await Promise.all([fbGet("rooms/"+activeRoomId).catch(()=>null),fbGet("rooms_directory/"+activeRoomId).catch(()=>null)]);
        roomObj=Object.assign({},r2||{},r1||{});
        const myUidStr=String(userId||"").trim(),myNameClean=(typeof username!=="undefined"&&username)?String(username).trim().toLowerCase():"",isSuper=(myNameClean==="hamooda"||myUidStr==="111111");
        ownerMode=isSuper||(roomObj.ownerId&&String(roomObj.ownerId).trim()===myUidStr)||(roomObj.owner&&myNameClean&&String(roomObj.owner).trim().toLowerCase()===myNameClean)||(typeof activeRoomOwner!=="undefined"&&myNameClean&&String(activeRoomOwner).trim().toLowerCase()===myNameClean);
        canManage=(ownerMode||!!(roomObj.mods&&roomObj.mods[myUidStr]))&&!isSelf;
      }
    }catch(e){}
    let uInfo=userMetaCache[tUid];
    if(!uInfo||(Date.now()-(uInfo._ts||0)>15000)){try{const f=(typeof fbGet==="function")?await fbGet("users/"+tUid):null;if(f){uInfo=Object.assign({},f,{_ts:Date.now()});userMetaCache[tUid]=uInfo;if(f.photoUrl)savePhotoToStorage(tUid,f.photoUrl);}}catch(e){}}
    const finalPhoto=(uInfo&&uInfo.photoUrl)?uInfo.photoUrl:cachedPhoto,xpVal=isSelf?Number(currentXP||0):(uInfo?Number(uInfo.xp||0):0);
    const lvlInfo=(typeof getLevelInfo==="function")?getLevelInfo(xpVal):{lvl:1};
    const rawVip=isSelf?myCurrentVip:(uInfo?Number(uInfo.vip??uInfo.vipLevel??occ.vip??0):Number(occ.vip??0)),rawExp=uInfo?Number(uInfo.vipExpire??uInfo.vipExpiry??0):0;
    const activeVip=(rawVip>0&&(!rawExp||Date.now()<=rawExp))?rawVip:0,customFrame=isSelf?myCustomIdFrame:((uInfo&&typeof uInfo.customIdFrame==="string")?uInfo.customIdFrame.trim():"");
    const targetIsSuper=(String(tName).trim().toLowerCase()==="hamooda"||tUid==="111111"),targetIsOwner=targetIsSuper||(roomObj&&String(roomObj.ownerId)===tUid)||(roomObj&&roomObj.owner&&String(roomObj.owner).trim().toLowerCase()===String(tName).trim().toLowerCase()),targetIsMod=!!(roomObj&&roomObj.mods&&roomObj.mods[tUid]);
    const safeName=tName.replace(/'/g,"");

    const primaryActionHtml=isSelf
      ?'<button class="mini-gift-btn" style="margin-bottom:8px;" onclick="sendGiftToMiniTarget(\''+tUid+'\')">🎁 أرسل هدية لنفسي</button>'
      :'<div class="mini-actions-row"><button class="mini-gift-btn" onclick="sendGiftToMiniTarget(\''+tUid+'\')">🎁 إرسال هدية</button><button class="mini-dm-btn" onclick="openPrivateChatFromCard(\''+tUid+'\',\''+safeName+'\')">💬 رسالة خاصة</button></div>';

    let bottomActionHtml="";
    if(isSelf)bottomActionHtml='<div class="mini-admin-box"><button class="mini-adm-btn red" onclick="document.getElementById(\'dola-mini-profile-modal\').classList.remove(\'open\'); triggerRoomLeaveSeat();">⬇️ النزول من الكرسي</button></div>';
    else if(canManage&&!targetIsOwner){
      const modBtn=ownerMode?(targetIsMod?'<button class="mini-adm-btn red" onclick="document.getElementById(\'dola-mini-profile-modal\').classList.remove(\'open\'); if(window.raRemoveModerator) raRemoveModerator(\''+tUid+'\')">❌ سحب الإشراف من الغرفة</button>':'<button class="mini-adm-btn gold" onclick="document.getElementById(\'dola-mini-profile-modal\').classList.remove(\'open\'); if(window.raAddModerator) raAddModerator(\''+tUid+'\', \''+safeName+'\')">⭐ تعيين مشرف بالغرفة</button>'):"";
      bottomActionHtml='<div class="mini-admin-box">'+modBtn+'<button class="mini-adm-btn" onclick="document.getElementById(\'dola-mini-profile-modal\').classList.remove(\'open\'); if(window.raKickFromSeat) raKickFromSeat('+seatNum+')">⬇ إنزال من الكرسي</button><button class="mini-adm-btn red" onclick="document.getElementById(\'dola-mini-profile-modal\').classList.remove(\'open\'); if(window.raKickFromRoom) raKickFromRoom(\''+tUid+'\', \''+safeName+'\', '+seatNum+')">🚫 طرد من الغرفة</button></div>';
    }
    miniProfileModal.innerHTML='<div class="mini-prof-card"><button class="mini-prof-close" onclick="document.getElementById(\'dola-mini-profile-modal\').classList.remove(\'open\')">✖</button><div class="pro-avatar-ring" style="width:76px;height:76px;"><img class="pro-avatar-img" src="'+finalPhoto+'" alt=""></div><div class="pro-uname-row"><span>'+tName+' '+(targetIsMod?"🛡️":"")+'</span><span class="pro-lvl-pill">مستوى '+(lvlInfo.lvl||1)+'</span></div>'+buildIdFrameBadgeHtml(tUid,activeVip,customFrame)+'<div class="mini-copy-id-btn" onclick="copyDolaUserId(\''+tUid+'\')">📋 نسخ ID ('+tUid+')</div><div class="mini-stats-row"><div class="mini-stat-pill">الكرسي #'+seatNum+'</div><div class="mini-stat-pill">'+heartsTxt+'</div></div>'+primaryActionHtml+bottomActionHtml+'</div>';
    miniProfileModal.classList.add("open");
  };

  function buildProProfileCard(){
    const profModal=document.getElementById("profile-modal");if(!profModal)return;
    // Keep VIP store section & all VIP elements strictly visible!
    Array.from(profModal.children).forEach(ch=>{
      const id=ch.id||"";
      if(ch.classList.contains("modal-header")||id==="dola-pro-profile-card"||id.includes("vip")||ch.className.includes("vip")||id==="sa-profile-entry-btn"||id==="dola-profile-logout-btn"||id==="pro-logout-btn"){
        ch.style.display="";
        return;
      }
      ch.style.display="none";
    });
    let card=document.getElementById("dola-pro-profile-card");
    if(!card){card=document.createElement("div");card.id="dola-pro-profile-card";const h=profModal.querySelector(".modal-header");if(h&&h.nextSibling)profModal.insertBefore(card,h.nextSibling);else profModal.insertBefore(card,profModal.firstChild);}
    const uName=(typeof username!=="undefined"&&username)?username:"مستخدم",uId=(typeof userId!=="undefined"&&userId)?userId:"---";
    const xpVal=(typeof currentXP!=="undefined")?Number(currentXP||0):0,cVal=(typeof currentCoins!=="undefined")?Number(currentCoins||0):0;
    const lvlInfo=(typeof getLevelInfo==="function")?getLevelInfo(xpVal):{lvl:1,nextMax:100};
    const photoSrc=myProfilePhoto||loadPhotoFromStorage(uId)||DEFAULT_AVATAR_SVG;

    const agencyHtml=myAgencyInfo
      ?'<div class="pro-agency-badge">👑 '+(myAgencyInfo.role==="owner"?"صاحب وكالة":"عضو وكالة")+': '+myAgencyInfo.name+'</div>'
      :'<div class="pro-agency-badge none">👤 حساب مستقل (غير مسجل في وكالة)</div>';

    const inviteHtml=myPendingAgencyInvite
      ?'<div class="pro-invite-banner"><div style="font-size:12px;font-weight:bold;color:#ffd700;margin-bottom:4px;">📩 دعوة انضمام إلى وكالة!</div><div style="font-size:11px;color:#fff;margin-bottom:8px;">دعاك <b>'+(myPendingAgencyInvite.inviterName||"صاحب الوكالة")+'</b> للانضمام إلى <b>'+myPendingAgencyInvite.agencyName+'</b> وتفعيل سحب الأرباح.</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;"><button type="button" class="pro-w-btn wd" onclick="acceptAgencyInvite()">✅ قبول الانضمام</button><button type="button" style="background:#3a1c24;border:1px solid #ff5252;color:#ff8a80;border-radius:10px;font-weight:bold;font-size:11px;cursor:pointer;" onclick="declineAgencyInvite()">رفض</button></div></div>'
      :"";

    const withdrawBtnHtml=myAgencyInfo
      ?'<button type="button" class="pro-w-btn wd" onclick="requestDiamondCashout()">💸 طلب سحب الأرباح</button>'
      :'<button type="button" class="pro-w-btn wd-locked" onclick="requestDiamondCashout()">🔒 السحب للوكالات فقط</button>';

    card.innerHTML='<div class="pro-avatar-ring"><img id="dola-pro-avatar-img" class="pro-avatar-img" src="'+photoSrc+'" alt="Avatar"></div><input type="file" id="dola-avatar-file-inp" accept="image/*" style="display:none;" onchange="handleProfilePhotoUpload(this)"><div class="pro-upload-avatar-btn" onclick="document.getElementById(\'dola-avatar-file-inp\').click()">📷 تغيير صورة البروفايل</div><div class="pro-uname-row"><span>'+uName+'</span><span class="pro-lvl-pill">مستوى '+(lvlInfo.lvl||1)+'</span></div>'+agencyHtml+inviteHtml+buildIdFrameBadgeHtml(uId,myCurrentVip,myCustomIdFrame)+'<div class="pro-wallet-grid"><div class="pro-wallet-box"><div style="font-size:10px;color:#aaa;">رصيد الشراء والطش</div><div style="font-size:14px;font-weight:bold;color:#ffd700;margin-top:2px;">🪙 '+Math.floor(cVal).toLocaleString()+'</div></div><div class="pro-wallet-box dia"><div style="font-size:10px;color:#84ffff;">محفظة الأرباح (2💎=1🪙)</div><div style="font-size:14px;font-weight:bold;color:#00e5ff;margin-top:2px;">💎 '+Math.floor(myDiamonds).toLocaleString()+'</div></div></div><div class="pro-wallet-actions"><button type="button" class="pro-w-btn ex" onclick="openDiamondExchangeModal()">🔄 تحويل إلى كوينز</button>'+withdrawBtnHtml+'</div><div class="pro-xp-bar-wrap"><span>⭐ نقاط الخبرة: <b>'+xpVal.toLocaleString()+'</b></span><span>المستوى القادم: <b>'+Number(lvlInfo.nextMax||100).toLocaleString()+'</b></span></div>';
  }

  window.handleProfilePhotoUpload=function(inputEl){
    const file=inputEl.files&&inputEl.files[0];if(!file||typeof userId==="undefined"||!userId)return;
    const reader=new FileReader();
    reader.onload=ev=>{
      const img=new Image();
      img.onload=async()=>{
        const size=150,canvas=document.createElement("canvas");canvas.width=size;canvas.height=size;
        const minSide=Math.min(img.width,img.height);
        canvas.getContext("2d").drawImage(img,(img.width-minSide)/2,(img.height-minSide)/2,minSide,minSide,0,0,size,size);
        const compressed=canvas.toDataURL("image/jpeg",0.68);myProfilePhoto=compressed;savePhotoToStorage(userId,compressed);
        const imgEl=document.getElementById("dola-pro-avatar-img");if(imgEl)imgEl.src=compressed;
        if(typeof fbSet==="function"){
          await fbSet("users/"+userId+"/photoUrl",compressed);
          if(typeof activeRoomId!=="undefined"&&activeRoomId&&typeof mySeat!=="undefined"&&mySeat){
            if(typeof seatsData!=="undefined"&&seatsData["seat_"+mySeat])seatsData["seat_"+mySeat].photoUrl=compressed;
            await fbSet("rooms/"+activeRoomId+"/seats/seat_"+mySeat+"/photoUrl",compressed);
          }
        }
        if(typeof renderSeatsAndTargets==="function")renderSeatsAndTargets();
        if(typeof showToast==="function")showToast("✅ تم تحديث صورة البروفايل بنجاح!");
      };
      img.src=ev.target.result;
    };
    reader.readAsDataURL(file);inputEl.value="";
  };

  async function syncMyProfileData(){
    try{
      if(typeof userId==="undefined"||!userId||typeof fbGet!=="function")return;
      if(!myProfilePhoto){const c=loadPhotoFromStorage(userId);if(c)myProfilePhoto=c;}
      const[u,dirRooms]=await Promise.all([fbGet("users/"+userId).catch(()=>null),fbGet("rooms_directory").catch(()=>null)]);
      if(u){
        if(u.photoUrl&&u.photoUrl!==myProfilePhoto){myProfilePhoto=u.photoUrl;savePhotoToStorage(userId,u.photoUrl);}
        myDiamonds=Math.floor(Number(u.diamonds||0));
        myCustomIdFrame=(typeof u.customIdFrame==="string"&&u.customIdFrame.trim())?u.customIdFrame.trim():"";
        const rawVip=Number(u.vip??u.vipLevel??0),rawExp=Number(u.vipExpire??u.vipExpiry??0);
        myCurrentVip=(rawVip>0&&(!rawExp||Date.now()<=rawExp))?rawVip:0;
        window._dolaLiveVip=myCurrentVip;
        myPendingAgencyInvite=(u.agencyInvite&&u.agencyInvite.agencyId)?u.agencyInvite:null;
      }
      let foundAgency=null;
      if(dirRooms&&typeof dirRooms==="object"){
        for(const[rId,r]of Object.entries(dirRooms)){
          if(r&&r.isAgency===true){
            if(String(r.ownerId||"")===String(userId)||(username&&String(r.owner||"").toLowerCase()===String(username).toLowerCase())){foundAgency={id:rId,name:r.name||rId,role:"owner"};break;}
            if(r.agencyMembers&&r.agencyMembers[String(userId)]){foundAgency={id:rId,name:r.name||rId,role:"member"};break;}
          }
        }
      }
      if(!foundAgency&&u&&u.agencyId)foundAgency={id:u.agencyId,name:u.agencyName||u.agencyId,role:"member"};
      myAgencyInfo=foundAgency;buildProProfileCard();
    }catch(e){}
  }

  function decorateChairsWithOccupants(){
    const circles=document.querySelectorAll("#mics-grid .mic-circle");if(!circles||!circles.length)return;
    for(let i=1;i<=8;i++){
      const circle=circles[i-1];if(!circle)continue;
      const occ=(typeof seatsData==="object"&&seatsData)?seatsData["seat_"+i]:null,existing=circle.querySelector(".chair-occupant-wrap");
      if(occ&&occ.uid){
        const vipLvl=(occ.vip&&occ.vip>=1&&occ.vip<=4)?occ.vip:0,photo=occ.photoUrl||loadPhotoFromStorage(occ.uid)||"";
        if(occ.photoUrl)savePhotoToStorage(occ.uid,occ.photoUrl);
        const ringCls=vipLvl>0?("vip-ring-"+vipLvl):"";
        if(existing){
          existing.className="chair-occupant-wrap "+ringCls;
          const imgNode=existing.querySelector("img");
          if(photo){if(!imgNode||imgNode.src!==photo)existing.innerHTML='<img class="chair-occupant-img" src="'+photo+'" alt="">';}
          else if(imgNode)existing.innerHTML='<span class="chair-occupant-emoji">'+(occ.avatar||"👤")+'</span>';
        }else{
          const wrap=document.createElement("div");wrap.className="chair-occupant-wrap "+ringCls;
          wrap.innerHTML=photo?'<img class="chair-occupant-img" src="'+photo+'" alt="">':'<span class="chair-occupant-emoji">'+(occ.avatar||"👤")+'</span>';
          circle.appendChild(wrap);
        }
        if(!photo&&typeof fbGet==="function"&&userPhotosCache[occ.uid]===undefined){
          userPhotosCache[occ.uid]="";
          fbGet("users/"+occ.uid+"/photoUrl").then(p=>{if(p){savePhotoToStorage(occ.uid,p);decorateChairsWithOccupants();}}).catch(()=>{});
        }
      }else if(existing)existing.remove();
    }
  }

  const origRenderSeats=window.renderSeatsAndTargets;
  window.renderSeatsAndTargets=function(){if(origRenderSeats)origRenderSeats();decorateChairsWithOccupants();};

  const origClickSeat=window.clickSeat;
  window.clickSeat=async function(seatNum){
    if(typeof activeRoomId!=="undefined"&&activeRoomId){const occ=(typeof seatsData==="object"&&seatsData)?seatsData["seat_"+seatNum]:null;if(occ&&occ.uid){window.openSpeakerMiniProfile(seatNum,occ);return;}}
    if(typeof origClickSeat==="function")await origClickSeat.apply(this,arguments);
    if(typeof mySeat!=="undefined"&&mySeat===seatNum&&typeof activeRoomId!=="undefined"&&activeRoomId&&myProfilePhoto){
      if(typeof seatsData!=="undefined"&&seatsData["seat_"+seatNum])seatsData["seat_"+seatNum].photoUrl=myProfilePhoto;
      decorateChairsWithOccupants();
      if(typeof fbSet==="function")await fbSet("rooms/"+activeRoomId+"/seats/seat_"+seatNum+"/photoUrl",myProfilePhoto);
    }
  };

  window.executeDolaUniversalLogout=async function(){
    try{if(typeof activeRoomId!=="undefined"&&activeRoomId&&typeof exitCurrentRoom==="function")await exitCurrentRoom().catch(()=>{});}catch(e){}
    try{localStorage.removeItem("dola_uid");localStorage.removeItem("dola_uname");sessionStorage.clear();}catch(e){}
    if(typeof logoutUser==="function"){try{await logoutUser();}catch(e){}}
    setTimeout(()=>{window.location.href=window.location.pathname+"?logout="+Date.now();},150);
  };

  const profModal=document.getElementById("profile-modal");
  if(profModal){
    const oldBtn=document.getElementById("pro-logout-btn");if(oldBtn)oldBtn.remove();
    if(!document.getElementById("dola-profile-logout-btn")){
      const lb=document.createElement("button");lb.id="dola-profile-logout-btn";lb.innerText="🚪 تسجيل الخروج من الحساب";
      lb.style.cssText="width:100%;margin-top:14px;padding:11px;background:#3a1c24;border:1px solid #ff5252;color:#ff8a80;border-radius:12px;font-size:13px;font-weight:bold;cursor:pointer;";
      lb.onclick=e=>{e.preventDefault();e.stopPropagation();window.executeDolaUniversalLogout();};
      profModal.appendChild(lb);
    }
  }

  const giftsPanel=document.querySelector(".gifts-panel");
  if(giftsPanel&&!document.getElementById("gifts-drawer-topbar")){
    const tb=document.createElement("div");tb.id="gifts-drawer-topbar";
    tb.innerHTML='<div class="drawer-coins-pill">🪙 رصيدك: <span id="drawer-coins-val">0</span></div><span style="font-size:12px;color:#ffd700;font-weight:bold;">🎁 صندوق الهدايا</span><div class="drawer-close-pill" onclick="toggleGiftsDrawer(false)">إغلاق ✖</div>';
    giftsPanel.insertBefore(tb,giftsPanel.firstChild);
  }

  function updateTabHighlight(tab){
    currentLobbyTab=tab;
    ["rooms","trend","games","messages","profile"].forEach(t=>{const el=document.getElementById("ltab-"+t);if(el)el.className=(t===tab)?"nav-tab-item active":"nav-tab-item";});
    document.body.classList.remove("tab-rooms","tab-trend","tab-games","tab-messages","tab-profile");
    document.body.classList.add("tab-"+tab);
  }

  window.toggleGiftsDrawer=function(forceState){
    const panel=document.querySelector(".gifts-panel");if(!panel)return;
    const willOpen=(typeof forceState==="boolean")?forceState:!panel.classList.contains("drawer-open");
    if(willOpen){
      emojiPickerBar.classList.remove("open");
      const gMod=document.getElementById("games-modal");if(gMod&&gMod.style.display==="block"&&typeof toggleGamesModal==="function")toggleGamesModal(false);
      panel.classList.add("drawer-open");document.body.classList.add("gifts-open");
      const dCoins=document.getElementById("drawer-coins-val");if(dCoins&&typeof currentCoins!=="undefined")dCoins.innerText=Math.floor(currentCoins).toLocaleString();
      if(typeof renderSeatsAndTargets==="function")renderSeatsAndTargets();
    }else{panel.classList.remove("drawer-open");document.body.classList.remove("gifts-open");}
  };

  window.toggleRoomGamesDrawer=function(){
    emojiPickerBar.classList.remove("open");
    const gMod=document.getElementById("games-modal"),isOpen=gMod&&(gMod.style.display==="block"||gMod.style.display==="flex");
    if(isOpen){if(typeof toggleGamesModal==="function")toggleGamesModal(false);else if(gMod)gMod.style.display="none";}
    else{toggleGiftsDrawer(false);if(typeof toggleGamesModal==="function")toggleGamesModal(true);else if(gMod)gMod.style.display="block";}
  };

  window.triggerRoomMicToggle=function(){if(typeof mySeat==="undefined"||!mySeat)return;if(typeof toggleMute==="function")toggleMute();};
  window.triggerRoomLeaveSeat=async function(){
    if(typeof mySeat==="undefined"||!mySeat)return;
    if(typeof leaveMic==="function"){await leaveMic();return;}
    const s=mySeat;mySeat=null;
    if(typeof stopPublishingAudio==="function"){try{await stopPublishingAudio();}catch(e){}}
    if(typeof activeRoomId!=="undefined"&&activeRoomId&&typeof fbSet==="function"){if(typeof seatsData!=="undefined"&&seatsData)delete seatsData["seat_"+s];await fbSet("rooms/"+activeRoomId+"/seats/seat_"+s,null);if(typeof renderSeatsAndTargets==="function")renderSeatsAndTargets();}
  };

  window.switchLobbyTab=function(tab){
    updateTabHighlight(tab);
    if(typeof window.toggleTrendView==="function")window.toggleTrendView(tab==="trend");
    if(typeof window.toggleMessagesView==="function")window.toggleMessagesView(tab==="messages");
    if(tab==="rooms"){if(typeof toggleProfileModal==="function")toggleProfileModal(false);if(typeof toggleGamesModal==="function")toggleGamesModal(false);if(typeof loadRoomsList==="function"){try{loadRoomsList();}catch(e){}}}
    else if(tab==="trend"||tab==="messages"){if(typeof toggleProfileModal==="function")toggleProfileModal(false);if(typeof toggleGamesModal==="function")toggleGamesModal(false);}
    else if(tab==="games"){if(typeof toggleProfileModal==="function")toggleProfileModal(false);if(typeof toggleGamesModal==="function")toggleGamesModal(true);}
    else if(tab==="profile"){if(typeof toggleGamesModal==="function")toggleGamesModal(false);if(typeof toggleProfileModal==="function")toggleProfileModal(true);buildProProfileCard();syncMyProfileData();}
    window.scrollTo({top:0,behavior:"smooth"});
  };

  let lastRxPoll=0;
  setInterval(async()=>{
    try{
      // Pause heavy DOM loops while playing games so Rocket & Plinko run at full 60fps
      if(window.isPlayingGame)return;
      const isLoggedIn=(typeof userId!=="undefined"&&!!userId),inRoom=(typeof activeRoomId!=="undefined"&&!!activeRoomId);
      if(!isLoggedIn){document.body.classList.remove("dola-pro-ui","in-room","gifts-open","tab-rooms","tab-trend","tab-games","tab-messages","tab-profile");slimTop.style.display="none";lobbyNav.style.display="none";roomNav.style.display="none";return;}
      document.body.classList.add("dola-pro-ui");
      if(Date.now()-lastPhotoFetchTime>14000){lastPhotoFetchTime=Date.now();syncMyProfileData();}
      if(typeof currentCoins!=="undefined"){
        const fmtCoins=Math.floor(currentCoins).toLocaleString();
        const ce=document.getElementById("slim-coins-val");if(ce&&ce.innerText!==fmtCoins)ce.innerText=fmtCoins;
        const de=document.getElementById("slim-dia-val");if(de)de.innerText=myDiamonds.toLocaleString();
        const dc=document.getElementById("drawer-coins-val");if(dc&&dc.innerText!==fmtCoins)dc.innerText=fmtCoins;
      }
      if(inRoom){
        document.body.classList.add("in-room");slimTop.style.display="none";lobbyNav.style.display="none";roomNav.style.display="flex";decorateChairsWithOccupants();
        const rIdNow=String(activeRoomId);
        if(trackedRoomForReaction!==rIdNow){trackedRoomForReaction=rIdNow;lastSeenReactionId="";}
        if(Date.now()-lastRxPoll>800){
          lastRxPoll=Date.now();
          fbGet("rooms/"+rIdNow+"/last_reaction").then(rx=>{
            if(rx&&rx.id&&rx.id!==lastSeenReactionId){
              lastSeenReactionId=rx.id;
              const isFresh=!rx.time||(Date.now()-Number(rx.time)<5000);
              if(isFresh&&String(rx.uid||"")!==String(userId)&&rx.seat&&rx.emoji)showReactionOverSeat(Number(rx.seat),rx.emoji);
            }
          }).catch(()=>{});
        }
        const mb=document.getElementById("rnav-mic-btn"),lb=document.getElementById("rnav-leave-mic");
        if(mb&&lb){
          if(typeof mySeat!=="undefined"&&mySeat){
            mb.style.display="flex";
            mb.innerText=(typeof isMuted!=="undefined"&&isMuted)?"🔇 مكتوم":"🎤 مفتوح";
            mb.style.borderColor=(typeof isMuted!=="undefined"&&isMuted)?"#ff5252":"#00e676";
            lb.style.display="flex";
          }else{mb.style.display="none";lb.style.display="none";}
        }
      }else{
        document.body.classList.remove("in-room","gifts-open");slimTop.style.display="flex";lobbyNav.style.display="flex";roomNav.style.display="none";emojiPickerBar.classList.remove("open");miniProfileModal.classList.remove("open");toggleGiftsDrawer(false);
        const gMod=document.getElementById("games-modal"),pMod=document.getElementById("profile-modal");
        const gOpen=gMod&&gMod.style.display==="block",pOpen=pMod&&pMod.style.display==="block";
        if(pOpen&&!document.getElementById("dola-pro-profile-card"))buildProProfileCard();
        if(!gOpen&&!pOpen&&currentLobbyTab!=="rooms"&&currentLobbyTab!=="trend"&&currentLobbyTab!=="messages")updateTabHighlight("rooms");
      }
    }catch(e){}
  },450);
})();
