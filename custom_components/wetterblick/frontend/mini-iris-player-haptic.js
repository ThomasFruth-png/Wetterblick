

const SCRUB_CSS=[
  '.wb-lens-transport{position:absolute;z-index:6;left:50%;top:50%;width:min(100%,416px);aspect-ratio:268/215;transform:translate(-50%,-50%);pointer-events:none;visibility:var(--wb-replay-show,hidden)}',
  '.camera-stage:not([data-replay-phase="playing"]) .wb-lens-transport,:host([data-sky-style="plain"]) .wb-lens-transport{display:none}',
  '.wb-scrub-rotor{position:absolute;inset:0;transform-origin:51.492537% 51.627907%;pointer-events:none}',
  '.wb-scrub-rotor .wb-scrub-grip{left:51.492537%;top:9.860465%}',
  '.wb-scrub-grip{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;user-select:none;-webkit-user-select:none;display:grid;place-items:center;touch-action:none;-webkit-touch-callout:none;width:36px;height:36px;border-radius:50%;cursor:grab}',

  '.wb-scrub-grip[data-drag]{cursor:grabbing}',
].join("\n");

export const MINI_IRIS_CSS = [
  '.wb-mini-lens{position:absolute;z-index:2;left:50%;top:50%;width:min(100%,416px);aspect-ratio:268/215;transform:translate(-50%,-50%);pointer-events:none}',
  '.wb-mini-optic{position:absolute;left:51.4925%;top:51.6279%;width:61.9403%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;overflow:hidden;background:#111719;visibility:var(--wb-replay-show,visible);clip-path:circle(var(--wb-replay-iris,50%) at 50% 50%)}',
  '.wb-mini-optic video{position:absolute;inset:auto;left:50%;top:49.69%;width:140.73%;height:116%;max-width:none;transform:translate(-50%,-50%);object-fit:fill}',
  ".wb-mini-lens[data-mode=\"day\"]{--wb-archive-zoom:120.5%}",
  ".wb-mini-lens[data-mode=\"night\"]{--wb-archive-zoom:121.5%}",
  ".wb-mini-lens:is([data-mode=\"day\"],[data-mode=\"night\"]) .wb-mini-optic{width:63.1343%}",
  ".wb-mini-lens:is([data-mode=\"day\"],[data-mode=\"night\"]) .wb-mini-optic video{left:50%;top:50%;height:var(--wb-archive-zoom);width:calc(var(--wb-archive-zoom) * var(--wb-video-aspect,1.285714))}",
].join("\n") + "\n" + SCRUB_CSS;

