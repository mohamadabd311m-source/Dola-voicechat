// Dola VoiceChat - Super Admin Economy, Pool Reset/Edit & Static/Video Gifts (v28-Part2)
(function(){
  const $=id=>document.getElementById(id);
  let pendingStaticGiftBase64="";

  function formatGiftBadge(g){
    if(!g)return"";
    const cat=g.category==="vip"?"👑 VIP "+(g.reqValue||1)+"+":g.category==="level"?"⭐ مستوى "+(g.reqValue||1)+"+":g.category==="private"?"🎬 خاص بـ ID: "+(g.ownerUid||""):"🎁 عامة";
    const kind=g.giftKind==="exclusive"?"حصرية (100%💎 بلا أشرطة)":g.giftKind==="fixed"?"ثابتة (100%💎 + أشرطة)":"عادية (10%💎 + أشرطة)";
    return cat+" • "+kind;
  }

  window.renderSaEconomyTab=async function(body){
    const[admRaw,vgRaw,sgRaw]=await Promise.all([
      fbGet("admin").catch(()=>null),
      fbGet("custom_video_gifts").catch(()=>null),
      fbGet("custom_static_gifts").catch(()=>null)
    ]);
    const adm=admRaw||{};
    const gRtp=Number(adm.giftsRtp??adm.rtp??85),gPool=Math.floor(Number(adm.giftsPool??adm.prizePool??0)),gProf=Math.floor(Number(adm.giftsProfit??adm.houseProfit??0)),gOn=adm.giftsStripsEnabled!==false;
    const mRtp=Number(adm.gamesRtp??adm.rtp??85),mPool=Math.floor(Number(adm.gamesPool??adm.prizePool??0)),mProf=Math.floor(Number(adm.gamesProfit??adm.houseProfit??0)),mOn=adm.gamesEnabled!==false;
    const sgList=(sgRaw&&typeof sgRaw==="object")?Object.entries(sgRaw).filter(([_,g])=>g&&typeof g==="object"):[];
    const vgList=(vgRaw&&typeof vgRaw==="object")?Object.entries(vgRaw).filter(([_,g])=>g&&typeof g==="object"):[];

    const sgHtml=sgList.length?sgList.map(([gId,g])=>
      '<div style="display:flex;justify-content:space-between;align-items:center;background:#121226;border:1px solid #353560;border-radius:9px;padding:7px 9px;margin-top:6px;">'+
        '<div><div style="font-size:12px;font-weight:bold;color:#fff;">'+(g.icon||'🎁')+' '+(g.name||gId)+' <span style="color:#ffd700;">('+Number(g.price||0).toLocaleString()+' 🪙)</span></div>'+
        '<div style="font-size:10px;color:#69f0ae;">'+formatGiftBadge(g)+'</div></div>'+
        '<button class="sa-mini-btn danger" onclick="saDeleteCustomStaticGift(\''+gId+'\')">🗑️ حذف</button>'+
      '</div>'
    ).join(""):'<div style="font-size:11px;color:#888;text-align:center;margin-top:6px;">لا توجد هدايا صور/إيموجي مخصصة حالياً</div>';

    const vgHtml=vgList.length?vgList.map(([gId,g])=>
      '<div style="display:flex;justify-content:space-between;align-items:center;background:#121226;border:1px solid #353560;border-radius:9px;padding:7px 9px;margin-top:6px;">'+
        '<div><div style="font-size:12px;font-weight:bold;color:#fff;">🎬 '+(g.name||gId)+' <span style="color:#ffd700;">('+Number(g.price||0).toLocaleString()+' 🪙)</span></div>'+
        '<div style="font-size:10px;color:#84ffff;">'+formatGiftBadge(g)+'</div></div>'+
        '<button class="sa-mini-btn danger" onclick="saDeleteCustomVideoGift(\''+gId+'\')">🗑️ حذف</button>'+
      '</div>'
    ).join(""):'<div style="font-size:11px;color:#888;text-align:center;margin-top:6px;">لا توجد هدايا فيديو مخصصة حالياً</div>';

    body.innerHTML=
      '<div class="sa-card" style="border-color:#ff7043;">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:13.5px;font-weight:bold;color:#ffab91;">🎁 قسم الهدايا وأشرطة الطش</span><button class="sa-btn '+(gOn?'':'red')+'" style="padding:5px 10px;font-size:11px;" onclick="saToggleFeature(\'giftsStripsEnabled\','+(!gOn)+')">'+(gOn?'✅ الأشرطة مفعّلة':'⛔ متوقفة')+'</button></div>'+
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;"><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">صندوق أشرطة الهدايا</div><div style="font-size:15px;font-weight:bold;color:#00e5ff;">'+gPool.toLocaleString()+' 🪙</div></div><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">صافي أرباح الهدايا</div><div style="font-size:15px;font-weight:bold;color:#00e676;">'+gProf.toLocaleString()+' 🪙</div></div></div>'+
        '<div style="font-size:12px;color:#ffd700;margin-bottom:6px;">🎯 نسبة حظ أشرطة الطش: <b>'+gRtp+'%</b></div>'+
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;"><button class="sa-mini-btn" onclick="saSetSubRtp(\'giftsRtp\',55)">صعب (55%)</button><button class="sa-mini-btn" onclick="saSetSubRtp(\'giftsRtp\',85)">متوازن (85%)</button><button class="sa-mini-btn" onclick="saSetSubRtp(\'giftsRtp\',110)">سخي (110%)</button><button class="sa-mini-btn custom-rtp" onclick="saOpenCustomRtpModal(\'giftsRtp\','+gRtp+',\'أشرطة الطش\')">🎛️ مخصص</button></div>'+
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;">'+
          '<button class="sa-btn gold" onclick="saOpenTopupPoolModal(\'giftsPool\',\'صندوق أشرطة الهدايا\')">➕ تغذية</button>'+
          '<button class="sa-btn cyan" onclick="saOpenSetPoolModal(\'giftsPool\','+gPool+',\'صندوق أشرطة الهدايا\')">✏️ تعديل</button>'+
          '<button class="sa-btn red" onclick="saResetPoolZero(\'giftsPool\',\'صندوق أشرطة الهدايا\')">🔄 تصفير</button>'+
        '</div>'+
      '</div>'+
      '<div class="sa-card" style="border-color:#00e676;">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:13px;font-weight:bold;color:#69f0ae;">🖼️ هدايا الصور / PNG / الإيموجي ('+sgList.length+')</span><button class="sa-btn" onclick="saOpenAddStaticGiftModal()">➕ إضافة هدية</button></div>'+
        sgHtml+
      '</div>'+
      '<div class="sa-card" style="border-color:#ffd700;">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:13px;font-weight:bold;color:#ffd700;">🎬 هدايا الفيديو المخصصة ('+vgList.length+')</span><button class="sa-btn gold" onclick="saOpenAddVideoGiftModal()">➕ إضافة فيديو</button></div>'+
        vgHtml+
      '</div>'+
      '<div class="sa-card" style="border-color:#7c4dff;">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:13.5px;font-weight:bold;color:#b388ff;">🎮 قسم الألعاب (صاروخ / مناجم / بلينكو)</span><button class="sa-btn '+(mOn?'':'red')+'" style="padding:5px 10px;font-size:11px;" onclick="saToggleFeature(\'gamesEnabled\','+(!mOn)+')">'+(mOn?'✅ الألعاب مفتوحة':'⛔ مغلقة')+'</button></div>'+
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;"><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">صندوق جوائز الألعاب</div><div style="font-size:15px;font-weight:bold;color:#00e5ff;">'+mPool.toLocaleString()+' 🪙</div></div><div style="background:#121226;padding:8px;border-radius:9px;text-align:center;"><div style="font-size:10px;color:#aaa;">صافي أرباح الألعاب</div><div style="font-size:15px;font-weight:bold;color:#00e676;">'+mProf.toLocaleString()+' 🪙</div></div></div>'+
        '<div style="font-size:12px;color:#ffd700;margin-bottom:6px;">🎯 نسبة حظ الألعاب: <b>'+mRtp+'%</b></div>'+
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;"><button class="sa-mini-btn" onclick="saSetSubRtp(\'gamesRtp\',50)">صعب (50%)</button><button class="sa-mini-btn" onclick="saSetSubRtp(\'gamesRtp\',85)">متوازن (85%)</button><button class="sa-mini-btn" onclick="saSetSubRtp(\'gamesRtp\',115)">سخي (115%)</button><button class="sa-mini-btn custom-rtp" onclick="saOpenCustomRtpModal(\'gamesRtp\','+mRtp+',\'الألعاب\')">🎛️ مخصص</button></div>'+
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;">'+
          '<button class="sa-btn purple" onclick="saOpenTopupPoolModal(\'gamesPool\',\'صندوق الألعاب\')">➕ تغذية</button>'+
          '<button class="sa-btn cyan" onclick="saOpenSetPoolModal(\'gamesPool\','+mPool+',\'صندوق الألعاب\')">✏️ تعديل</button>'+
          '<button class="sa-btn red" onclick="saResetPoolZero(\'gamesPool\',\'صندوق الألعاب\')">🔄 تصفير</button>'+
        '</div>'+
      '</div>';
  };

  window.saOpenAddStaticGiftModal=()=>{
    pendingStaticGiftBase64="";
    openSaDialogWithFocus(
      '<div class="sa-pin-box">'+
        '<div style="font-size:15px;font-weight:bold;color:#69f0ae;margin-bottom:8px;">🖼️ إضافة هدية صورة / PNG / إيموجي</div>'+
        '<div style="font-size:11px;color:#aaa;text-align:right;">اسم الهدية:</div>'+
        '<input type="text" id="sg-name-inp" class="sa-dialog-inp" placeholder="مثال: صقر ذهبي" maxlength="20">'+
        '<div style="font-size:11px;color:#aaa;text-align:right;">السعر بالكوينز:</div>'+
        '<input type="number" inputmode="numeric" id="sg-price-inp" class="sa-dialog-inp" value="200">'+
        '<div style="font-size:11px;color:#aaa;text-align:right;">نوع الهدية (الدايموند والأشرطة):</div>'+
        '<select id="sg-kind-sel" class="sa-dialog-sel">'+
          '<option value="normal">🎁 عادية (10% 💎 + أشرطة حظ)</option>'+
          '<option value="fixed">💎 ثابتة (100% 💎 + أشرطة حظ)</option>'+
          '<option value="exclusive">👑 حصرية (100% 💎 بدون أشرطة)</option>'+
        '</select>'+
        '<div style="font-size:11px;color:#aaa;text-align:right;">القسم في صندوق الهدايا:</div>'+
        '<select id="sg-cat-sel" class="sa-dialog-sel" onchange="saOnStaticGiftCatChange()">'+
          '<option value="general">🎁 عامة للجميع</option>'+
          '<option value="vip">👑 قسم VIP</option>'+
          '<option value="level">⭐ قسم المستوى (Lv.)</option>'+
          '<option value="private">🎬 خاصة بـ ID لاعب محدد</option>'+
        '</select>'+
        '<div id="sg-cond-wrap" style="display:none;"><div id="sg-cond-label" style="font-size:11px;color:#ffd700;text-align:right;"></div><input type="text" id="sg-cond-inp" class="sa-dialog-inp"></div>'+
        '<div style="font-size:11px;color:#aaa;text-align:right;">إيموجي أو اسم ملف PNG على GitHub (مثل hawk.png):</div>'+
        '<input type="text" id="sg-asset-inp" class="sa-dialog-inp" placeholder="مثال: 🦅 أو hawk.png">'+
        '<input type="file" id="sg-file-inp" accept="image/*" style="display:none;" onchange="saHandleStaticGiftFile(this)">'+
        '<button type="button" class="sa-mini-btn custom-rtp" style="width:100%;margin-bottom:8px;padding:7px;" onclick="document.getElementById(\'sg-file-inp\').click()">📷 أو اختر صورة PNG من الاستوديو</button>'+
        '<div id="sg-file-preview" style="font-size:11px;color:#00e676;margin-bottom:6px;display:none;">✅ تم تجهيز الصورة بنجاح</div>'+
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;"><button type="button" class="sa-btn" onclick="saSaveCustomStaticGift()">💾 حفظ الهدية</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div>'+
      '</div>',"sg-name-inp");
  };

  window.saOnStaticGiftCatChange=()=>{
    const cat=$("sg-cat-sel")?.value||"general",wrap=$("sg-cond-wrap"),lbl=$("sg-cond-label"),inp=$("sg-cond-inp");
    if(!wrap||!lbl||!inp)return;
    if(cat==="general"){wrap.style.display="none";inp.value="";}
    else if(cat==="vip"){wrap.style.display="block";lbl.innerText="مستوى VIP المطلوب (1 إلى 4):";inp.value="1";}
    else if(cat==="level"){wrap.style.display="block";lbl.innerText="المستوى (Lv.) المطلوب لفتح الهدية:";inp.value="5";}
    else if(cat==="private"){wrap.style.display="block";lbl.innerText="رقم ID اللاعب المالك للهدية:";inp.value="";}
  };

  window.saHandleStaticGiftFile=function(inputEl){
    const file=inputEl.files&&inputEl.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=ev=>{
      const img=new Image();
      img.onload=()=>{
        const size=128,canvas=document.createElement("canvas");canvas.width=size;canvas.height=size;
        canvas.getContext("2d").drawImage(img,0,0,size,size);
        pendingStaticGiftBase64=canvas.toDataURL("image/png");
        const prev=$("sg-file-preview");if(prev)prev.style.display="block";
      };
      img.src=ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  window.saSaveCustomStaticGift=async()=>{
    const name=($("sg-name-inp")?.value||"").trim(),price=Math.floor(Number($("sg-price-inp")?.value||0)),giftKind=$("sg-kind-sel")?.value||"normal",category=$("sg-cat-sel")?.value||"general",condRaw=($("sg-cond-inp")?.value||"").trim(),assetRaw=($("sg-asset-inp")?.value||"").trim();
    const finalImg=pendingStaticGiftBase64||(assetRaw.includes(".")||assetRaw.startsWith("http")?assetRaw:"");
    const finalIcon=finalImg?"🎁":(assetRaw||"🎁");
    if(!name||price<=0||(!finalImg&&!assetRaw))return alert("⚠️ يرجى إدخال اسم الهدية والسعر والصورة أو الإيموجي!");
    if(category==="private"&&!condRaw)return alert("⚠️ يرجى إدخال رقم ID اللاعب المالك!");
    const giftId="sg_"+Date.now();closeSaActionDialog();
    await fbSet("custom_static_gifts/"+giftId,{id:giftId,name,price,giftKind,category,icon:finalIcon,imageUrl:finalImg,reqValue:(category==="vip"||category==="level")?Math.max(1,parseInt(condRaw||"1",10)):0,ownerUid:category==="private"?condRaw:"",createdAt:Date.now()});
    switchSaTab("economy");
  };

  window.saDeleteCustomStaticGift=async gId=>{if(!confirm("🗑️ هل تريد حذف هذه الهدية؟"))return;await fbSet("custom_static_gifts/"+gId,null);switchSaTab("economy");};
  window.saResetPoolZero=async(k,lbl)=>{if(!confirm("🔄 هل تريد تصفير ("+lbl+") إلى 0 كوينز؟"))return;await fbSet("admin/"+k,0);switchSaTab("economy");};
  window.saOpenSetPoolModal=(k,cur,lbl)=>openSaDialogWithFocus('<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#00e5ff;margin-bottom:4px;">✏️ تحديد رصيد '+lbl+'</div><input type="number" inputmode="numeric" id="sa-setpool-inp" class="sa-dialog-inp" value="'+Math.floor(cur||0)+'"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveSetPool(\''+k+'\')">💾 حفظ</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>',"sa-setpool-inp");
  window.saSaveSetPool=async k=>{const val=Math.max(0,Math.floor(Number($("sa-setpool-inp")?.value||0)));closeSaActionDialog();await fbSet("admin/"+k,val);switchSaTab("economy");};

  window.saOpenAddVideoGiftModal=()=>openSaDialogWithFocus('<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#ffd700;margin-bottom:8px;">🎬 إضافة هدية فيديو مخصصة</div><div style="font-size:11px;color:#aaa;text-align:right;">اسم الهدية:</div><input type="text" id="vg-name-inp" class="sa-dialog-inp" placeholder="مثال: أسد الملك" maxlength="22"><div style="font-size:11px;color:#aaa;text-align:right;">السعر بالكوينز:</div><input type="number" inputmode="numeric" id="vg-price-inp" class="sa-dialog-inp" value="5000"><div style="font-size:11px;color:#aaa;text-align:right;">نوع الهدية:</div><select id="vg-kind-sel" class="sa-dialog-sel"><option value="fixed">💎 ثابتة (100% 💎 + أشرطة حظ)</option><option value="normal">🎁 عادية (10% 💎 + أشرطة حظ)</option><option value="exclusive">👑 حصرية (100% 💎 بدون أشرطة)</option></select><div style="font-size:11px;color:#aaa;text-align:right;">القسم:</div><select id="vg-cat-sel" class="sa-dialog-sel" onchange="saOnVideoGiftCatChange()"><option value="general">🎁 عامة للجميع</option><option value="vip">👑 قسم VIP</option><option value="level">⭐ قسم المستوى</option><option value="private">🎬 خاصة بـ ID لاعب</option></select><div id="vg-cond-wrap" style="display:none;"><div id="vg-cond-label" style="font-size:11px;color:#ffd700;text-align:right;"></div><input type="text" id="vg-cond-inp" class="sa-dialog-inp"></div><div style="font-size:11px;color:#aaa;text-align:right;">اسم ملف الفيديو (مثل lion.mp4):</div><input type="text" id="vg-url-inp" class="sa-dialog-inp" placeholder="lion.mp4"><div style="font-size:11px;color:#aaa;text-align:right;">صورة غلاف اختيارية:</div><input type="text" id="vg-thumb-inp" class="sa-dialog-inp" placeholder="اختياري"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveCustomVideoGift()">💾 حفظ</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>',"vg-name-inp");
  window.saOnVideoGiftCatChange=()=>{const cat=$("vg-cat-sel")?.value||"general",wrap=$("vg-cond-wrap"),lbl=$("vg-cond-label"),inp=$("vg-cond-inp"),kindSel=$("vg-kind-sel");if(!wrap||!lbl||!inp)return;if(cat==="general"){wrap.style.display="none";inp.value="";if(kindSel)kindSel.value="normal";}else if(cat==="vip"){wrap.style.display="block";lbl.innerText="مستوى VIP المطلوب (1 إلى 4):";inp.value="1";if(kindSel)kindSel.value="fixed";}else if(cat==="level"){wrap.style.display="block";lbl.innerText="المستوى (Lv.) المطلوب:";inp.value="5";if(kindSel)kindSel.value="fixed";}else if(cat==="private"){wrap.style.display="block";lbl.innerText="رقم ID اللاعب المالك:";inp.value="";if(kindSel)kindSel.value="exclusive";}};
  window.saSaveCustomVideoGift=async()=>{const name=($("vg-name-inp")?.value||"").trim(),price=Math.floor(Number($("vg-price-inp")?.value||0)),giftKind=$("vg-kind-sel")?.value||"fixed",category=$("vg-cat-sel")?.value||"general",condRaw=($("vg-cond-inp")?.value||"").trim(),videoUrl=($("vg-url-inp")?.value||"").trim(),thumbUrl=($("vg-thumb-inp")?.value||"").trim();if(!name||price<=0||!videoUrl)return alert("⚠️ أدخل الاسم والسعر وملف الفيديو!");if(category==="private"&&!condRaw)return alert("⚠️ أدخل رقم ID اللاعب!");const giftId="vg_"+Date.now();closeSaActionDialog();await fbSet("custom_video_gifts/"+giftId,{id:giftId,name,price,giftKind,category,videoUrl,thumbUrl:thumbUrl||"",reqValue:(category==="vip"||category==="level")?Math.max(1,parseInt(condRaw||"1",10)):0,ownerUid:category==="private"?condRaw:"",createdAt:Date.now()});switchSaTab("economy");};
  window.saDeleteCustomVideoGift=async gId=>{if(!confirm("🗑️ حذف هدية الفيديو؟"))return;await fbSet("custom_video_gifts/"+gId,null);switchSaTab("economy");};
  window.saOpenCustomRtpModal=(k,cur,lbl)=>openSaDialogWithFocus('<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#00e5ff;margin-bottom:4px;">🎛️ نسبة حظ مخصصة ('+lbl+')</div><input type="number" inputmode="numeric" id="sa-rtp-inp" class="sa-dialog-inp" value="'+(cur||85)+'" min="10" max="200"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveCustomRtp(\''+k+'\')">💾 حفظ</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>',"sa-rtp-inp");
  window.saSaveCustomRtp=async k=>{const num=parseInt($("sa-rtp-inp")?.value||"",10);if(isNaN(num)||num>200||num<10)return alert("❌ أدخل رقماً بين 10 و 200!");closeSaActionDialog();await fbSet("admin/"+k,num);switchSaTab("economy");};
  window.saOpenTopupPoolModal=(k,lbl)=>openSaDialogWithFocus('<div class="sa-pin-box"><div style="font-size:15px;font-weight:bold;color:#ffd700;margin-bottom:4px;">➕ تغذية '+lbl+'</div><input type="number" inputmode="numeric" id="sa-pool-inp" class="sa-dialog-inp" value="10000"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;"><button type="button" class="sa-btn gold" onclick="saSaveTopupPool(\''+k+'\')">➕ إضافة</button><button type="button" class="sa-btn red" onclick="closeSaActionDialog()">إلغاء</button></div></div>',"sa-pool-inp");
  window.saSaveTopupPool=async k=>{const add=Number($("sa-pool-inp")?.value||0);if(!add||isNaN(add)||add<=0)return alert("⚠️ أدخل مبلغاً أكبر من 0!");closeSaActionDialog();const cur=Number((await fbGet("admin/"+k))||0);await fbSet("admin/"+k,Math.floor(cur+add));switchSaTab("economy");};
  window.saToggleFeature=async(k,st)=>{await fbSet("admin/"+k,st);switchSaTab("economy");};
  window.saSetSubRtp=async(k,v)=>{await fbSet("admin/"+k,v);switchSaTab("economy");};
})();
