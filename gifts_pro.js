// Dola VoiceChat - Pro Gifts (Select & Send, Instant VIP Sync, Keyboard-Safe Qty Modal & 1s Strips v26)
(function(){
  let seatHearts={},prevSeatOccupants={},sendAllMode=false,giftQty=1,comboCount=0,comboTimer=null,lastComboPayload=null,activeComboMsgKey=null,chatUpdateDebounceTimer=null,lastSeenGiftBurstId="",lastSeenVideoId="",trackedRoomForVideo="",chatFilterMode="all",currentGiftTab="general",liveCoins=null,liveXp=null,liveDiamonds=null,pendingSyncTimer=null,isFlushingSync=false,lastFirebaseSyncTime=0,customVideoGifts=[],customStaticGifts=[],thumbCache={},myUserMeta={vip:0,xp:0,agencyId:""},lastMetaSync=0,videoStageFailsafe=null,selectedGiftDraft=null;

  let pendingDelta={
    coinsSpent:0,coinsWon:0,xpAdded:0,selfDiamonds:0,
    receiversDiamonds:{},poolAdd:0,poolSub:0,profitAdd:0,
    roomTotal:0,roomHouse:0,heartsMap:{},roomId:""
  };

  const GIFTS_CATALOG=[
    {id:"std_rose",name:"وردة",icon:"🌹",price:10,giftKind:"normal",category:"general"},
    {id:"std_heart",name:"قلب",icon:"💖",price:50,giftKind:"normal",category:"general"},
    {id:"std_crown",name:"تاج",icon:"👑",price:100,giftKind:"normal",category:"general"},
    {id:"std_car",name:"سيارة",icon:"🏎️",price:500,giftKind:"normal",category:"general"}
  ];

  const DEFAULT_VIDEO_THUMB="data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 80 80"><rect width="80" height="80" rx="14" fill="#1e1838"/><polygon points="32,24 56,40 32,56" fill="#ffd700"/></svg>');

  const style=document.createElement("style");
  style.textContent=
    '.heart-counter-badge{background:linear-gradient(90deg,#ff1744,#d500f9);color:#fff;font-size:10px;font-weight:bold;padding:2px 8px;border-radius:10px;margin-top:3px;box-shadow:0 2px 6px rgba(255,23,68,0.55);display:inline-flex;align-items:center;justify-content:center;gap:3px}'+
    '.target-pill.all-pill{background:linear-gradient(90deg,#ff8f00,#ff0055)!important;color:#fff!important;border:1.5px solid #ffd700!important;font-weight:bold!important;flex-shrink:0!important}'+
    '.target-pill.all-pill.active{box-shadow:0 0 12px #ffd700!important;transform:scale(1.05)}'+
    '#dola-chat-filter-bar{display:flex;justify-content:flex-end;gap:6px;margin-bottom:5px}'+
    '.chat-filter-pill{background:rgba(20,20,38,0.72);border:1px solid rgba(255,255,255,0.16);color:#bbb;font-size:11px;font-weight:bold;padding:3px 10px;border-radius:12px;cursor:pointer;user-select:none}'+
    '.chat-filter-pill.active{background:linear-gradient(90deg,#ff8f00,#ff0055);border-color:#ffd700;color:#fff}'+
    '#chat-box.only-chat .gift-log{display:none!important}'+
    '.personal-win-floater{position:fixed;left:50%;bottom:180px;transform:translateX(-50%) translateY(0) scale(0.9);background:rgba(12,28,20,0.92);border:1.5px solid #00e676;color:#69f0ae;font-size:14px;font-weight:bold;padding:4px 14px;border-radius:16px;box-shadow:0 4px 14px rgba(0,230,118,0.45);z-index:2147483647!important;pointer-events:none;white-space:nowrap;opacity:0;transition:transform 0.55s ease,opacity 0.55s ease}'+
    '.personal-win-floater.show{opacity:1;transform:translateX(-50%) translateY(-42px) scale(1.08)}'+
    '#dola-gift-cat-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:5px 0}'+
    '.gcat-tab-btn{background:#181830;border:1px solid #353560;color:#bbb;font-size:11px;font-weight:bold;padding:5px 2px;border-radius:9px;text-align:center;cursor:pointer;user-select:none}'+
    '.gcat-tab-btn.active{background:linear-gradient(90deg,#ffd700,#ff8f00);border-color:#fff;color:#000}'+
    '#dola-unified-gifts-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:4px;max-height:155px;overflow-y:auto;padding:2px}'+
    '.vgift-card{background:#191934;border:1.5px solid #3e3e6e;border-radius:11px;padding:6px 4px;text-align:center;cursor:pointer;position:relative;user-select:none;transition:0.15s}'+
    '.vgift-card:active{transform:scale(0.95)}'+
    '.vgift-card.gift-selected{border-color:#ffd700!important;background:linear-gradient(180deg,#332510 0%,#1f172e 100%)!important;box-shadow:0 0 12px rgba(255,215,0,0.65)!important}'+
    '.vgift-card.locked{opacity:0.65;border-color:#555}'+
    '.vgift-thumb-box{width:42px;height:42px;margin:0 auto 4px auto;border-radius:9px;overflow:hidden;position:relative;border:1px solid rgba(255,215,0,0.45);background:#0d0d1a;display:flex;align-items:center;justify-content:center}'+
    '.vgift-thumb-box img{width:100%;height:100%;object-fit:contain;display:block}'+
    '.vgift-emoji-big{font-size:26px;line-height:1}'+
    '.vgift-play-tag{position:absolute;bottom:1px;right:1px;background:rgba(0,0,0,0.78);color:#ffd700;font-size:8px;padding:0 3px;border-radius:4px}'+
    '.vgift-kind-tag{position:absolute;top:2px;left:2px;background:rgba(0,229,255,0.22);color:#84ffff;font-size:8px;padding:0 4px;border-radius:4px;font-weight:bold}'+
    '.vgift-lock-overlay{position:absolute;inset:0;background:rgba(10,10,20,0.82);border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ffd700;font-size:10px;font-weight:bold}'+
    '#dola-gift-send-footer{display:flex;align-items:center;gap:6px;margin-top:7px;padding-top:7px;border-top:1px solid #2e2e52}'+
    '#dola-qty-bar{display:flex!important;align-items:center;gap:4px;flex:1;background:rgba(14,14,28,0.94);border:1px solid #35355e;border-radius:11px;padding:3px}'+
    '.qty-pill-btn{flex:1;padding:5px 2px;border-radius:7px;border:1px solid #3c3c66;background:#1e1e38;color:#ccc;font-size:11px;font-weight:bold;text-align:center;cursor:pointer;user-select:none}'+
    '.qty-pill-btn.active{background:linear-gradient(90deg,#ff8f00,#ff0055);border-color:#ffd700;color:#fff}'+
    '#dola-send-gift-submit-btn{background:linear-gradient(90deg,#ff8f00,#ff0055);border:1.5px solid #ffd700;color:#fff;font-size:13px;font-weight:bold;padding:8px 16px;border-radius:12px;cursor:pointer;white-space:nowrap;box-shadow:0 3px 12px rgba(255,0,85,0.45)}'+
    '#dola-send-gift-submit-btn:active{transform:scale(0.95)}'+
    '#dola-custom-qty-modal{display:none;position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:2147483647;align-items:center;justify-content:center;padding:16px;direction:rtl}'+
    '#dola-custom-qty-modal.open{display:flex}'+
    '.cqty-box{width:100%;max-width:300px;background:#181832;border:1.5px solid #ffd700;border-radius:16px;padding:16px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,0.95)}'+
    '.cqty-inp{width:100%;box-sizing:border-box;background:#0e0e1e;border:1.5px solid #ffd700;color:#fff;padding:10px;border-radius:11px;font-size:16px;font-weight:bold;text-align:center;margin:10px 0;outline:none}'+
    '#dola-video-gift-stage{display:none;position:fixed;top:43%;left:50%;transform:translate(-50%,-50%);width:92vw;max-width:410px;background:#000;border:2px solid #ffd700;border-radius:18px;box-shadow:0 0 28px rgba(255,215,0,0.75),0 0 50px rgba(255,0,85,0.45);z-index:2147483630;overflow:hidden;animation:stageGlowPulse 1.4s infinite alternate}'+
    '#dola-video-gift-stage.open{display:block}'+
    '@keyframes stageGlowPulse{from{box-shadow:0 0 18px rgba(255,215,0,0.65)}to{box-shadow:0 0 34px rgba(255,215,0,0.98),0 0 16px #ff0055}}'+
    '.vstage-topbar{position:absolute;top:0;left:0;right:0;z-index:5;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(180deg,rgba(0,0,0,0.65) 0%,rgba(0,0,0,0) 100%);padding:7px 9px;direction:rtl;pointer-events:none}'+
    '.vstage-caption-pill{background:rgba(15,15,28,0.42);backdrop-filter:blur(4px);border:1px solid rgba(255,215,0,0.32);border-radius:12px;padding:2px 9px;font-size:10.5px;font-weight:bold;color:#ffd700;text-shadow:0 1px 4px rgba(0,0,0,0.95);max-width:78%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
    '.vstage-close-btn{pointer-events:auto;background:rgba(20,20,35,0.52);backdrop-filter:blur(4px);color:#fff;border:1px solid rgba(255,255,255,0.28);border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:bold;cursor:pointer;padding:0;box-shadow:0 2px 6px rgba(0,0,0,0.6)}'+
    '#dola-stage-video-el{width:100%;max-height:46vh;object-fit:contain;background:#000;display:block}'+
    '#dola-combo-wrap{position:fixed!important;bottom:85px!important;left:50%!important;transform:translate3d(-50%,0,0)!important;display:none;flex-direction:column;align-items:center;gap:6px;z-index:2147483645!important;transition:transform 0.22s ease-out!important}'+
    '#dola-combo-wrap.above-drawer{transform:translate3d(-50%,-275px,0)!important}'+
    '#dola-combo-coins-pill{background:rgba(15,15,30,0.65);backdrop-filter:blur(4px);border:1px solid rgba(255,215,0,0.55);color:#ffd700;font-size:12px;font-weight:bold;padding:3px 12px;border-radius:20px;pointer-events:none}'+
    '#dola-pro-combo-circle{width:76px;height:76px;border-radius:50%;background:radial-gradient(circle,#ffeb3b 0%,#ff9800 50%,#ff0055 100%);border:3px solid #fff;box-shadow:0 0 25px rgba(255,152,0,0.9);color:#fff;font-weight:bold;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;user-select:none;touch-action:manipulation}'+
    '.flying-gift-item{position:fixed;z-index:2147483647!important;pointer-events:none;transition:transform 0.8s cubic-bezier(0.22,1,0.36,1),opacity 0.8s ease;display:flex;align-items:center;justify-content:center}'+
    '.flying-gift-item img{width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 0 8px rgba(255,215,0,0.85))}';
  document.head.appendChild(style);

  let comboWrap=document.getElementById("dola-combo-wrap");
  if(!comboWrap){comboWrap=document.createElement("div");comboWrap.id="dola-combo-wrap";comboWrap.innerHTML='<div id="dola-combo-coins-pill">🪙 0</div><div id="dola-pro-combo-circle"><span style="font-size:15px;">كومبو</span><span id="combo-count-txt" style="font-size:12px;">x1</span></div>';document.body.appendChild(comboWrap);}
  const comboBtn=document.getElementById("dola-pro-combo-circle");

  const customQtyModal=document.createElement("div");customQtyModal.id="dola-custom-qty-modal";
  customQtyModal.innerHTML='<div class="cqty-box"><div style="font-size:15px;font-weight:bold;color:#ffd700;">✏️ تحديد عدد الهدايا</div><div style="font-size:11px;color:#bbb;margin-top:3px;">أدخل العدد من 1 إلى 999:</div><input type="number" inputmode="numeric" id="dola-cqty-inp" class="cqty-inp" placeholder="10"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><button type="button" id="dola-send-gift-submit-btn" style="width:100%;" onclick="submitCustomGiftQtyModal()">✅ اعتماد</button><button type="button" style="background:#d32f2f;color:#fff;border:none;border-radius:12px;font-weight:bold;cursor:pointer;" onclick="closeCustomGiftQtyModal()">إلغاء</button></div></div>';
  document.body.appendChild(customQtyModal);

  const videoStage=document.createElement("div");videoStage.id="dola-video-gift-stage";
  videoStage.innerHTML='<div class="vstage-topbar"><span id="vstage-caption" class="vstage-caption-pill">🎬 هدية مميزة</span><button type="button" class="vstage-close-btn" onclick="closeVideoGiftStage()" title="إغلاق">✖</button></div><video id="dola-stage-video-el" playsinline webkit-playsinline preload="auto"></video>';
  document.body.appendChild(videoStage);

  function unmuteStageVideoOnTouch(){const vid=document.getElementById("dola-stage-video-el");if(vid&&videoStage.classList.contains("open")&&vid.muted){vid.muted=false;vid.volume=1.0;}}
  document.addEventListener("touchstart",unmuteStageVideoOnTouch,{passive:true});
  document.addEventListener("click",unmuteStageVideoOnTouch,{passive:true});

  window.closeVideoGiftStage=function(){clearTimeout(videoStageFailsafe);const vid=document.getElementById("dola-stage-video-el");if(vid){try{vid.pause();vid.removeAttribute("src");vid.load();}catch(e){}}videoStage.classList.remove("open");};
  window.playVideoGiftOnStage=function(videoUrl,captionText){
    const vid=document.getElementById("dola-stage-video-el"),cap=document.getElementById("vstage-caption");
    if(!vid||!videoUrl)return;
    clearTimeout(videoStageFailsafe);
    if(cap)cap.innerText=captionText||"🎬 عرض هدية مميزة";
    vid.muted=false;vid.volume=1.0;vid.src=videoUrl;videoStage.classList.add("open");
    vid.onended=()=>window.closeVideoGiftStage();vid.onerror=()=>window.closeVideoGiftStage();
    videoStageFailsafe=setTimeout(()=>window.closeVideoGiftStage(),18000);
    const p=vid.play();if(p&&typeof p.catch==="function")p.catch(()=>{vid.muted=true;vid.play().catch(()=>window.closeVideoGiftStage());});
  };

  function resolveGiftThumbnail(g){
    if(g.thumbUrl)return g.thumbUrl;if(thumbCache[g.id])return thumbCache[g.id];
    try{const s=localStorage.getItem("dola_vgt_"+g.id);if(s){thumbCache[g.id]=s;return s;}}catch(e){}
    thumbCache[g.id]=DEFAULT_VIDEO_THUMB;
    if(g.videoUrl){
      const tv=document.createElement("video");tv.crossOrigin="anonymous";tv.muted=true;tv.preload="metadata";tv.src=g.videoUrl;
      tv.onloadeddata=()=>{try{tv.currentTime=Math.min(0.6,(tv.duration||1)*0.25);}catch(e){}};
      tv.onseeked=()=>{try{const c=document.createElement("canvas");c.width=84;c.height=84;c.getContext("2d").drawImage(tv,0,0,84,84);const u=c.toDataURL("image/jpeg",0.65);if(u&&u.length>200){thumbCache[g.id]=u;try{localStorage.setItem("dola_vgt_"+g.id,u);}catch(e){}renderUnifiedGiftsGrid();}}catch(e){}};
    }
    return thumbCache[g.id];
  }

  function showPersonalWinFloater(winCoins,mult){
    document.querySelectorAll(".personal-win-floater").forEach(old=>old.remove());
    const el=document.createElement("div");
    el.className="personal-win-floater";
    if(isGiftsDrawerCurrentlyOpen())el.style.bottom="420px";
    el.innerText='🎰 شريط '+mult+'x! +'+winCoins.toLocaleString()+' 🪙';
    document.body.appendChild(el);
    requestAnimationFrame(()=>el.classList.add("show"));
    setTimeout(()=>{el.style.opacity="0";setTimeout(()=>el.remove(),250);},950);
  }

  function ensureChatFilterBar(){
    const cb=document.getElementById("chat-box");if(!cb||!cb.parentElement)return;
    let bar=document.getElementById("dola-chat-filter-bar");
    if(!bar){bar=document.createElement("div");bar.id="dola-chat-filter-bar";bar.innerHTML='<div class="chat-filter-pill active" id="cfilter-all" onclick="setDolaChatFilter(\'all\')">الكل</div><div class="chat-filter-pill" id="cfilter-chat" onclick="setDolaChatFilter(\'chat\')">💬 الدردشة فقط</div>';cb.parentElement.insertBefore(bar,cb);}
    cb.classList.toggle("only-chat",chatFilterMode==="chat");
  }

  window.setDolaChatFilter=mode=>{
    chatFilterMode=mode==="chat"?"chat":"all";
    if(document.getElementById("cfilter-all"))document.getElementById("cfilter-all").classList.toggle("active",chatFilterMode==="all");
    if(document.getElementById("cfilter-chat"))document.getElementById("cfilter-chat").classList.toggle("active",chatFilterMode==="chat");
    const cb=document.getElementById("chat-box");if(cb){cb.classList.toggle("only-chat",chatFilterMode==="chat");cb.scrollTop=cb.scrollHeight;}
  };

  function updateAllCoinsDisplays(v){
    if(typeof v==="number"){
      liveCoins=Math.max(0,Math.floor(v));
      if(typeof updateCoinsUI==="function")updateCoinsUI(liveCoins);
    }
  }

  function readCurrentCoinsFromDOM(){
    if(typeof currentCoins==="number"&&currentCoins>=0)return currentCoins;
    const el=document.getElementById("user-coins")||document.getElementById("drawer-coins-val"),d=el?el.innerText.replace(/[^\d]/g,""):"";
    return d?Number(d):null;
  }

  function getEffectiveVipLevel(){
    if(typeof window._dolaLiveVip==="number"&&window._dolaLiveVip>0)return window._dolaLiveVip;
    if(myUserMeta.vip>0)return myUserMeta.vip;
    return 0;
  }

  function getSeatElementsList(){
    const b=document.querySelectorAll("#mics-grid .mic-seat, #seats-grid .mic-seat, .mic-seat");
    if(b&&b.length>=8)return Array.from(b).slice(0,8);
    const c=document.querySelectorAll(".mic-circle");
    return(c&&c.length>=8)?Array.from(c).slice(0,8).map(x=>x.parentElement||x):[];
  }

  function isGiftsDrawerCurrentlyOpen(){const p=document.querySelector(".gifts-panel");return p?p.classList.contains("drawer-open"):false;}
  function syncComboPositionAndCoins(v){
    const e=(typeof v==="number")?v:(typeof liveCoins==="number"?liveCoins:readCurrentCoinsFromDOM());
    if(typeof e==="number"&&document.getElementById("dola-combo-coins-pill"))document.getElementById("dola-combo-coins-pill").innerText='🪙 '+e.toLocaleString();
    comboWrap.classList.toggle("above-drawer",isGiftsDrawerCurrentlyOpen());
  }

  function ensureAllTargetPill(){
    if(typeof activeRoomId==="undefined"||!activeRoomId)return;
    const tb=document.getElementById("target-row");if(!tb)return;
    let sp=[];for(let i=1;i<=8;i++){const o=typeof seatsData==="object"&&seatsData&&seatsData["seat_"+i];if(o&&o.uid)sp.push({seat:i,...o});}
    let ab=tb.querySelector(".all-pill");
    if(sp.length>0){
      if(!ab){ab=document.createElement("div");ab.className="target-chip target-pill all-pill"+(sendAllMode||selectedTarget==="ALL"?" selected active":"");ab.onclick=e=>{e.stopPropagation();sendAllMode=true;selectedTarget="ALL";document.querySelectorAll("#target-row .target-chip:not(.all-pill)").forEach(p=>p.classList.remove("selected","active"));ab.classList.add("selected","active");};if(tb.children.length>1)tb.insertBefore(ab,tb.children[1]);else tb.appendChild(ab);}
      ab.innerText='🌟 الكل ('+sp.length+')';ab.classList.toggle("selected",sendAllMode||selectedTarget==="ALL");ab.classList.toggle("active",sendAllMode||selectedTarget==="ALL");
    }else{sendAllMode=false;if(selectedTarget==="ALL")selectedTarget=null;if(ab)ab.remove();}
  }

  function buildUnifiedGiftsContainer(){
    const panel=document.querySelector(".gifts-panel");if(!panel)return;
    const legacyGrid=panel.querySelector(".gifts-grid");
    if(legacyGrid)legacyGrid.style.display="none";

    if(!document.getElementById("dola-gift-cat-tabs")){
      const tb=document.createElement("div");tb.id="dola-gift-cat-tabs";
      tb.innerHTML='<div class="gcat-tab-btn active" id="gcat-general" onclick="switchDolaGiftTab(\'general\')">🎁 عامة</div><div class="gcat-tab-btn" id="gcat-vip" onclick="switchDolaGiftTab(\'vip\')">👑 VIP</div><div class="gcat-tab-btn" id="gcat-level" onclick="switchDolaGiftTab(\'level\')">⭐ المستوى</div><div class="gcat-tab-btn" id="gcat-private" onclick="switchDolaGiftTab(\'private\')">🎬 خاصتي</div>';
      panel.appendChild(tb);
    }
    if(!document.getElementById("dola-unified-gifts-grid")){
      const ug=document.createElement("div");ug.id="dola-unified-gifts-grid";
      panel.appendChild(ug);
    }
    if(!document.getElementById("dola-gift-send-footer")){
      const ft=document.createElement("div");ft.id="dola-gift-send-footer";
      ft.innerHTML='<div id="dola-qty-bar"><div class="qty-pill-btn active" data-qty="1" onclick="setDolaGiftQty(1)">x1</div><div class="qty-pill-btn" data-qty="7" onclick="setDolaGiftQty(7)">x7</div><div class="qty-pill-btn" data-qty="17" onclick="setDolaGiftQty(17)">x17</div><div class="qty-pill-btn" data-qty="77" onclick="setDolaGiftQty(77)">x77</div><div class="qty-pill-btn" id="qty-custom-btn" data-qty="custom" onclick="promptCustomGiftQty()">✏️</div></div><button type="button" id="dola-send-gift-submit-btn" onclick="submitSelectedDraftGift()">إرسال 🎁</button>';
      panel.appendChild(ft);
    }
  }

  function getAllMergedGifts(){
    return [...GIFTS_CATALOG,...customStaticGifts,...customVideoGifts];
  }

  async function refreshUserGiftsMetaNow(){
    if(typeof userId==="undefined"||!userId)return;
    try{
      const[u,vg,sg]=await Promise.all([
        fbGet("users/"+userId).catch(()=>null),
        fbGet("custom_video_gifts").catch(()=>null),
        fbGet("custom_static_gifts").catch(()=>null)
      ]);
      if(u){
        const rv=Number(u.vip??u.vipLevel??0),re=Number(u.vipExpire??u.vipExpiry??0);
        myUserMeta.vip=(rv>0&&(!re||Date.now()<=re))?rv:0;
        window._dolaLiveVip=myUserMeta.vip;
        myUserMeta.xp=Number(u.xp||0);
        myUserMeta.agencyId=u.agencyId||"";
        liveDiamonds=Number(u.diamonds||0);
      }
      customVideoGifts=(vg&&typeof vg==="object")?Object.values(vg).filter(x=>x&&typeof x==="object"):[];
      customStaticGifts=(sg&&typeof sg==="object")?Object.values(sg).filter(x=>x&&typeof x==="object"):[];
      lastMetaSync=Date.now();
    }catch(e){}
  }

  window.switchDolaGiftTab=async function(tab){
    currentGiftTab=tab;
    ["general","vip","level","private"].forEach(t=>{const el=document.getElementById("gcat-"+t);if(el)el.classList.toggle("active",t===tab);});
    await refreshUserGiftsMetaNow();
    renderUnifiedGiftsGrid();
  };

  window.selectGiftItemDraft=async function(giftId){
    const all=getAllMergedGifts();
    const g=all.find(x=>x.id===giftId);if(!g)return;
    let curVip=getEffectiveVipLevel();
    if(g.category==="vip"&&curVip<(Number(g.reqValue||1))){
      await refreshUserGiftsMetaNow();
      curVip=getEffectiveVipLevel();
    }
    const lvl=(typeof getLevelInfo==="function")?(getLevelInfo(myUserMeta.xp||0).lvl||1):1;
    if(g.category==="vip"&&curVip<(Number(g.reqValue||1)))return alert('👑 هذه الهدية تتطلب اشتراك VIP '+g.reqValue+' أو أعلى!');
    if(g.category==="level"&&lvl<(Number(g.reqValue||1)))return alert('⭐ هذه الهدية تفتح عند الوصول إلى المستوى '+g.reqValue+'!');
    selectedGiftDraft=g;
    const isVg=!!g.videoUrl;
    const qb=document.getElementById("dola-qty-bar");
    if(qb)qb.style.opacity=isVg?"0.4":"1";
    renderUnifiedGiftsGrid();
  };

  function renderUnifiedGiftsGrid(){
    buildUnifiedGiftsContainer();
    const ug=document.getElementById("dola-unified-gifts-grid");if(!ug)return;
    const uid=(typeof userId!=="undefined"&&userId)?String(userId):"";
    const lvl=(typeof getLevelInfo==="function")?(getLevelInfo(myUserMeta.xp||0).lvl||1):1;
    const vip=getEffectiveVipLevel();
    const all=getAllMergedGifts();
    const fl=all.filter(g=>{
      const cat=g.category||"general";
      if(currentGiftTab==="general")return cat==="general";
      if(currentGiftTab==="vip")return cat==="vip";
      if(currentGiftTab==="level")return cat==="level";
      if(currentGiftTab==="private")return cat==="private"&&String(g.ownerUid)===uid;
      return false;
    });

    if(!selectedGiftDraft&&fl.length>0)selectedGiftDraft=fl[0];

    if(fl.length===0){
      ug.style.display="block";
      ug.innerHTML='<div style="text-align:center;color:#888;font-size:11px;padding:18px;">لا توجد هدايا في هذا القسم حالياً</div>';
      return;
    }
    ug.style.display="grid";
    ug.innerHTML=fl.map(g=>{
      let lk=false,lr="";
      if(g.category==="vip"&&vip<(Number(g.reqValue||1))){lk=true;lr='🔒 VIP '+g.reqValue;}
      if(g.category==="level"&&lvl<(Number(g.reqValue||1))){lk=true;lr='🔒 Lv.'+g.reqValue;}
      const isSel=selectedGiftDraft&&selectedGiftDraft.id===g.id;
      const isVg=!!g.videoUrl;
      const mediaHtml=isVg
        ?'<img src="'+resolveGiftThumbnail(g)+'" alt=""><span class="vgift-play-tag">▶</span>'
        :(g.imageUrl?'<img src="'+g.imageUrl+'" alt="">':'<span class="vgift-emoji-big">'+(g.icon||"🎁")+'</span>');
      const kindBadge=(g.giftKind==="fixed"||g.giftKind==="exclusive")?'<span class="vgift-kind-tag">100%💎</span>':"";
      return '<div class="vgift-card '+(lk?'locked':'')+' '+(isSel?'gift-selected':'')+'" onclick="selectGiftItemDraft(\''+g.id+'\')"><div class="vgift-thumb-box">'+mediaHtml+kindBadge+'</div><div style="font-size:10.5px;font-weight:bold;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">'+g.name+'</div><div style="font-size:10px;color:#ffd700;font-weight:bold;">'+Number(g.price).toLocaleString()+' 🪙</div>'+(lk?'<div class="vgift-lock-overlay">'+lr+'</div>':'')+'</div>';
    }).join("");
  }

  window.submitSelectedDraftGift=function(){
    if(!selectedGiftDraft)return alert("⚠️ اختر هدية أولاً!");
    const g=selectedGiftDraft;
    const isVg=!!g.videoUrl;
    window.executeDolaProGift(g.name,g.icon||"🎁",Number(g.price||0),false,isVg?1:giftQty,g,true);
  };

  function updateQtyBarUI(){
    buildUnifiedGiftsContainer();const ps=[1,7,17,77];
    document.querySelectorAll("#dola-qty-bar .qty-pill-btn").forEach(el=>el.classList.remove("active"));
    if(ps.includes(giftQty)){const m=document.querySelector('#dola-qty-bar .qty-pill-btn[data-qty="'+giftQty+'"]');if(m)m.classList.add("active");if(document.getElementById("qty-custom-btn"))document.getElementById("qty-custom-btn").innerText="✏️";}
    else if(document.getElementById("qty-custom-btn")){document.getElementById("qty-custom-btn").classList.add("active");document.getElementById("qty-custom-btn").innerText="✏️ x"+giftQty;}
  }

  window.setDolaGiftQty=v=>{const n=parseInt(v,10);if(!isNaN(n)&&n>=1&&n<=999){giftQty=n;updateQtyBarUI();}};
  window.closeCustomGiftQtyModal=()=>{const inp=document.getElementById("dola-cqty-inp");if(inp)inp.blur();if(document.activeElement)document.activeElement.blur();setTimeout(()=>customQtyModal.classList.remove("open"),40);};
  window.promptCustomGiftQty=()=>{const inp=document.getElementById("dola-cqty-inp");if(inp)inp.value=String(giftQty>1?giftQty:10);customQtyModal.classList.add("open");setTimeout(()=>{if(inp){inp.focus();inp.select();}},70);};
  window.submitCustomGiftQtyModal=()=>{const inp=document.getElementById("dola-cqty-inp");const n=parseInt((inp?.value||"").trim(),10);if(isNaN(n)||n<=0||n>999)return alert("⚠️ أدخل رقماً بين 1 و 999.");window.closeCustomGiftQtyModal();giftQty=n;updateQtyBarUI();};

  window.flyGiftAnimation=function(iconOrImg,seatNum,qty){
    const els=getSeatElementsList(),tEl=els[seatNum-1];let eX=window.innerWidth/2-22,eY=165;
    if(tEl){const r=tEl.getBoundingClientRect();if(r.width>0){eX=r.left+r.width/2-22;eY=r.top+r.height/2-22;}}
    const isImg=typeof iconOrImg==="string"&&(iconOrImg.startsWith("http")||iconOrImg.startsWith("data:image")||/\.(png|jpg|jpeg|gif|webp)$/i.test(iconOrImg));
    const sw=Math.min(qty||1,6);
    for(let k=0;k<sw;k++)setTimeout(()=>{
      const sX=window.innerWidth/2-22+(Math.random()*54-27),sY=window.innerHeight-130;
      const f=document.createElement("div");f.className="flying-gift-item";
      if(isImg)f.innerHTML='<img src="'+iconOrImg+'" alt="">';
      else{f.style.fontSize="40px";f.innerText=iconOrImg||"🎁";}
      f.style.left=sX+"px";f.style.top=sY+"px";
      document.body.appendChild(f);
      requestAnimationFrame(()=>{f.style.transform='translate('+(eX-sX)+'px,'+(eY-sY)+'px) scale(1.35)';setTimeout(()=>f.style.opacity="0",600);});
      setTimeout(()=>f.remove(),920);
    },k*60);
  };

  function checkAndResetLeftSeatHearts(){
    if(!activeRoomId||typeof seatsData!=="object"||!seatsData)return;
    for(let i=1;i<=8;i++){const k="seat_"+i,p=prevSeatOccupants[k]||null,c=seatsData[k]?.uid||null;if(p&&p!==c){delete seatHearts[p];fbSet("rooms/"+activeRoomId+"/hearts/"+p,null).catch(()=>{});}prevSeatOccupants[k]=c;}
  }

  function renderHeartsBadgesOnSeats(){
    checkAndResetLeftSeatHearts();const els=getSeatElementsList();
    for(let i=1;i<=8;i++){const o=seatsData&&seatsData["seat_"+i],sd=els[i-1];if(!sd)continue;const old=sd.querySelector(".heart-counter-badge");if(old)old.remove();if(o&&o.uid&&(seatHearts[o.uid]||0)>0){const b=document.createElement("div");b.className="heart-counter-badge";b.innerHTML=Math.floor(seatHearts[o.uid]).toLocaleString()+' ❤️';sd.appendChild(b);}}
  }

  const origRenderSeats=window.renderSeatsAndTargets;
  window.renderSeatsAndTargets=function(){if(origRenderSeats)origRenderSeats();buildUnifiedGiftsContainer();updateQtyBarUI();renderHeartsBadgesOnSeats();ensureAllTargetPill();};
  const origSelectTarget=window.selectTarget;
  window.selectTarget=function(uid){if(uid==="ALL"){sendAllMode=true;selectedTarget="ALL";ensureAllTargetPill();return;}sendAllMode=false;if(origSelectTarget)origSelectTarget(uid);ensureAllTargetPill();};

  function activateCombo(p,c){
    lastComboPayload=p;comboCount++;
    const t=document.getElementById("combo-count-txt");
    if(t)t.innerText=p.qty>1?('x'+comboCount+' (×'+p.qty+')'):('x'+comboCount);
    syncComboPositionAndCoins(c);comboWrap.style.display="flex";
    clearTimeout(comboTimer);
    comboTimer=setTimeout(()=>{comboWrap.style.display="none";comboCount=0;lastComboPayload=null;activeComboMsgKey=null;},4500);
  }
  comboBtn.onclick=e=>{e.stopPropagation();if(lastComboPayload)window.executeDolaProGift(lastComboPayload.giftName,lastComboPayload.icon,lastComboPayload.price,true,lastComboPayload.qty,lastComboPayload.giftObj,false);};

  function rollNewLuckyStrips(rtp,rawPool,cost){
    const maxSinglePayout=Math.floor(rawPool*0.35);
    if(maxSinglePayout<=0||cost<=0)return 0;
    const s=Math.max(0.1,Math.min(2.4,rtp/85)),r=Math.random()*100;
    if(r<=(0.01*s)&&maxSinglePayout>=cost*1000)return 1000;
    if(r<=(0.11*s)&&maxSinglePayout>=cost*100)return 100;
    if(r<=(1.61*s)&&maxSinglePayout>=cost*10)return 10;
    if(r<=(7.61*s)&&maxSinglePayout>=cost*5)return 5;
    return 0;
  }

  function getGiftEconomyProfile(gObj){
    if(!gObj)return{mode:"normal",diamondPct:0.10,hasStrips:true};
    if(gObj.giftKind==="exclusive"||gObj.category==="private")return{mode:"exclusive",diamondPct:1.0,hasStrips:false};
    if(gObj.giftKind==="fixed"||gObj.category==="vip"||gObj.category==="level")return{mode:"fixed",diamondPct:1.0,hasStrips:true};
    return{mode:"normal",diamondPct:0.10,hasStrips:true};
  }

  function getTodayDateKey(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}

  function scheduleBatchedSync(){
    window._dolaFreezeCoinSync=true;
    clearTimeout(pendingSyncTimer);
    pendingSyncTimer=setTimeout(flushPendingGiftSync,450);
  }

  async function flushPendingGiftSync(){
    if(isFlushingSync)return;
    if(pendingDelta.coinsSpent<=0&&pendingDelta.coinsWon<=0)return;
    isFlushingSync=true;
    window._dolaFreezeCoinSync=true;

    const batch={
      coinsSpent:pendingDelta.coinsSpent,coinsWon:pendingDelta.coinsWon,xpAdded:pendingDelta.xpAdded,selfDiamonds:pendingDelta.selfDiamonds,
      receiversDiamonds:Object.assign({},pendingDelta.receiversDiamonds),poolAdd:pendingDelta.poolAdd,poolSub:pendingDelta.poolSub,
      profitAdd:pendingDelta.profitAdd,roomTotal:pendingDelta.roomTotal,roomHouse:pendingDelta.roomHouse,
      heartsMap:Object.assign({},pendingDelta.heartsMap),roomId:pendingDelta.roomId
    };

    pendingDelta={coinsSpent:0,coinsWon:0,xpAdded:0,selfDiamonds:0,receiversDiamonds:{},poolAdd:0,poolSub:0,profitAdd:0,roomTotal:0,roomHouse:0,heartsMap:{},roomId:""};

    try{
      const[uO,aR]=await Promise.all([fbGet("users/"+userId),fbGet("admin")]);
      const dbC=uO?(uO.coins||0):0,dbX=uO?(uO.xp||0):0,dbD=uO?(uO.diamonds||0):0,dbSent=uO?(uO.totalSent||0):0;
      const adm=aR||{};
      const curPool=Number(adm.giftsPool??adm.prizePool??5000);
      const curProf=Number(adm.giftsProfit??adm.houseProfit??0);

      const nextCoins=Math.max(0,dbC-batch.coinsSpent+batch.coinsWon);
      const nextPool=Math.max(0,curPool+batch.poolAdd-batch.poolSub);
      const nextProf=Math.max(0,curProf+batch.profitAdd);

      const writes=[
        fbSet("users/"+userId+"/coins",nextCoins),
        fbSet("users/"+userId+"/xp",dbX+batch.xpAdded),
        fbSet("users/"+userId+"/totalSent",dbSent+batch.coinsSpent),
        fbSet("admin/giftsPool",nextPool),
        fbSet("admin/giftsProfit",nextProf)
      ];

      const selfRecDia=batch.receiversDiamonds[String(userId)]||0;
      const totalSelfDia=batch.selfDiamonds+selfRecDia;
      if(totalSelfDia>0){
        writes.push(fbSet("users/"+userId+"/diamonds",Math.floor(dbD+totalSelfDia)));
        const dbRec=uO?(uO.totalReceived||0):0;
        writes.push(fbSet("users/"+userId+"/totalReceived",Math.floor(dbRec+totalSelfDia)));
      }

      for(const[rUid,diaAdd]of Object.entries(batch.receiversDiamonds)){
        if(String(rUid)===String(userId)||diaAdd<=0)continue;
        writes.push(fbGet("users/"+rUid).then(ro=>{
          if(!ro)return;
          return Promise.all([
            fbSet("users/"+rUid+"/diamonds",Math.floor((ro.diamonds||0)+diaAdd)),
            fbSet("users/"+rUid+"/totalReceived",Math.floor((ro.totalReceived||0)+diaAdd))
          ]);
        }));
      }

      if(batch.roomId){
        for(const[hUid,hVal]of Object.entries(batch.heartsMap)){
          writes.push(fbSet("rooms/"+batch.roomId+"/hearts/"+hUid,Math.max(seatHearts[hUid]||0,hVal)));
        }
        writes.push(updateRoomAndAgencyStats(batch.roomId,batch.roomTotal,batch.roomHouse,adm));
      }

      await Promise.all(writes);
      lastFirebaseSyncTime=Date.now();
    }catch(e){}finally{
      isFlushingSync=false;
      if(pendingDelta.coinsSpent>0)scheduleBatchedSync();
      else setTimeout(()=>{if(comboCount===0&&pendingDelta.coinsSpent===0)window._dolaFreezeCoinSync=false;},1200);
    }
  }

  async function updateRoomAndAgencyStats(rId,tot,house,adm){
    if(!rId||tot<=0)return;
    try{
      const[rD,dD]=await Promise.all([fbGet("rooms/"+rId).catch(()=>null),fbGet("rooms_directory/"+rId).catch(()=>null)]);
      const rO=Object.assign({},dD||{},rD||{}),tk=getTodayDateKey();
      const nD=((rO.dailyDate===tk)?Number(rO.dailyPoints||0):0)+tot,nW=Number(rO.weeklyPoints||0)+tot,nT=Number(rO.totalPoints||0)+tot,nAP=Number(rO.agencyProfit||0)+house;
      const isAg=rO.isAgency===true,rt=Number(rO.customTarget||(isAg?Number(adm.globalAgencyTarget||100000):10000)),pL=Math.max(1,Number(rO.roomLevel||1));
      let nL=pL,rew=0;
      if(!isAg&&rt>0){const cL=Math.floor(nT/rt)+1;if(cL>pL){nL=cL;rew=Math.floor(rt*0.02)*(cL-pL);}}else if(isAg&&rt>0)nL=Math.floor(nW/rt)+1;
      const w=[fbSet("rooms/"+rId+"/dailyDate",tk),fbSet("rooms/"+rId+"/dailyPoints",nD),fbSet("rooms/"+rId+"/weeklyPoints",nW),fbSet("rooms/"+rId+"/totalPoints",nT),fbSet("rooms/"+rId+"/agencyProfit",nAP),fbSet("rooms/"+rId+"/roomLevel",nL),fbSet("rooms_directory/"+rId+"/weeklyPoints",nW),fbSet("rooms_directory/"+rId+"/totalPoints",nT),fbSet("rooms_directory/"+rId+"/roomLevel",nL)];
      if(!isAg&&rew>0&&rO.ownerId){const oO=await fbGet("users/"+rO.ownerId).catch(()=>null);if(oO&&typeof oO==="object"){w.push(fbSet("users/"+rO.ownerId+"/coins",Math.floor((oO.coins||0)+rew)));if(String(rO.ownerId)===String(userId)){liveCoins=(liveCoins||0)+rew;updateAllCoinsDisplays(liveCoins);}w.push(fbPost("rooms/"+rId+"/chat",{type:"gift",text:'🎉 مبروك! ارتقت الغرفة إلى المستوى '+nL+' وحصل صاحب الغرفة على مكافأة '+rew.toLocaleString()+' كوينز!',time:Date.now()}));}}
      await Promise.all(w);
    }catch(e){}
  }

  let cachedAdminRtp={rtp:85,pool:5000,stripsOn:true,ts:0};
  async function getQuickAdminRtp(){
    if(Date.now()-cachedAdminRtp.ts<6000)return cachedAdminRtp;
    const adm=(await fbGet("admin").catch(()=>null))||{};
    cachedAdminRtp={
      rtp:Number(adm.giftsRtp??adm.rtp??85),
      pool:Number(adm.giftsPool??adm.prizePool??5000),
      stripsOn:adm.giftsStripsEnabled!==false,
      ts:Date.now()
    };
    return cachedAdminRtp;
  }

  window.executeDolaProGift=async function(gName,icon,price,fromCombo=false,forcedQty=null,gObj=null,closeDrawerAfter=false){
    if(!activeRoomId)return;
    const isVg=!!(gObj&&gObj.videoUrl),cQty=isVg?1:(forcedQty||giftQty||1);
    let targets=[];
    if(sendAllMode||selectedTarget==="ALL"){
      for(let i=1;i<=8;i++){const o=seatsData&&seatsData["seat_"+i];if(o&&o.uid)targets.push({seat:i,uid:o.uid,uname:o.uname});}
      if(targets.length===0)return alert("⚠️ لا يوجد أحد على المايكات حالياً!");
    }else{
      if(!selectedTarget)return alert("⚠️ اختر مستلم الهدية أولاً من الأعلى!");
      let ts=1,tn=selectedTarget;
      for(let i=1;i<=8;i++){const o=seatsData&&seatsData["seat_"+i];if(o&&o.uid===selectedTarget){ts=i;tn=o.uname;break;}}
      targets.push({seat:ts,uid:selectedTarget,uname:tn});
    }

    if(liveCoins===null){
      const dv=readCurrentCoinsFromDOM();
      if(dv!==null)liveCoins=dv;
      else{const ui=await fbGet("users/"+userId);liveCoins=ui?(ui.coins||0):0;liveXp=ui?(ui.xp||0):0;liveDiamonds=ui?(ui.diamonds||0):0;}
    }

    const totCost=price*cQty*targets.length;
    if(liveCoins<totCost){
      comboWrap.style.display="none";activeComboMsgKey=null;window._dolaFreezeCoinSync=false;
      return alert('❌ رصيدك لا يكفي! التكلفة الإجمالية: '+totCost.toLocaleString()+' كوينز');
    }

    window._dolaFreezeCoinSync=true;
    const gIdSig=gObj?gObj.id:gName;
    const tSig=targets.map(t=>t.uid).join(",");
    if(!(!isVg&&activeComboMsgKey&&comboCount>0&&lastComboPayload&&lastComboPayload.giftSig===gIdSig&&lastComboPayload.qty===cQty&&lastComboPayload.targetSig===tSig)){
      comboCount=0;
      activeComboMsgKey="combo_"+userId+"_"+Date.now();
    }

    const eco=getGiftEconomyProfile(gObj);
    const sCost=price*cQty;
    const diamondGainEach=Math.max(1,Math.floor(sCost*eco.diamondPct));
    const visualAsset=(gObj&&gObj.imageUrl)?gObj.imageUrl:icon;

    liveCoins-=totCost;
    liveXp=(liveXp||0)+totCost;

    for(const t of targets){
      if(String(t.uid)===String(userId))liveDiamonds=(liveDiamonds||0)+diamondGainEach;
      else pendingDelta.receiversDiamonds[String(t.uid)]=(pendingDelta.receiversDiamonds[String(t.uid)]||0)+diamondGainEach;

      if(!isVg)flyGiftAnimation(visualAsset,t.seat,cQty);
      const nH=(seatHearts[t.uid]||0)+diamondGainEach;
      seatHearts[t.uid]=nH;
      pendingDelta.heartsMap[t.uid]=nH;
    }

    const admQuick=await getQuickAdminRtp();
    const poolPct=eco.mode==="normal"?0.75:eco.mode==="fixed"?0.35:0;
    const profPct=eco.mode==="normal"?0.20:eco.mode==="fixed"?0.15:0.50;
    const addPool=Math.floor(totCost*poolPct);
    const addProf=Math.floor(totCost*profPct);
    admQuick.pool+=addPool;

    let bM=(eco.hasStrips&&admQuick.stripsOn)?rollNewLuckyStrips(admQuick.rtp,admQuick.pool,totCost):0;
    let wC=0;
    if(bM>0){
      wC=Math.floor(totCost*bM);
      admQuick.pool=Math.max(0,admQuick.pool-wC);
      liveCoins+=wC;
      showPersonalWinFloater(wC,bM);
    }

    updateAllCoinsDisplays(liveCoins);
    renderHeartsBadgesOnSeats();

    if(closeDrawerAfter&&typeof toggleGiftsDrawer==="function"){
      toggleGiftsDrawer(false);
    }

    if(isVg){
      comboWrap.style.display="none";comboCount=0;activeComboMsgKey=null;
    }else{
      activateCombo({giftSig:gIdSig,giftName:gName,icon:visualAsset,price,qty:cQty,targetSig:tSig,giftObj:gObj},liveCoins);
    }

    pendingDelta.coinsSpent+=totCost;
    pendingDelta.coinsWon+=wC;
    pendingDelta.xpAdded+=totCost;
    pendingDelta.poolAdd+=addPool;
    pendingDelta.poolSub+=wC;
    pendingDelta.profitAdd+=addProf;
    pendingDelta.roomTotal+=totCost;
    pendingDelta.roomHouse+=addProf;
    pendingDelta.roomId=String(activeRoomId);
    scheduleBatchedSync();

    const cComb=comboCount,mKey=activeComboMsgKey,cTxt=(!isVg&&cComb>1)?(' (كومبو x'+cComb+')'):"",qLbl=cQty>1?(' '+cQty+'x'):"";
    const tNames=targets.length>1?('الجميع ('+targets.length+' على المايك)'):targets[0].uname;
    const chatIcon=(gObj&&gObj.imageUrl)?"🎁":icon;
    const chatLine=chatIcon+' قام ('+username+') بإهداء'+qLbl+' '+gName+' إلى ('+tNames+')'+cTxt;
    const rSnap=activeRoomId,tSnap=targets.map(t=>({...t}));

    if(!isVg){
      const burstId="gb_"+userId+"_"+Date.now()+"_"+Math.floor(Math.random()*9999);
      lastSeenGiftBurstId=burstId;
      fbSet("rooms/"+rSnap+"/live_gifts",{id:burstId,asset:visualAsset,seats:tSnap.map(t=>t.seat),qty:cQty,senderUid:String(userId),time:Date.now()}).catch(()=>{});
    }else{
      const vgId="vg_"+userId+"_"+Date.now()+"_"+Math.floor(Math.random()*999),vgCap='🎬 ('+username+') أرسل '+gName+' إلى ('+tNames+')';
      lastSeenVideoId=vgId;
      window.playVideoGiftOnStage(gObj.videoUrl,vgCap);
      fbSet("rooms/"+rSnap+"/last_video_gift",{id:vgId,videoUrl:gObj.videoUrl,caption:vgCap,senderUid:String(userId),sender:username,time:Date.now()}).catch(()=>{});
    }

    const cPay={type:"gift",text:chatLine,time:Date.now()};
    if(isVg||cComb===1)fbSet("rooms/"+rSnap+"/chat/"+mKey,cPay).then(()=>{if(typeof loadChat==="function")loadChat();}).catch(()=>{});
    else{clearTimeout(chatUpdateDebounceTimer);chatUpdateDebounceTimer=setTimeout(()=>{fbSet("rooms/"+rSnap+"/chat/"+mKey,cPay).then(()=>{if(typeof loadChat==="function")loadChat();}).catch(()=>{});},260);}

    if(wC>0&&(bM>=100||wC>=1000)){
      const wM='🎰 كفووو! ('+username+') شال شريط مضاعف '+bM+'x من هدية'+qLbl+' '+gName+' وربح '+wC.toLocaleString()+' كوينز!';
      fbPost("rooms/"+rSnap+"/chat",{type:"gift",text:wM,time:Date.now()}).then(()=>{if(typeof loadChat==="function")loadChat();}).catch(()=>{});
      if(typeof triggerGlobalBanner==="function")triggerGlobalBanner(wM);
    }else if(wC>0&&bM>=10){
      const wM='🎰 مبروك! ('+username+') شال شريط '+bM+'x من هدية'+qLbl+' '+gName+' وربح '+wC.toLocaleString()+' كوينز!';
      fbPost("rooms/"+rSnap+"/chat",{type:"gift",text:wM,time:Date.now()}).then(()=>{if(typeof loadChat==="function")loadChat();}).catch(()=>{});
    }
  };

  window.sendGift=function(gName,icon,price){
    const found=GIFTS_CATALOG.find(x=>x.name===gName)||GIFTS_CATALOG[0];
    window.selectGiftItemDraft(found.id);
  };
  window.sendSelectedGift=window.executeDolaProGift;

  setInterval(async()=>{
    if(window.isPlayingGame)return;
    ensureChatFilterBar();buildUnifiedGiftsContainer();updateQtyBarUI();ensureAllTargetPill();syncComboPositionAndCoins();
    if(typeof userId!=="undefined"&&userId&&Date.now()-lastMetaSync>7000){
      await refreshUserGiftsMetaNow();
      renderUnifiedGiftsGrid();
    }

    if(typeof activeRoomId==="undefined"||!activeRoomId){
      seatHearts={};prevSeatOccupants={};comboWrap.style.display="none";activeComboMsgKey=null;trackedRoomForVideo="";window.closeVideoGiftStage();
      return;
    }

    const rIdNow=String(activeRoomId),isFirst=(trackedRoomForVideo!==rIdNow);
    if(isFirst){trackedRoomForVideo=rIdNow;lastSeenVideoId="";lastSeenGiftBurstId="";}

    if(typeof userId!=="undefined"&&userId&&!window._dolaFreezeCoinSync&&!isFlushingSync&&pendingDelta.coinsSpent===0&&comboCount===0&&Date.now()-lastFirebaseSyncTime>5000){
      fbGet("users/"+userId).then(u=>{
        if(u&&typeof u.coins==="number"&&!window._dolaFreezeCoinSync&&comboCount===0){
          liveCoins=u.coins;liveXp=u.xp||0;liveDiamonds=u.diamonds||0;
          updateAllCoinsDisplays(liveCoins);
        }
      }).catch(()=>{});
    }

    checkAndResetLeftSeatHearts();
    if(pendingDelta.coinsSpent===0&&comboCount===0){
      const rH=await fbGet("rooms/"+rIdNow+"/hearts").catch(()=>null),aU=new Set();
      for(let i=1;i<=8;i++)if(seatsData&&seatsData["seat_"+i]?.uid)aU.add(seatsData["seat_"+i].uid);
      let ch=false;
      if(rH)for(const[u,v]of Object.entries(rH)){if(!aU.has(u)){delete seatHearts[u];fbSet("rooms/"+rIdNow+"/hearts/"+u,null).catch(()=>{});ch=true;}else if(typeof v==="number"&&v>(seatHearts[u]||0)){seatHearts[u]=v;ch=true;}}
      for(const u of Object.keys(seatHearts))if(!aU.has(u)){delete seatHearts[u];ch=true;}
      if(ch)renderHeartsBadgesOnSeats();
    }

    const[liveG,lastVg]=await Promise.all([
      fbGet("rooms/"+rIdNow+"/live_gifts").catch(()=>null),
      fbGet("rooms/"+rIdNow+"/last_video_gift").catch(()=>null)
    ]);

    if(liveG&&liveG.id&&liveG.id!==lastSeenGiftBurstId){
      lastSeenGiftBurstId=liveG.id;
      const isFresh=!liveG.time||(Date.now()-Number(liveG.time)<6000);
      const isNotMe=String(liveG.senderUid||"")!==String(userId||"");
      if(!isFirst&&isFresh&&isNotMe&&Array.isArray(liveG.seats)){
        liveG.seats.forEach(s=>flyGiftAnimation(liveG.asset,s,liveG.qty||1));
      }
    }

    if(lastVg&&lastVg.id&&lastVg.id!==lastSeenVideoId){
      lastSeenVideoId=lastVg.id;
      const isFresh=!lastVg.time||(Date.now()-Number(lastVg.time)<30000);
      const isNotMe=String(lastVg.senderUid||"")!==String(userId||"")&&lastVg.sender!==username;
      if(!isFirst&&isFresh&&isNotMe&&lastVg.videoUrl)window.playVideoGiftOnStage(lastVg.videoUrl,lastVg.caption);
    }
  },450);
})();