// These Allsky archives print HH:MM:SS in red outside the circular crop.
// Templates cover the subpixel positions of each digit in the original font.
const clockGlyphs=[
["1","000003785000000027ba610000139dec61000038bdec6100015898bb61000145459a61000000149a61000000039a61000000039a61000000039a61000000039a61000000039a61000000039a61000000039a6100000003896100000002674000"],
  ["0","0027abbb9410016abbbbb841149a83359a8217ba41026ba429b720003ab53ab6100029b73ab5100029b74ab5100029b84ab5100029b74ab5100029b73ab6100029b739b720003ab617b940016bb4159a73249b82026abaabb9410037abbb9510"],
  ["2","269aabb8310049bbabbb83009b94236ab71099510128c92065100017c93021000028c9200000027bb610000025ab941100026bc942120125aca52013138bb941001527bc951000146ac8311000029cc753333200adedcbbcb7319bbccbbcb721"],
  ["4","0000002674100000015ab720000014aed820000038ced82000026abbc8200014897ab72001388449b72002797238b82027a94138b9304ac8545ada526cedccdefeb65acbbbdefeb61344446bda6200000138b830000000279720000000157510"],
  ["2","00269abba841016abbabbb83049b84236bb6159941003ac80254100028b80010000039b7000000026cb500000016ab820000026bb830000026ab930000038ba730000028bb831000027bb731000014adb654333228ceedccbba727abbbbccba7"],
  ["6","0269abba5200269baacb940059a8325897009b9410258600bb5222223100cc6466643100ceaaaaba8300ceca88aba700dd942237ba30dd510004bb50dc400002bc61cd510002bc61bd830015cb408ba63247b92038aba9bb9511138aaaba5200"],
  ["7","159bccbbbba7169bcccdded802455557adc600121125ac9300000027a9410000014aa6101000038b9200100015ab6100100028b9300010003ab6100010016ba3000010028b92000000039b71000000049a500000001598400000001476200000"],
  ["5","0038abbbba73015bddcccb83017ba7555431029b84221110039b7443210004bc8877631016cecaabba5116bca768bc94036631125ab70121000029c90111000028ca1353000028c917a820014bc817ba63237ba5028bbbabba620148abbba720"],
  ["3","0027abba9520026abbabb941149a73349b82159831026ba4024310015b94001000138a830000147bca510000169cda5100000468ab94000001136bb71011000038b91353100028c9269830003ac816ab63237ba6127bbbabba720138abbba731"],
  ["4","00001576100000014ab8200000038dd920010026beda20010159b9ba4000037987aa5000378646aa40007a8436aa4000aa5236aa5000ca6448bb6200dedbcdfeb731bccbceeeb831444459dc7211110026bb4101000037ba4102000026982001"],
  ["3","279bbb95200069babbb950019972248a81028740015ba1043310015ba1050000137b910600037bca410600048cda5114000368ab93110001235ba61011010029b83054100018b8318840003ac7329a73236ba4237bcbbbba620149bbbba72000"],
  ["9","159aaa97410049bbaaaa84107bb5236aa7209b820028a830a94000259961b9400015aa71bb610016bb819ba3113acb815aca879ccb7117aaa99abb7101566546aa6013222225995069610139b8306ba4235aa6103abbabba7200279bbba73000"],
  ["1","00003883000000138ca41000025adec51000159bdfc5100027988cb5100126635ba5100101114bb5100100004bb4100100003ba4100100003aa4000100003ba4100100003bb4100100003bb5100100003aa51000000039941000000027731000"],
  ["9","0027abbba620016acbbbba6115ab94338ba417bb51014bb629b8200029b829b8200028c929c930003ada26aa62125cda138bb978bdda115abbaabbc91023676558b91134322239b7158831014bb6149a62238ba3027abaaba9510037abbb9520"],
  ["8","00269bbba730015abbbbbb72028b94238ba413ac61015bb5139b61014bb5128b83237b94114acbbbca61114accccca51138ba7679b9426aa62125aa738b8300027b939b8200017ba28ba400028c915ab73225ab7026abbaaba830027abbba831"],
  ["2","0148abba9620038bbaabba6117ba52248b9327a720015bb5145300004bb6001000015bb500000004ac9300000038ba510000049ba610000138ba62000015ab9510000149ba52000014aba521100028cd854444314adedccccb9548bccccccb95"],
  ["6","00148abba8410038bbbbbb82027ba5336ba5139b7200389515995211245227a95555543128bbaa9aaa6229cdb989ab943adc93224ab83adb510028b939ca400016a928ba400016a915ab610029b8138b94235aa60159bbabbb8300269abba841"],
  ["1","0000015861000000149b920000026bdd920000269ceda2000037989c92000036447b93000000127b93000000016ba3001000016ba3001000016ba3001000026ba3001000026ba2000000017ba2000000017a9200000002698200000001476100"]
].map(([digit,hex])=>[digit,Uint8Array.from(hex,v=>parseInt(v,16)*16)]);

function readArchiveDigits(red) {
  // Reject other overlay layouts before trying to classify any digits.
  for(const x of [46,77]){
    for(const y of [9,19]){
      let peak=0;
      for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++)peak=Math.max(peak,red[j*110+i]);
      if(peak<52)return null;
    }
  }
  let result="";
  for(const x of [19,31,50,62,81,93]){
    const scores=new Array(10).fill(Infinity);
    for(const [digit,mask] of clockGlyphs){
      let sum=0;
      for(let y=5,k=0;y<21;y++){
        const start=y*110+x;
        for(let i=0;i<12;i++)sum+=(red[start+i]-mask[k++])**2;
      }
      if(sum<scores[digit])scores[digit]=sum;
    }
    const best=Math.min(...scores),digit=scores.indexOf(best);
    scores[digit]=Infinity;
    if(best>192*56**2||best>Math.min(...scores)*.92)return null;
    result+=digit;
  }
  return /^(?:[01]\d|2[0-3])[0-5]\d[0-5]\d$/.test(result)?result.match(/../g).join(":"):null;
}

