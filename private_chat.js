// Dola VoiceChat - Private 1-to-1 Messaging System (Lobby Tab + In-Room Overlay v1)
(function(){
  let activeChatPeer = null; // { uid, uname }
  let activeThreadId = "";
  let dmPollTimer = null;

  const style = document.createElement("style");
  style.textContent =
    '#dola-messages-screen{display:none;padding:4px 2px 24px 2px;direction:rtl}'+
    '#dola-messages-screen.open{display:block}'+
    '.dm-head-card{background:linear-gradient(135deg,#162447 0%,#1f4068 100%);border:1.5px solid #00e5ff;border-radius:16px;padding:12px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center}'+
    '.dm-new-btn{background:linear-gradient(90deg,#00b0ff,#00e5ff);color:#000;border:none;border-radius:11px;padding:7px 12px;font-size:12px;font-weight:bold;cursor:pointer}'+
    '.dm-thread-row{background:#16162c;border:1px solid #2e2e54;border-radius:13px;padding:11px 12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;transition:0.15s}'+
    '.dm-thread-row:active{transform:scale(0.98);background:#1f1f3d}'+
    '.dm-thread-row.unread{border-color:#00e5ff;background:linear-gradient(90deg,#13293d,#16162c)}'+
    '.dm-unread-pill{background:#ff1744;color:#fff;font-size:10px;font-weight:bold;padding:2px 7px;border-radius:10px}'+
    '#dola-dm-conv-modal{display:none;position:fixed;inset:0;background:rgba(8,8,18,0.97);z-index:2147483647;flex-direction:column;direction:rtl}'+
    '#dola-dm-conv-modal.open{display:flex}'+
    '.dm-conv-top{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#16162c;border-bottom:1px solid #2e2e54}'+
    '.dm-conv-body{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}'+
    '.dm-bubble{max-width:78%;padding:8px 12px;border-radius:14px;font-size:13px;line-height:1.45;word-break:break-word}'+
    '.dm-bubble.me{align-self:flex-start;background:linear-gradient(90deg,#0288d1,#00acc1);color:#fff;border-bottom-right-radius:4px}'+
    '.dm-bubble.them{align-self:flex-end;background:#232340;border:1px solid #3c3c66;color:#fff;border-bottom-left-radius:4px}'+
    '.dm-bubble-time{font-size:9px;opacity:0.75;margin-top:3px;text-align:left}'+
    '.dm-conv-footer{display:flex;gap:7px;padding:10px 12px;background:#141428;border-top:1px solid #2e2e54;padding-bottom:calc(10px + env(safe-area-inset-bottom))}'+
    '.dm-conv-input{flex:1;background:#22223e;border:1px solid #444475;color:#fff;padding:10px 14px;border-radius:20px;font-size:13px;outline:none}'+
    '.dm-conv-send{background:linear-gradient(90deg,#ff8f00,#ff0055);color:#fff;border:none;border-radius:20px;padding:0 18px;font-size:13px;font-weight:bold;cursor:pointer}';
  document.head.appendChild(style);

  const msgScreen = document.createElement("div");
  msgScreen.id = "dola-messages-screen";
  msgScreen.innerHTML =
    '<div class="dm-head-card">'+
      '<div>'+
        '<div style="font-size:15px;font-weight:bold;color:#00e5ff;">💬 الرسائل الخاصة</div>'+
        '<div style="font-size:11px;color:#bbb;margin-top:2px;">محادثاتك الخاصة مع الأعضاء</div>'+
      '</div>'+
      '<button class="dm-new-btn" onclick="startNewPrivateChatById()">+ محادثة جديدة</button>'+
    '</div>'+
    '<div id="dola-dm-threads-list"><div style="text-align:center;color:#888;padding:24px;">⏳ جاري تحميل المحادثات...</div></div>';

  const lobbyEl = document.getElementById("lobby-screen");
  if(lobbyEl && lobbyEl.parentNode){
    lobbyEl.parentNode.insertBefore(msgScreen, lobbyEl.nextSibling);
  }else{
    document.body.appendChild(msgScreen);
  }

  const convModal = document.createElement("div");
  convModal.id = "dola-dm-conv-modal";
  convModal.innerHTML =
    '<div class="dm-conv-top">'+
      '<div style="display:flex;align-items:center;gap:8px;">'+
        '<span style="font-size:20px;">💬</span>'+
        '<div>'+
          '<div id="dm-peer-name" style="font-size:14px;font-weight:bold;color:#ffd700;">...</div>'+
          '<div id="dm-peer-id" style="font-size:10px;color:#aaa;">ID: ...</div>'+
        '</div>'+
      '</div>'+
      '<button onclick="closeDolaPrivateConversation()" style="background:#d32f2f;color:#fff;border:none;border-radius:10px;padding:6px 12px;font-size:12px;font-weight:bold;cursor:pointer;">إغلاق ✖</button>'+
    '</div>'+
    '<div class="dm-conv-body" id="dm-conv-messages-box"></div>'+
    '<div class="dm-conv-footer">'+
      '<input type="text" id="dm-conv-input" class="dm-conv-input" placeholder="اكتب رسالتك الخاصة هنا..." onkeydown="if(event.key===\'Enter\') sendDolaPrivateMessage()">'+
      '<button class="dm-conv-send" onclick="sendDolaPrivateMessage()">إرسال</button>'+
    '</div>';
  document.body.appendChild(convModal);

  function buildThreadKey(uidA, uidB){
    return [String(uidA), String(uidB)].sort().join("_");
  }

  function formatMsgTime(ts){
    if(!ts) return "";
    const d = new Date(Number(ts));
    return String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0");
  }

  window.toggleMessagesView = function(show){
    msgScreen.classList.toggle("open", !!show);
    if(show) window.loadDolaDmThreads();
  };

  window.startNewPrivateChatById = async function(){
    const raw = prompt("💬 أدخل رقم ID العضو الذي تريد مراسلته:");
    if(!raw || !raw.trim()) return;
    const targetUid = raw.trim();
    if(typeof userId !== "undefined" && String(targetUid) === String(userId)){
      alert("⚠️ لا يمكنك مراسلة نفسك!");
      return;
    }
    const uObj = await fbGet("users/"+targetUid).catch(()=>null);
    if(!uObj || typeof uObj !== "object"){
      alert("❌ لم يتم العثور على عضو بهذا الـ ID!");
      return;
    }
    window.openDolaPrivateConversation(targetUid, uObj.username || targetUid);
  };

  window.loadDolaDmThreads = async function(){
    const listBox = document.getElementById("dola-dm-threads-list");
    if(!listBox || typeof userId === "undefined" || !userId) return;
    try{
      const inbox = (await fbGet("dm_inbox/"+userId).catch(()=>null)) || {};
      const entries = Object.entries(inbox)
        .filter(([_, v]) => v && typeof v === "object")
        .sort((a,b) => Number(b[1].time || 0) - Number(a[1].time || 0));

      const hasUnread = entries.some(([_, v]) => v.unread === true);
      const dot = document.getElementById("dm-unread-dot");
      if(dot) dot.style.display = hasUnread ? "block" : "none";

      if(!entries.length){
        listBox.innerHTML = '<div style="text-align:center;color:#888;padding:28px 12px;">لا توجد رسائل خاصة بعد.<br><small>اضغط على صورة أي عضو في الغرفة أو اضغط (+ محادثة جديدة)</small></div>';
        return;
      }

      listBox.innerHTML = entries.map(([peerUid, item])=>{
        const peerName = item.peerName || peerUid;
        const safeName = String(peerName).replace(/'/g,"");
        const isUnread = item.unread === true;
        return '<div class="dm-thread-row '+(isUnread?'unread':'')+'" onclick="openDolaPrivateConversation(\''+peerUid+'\',\''+safeName+'\')">'+
          '<div style="min-width:0;flex:1;">'+
            '<div style="font-size:13.5px;font-weight:bold;color:#fff;">👤 '+peerName+' <small style="color:#888;">('+peerUid+')</small></div>'+
            '<div style="font-size:11.5px;color:#bbb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px;">'+(item.lastText || '')+'</div>'+
          '</div>'+
          '<div style="text-align:left;flex-shrink:0;margin-right:8px;">'+
            '<div style="font-size:10px;color:#888;margin-bottom:3px;">'+formatMsgTime(item.time)+'</div>'+
            (isUnread ? '<span class="dm-unread-pill">جديد</span>' : '')+
          '</div>'+
        '</div>';
      }).join("");
    }catch(e){}
  };

  window.openDolaPrivateConversation = async function(peerUid, peerName){
    if(typeof userId === "undefined" || !userId) return;
    activeChatPeer = { uid: String(peerUid), uname: String(peerName || peerUid) };
    activeThreadId = buildThreadKey(userId, peerUid);

    document.getElementById("dm-peer-name").innerText = "👤 " + activeChatPeer.uname;
    document.getElementById("dm-peer-id").innerText = "ID: " + activeChatPeer.uid;
    document.getElementById("dm-conv-messages-box").innerHTML = '<div style="text-align:center;color:#888;padding:20px;">⏳ جاري تحميل الرسائل...</div>';
    convModal.classList.add("open");

    await fbSet("dm_inbox/"+userId+"/"+peerUid+"/unread", false).catch(()=>{});
    await renderActiveConversationMessages(true);

    clearInterval(dmPollTimer);
    dmPollTimer = setInterval(()=>{
      if(convModal.classList.contains("open") && activeThreadId){
        renderActiveConversationMessages(false);
      }
    }, 2000);
  };

  window.closeDolaPrivateConversation = function(){
    clearInterval(dmPollTimer);
    const inp = document.getElementById("dm-conv-input");
    if(inp) inp.blur();
    convModal.classList.remove("open");
    activeChatPeer = null;
    activeThreadId = "";
    window.loadDolaDmThreads();
  };

  async function renderActiveConversationMessages(forceScroll){
    if(!activeThreadId) return;
    const box = document.getElementById("dm-conv-messages-box");
    if(!box) return;
    const raw = (await fbGet("dm_threads/"+activeThreadId).catch(()=>null)) || {};
    const msgs = Object.values(raw)
      .filter(m => m && typeof m === "object" && m.text)
      .sort((a,b) => Number(a.time || 0) - Number(b.time || 0))
      .slice(-50);

    const prevCount = box.querySelectorAll(".dm-bubble").length;
    if(!msgs.length){
      box.innerHTML = '<div style="text-align:center;color:#888;padding:24px;">ابدأ المحادثة الآن بإرسال أول رسالة! 👋</div>';
      return;
    }

    box.innerHTML = msgs.map(m=>{
      const isMe = String(m.fromUid) === String(userId);
      return '<div class="dm-bubble '+(isMe?'me':'them')+'">'+
        '<div>'+m.text+'</div>'+
        '<div class="dm-bubble-time">'+formatMsgTime(m.time)+'</div>'+
      '</div>';
    }).join("");

    if(forceScroll || msgs.length > prevCount){
      box.scrollTop = box.scrollHeight;
    }
  }

  window.sendDolaPrivateMessage = async function(){
    if(!activeChatPeer || !activeThreadId || typeof userId === "undefined" || !userId) return;
    const inp = document.getElementById("dm-conv-input");
    const txt = (inp?.value || "").trim();
    if(!txt) return;
    inp.value = "";

    const now = Date.now();
    const myName = (typeof username !== "undefined" && username) ? String(username) : String(userId);
    const peerUid = activeChatPeer.uid;
    const peerName = activeChatPeer.uname;

    await Promise.all([
      fbPost("dm_threads/"+activeThreadId, { fromUid: String(userId), fromName: myName, text: txt, time: now }),
      fbSet("dm_inbox/"+userId+"/"+peerUid, { peerUid: peerUid, peerName: peerName, lastText: "أنت: " + txt, time: now, unread: false }),
      fbSet("dm_inbox/"+peerUid+"/"+userId, { peerUid: String(userId), peerName: myName, lastText: txt, time: now, unread: true })
    ]);

    await renderActiveConversationMessages(true);
  };

  // Background check for unread private messages indicator
  setInterval(async()=>{
    try{
      if(typeof userId === "undefined" || !userId) return;
      const inbox = await fbGet("dm_inbox/"+userId).catch(()=>null);
      if(!inbox || typeof inbox !== "object") return;
      const hasUnread = Object.values(inbox).some(v => v && v.unread === true);
      const dot = document.getElementById("dm-unread-dot");
      if(dot) dot.style.display = hasUnread ? "block" : "none";
    }catch(e){}
  }, 6000);
})();
