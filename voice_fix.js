(function(){
  // 1. Unlock audio playback on any user interaction (fixes Android/WebView autoplay block)
  function unlockAllAudio(){
    try{
      const AudCtx = window.AudioContext || window.webkitAudioContext;
      if(AudCtx){
        if(!window._dolaUnlockCtx) window._dolaUnlockCtx = new AudCtx();
        if(window._dolaUnlockCtx.state === "suspended") window._dolaUnlockCtx.resume();
      }
    }catch(e){}
    document.querySelectorAll("#remote-audios audio").forEach(a => {
      if(a.paused) a.play().catch(()=>{});
      a.muted = false;
      a.volume = 1.0;
    });
  }

  document.addEventListener("touchstart", unlockAllAudio, {passive: true});
  document.addEventListener("click", unlockAllAudio, {passive: true});

  // 2. Watch #remote-audios for newly added streams and force playback + show status
  const remoteContainer = document.getElementById("remote-audios");
  if(remoteContainer){
    const obs = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        m.addedNodes.forEach(node => {
          if(node.tagName === "AUDIO"){
            node.muted = false;
            node.volume = 1.0;
            node.play().then(() => {
              if(typeof showToast === "function") showToast("🔊 تم استقبال صوت متحدث في الغرفة");
            }).catch(() => {
              if(typeof showToast === "function") showToast("👆 المس الشاشة لتفعيل صوت المتحدث");
            });
          }
        });
      });
    });
    obs.observe(remoteContainer, {childList: true});
  }

  // 3. Ensure publishing stream is explicitly unmuted & check active streams periodically
  const origStartPub = window.startPublishingAudio;
  if(typeof origStartPub === "function"){
    window.startPublishingAudio = async function(){
      await origStartPub.apply(this, arguments);
      setTimeout(() => {
        try{
          if(typeof zg !== "undefined" && zg && typeof localStream !== "undefined" && localStream){
            zg.mutePublishStreamAudio(localStream, !!window.isMuted);
          }
        }catch(e){}
      }, 400);
    };
  }
})();