function archiveClock(doc,video){
  let ctx,blocked=false;
  const red=new Uint8Array(110*25);
  return ()=>{
    if(blocked||video.readyState<2||video.videoWidth!==1440||video.videoHeight!==1120)return null;
    try{
      if(!ctx){
        const canvas=doc.createElement("canvas");
        canvas.width=110;canvas.height=25;
        ctx=canvas.getContext("2d",{willReadFrequently:true});
      }
      ctx.drawImage(video,1270,5,110,25,0,0,110,25);
      const data=ctx.getImageData(0,0,110,25).data;
      for(let i=0;i<red.length;i++)red[i]=Math.max(0,data[i*4]-data[i*4+1]);
      return readArchiveDigits(red);
    }catch{blocked=true;return null;}
  };
}

export async function readMiniClock(blob, mode = "mini") {
  const limit = mode === "mini" ? 640 : 20000;
  const bytes = mode === "mini" ? 262144 : 1048576;
  const text = new TextDecoder().decode(await blob.slice(0, bytes).arrayBuffer());
  const m = /WBMINI\/1\|(\d{1,3}(?:[.]\d{1,3})?)\|/.exec(text);
  if (!m || !(Number(m[1]) > 0)) return null;
  const start = m.index + m[0].length;
  const end = text.indexOf(";", start);
  const size = end - start + 1;
  if (end < 0 || size < 15 || size % 15 || size / 15 > limit) return null;
  const frames = text.slice(start, end).split(",");
  if (frames.length !== size / 15 || frames.some(s => !/^\d{8}(?:[01]\d|2[0-3])[0-5]\d[0-5]\d$/.test(s))) return null;
  return {fps:Number(m[1]), frames};
}

function advanceRingClock(clock, now, actual, rate){
  if(!clock||rate!==clock.rate||now-clock.now>300||Math.abs(actual-clock.time)>.65)
    return {now,time:actual,rate};
  const dt=Math.max(0,(now-clock.now)/1000);
  const next=clock.time+dt*rate;
  const delta=actual-next;
  // Film position can arrive in small jumps. Only correct meaningful drift,
  // gently and without running the displayed hand backwards.
  const drift=Math.sign(delta)*Math.max(0,Math.abs(delta)-.045);
  const rateCorrection=Math.max(-.14,Math.min(.14,drift*1.35));
  const time=Math.max(clock.time,Math.min(actual+.25,next+dt*rateCorrection));
  clock.now=now;clock.time=time;
  return clock;
}
export function createMiniIrisPlayer(stage, doc, {fetchClip, onState, onClock, onProgress, onTransport=()=>{}}) {
  const view=doc.defaultView;
  const lens=doc.createElement("div"), optic=doc.createElement("div"), video=doc.createElement("video");
  lens.className="wb-mini-lens";optic.className="wb-mini-optic";
  lens.hidden=true;lens.setAttribute("aria-hidden","true");
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.preload="none";
  video.setAttribute("playsinline","");
  video.disablePictureInPicture=true;video.disableRemotePlayback=true;
  optic.append(video);lens.append(optic);stage.append(lens);

  const controls=doc.createElement("div"), rotor=doc.createElement("div"), grip=doc.createElement("div");
  controls.className="wb-lens-transport";controls.hidden=true;
  grip.className="wb-scrub-grip";grip.tabIndex=0;
  grip.setAttribute("role","slider");grip.setAttribute("aria-label","Zeitraffer spulen");
  grip.setAttribute("aria-valuemin","0");grip.setAttribute("aria-valuemax","100");

  rotor.className="wb-scrub-rotor";rotor.append(grip);controls.append(rotor);stage.append(controls);

  const clamp=n=>Math.min(1,Math.max(0,n)), tau=2*Math.PI;
  let current=null, drag=null, painted=-1;
  const duration=()=>Number.isFinite(video.duration)&&video.duration>0?video.duration:0;
  const fraction=()=>duration()?clamp(video.currentTime/duration()):0;
  function paintProgress(p){
    if(p===null){controls.hidden=true;painted=-1;onProgress(null);return;}
    const step=Math.round(clamp(p)*10000);
    if(step===painted)return;
    controls.hidden=false;
    if(painted<0||Math.round(step/100)!==Math.round(painted/100))
      grip.setAttribute("aria-valuenow",String(Math.round(step/100)));
    painted=step;
    onProgress(step/10000);
    if(!current?.ringAnimation)rotor.style.transform="rotate("+(step*.036)+"deg)";
  }
  function renderRing(job,now){
    if(!duration())return;
    if(job.ringAnimation){
      const t=Number(job.ringAnimation.currentTime)/1000;
      paintProgress(t/duration());
      if(now-(job.ringSyncAt??0)>300){
        job.ringSyncAt=now;
        const delta=video.currentTime-t, base=video.playbackRate;
        if(Math.abs(delta)>.38)job.ringAnimation.currentTime=video.currentTime*1000;
        const rate=base+Math.max(-.09,Math.min(.09,Math.abs(delta)<.04?0:delta/.9));
        if(Math.abs(rate-job.ringRate)>.015){
          job.ringRate=rate;
          if(job.ringAnimation.updatePlaybackRate)job.ringAnimation.updatePlaybackRate(rate);
          else job.ringAnimation.playbackRate=rate;
        }
      }
    }else{
      job.ringClock=advanceRingClock(job.ringClock,now,video.currentTime,video.playbackRate);
      paintProgress(job.ringClock.time/duration());
    }
  }
  function startRing(job){
    if(job.ringFrame!==undefined)return;
    if(duration()&&rotor.animate){
      try{
        const a=rotor.animate([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:duration()*1000,fill:"both"});
        job.ringAnimation=a;
        a.pause();a.currentTime=video.currentTime*1000;
        job.ringRate=video.playbackRate;a.playbackRate=job.ringRate;a.play();
      }catch{job.ringAnimation?.cancel();job.ringAnimation=null;}
    }
    const draw=now=>{
      job.ringFrame=undefined;
      if(current!==job||!job.playing||!job.running||job.finishing||drag||video.paused||video.ended||video.seeking)return;
      renderRing(job,now);
      job.ringFrame=view.requestAnimationFrame(draw);
    };
    job.ringFrame=view.requestAnimationFrame(draw);
  }
  function stopRing(job){
    if(job.ringFrame!==undefined)view.cancelAnimationFrame(job.ringFrame);
    job.ringFrame=undefined;job.ringClock=undefined;job.ringSyncAt=undefined;
    job.ringAnimation?.cancel();job.ringAnimation=null;
    if(painted>=0)rotor.style.transform="rotate("+(painted*.036)+"deg)";
  }
  function angle(e){
    const b=controls.getBoundingClientRect();
    const x=(e.clientX-b.left)/b.width*268-138, y=(e.clientY-b.top)/b.height*215-111;
    return Math.atan2(x,-y);
  }
  function blockWheel(e){if(drag)e.preventDefault();}
  const mediaTime=p=>Math.max(0,Math.min(duration()-.001,clamp(p)*duration()));
  function seek(job,p){
    if(current!==job||job.finishing||!duration())return;
    const target=mediaTime(p);
    job.showClock?.(target,"preview");
    if(Math.abs(video.currentTime-target)>.002){
      try{video.currentTime=target;}catch{}
    }
    if(!video.seeking)job.showClock?.(video.currentTime,"settled");
  }
  function finishDrag(resume,commit=true){
    if(!drag)return;
    const d=drag;drag=null;
    if(d.lockPulse!==undefined)view.clearTimeout(d.lockPulse);
    if(d.frame!==undefined)view.clearTimeout(d.frame);
    delete grip.dataset.drag;
    view.removeEventListener("wheel",blockWheel);
    view.removeEventListener("blur",cancelDrag);
    view.removeEventListener("pointermove",moveGrip,true);
    view.removeEventListener("pointerup",endGrip,true);
    view.removeEventListener("pointercancel",abortGrip,true);
    view.removeEventListener("touchmove",moveTouch,true);
    view.removeEventListener("touchend",endTouch,true);
    view.removeEventListener("touchcancel",abortTouch,true);
    if(d.kind==="pointer"&&grip.hasPointerCapture(d.id))grip.releasePointerCapture(d.id);
    if(commit){seek(d.job,d.p);paintProgress(d.p);}
    if(resume&&current===d.job&&!d.job.finishing)resumeAfterScrub(d.job);
  }
  function cancelDrag(){finishDrag(false);}
  function clearScrubResume(job){
    if(!job?.scrubResume)return;
    view.clearTimeout(job.scrubResume.retry);
    job.scrubResume=null;
  }
  function resumeAfterScrub(job){
    clearScrubResume(job);
    const token={};
    job.scrubResume=token;
    const valid=()=>current===job&&job.scrubResume===token&&!job.finishing&&!drag;
    const attempt=(retries)=>{
      if(!valid())return;
      void video.play().then(()=>{if(valid())clearScrubResume(job);},error=>{
        if(!valid())return;
        if(error?.name==="AbortError"&&retries){
          token.retry=view.setTimeout(()=>attempt(retries-1),video.seeking?120:45);
        }else{
          clearScrubResume(job);

        }
      });
    };
    // Initiate play in the actual pointer-release event for inline iPhone playback.
    attempt(2);
  }

  function mayGrip(){
    return current?.playing&&!current.finishing&&!drag&&duration();
  }
  function beginGrip(kind,id,point,e){
    e.preventDefault();e.stopPropagation();
    clearScrubResume(current);
    drag={kind,id,job:current,p:fraction(),last:angle(point)};
    grip.dataset.drag="";
    if(kind==="touch"){
      // Track the actual finger, independent of WebKit's pointer capture.
      view.addEventListener("touchmove",moveTouch,{capture:true,passive:false});
      view.addEventListener("touchend",endTouch,{capture:true,passive:false});
      view.addEventListener("touchcancel",abortTouch,true);
    }else{
      view.addEventListener("pointermove",moveGrip,true);
      view.addEventListener("pointerup",endGrip,true);
      view.addEventListener("pointercancel",abortGrip,true);
    }
    view.addEventListener("wheel",blockWheel,{passive:false});
    view.addEventListener("blur",cancelDrag);

    stopRing(current);
    video.pause();
    // The lock is synchronous. Only its tactile confirmation is deferred.
    const held=drag;
    const pulse=detail=>grip.dispatchEvent(new CustomEvent("haptic",{bubbles:true,composed:true,detail}));
    held.lockPulse=view.setTimeout(()=>{
      if(drag===held&&current===held.job&&!current.finishing) pulse("heavy");
    },85);
    pulse("light");
  }
  grip.addEventListener("pointerdown",e=>{
    if(e.pointerType==="touch"||e.button!==0||!mayGrip())return;
    try{grip.setPointerCapture(e.pointerId);}catch{}
    beginGrip("pointer",e.pointerId,e,e);
  });
  grip.addEventListener("touchstart",e=>{
    if(!mayGrip()||e.touches.length!==1)return;
    const t=e.changedTouches[0];
    if(t)beginGrip("touch",t.identifier,t,e);
  },{passive:false});
  function moveGrip(e){
    if(drag?.kind==="pointer"&&drag.id===e.pointerId)movePosition(e);
  }
  function movePosition(point){
    const a=angle(point), delta=(a-drag.last+3*Math.PI)%tau-Math.PI;
    drag.last=a;drag.p=clamp(drag.p+delta/tau);
    paintProgress(drag.p);
    drag.job.showClock?.(mediaTime(drag.p),"preview");
    if(drag.frame===undefined){
      const d=drag;
      d.frame=view.setTimeout(()=>{d.frame=undefined;if(drag===d)seek(d.job,d.p);},65);
    }
  }
  function endGrip(e){
    if(drag?.kind==="pointer"&&drag.id===e.pointerId)finishDrag(true);
  }
  function abortGrip(e){
    if(drag?.kind==="pointer"&&drag.id===e.pointerId)cancelDrag();
  }
  const draggedTouch=touches=>drag?.kind==="touch"?
    Array.from(touches).find(t=>t.identifier===drag.id):undefined;
  function moveTouch(e){
    const t=draggedTouch(e.touches);
    if(!t)return;
    if(e.cancelable)e.preventDefault();
    movePosition(t);
  }
  function endTouch(e){
    if(!draggedTouch(e.changedTouches))return;
    if(e.cancelable)e.preventDefault();
    finishDrag(true);
  }
  function abortTouch(e){if(draggedTouch(e.changedTouches))cancelDrag();}
  grip.addEventListener("keydown",e=>{
    if(!current?.playing||current.finishing||drag||!duration())return;
    const by={ArrowLeft:-.025,ArrowDown:-.025,ArrowRight:.025,ArrowUp:.025,PageDown:-.1,PageUp:.1};
    const p=e.key==="Home"?0:e.key==="End"?1:Object.hasOwn(by,e.key)?clamp(fraction()+by[e.key]):null;
    if(p===null)return;
    e.preventDefault();e.stopPropagation();seek(current,p);paintProgress(p);
  });


  const stop=(reason="idle")=>{
    const job=current;
    if(!job)return;
    clearScrubResume(job);
    finishDrag(false,false);
    current=null;
    stopRing(job);
    paintProgress(null);
    job.controller.abort();view.clearTimeout(job.deadline);
    if(job.frame!==undefined)video.cancelVideoFrameCallback?.(job.frame);
    job.listeners.abort();
    lens.hidden=true;video.pause();video.removeAttribute("src");video.load();
    if(job.url)view.URL.revokeObjectURL(job.url);
    if(reason!=="replace"){onClock(false);onState(reason);}
  };
  function returnToLive(job){
    if(current!==job||job.finishing)return;
    if(!job.playing){stop();return;}
    job.finishing=true;job.playing=false;
    stopRing(job);
    clearScrubResume(job);
    finishDrag(false,false);onTransport("returning");
    paintProgress(null);
    video.pause();
    if(job.frame!==undefined)video.cancelVideoFrameCallback?.(job.frame);
    view.clearTimeout(job.deadline);
    const finish=()=>{
      if(current!==job)return;
      const next=job.nextMode;
      stop(next?"replace":"idle");
      if(next)void toggle(next,true);
    };
    job.deadline=view.setTimeout(finish,850);
    onState("returning",finish);
  }
  function switchMode(mode){
    const job=current;
    if(!job||!["mini","day","night"].includes(mode))return;
    if(job.finishing){if(job.nextMode)job.nextMode=mode;return;}
    if(job.playing){job.nextMode=mode;returnToLive(job);return;}
    if(job.fromModeSwitch){stop("replace");void toggle(mode,true);return;}
    stop();
  }
  async function toggle(mode="mini",fromModeSwitch=false){
    if(current){stop();return;}
    const job={controller:new AbortController(),listeners:new AbortController(),playing:false,fromModeSwitch};
    current=job;
    lens.dataset.mode=mode;
    lens.style.removeProperty("--wb-video-aspect");
    const signal=job.listeners.signal;
    const readClock=mode==="day"||mode==="night"?archiveClock(doc,video):null;
    let lastValid=-Infinity,lastSample=-Infinity,misses=0;
    job.showClock=(t,phase="play")=>{
      if(current!==job||!job.playing||!Number.isFinite(t))return;

      const m=job.metadata;
      const count=Number.isFinite(video.duration)&&m?Math.round(video.duration*m.fps):0;
      const index=m&&count===m.frames.length?Math.max(0,Math.min(m.frames.length-1,Math.floor(t*m.fps+0.006))):-1;
      const stamp=m?.frames[index]?.slice(-6);
      if(stamp){onClock(true,stamp.match(/../g).join(":"),"capture");return;}
      // The scrub target itself can always provide elapsed time. Only sample an
      // archive overlay once the new frame lands; the old pixels may still be visible.
      if(phase==="preview"){
        if(readClock&&lastValid!==-Infinity)return;
      }else{
        if(phase==="play"&&readClock&&t>=lastSample&&t-lastSample<.095)return;
        lastSample=t;
        const archiveStamp=readClock?.();
        if(archiveStamp){
          lastValid=t;misses=0;
          onClock(true,archiveStamp,"capture");
          return;
        }
        // During playback only, avoid flashing LAUFZEIT on a damaged frame.
        if(phase==="play"&&t>=lastValid&&t-lastValid<.55&&++misses<4)return;
      }
      const seconds=Math.max(0,Math.floor(t));
      onClock(true,[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,"0")).join(":"),"elapsed");
    };
    function tick(t){
      if(current!==job||!job.playing||drag||video.seeking||!Number.isFinite(t))return;

      job.showClock(t);
    }
    const withDeadline=(ms)=>{
      view.clearTimeout(job.deadline);job.deadline=view.setTimeout(()=>{if(current===job)stop("error");},ms);
    };
    const playFrame=(_,info)=>{
      if(current!==job)return;
      tick(info.mediaTime);
      job.frame=video.requestVideoFrameCallback(playFrame);
    };
    video.addEventListener("playing",()=>{
      if(current!==job)return;
      const first=!job.playing;
      job.running=true;job.playing=true;lens.hidden=false;
      if(first)onState("playing");else onTransport("playing");
      if(duration())paintProgress(fraction());
      startRing(job);
      tick(video.currentTime);
      withDeadline(Math.max(16000,1000*(duration()-video.currentTime)+12000));
      if(job.frame===undefined&&typeof video.requestVideoFrameCallback==="function")job.frame=video.requestVideoFrameCallback(playFrame);
    },{signal});
    video.addEventListener("pause",()=>{
      if(current!==job||!job.playing||job.finishing||!video.paused||video.ended)return;
      job.running=false;stopRing(job);view.clearTimeout(job.deadline);
      if(!drag&&duration())paintProgress(fraction());

      tick(video.currentTime);
    },{signal});
    for(const name of ["waiting","seeking"]){
      video.addEventListener(name,()=>{
        if(current!==job||!job.playing||job.finishing)return;
        job.running=false;stopRing(job);
      },{signal});
    }
    video.addEventListener("seeked",()=>{
      if(current!==job||!job.playing||job.finishing)return;
      if(!video.paused&&!video.ended&&!drag&&video.readyState>=3){
        job.running=true;
      }
      if(!duration())return;
      // Seek events also arrive while dragging or paused, without a new play frame.
      job.showClock(video.currentTime,"settled");
      if(!drag)paintProgress(fraction());
      if(job.running&&!drag&&!video.paused)startRing(job);
    },{signal});
    video.addEventListener("loadedmetadata",()=>{
      if(current!==job||mode==="mini")return;
      const a=video.videoWidth/video.videoHeight;
      if(Number.isFinite(a)&&a>=1&&a<=2.5)lens.style.setProperty("--wb-video-aspect",String(a));
    },{signal});
    video.addEventListener("timeupdate",()=>{if(job.frame===undefined||video.paused)tick(video.currentTime);},{signal});
    video.addEventListener("ended",()=>returnToLive(job),{signal});
    video.addEventListener("error",()=>stop("error"),{signal});
    withDeadline(mode==="mini"?24000:180000);
    try{
      if(mode==="mini"){
        // Let the browser paint the fully closed iris before starting any clip work.
        await new Promise(resolve=>{
          let frame;
          signal.addEventListener("abort",()=>{
            if(frame!==undefined)view.cancelAnimationFrame(frame);
            resolve();
          },{once:true});
          onState("loading",()=>{
            if(!signal.aborted)frame=view.requestAnimationFrame(resolve);
          });
        });
        if(current!==job)return;
      }else onState("loading");
      const media=await fetchClip(job.controller.signal,mode);
      if(current!==job)return;
      if(typeof media==="string"){job.source=media;}
      else{
        job.metadata=await readMiniClock(media,mode).catch(()=>null);
        if(current!==job)return;
        job.source=job.url=view.URL.createObjectURL(media);
      }
      video.src=job.source;
      // Silent inline playback is allowed after the download on iPhone.
      await video.play();
    }catch(error){
      if(current!==job)return;
      if(error?.name==="NotAllowedError"&&job.source){
        // A stricter webview may require a second, synchronous tap.
        job.retryTap=true;onState("ready");
        withDeadline(30000);
      }else stop("error");
    }
  }
  function press(mode="mini"){
    if(current?.finishing)return;
    if(current?.playing){
      if(!drag)returnToLive(current);
      return;
    }
    if(current?.retryTap&&video.paused&&!current.playing){
      current.retryTap=false;
      void video.play().catch(()=>stop("error"));
    }else void toggle(mode);
  }
  return {press,stop,switchMode};
}
