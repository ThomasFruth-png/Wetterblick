import { CAMERA_IRIS_CSS, createCameraIris } from "./camera-iris-body-start-joined.js?v=20261219-rain-edge1";
import {MINI_IRIS_CSS, createMiniIrisPlayer, readMiniClock} from "./mini-iris-player-haptic.js?v=20261223-mini-complete2";
// Read-only Allsky media for the authenticated Wetterblick HA panel.
const mounted = new WeakMap();
const skyHaptic=(target,detail)=>target.dispatchEvent(new CustomEvent("haptic",{bubbles:true,composed:true,detail}));
const STILL_MS = 30_000;
const MAX_FULL_VIDEO = 96 * 1024 * 1024;
const VIDEO_CHUNK_BYTES = 2 * 1024 * 1024;
const FULL_VIDEO_TIMEOUT = 180_000;
const CAMERA_ID = /^camera\.[a-z0-9_]+$/;
const IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/avif"]);
const VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/x-m4v", "application/mp4"]);
const CLIPS = [
  ["daily", "Letzte Aufzeichnung", "allsky_media_daily"],
  ["day", "Tag", "allsky_media_day"],
  ["night", "Nacht", "allsky_media_night"],
  ["mini", "Mini-Zeitraffer", "allsky_media_mini"],
];
const BRIDGE = {
  daily: "/api/allsky_video/daily", mini: "/api/allsky_video/mini",
  day: "/api/allsky_video/day", night: "/api/allsky_video/night",
};
const INACTIVE_STATES = new Set(["off", "unavailable", "unknown"]);
const PLAY_ERRORS = {
  2: "Die Verbindung zum Zeitraffer wurde unterbrochen.",
  3: "Dieses Gerät konnte das Video nicht dekodieren.",
  4: "Der Zeitraffer ist über Home Assistant nicht verfügbar.",
};
const CSS = [
  ":host{display:block;min-width:0;color:var(--wb-media-text,var(--primary-text-color,#e4f0f3));font:inherit}",
  "[hidden]{display:none!important}",
  ".layout{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:16px;align-items:start}",
  "section{min-width:0;box-sizing:border-box;border:1px solid var(--wb-media-edge,var(--divider-color,#2b434f));border-radius:18px;padding:14px;background:var(--wb-media-panel,var(--card-background-color,#142631))}",
  ".layout.compact,.compact section{height:var(--wb-preview-container-height,auto)}",
  ".compact section{padding:0;border:0;background:transparent;border-radius:12px}",
  ".head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin:0 0 10px}",
  "h2{font-size:clamp(17px,2.4vw,22px);margin:0} .eyebrow{font-size:12px;font-weight:800;letter-spacing:.13em;text-transform:uppercase;color:var(--wb-media-accent,#76c2dd)}",
  ".stage{position:relative;display:grid;place-items:center;min-width:0;overflow:hidden;background:radial-gradient(ellipse at 50% 25%,#152a3a,#070f19 74%);border-radius:12px;aspect-ratio:16/10}",
  ".compact .stage{aspect-ratio:auto;height:var(--wb-preview-height,clamp(118px,15vw,138px));border-radius:var(--wb-preview-radius,12px);background:var(--wb-preview-background,radial-gradient(ellipse at 50% 25%,#152a3a,#070f19 74%))}",
  '.wb-lens-nav{position:absolute;z-index:4;left:50%;top:50%;width:min(100%,416px);aspect-ratio:268/215;transform:translate(-50%,-50%);pointer-events:none}',
  '.wb-lens-nav button{position:absolute;left:51.493%;top:51.628%;width:63.88%;aspect-ratio:1;transform:translate(-50%,-50%);min-height:0;padding:0;border:0;border-radius:50%;clip-path:circle(50%);background:transparent;pointer-events:auto;touch-action:manipulation}',
  '.wb-lens-nav button:focus-visible{outline:2px solid var(--wb-media-accent,#8cdfec);outline-offset:-4px}',
  ':host([data-sky-style="plain"]) .wb-lens-nav{display:none}',
  ".compact .empty{font-size:var(--wb-preview-empty-size,15px)}",
  "img,video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}",
  ".empty{padding:12px;text-align:center;color:#a6bbc9;font-size:15px;font-weight:500;line-height:1.45}",
  ".status,.details{min-height:1.35em;margin:8px 0 0;color:var(--wb-media-secondary,var(--secondary-text-color,#aac2d0));font-size:14px;line-height:1.45;font-weight:500;overflow-wrap:anywhere}",
  ".minor{margin-top:10px}.tools{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0}",
  "button{font:inherit;font-size:15px;font-weight:650;padding:7px 12px;min-height:42px;border-radius:8px;border:1px solid var(--wb-media-edge,#416070);color:inherit;background:var(--wb-media-button,#203744);cursor:pointer;text-align:center}",
  "button:focus-visible{outline:2px solid var(--wb-media-accent,#8cdfec);outline-offset:3px} button:hover{border-color:var(--wb-media-accent,#78c7de)}",
  "button[aria-pressed=true]{color:var(--wb-media-selected-text,#e6f9ff);border-color:var(--wb-media-accent,#76c9df);background:var(--wb-media-selected,#254e5d)} button[disabled]{opacity:.55;cursor:default}",
  ".minor{background:transparent}.compact .status{display:var(--wb-preview-status,block);font-size:13px;margin:6px 2px 0}",
  ".still-tools{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}.still-tools .minor{margin:0}",
  ".video-tools{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}.video-tools .minor{margin:0}",
  ".products{grid-column:1/-1}.product-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px}",
  ".product-tile{min-width:0}.product-tile h3{margin:0 0 7px;font-size:16px}.product-tile .stage{aspect-ratio:16/10}",
  ".product-tile .enlarge{display:block}.product-tile .enlarge[hidden]{display:none}",
  ".stage .enlarge{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;border-radius:inherit;background:transparent;cursor:zoom-in}",
  ".stage .enlarge:focus-visible{outline-offset:-3px}",
  ".enlarge-icon{position:absolute;right:9px;bottom:9px;display:grid;place-items:center;width:34px;height:34px;border:1px solid #ffffff73;border-radius:9px;background:#06121de8;color:#f5fbff;pointer-events:none}",
  ".enlarge-icon svg{width:18px;height:18px}",
  "dialog{box-sizing:border-box;width:min(1240px,calc(100% - 24px));height:calc(100% - 24px);height:calc(100dvh - 24px);max-width:none;max-height:none;padding:0;border:1px solid var(--wb-media-edge,#416070);border-radius:16px;background:var(--wb-media-panel,#0d1925);color:inherit;overflow:hidden}",
  "dialog{position:fixed;inset:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));margin:auto;max-height:calc(100% - max(12px,env(safe-area-inset-top)) - max(12px,env(safe-area-inset-bottom)));max-width:calc(100% - 24px)}",
  "dialog::backdrop{background:#02070bdc}.zoom-box{display:grid;grid-template-rows:auto minmax(0,1fr) auto;height:100%}",
  ".zoom-tools{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:10px 12px}.zoom-tools h2{flex:1 1 152px}.zoom-tools output{min-width:5ch;text-align:center;font-variant-numeric:tabular-nums}",
  ".zoom-scroll{overflow:auto;overscroll-behavior:contain;background:#050a10;touch-action:pan-x pan-y}.zoom-scroll[data-zoomed=true]{cursor:grab}.zoom-scroll[data-dragging=true]{cursor:grabbing}",
  ".zoom-canvas{min-height:100%;width:max(100%,var(--zoom-width,100%));display:grid;place-items:center}.zoom-canvas img{position:static;width:var(--zoom-width,100%);height:auto;max-width:none;object-fit:contain;user-select:none;pointer-events:none}",
  ".zoom-caption{margin:0;padding:7px 12px 9px;color:var(--wb-media-secondary,#b8cdd5);font-size:13px;line-height:1.35}",
  ':host([data-lens-mode="mini"]) .wb-camera-iris #wb-mode-cap{--wb-mode-light:#7cc59a;--wb-mode-low:#37684b;--wb-mode-shade:#1e3d2e}',
  ':host([data-lens-mode="day"]) .wb-camera-iris #wb-mode-cap{--wb-mode-light:#cf7982;--wb-mode-low:#87424b;--wb-mode-shade:#4b252a}',
  ':host([data-lens-mode="night"]) .wb-camera-iris #wb-mode-cap{--wb-mode-light:#80a6d7;--wb-mode-low:#3d5988;--wb-mode-shade:#202f55}',
  ':host([data-lens-mode]) .wb-camera-iris #wb-cap-grad stop:nth-child(1){stop-color:var(--wb-mode-light)}',
  ':host([data-lens-mode]) .wb-camera-iris #wb-cap-grad stop:nth-child(2){stop-color:var(--wb-mode-light);stop-opacity:.84}',
  ':host([data-lens-mode]) .wb-camera-iris #wb-cap-grad stop:nth-child(3){stop-color:var(--wb-mode-low)}',
  ':host([data-lens-mode]) .wb-camera-iris #wb-cap-grad stop:nth-child(4){stop-color:var(--wb-mode-shade)}',
  ':host([data-lens-mode]) .wb-camera-iris #wb-mode-cap .wb-mode-key>path:nth-of-type(2){stroke:var(--wb-mode-light);stroke-opacity:.56;filter:drop-shadow(0 0 .8px var(--wb-mode-light))}',
  ':host([data-lens-mode]) .wb-camera-iris #wb-mode-mark{fill:#fff;stroke:#0b1521;stroke-width:.16;paint-order:stroke fill}',
].join("\n") + "\n" + CAMERA_IRIS_CSS + "\n" + MINI_IRIS_CSS + "\n" + [
  ':host([data-sky-style="plain"]) .wb-camera-iris,:host([data-sky-style="plain"]) .camera-stage>span.camera-assistive{display:none}',
  ':host([data-sky-style="plain"]) .camera-stage > img{visibility:visible;position:relative;inset:auto;width:min(65.187%,271.18px);height:auto;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 3px 4px #03080f40)}',
  ':host([data-sky-style="plain"]) .camera-stage>.empty{position:static;width:auto;height:auto;clip-path:none;white-space:normal;padding:12px}',
].join("\n");

function elem(doc, tag, klass = "", value = "") {
  const node = doc.createElement(tag);
  if (klass) node.className = klass;
  if (value) node.textContent = value;
  return node;
}

function safeLocalUrl(raw, view, validatePath) {
  // Reject cross-origin, credential-bearing and protocol-relative URLs, including redirects provided by any source.
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    throw new Error("Unzulässige Medienadresse");
  }
  const url = new URL(raw, view.location.origin);
  if (
    url.origin !== view.location.origin || url.hash || !validatePath(url.pathname)
    || url.searchParams.getAll("authSig").length !== 1 || !url.searchParams.get("authSig")
  ) {
    throw new Error("Unzulässige Medienadresse");
  }
  return url.pathname + url.search;
}

function safeMediaId(id) {
  const prefix = "media-source://media_source/local/";
  if (typeof id !== "string" || !id.startsWith(prefix) || id.length > 500) return null;
  try {
    const path = decodeURIComponent(id.slice(prefix.length));
    return path && path.split("/").every((part) => part && part !== "." && part !== "..") &&
      !/[\u0000-\u001f?#\\%]/.test(path) && /\.(mp4|m4v|webm)$/i.test(path) ? id : null;
  } catch {
    return null;
  }
}

function sources(config, split) {
  const used = new Set();
  return CLIPS.flatMap(([key, title, cfgKey]) => {
    if (split && key === "daily") return [];
    const mediaId = safeMediaId(config[cfgKey]);
    if (mediaId && !used.has(mediaId)) {
      used.add(mediaId);
      return [{ key, title, mediaId }];
    }
    const path = config.allsky_video === true && (split || key === "daily" || key === "mini") ? BRIDGE[key] : null;
    return path ? [{ key, title, path }] : [];
  });
}

function formatDate(client, timestamp, includeDate = false) {
  let options = { hour: "2-digit", minute: "2-digit" };
  if (includeDate) options = { ...options, day: "2-digit", month: "2-digit" };
  if (client.timezone) options.timeZone = client.timezone;
  try {
    return new Intl.DateTimeFormat("de-DE", options).format(timestamp);
  } catch {
    delete options.timeZone;
    return new Intl.DateTimeFormat("de-DE", options).format(timestamp);
  }
}

function createClient(container, compact) {
  const doc = container.ownerDocument;
  const host = elem(doc, "div");
  const shell = host.attachShadow({ mode: "open" });
  const css = elem(doc, "style", "", CSS);
  const layout = elem(doc, "div", compact ? "layout compact" : "layout");
  const still = elem(doc, "section");
  const head = elem(doc, "div", "head");
  head.append(elem(doc, "h2", "", "Skycam"), elem(doc, "span", "eyebrow", "Allsky"));
  if (!compact) still.append(head);
  const stage = elem(doc, "div", "stage");
  const emptyImage = elem(doc, "p", "empty", "Kamerabild noch nicht verfügbar.");
  const image = elem(doc, "img");
  image.alt = "Aktuelles Allsky-Kamerabild";
  image.decoding = "async";
  image.hidden = true;
  const enlarge = elem(doc, "button", "enlarge");
  enlarge.type = "button";
  enlarge.setAttribute("aria-label", "Skycam-Bild vergrößern");
  enlarge.setAttribute("aria-haspopup", "dialog");
  enlarge.disabled = true;
  enlarge.hidden = true;
  stage.append(emptyImage);
  let iris;
  if (compact) {
    emptyImage.classList.add("camera-assistive");
    stage.append(image);
    stage.dataset.lensFitVersion = "current-disk";
    iris = createCameraIris(stage, doc);
    const lensNav=elem(doc,"div","wb-lens-nav"), lensLink=elem(doc,"button");
    lensLink.type="button";
    lensLink.setAttribute("aria-label","Allsky über das Himmelsbild öffnen");
    lensLink.addEventListener("click",()=>host.dispatchEvent(new CustomEvent("wb-open-allsky",{bubbles:true,composed:true})));
    lensNav.append(lensLink);
    stage.append(lensNav);
  } else {
    const hint = elem(doc, "span", "enlarge-icon");
    hint.setAttribute("aria-hidden", "true");
    hint.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>';
    enlarge.append(image, hint);
    stage.append(enlarge);
  }
  const stillStatus = elem(doc, "p", "status");
  const refreshStill = elem(doc, "button", "minor", "Kamerabild aktualisieren");
  refreshStill.type = "button";
  const stillTools = elem(doc, "div", "still-tools");
  still.append(stage, stillStatus);
  if (!compact) {
    stillTools.append(refreshStill);
    still.append(stillTools);
  }
  layout.append(still);
  shell.append(css, layout);
  container.replaceChildren(host);
  const client = {
    host, doc, view: doc.defaultView, compact, layout, image, emptyImage, stillStatus, refreshStill, enlarge, iris, stage,
    displayedBlob: null, displayFrame: null,
    stillController: null, stillTimer: null, stillKey: null, cameraReady: false, imageBlob: null, imageData: null,
    disposed: false, clips: [], selected: null, mediaKey: null, videoSequence: 0,
    videoError: false, pendingVideo: false, activeSource: null, metadataController: null,
  };
  if (!compact) buildVideo(client);
  refreshStill.addEventListener("click", () => void refreshFrame(client, true));
  enlarge.addEventListener("click", () => void openZoom(client));
  image.addEventListener("load", () => {
    if (client.disposed || !client.imageBlob || image.getAttribute("src") !== client.imageBlob) return;
    image.hidden = false;
    emptyImage.hidden = true;
    enlarge.disabled = false;
    enlarge.hidden = false;

    if (client.compact) {
      client.host.setAttribute("data-camera-live", "");
      const prior = client.displayedBlob;
      client.displayedBlob = client.imageBlob;
      const frame = client.displayFrame;
      client.iris.show(client.imageBlob, formatCameraTime(client, frame?.at ?? Date.now()), frame?.kind ?? "arrival");
      if (prior && prior !== client.imageBlob) client.view.URL.revokeObjectURL(prior);
    }
    stillStatus.textContent = "Zuletzt abgerufen um " + formatDate(client, Date.now()) + (compact ? "" : " · Auto alle 30 s");
  });
  image.addEventListener("error", () => {
    if (!client.disposed && client.imageBlob) {
      clearImage(client);
      reportCameraError(client);
    }
  });
  const pollStill = () => {
    if (!client.host.isConnected) {
      dispose(client);
      return;
    }
    if (!client.host.getClientRects().length || doc.visibilityState === "hidden") return;
    void refreshFrame(client, false);
  };
  // iOS pauses background timers. Refresh promptly when HA becomes visible again.
  client.resumeStill = () => {
    if (Date.now() - (client.stillRequestedAt ?? 0) >= 5000) pollStill();
  };
  client.stillTimer = client.view.setInterval(pollStill, STILL_MS);
  doc.addEventListener("visibilitychange", client.resumeStill);
  client.view.addEventListener("pageshow", client.resumeStill);
  client.view.addEventListener("focus", client.resumeStill);
  return client;
}

function formatCameraTime(client, timestamp) {
  const options = { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZone: client.timezone };
  try { return new Intl.DateTimeFormat("de-DE", options).format(timestamp); }
  catch { delete options.timeZone; return new Intl.DateTimeFormat("de-DE", options).format(timestamp); }
}

function clearImage(client) {
  const old = client.imageBlob, displayed = client.displayedBlob;
  client.displayedBlob = null;
  client.displayFrame = null;
  if (displayed && displayed !== old) client.view.URL.revokeObjectURL(displayed);
  client.imageBlob = null;
  client.imageData = null;
  client.host.removeAttribute("data-camera-live");
  client.enlarge.disabled = true;
  client.enlarge.hidden = true;
  client.image.hidden = true;
  client.image.removeAttribute("src");
  if (old) client.view.URL.revokeObjectURL(old);
}

function reportCameraError(client) {
  if (client.compact) {
    clearImage(client);
    client.iris.clear("off");
  }
  client.host.removeAttribute("data-camera-live");
  if (!client.imageBlob) {
    client.emptyImage.hidden = false;
    client.emptyImage.textContent = "Kamerabild konnte nicht geladen werden.";
  }
  client.stillStatus.textContent = client.imageBlob
    ? "Letzter Abruf fehlgeschlagen. Das vorherige Bild bleibt sichtbar."
    : "Home Assistant hat kein Kamerabild geliefert.";
}

function updateCamera(client, hass, config) {
  const camera = CAMERA_ID.test(config.camera ?? "") ? config.camera : null;
  const state = camera ? hass?.states?.[camera] : null;
  const ready = !client.stationOffline && Boolean(state && typeof state.state === "string" && !INACTIVE_STATES.has(state.state));
  const key = (camera ?? "") + "|" + String(ready) + "|" + String(!!client.stationOffline);
  if (key === client.stillKey) return;
  const switched = camera !== client.camera;
  if (switched && client.zoom) closeZoom(client);
  client.stillKey = key;
  client.camera = camera;
  client.cameraReady = ready;
  client.stillController?.abort();
  client.stillController = null;
  if(client.stationOffline){client.mini?.stop();client.iris?.setPlaybackPhase("idle");}
  clearImage(client);
  client.emptyImage.hidden = false;
  client.emptyImage.textContent = client.stationOffline ? "Wartungsarbeiten" : !camera ? "Keine Kamera ausgewählt."
    : !ready ? "Kamera ist in Home Assistant nicht verfügbar." : "Kamerabild wird geladen …";
  client.stillStatus.textContent = client.stationOffline ? "Wetterstation offline. Verbindung wird geprüft." : camera && !ready ? "Quelle ohne aktuellen Kamerazustand." : "";
  client.refreshStill.disabled = !ready;
  client.iris?.clear(ready ? "loading" : "off", { reset: switched || client.stationOffline });
  if(client.stationOffline&&client.iris){
    const label=client.stage.querySelector(".wb-camera-iris #stamp-label");
    const value=client.stage.querySelector(".wb-camera-iris #stamp-value");
    if(label)label.textContent="STATUS";
    if(value)value.textContent="OFFLINE";
  }
  if (ready) void refreshFrame(client, false);
}

// Find the projected sky disk, not the padded frame or its corner overlays.
function skyDiskGeometry(frame) {
  const {data,width:w,height:h}=frame;
  const side=Math.min(w,h), cx=(w-1)/2,cy=(h-1)/2;
  const hits=[];
  for(const horizontal of [true,false]) {
    const axis=horizontal?cx:cy, across=horizontal?cy:cx, size=horizontal?w:h;
    const samples=[[],[]];
    const lo=Math.max(0,Math.floor(axis-side*.55)), hi=Math.min(size-1,Math.ceil(axis+side*.55));
    for(const offset of [-.08,-.04,0,.04,.08]) {
      const cross=Math.round(across+side*offset);
      for(const [index,dir] of [[0,1],[1,-1]]) {
        let run=0;
        for(let p=dir===1?lo:hi; Math.abs(p-axis)>=side*.30 && p>=lo && p<=hi; p+=dir) {
          const i=4*(horizontal?cross*w+p:p*w+cross);
          const light=Math.max(data[i],data[i+1],data[i+2]);
          run=light>=13?run+1:0;
          if(run>=3){samples[index].push(p-dir*2);break;}
        }
      }
    }
    const middle=values=>{
      if(values.length<3)return null;
      values.sort((a,b)=>a-b);
      const m=values[Math.floor(values.length/2)];
      return values.filter(v=>Math.abs(v-m)<=side*.025).length>=3?m:null;
    };
    const a=middle(samples[0]),b=middle(samples[1]);
    if(a===null||b===null||b-a<side*.74||b-a>side*.985||Math.abs((a+b)/2-axis)>side*.06)return null;
    hits.push({center:(a+b+1)/2,diameter:b-a+1});
  }
  if(Math.abs(hits[0].diameter-hits[1].diameter)>side*.055)return null;
  return {x:hits[0].center/w,y:hits[1].center/h,diameter:Math.min(hits[0].diameter,hits[1].diameter)*1.007/side};
}
function readSkyDisk(doc,media,w,h) {
  try {
    if(!w||!h)return null;
    const canvas=elem(doc,"canvas"), scale=176/Math.min(w,h);
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    if(!ctx)return null;
    ctx.drawImage(media,0,0,canvas.width,canvas.height);
    return skyDiskGeometry(ctx.getImageData(0,0,canvas.width,canvas.height));
  }catch{return null;}
}
function stopLensSizing(client,reset=false) {
  client.view.clearTimeout(client.lensSizingTimer);
  client.lensSizingTimer=undefined;
  if(reset) {
    const optic=client.stage.querySelector(".wb-mini-optic"), video=optic?.querySelector("video");
    optic?.style.removeProperty("width");
    for(const prop of ["left","top","width","height"])video?.style.removeProperty(prop);
  }
}
function startLensSizing(client) {
  stopLensSizing(client);
  const optic=client.stage.querySelector(".wb-mini-optic"), video=optic?.querySelector("video");
  if(!video)return;
  const lens=optic.parentElement;
  let previous=null,candidate=null;
  const close=(a,b,t)=>Math.abs(a.x-b.x)<t&&Math.abs(a.y-b.y)<t&&Math.abs(a.diameter-b.diameter)<t;
  const sample=()=>{
    if(client.disposed||lens.hidden||video.paused||video.ended)return;
    const w=video.videoWidth,h=video.videoHeight;
    const disk=video.readyState>=2?readSkyDisk(client.doc,video,w,h):null;
    optic.dataset.fitSource=disk?"detected":"fallback";
    if(disk&&(!previous||(!close(previous,disk,.019)&&candidate&&close(candidate,disk,.012)))) {
      previous=disk;candidate=null;
      const scale=102.8/(disk.diameter*Math.min(w,h));
      const vw=w*scale,vh=h*scale;
      optic.style.width="63.1343%";
      video.style.width=vw.toFixed(3)+"%";
      video.style.height=vh.toFixed(3)+"%";
      video.style.left=(50+(0.5-disk.x)*vw).toFixed(3)+"%";
      video.style.top=(50+(0.5-disk.y)*vh).toFixed(3)+"%";
    }else if(disk)candidate=disk;
    client.lensSizingTimer=client.view.setTimeout(sample,previous?850:240);
  };
  sample();
}

// The overview is a composited thumbnail only; the full-size view keeps the camera bytes.
function clearSkyMatte(frame) {
  const {data, width, height} = frame;
  const radius = Math.min(width, height);
  const cx = (width - 1) / 2, cy = (height - 1) / 2;
  const inner = (radius * 0.39) ** 2, outer = (radius * 0.465) ** 2;
  const cropStart = (radius * 0.473) ** 2, cropEnd = (radius * 0.488) ** 2;
  const smooth = t => t * t * (3 - 2 * t);
  for (let y = 0, i = 0; y < height; y++) {
    const dy = (y - cy) ** 2;
    for (let x = 0; x < width; x++, i += 4) {
      const distance = (x - cx) ** 2 + dy;
      if (distance <= inner) continue;
      const brightness = Math.max(data[i], data[i + 1], data[i + 2]);
      const edge = smooth(Math.min(1, (distance - inner) / (outer - inner)));
      const matte = 1 - smooth(Math.max(0, Math.min(1, (brightness - 5) / 23)));
      // Corner metadata belongs to the original, not to the overview thumbnail.
      const crop = smooth(Math.max(0, Math.min(1, (distance - cropStart) / (cropEnd - cropStart))));
      data[i + 3] = Math.round(data[i + 3] * (1 - edge * matte) * (1 - crop));
    }
  }
}

async function transparentSkyPreview(client, blob) {
  const url = client.view.URL.createObjectURL(blob);
  try {
    const image = new client.view.Image();
    image.src = url;
    await image.decode();
    const width=image.naturalWidth,height=image.naturalHeight;
    const side = Math.min(width,height);
    const disk=readSkyDisk(client.doc,image,width,height);
    const cropSide = side * (disk ? disk.diameter / .966 : .918);
    const centerX=width*(disk?.x??.5), centerY=height*(disk?.y??.5);
    const canvas = elem(client.doc, "canvas");
    // Retina-quality lens preview; never synthesize pixels beyond the actual crop.
    canvas.width = canvas.height = Math.min(1280, Math.floor(cropSide));
    const ctx = canvas.getContext("2d", {willReadFrequently: true});
    if (!ctx) return blob;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    client.stage.dataset.skySourceSize = width + "x" + height;
    ctx.drawImage(image, centerX - cropSide / 2, centerY - cropSide / 2,
      cropSide, cropSide, 0, 0, canvas.width, canvas.height);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    clearSkyMatte(frame);
    ctx.putImageData(frame, 0, 0);
    return await new Promise(resolve => canvas.toBlob(png => resolve(png ?? blob), "image/png"));
  } catch {
    return blob;
  } finally {
    client.view.URL.revokeObjectURL(url);
  }
}

async function refreshFrame(client, interactive) {
  if (client.disposed || !client.cameraReady || client.stillController) return;
  if (!interactive && client.doc.visibilityState === "hidden") return;
  const size = client.compact ? 1760 : 1100;
  client.stillRequestedAt = Date.now();
  const controller = new AbortController();
  client.stillController = controller;
  client.refreshStill.disabled = true;
  const timeout = client.view.setTimeout(() => controller.abort(), 12_000);
  try {
    const frame = await cameraBlob(client, size, controller.signal, 8_000_000, client.compact);
    if (client.disposed || client.stillController !== controller) return;
    if (controller.signal.aborted) throw new Error("Bildabruf dauerte zu lange");
    const blob = client.compact ? frame.blob : frame;
    const visibleBlob = client.compact ? await transparentSkyPreview(client, blob) : blob;
    if (client.disposed || client.stillController !== controller) return;
    if (controller.signal.aborted) throw new Error("Bildabruf dauerte zu lange");
    if (client.compact) client.displayFrame = frame;
    const old = client.imageBlob;
    const next = client.view.URL.createObjectURL(visibleBlob);
    client.imageBlob = next;
    client.imageData = blob;
    client.image.src = next;
    if (old && old !== client.displayedBlob) client.view.URL.revokeObjectURL(old);
  } catch {
    if (!client.disposed && client.stillController === controller) reportCameraError(client);
  } finally {
    client.view.clearTimeout(timeout);
    if (!client.disposed && client.stillController === controller) {
      client.stillController = null;
      client.refreshStill.disabled = !client.cameraReady;
    }
  }
}

async function cameraBlob(client, size, signal, limit, withClock = false) {
  const base = "/api/camera_proxy/" + encodeURIComponent(client.camera);
  const request = base + "?width=" + size + "&height=" + size + "&wb_frame=" + Date.now();
  const init = { cache: "no-store", signal, redirect: "error" };
  let response;
  const hass = client.hass;
  if (typeof hass?.fetchWithAuth === "function") {
    response = await hass.fetchWithAuth(request, init);
  } else {
    const result = await hass.callWS({ type: "auth/sign_path", path: request, expires: 45 });
    if (signal.aborted) throw new Error("Abruf abgebrochen");
    const path = safeLocalUrl(result?.path, client.view, (name) => name === base);
    const url = new URL(path, client.view.location.origin);
    url.searchParams.set("width", size);
    url.searchParams.set("height", size);
    response = await client.view.fetch(url.pathname + url.search, init);
  }
  const type = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (!response.ok || !IMAGE_TYPES.has(type) || Number(response.headers.get("Content-Length")) > limit) {
    throw new Error("Kein Kamerabild");
  }
  const blob = await response.blob();
  if (!blob.size || blob.size > limit) throw new Error("Bildgröße ungültig");
  if (!withClock) return blob;
  const received = Date.now();
  // HA camera proxies do not all preserve the source timestamp. Label a receipt as a receipt.
  const modified = Date.parse(response.headers.get("Last-Modified") ?? "");
  if (Number.isFinite(modified) && modified <= received + 60_000) {
    if (received - modified > 5 * 60_000) throw new Error("Kamerabild ist nicht aktuell");
    return { blob, at: modified, kind: "source" };
  }
  return { blob, at: received, kind: "arrival" };
}

function closeZoom(client) {
  const z = client.zoom;
  if (!z) return;
  client.zoom = null;
  z.controller.abort();
  z.resize?.disconnect();
  if (z.dialog.open) z.dialog.close();
  if (z.url) client.view.URL.revokeObjectURL(z.url);
  z.dialog.remove();
  if (client.host.isConnected && !client.disposed && !z.trigger.disabled) z.trigger.focus({ preventScroll: true });
}

async function openZoom(client, product = null) {
  const preview = product?.blob ?? client.imageData;
  if (!preview || client.zoom || client.disposed) return;
  const { doc, view } = client;
  const dialog = elem(doc, "dialog");
  dialog.setAttribute("aria-label", product ? product.title + " · Großansicht" : "Allsky-Großansicht");
  if (typeof dialog.showModal !== "function") return;
  const box = elem(doc, "div", "zoom-box");
  const controls = elem(doc, "div", "zoom-tools");
  const title = elem(doc, "h2", "", product?.title ?? "Allsky-Aufnahme");
  const zoomBy = (label, glyph) => {
    const button = elem(doc, "button", "", glyph);
    button.type = "button";
    button.setAttribute("aria-label", label);
    return button;
  };
  const decrease = zoomBy("Verkleinern", "−");
  const increase = zoomBy("Vergrößern", "+");
  const reset = zoomBy("Bild einpassen", "Einpassen");
  reset.title = "Ganzes Bild anzeigen";
  const close = zoomBy("Großansicht schließen", "Schließen");
  const level = elem(doc, "output", "", "100 %");
  const viewport = elem(doc, "div", "zoom-scroll");
  viewport.tabIndex = 0;
  viewport.setAttribute("aria-label", "Kamerabild verschieben");
  const canvas = elem(doc, "div", "zoom-canvas");
  const image = elem(doc, "img");
  image.alt = product ? product.title + " in voller Auflösung" : "Vergrößerte Allsky-Aufnahme";
  image.draggable = false;
  canvas.append(image);
  viewport.append(canvas);
  const status = elem(doc, "p", "zoom-caption", "Größeres Bild wird geladen …");
  status.setAttribute("role", "status");
  controls.append(title, decrease, level, increase, reset, close);
  box.append(controls, viewport, status);
  dialog.append(box);
  const z = { dialog, controller: new AbortController(), url: null, scale: 1, resize: null,
    trigger:product?.button ?? client.enlarge };
  client.zoom = z;
  function setZoom(scale) {
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) / Math.max(1, viewport.scrollWidth);
    const y = (viewport.scrollTop + viewport.clientHeight / 2) / Math.max(1, viewport.scrollHeight);
    z.scale = Math.min(4, Math.max(1, scale));
    level.textContent = Math.round(z.scale * 100) + " %";
    decrease.disabled = z.scale === 1;
    increase.disabled = z.scale === 4;
    reset.setAttribute("aria-pressed", String(z.scale === 1));
    viewport.dataset.zoomed = String(z.scale > 1);
    const aspect = image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : 1;
    const fit = Math.max(1, Math.min(viewport.clientWidth, viewport.clientHeight * aspect) - 2);
    canvas.style.setProperty("--zoom-width", Math.floor(fit * z.scale) + "px");
    viewport.scrollLeft = z.scale === 1 ? 0 : viewport.scrollWidth * x - viewport.clientWidth / 2;
    viewport.scrollTop = z.scale === 1 ? 0 : viewport.scrollHeight * y - viewport.clientHeight / 2;
  }
  function useBlob(blob) {
    if (z.url) view.URL.revokeObjectURL(z.url);
    z.url = view.URL.createObjectURL(blob);
    image.src = z.url;
  }
  close.addEventListener("click", () => closeZoom(client));
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); closeZoom(client); });
  decrease.addEventListener("click", () => setZoom(z.scale - .5));
  increase.addEventListener("click", () => setZoom(z.scale + .5));
  reset.addEventListener("click", () => setZoom(1));
  image.addEventListener("load", () => setZoom(z.scale));
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "+" || e.key === "-" || e.key === "0") {
      e.preventDefault();
      setZoom(e.key === "0" ? 1 : z.scale + (e.key === "+" ? .5 : -.5));
    }
  });
  let drag = null;
  viewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || z.scale <= 1 || e.target === viewport) return;
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, left:viewport.scrollLeft, top:viewport.scrollTop };
    viewport.setPointerCapture(e.pointerId);
    viewport.dataset.dragging = "true";
    e.preventDefault();
  });
  viewport.addEventListener("pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    viewport.scrollLeft = drag.left - (e.clientX - drag.x);
    viewport.scrollTop = drag.top - (e.clientY - drag.y);
  });
  for (const what of ["pointerup", "pointercancel", "lostpointercapture"]) {
    viewport.addEventListener(what, () => { drag = null; delete viewport.dataset.dragging; });
  }
  client.host.shadowRoot.append(dialog);
  dialog.showModal();
  close.focus({ preventScroll: true });
  setZoom(1);
  useBlob(preview);
  if (typeof view.ResizeObserver === "function") {
    z.resize = new view.ResizeObserver(() => setZoom(z.scale));
    z.resize.observe(viewport);
  }
  if (product) {
    status.textContent = "Mit + und − zoomen, bei Vergrößerung das Bild verschieben.";
    return;
  }
  const timeout = view.setTimeout(() => z.controller.abort(), 15_000);
  try {
    const full = await cameraBlob(client, 4096, z.controller.signal, 12_000_000);
    if (client.zoom !== z || z.controller.signal.aborted) return;
    const decoded = new view.Image();
    const candidate = view.URL.createObjectURL(full);
    try { decoded.src = candidate; await decoded.decode(); }
    finally { view.URL.revokeObjectURL(candidate); }
    if (client.zoom !== z || z.controller.signal.aborted) return;
    if (decoded.naturalWidth > image.naturalWidth) useBlob(full);
    status.textContent = "Mit + und − zoomen, bei Vergrößerung das Bild verschieben.";
  } catch {
    if (client.zoom === z) status.textContent = "Die Vorschau lässt sich zoomen. Kein größeres Bild verfügbar.";
  } finally {
    view.clearTimeout(timeout);
  }
}

function buildVideo(client) {
  const { doc } = client;
  const panel = elem(doc, "section");
  const head = elem(doc, "div", "head");
  head.append(elem(doc, "h2", "", "Zeitraffer"), elem(doc, "span", "eyebrow", "Wiedergabe"));
  const options = elem(doc, "div", "tools");
  options.setAttribute("role", "group");
  options.setAttribute("aria-label", "Zeitraffer auswählen");
  const frame = elem(doc, "div", "stage");
  const video = elem(doc, "video");
  video.controls = true;
  video.preload = "metadata";
  video.playsInline = true;
  video.setAttribute("webkit-playsinline", "");
  video.setAttribute("aria-label", "Allsky-Zeitraffer");
  video.hidden = true;
  const empty = elem(doc, "p", "empty", "Noch kein Zeitraffer geladen.");
  frame.append(empty, video);
  const load = elem(doc, "button", "minor", "Video laden");
  load.type = "button";
  const tools = elem(doc, "div", "video-tools");
  tools.append(load);
  const status = elem(doc, "p", "status");
  status.setAttribute("role", "status");
  const details = elem(doc, "p", "details");
  details.setAttribute("hidden", "");
  panel.append(head, options, frame, tools, status, details);
  client.layout.append(panel);
  Object.assign(client, { video, options, emptyVideo: empty, loadVideoButton: load, videoStatus: status, videoDetails: details });
  load.addEventListener("click", () => void loadClip(client));
  video.addEventListener("play", () => {
    if (!client.activeSource || client.fullObjectUrl || client.videoError) return;
    if (client.fullController) {
      video.pause();
      return;
    }
    if (client.triedFullVideo) return;
    client.triedFullVideo = true;
    void loadFullClip(client);
  });
  video.addEventListener("loadedmetadata", () => {
    if (!client.activeSource || client.videoError) return;
    client.emptyVideo.hidden = true;
    if (client.fullObjectUrl && video.getAttribute("src") === client.fullObjectUrl) {
      const localSource = client.fullObjectUrl;
      if (client.fullResumeAt > 0 && Number.isFinite(video.duration)) {
        try { video.currentTime = Math.min(client.fullResumeAt, Math.max(0, video.duration - 0.05)); }
        catch { /* Leave the native seek controls usable. */ }
      }
      client.fullResumeAt = 0;
      const resume = client.fullAutoResume && client.doc.visibilityState !== "hidden";
      client.fullAutoResume = false;
      client.videoStatus.textContent = resume ? "Komplett geladen · setze Wiedergabe fort …" : "Komplett geladen · zum Abspielen tippen.";
      if (resume) void video.play().catch(() => {
        if (!client.disposed && client.fullObjectUrl === localSource && video.paused) {
          client.videoStatus.textContent = "Komplett geladen · zum Fortsetzen tippen.";
        }
      });
    } else if (!client.fullController) client.videoStatus.textContent = "Bereit zur Wiedergabe.";
  });
  for (const [event, label] of [
    ["playing", "Zeitraffer läuft."],
    ["waiting", "Video puffert …"],
    ["stalled", "Warte auf weitere Videodaten …"],
    ["ended", "Zeitraffer beendet."],
  ]) {
    video.addEventListener(event, () => {
      if (client.activeSource && !client.videoError && !client.fullController &&
          (!client.fullObjectUrl || (event !== "waiting" && event !== "stalled"))) client.videoStatus.textContent = label;
    });
  }
  video.addEventListener("error", () => {
    if (!client.activeSource || client.disposed) return;
    if (client.fullController && !client.fullObjectUrl) return;
    const explanation = PLAY_ERRORS[video.error?.code] ?? "Zeitraffer konnte nicht geladen werden.";
    clearVideo(client);
    client.videoError = true;
    client.emptyVideo.textContent = "Keine Wiedergabe verfügbar.";
    client.videoStatus.textContent = explanation;
    client.loadVideoButton.textContent = "Erneut versuchen";
  });
}

function clearVideo(client) {
  if (!client.video) return;
  client.videoSequence += 1;
  client.pendingVideo = false;
  client.videoError = false;
  client.activeSource = null;
  client.fullController?.abort();
  client.fullController = null;
  const oldFullUrl = client.fullObjectUrl;
  client.fullObjectUrl = null;
  client.fullResumeAt = 0;
  client.fullAutoResume = false;
  client.triedFullVideo = false;
  client.metadataController?.abort();
  client.metadataController = null;
  client.videoDetails.hidden = true;
  client.videoDetails.textContent = "";
  client.video.pause();
  if (client.video.hasAttribute("src")) {
    client.video.removeAttribute("src");
    client.video.load();
  }
  if (oldFullUrl) client.view.URL.revokeObjectURL(oldFullUrl);
  client.video.hidden = true;
  client.emptyVideo.hidden = false;
  client.emptyVideo.textContent = "Noch kein Zeitraffer geladen.";
  client.loadVideoButton.disabled = !client.selected;
  client.loadVideoButton.textContent = "Video laden";
}

function selectClip(client, clip) {
  if (clip?.key === client.selected?.key) return;
  client.selected = clip;
  clearVideo(client);
  for (const button of client.options.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.kind === clip?.key));
  }
  if (clip) void loadClip(client);
  else client.videoStatus.textContent = "";
}

function updateVideos(client, config) {
  client.mediaConfig = config;
  if (config.allsky_video === true && client.splitBridge === undefined &&
      typeof client.hass.fetchWithAuth === "function") {
    if (!client.splitController) void checkSplitBridge(client);
    return;
  }
  const clips = sources(config, client.splitBridge === true && config.allsky_video === true);
  const key = JSON.stringify(clips);
  if (key === client.mediaKey) return;
  client.mediaKey = key;
  client.clips = clips;
  client.selected = null;
  clearVideo(client);
  client.options.replaceChildren();
  for (const clip of clips) {
    const button = elem(client.doc, "button", "", clip.title);
    button.type = "button";
    button.dataset.kind = clip.key;
    button.addEventListener("click", () => selectClip(client, clip));
    client.options.append(button);
  }
  client.options.hidden = clips.length === 0;
  client.loadVideoButton.hidden = clips.length === 0;
  if (!clips.length) {
    client.emptyVideo.textContent = "Kein Zeitraffer eingebunden.";
    client.videoStatus.textContent = "Skycam funktioniert auch ohne Videoquelle.";
    return;
  }
  selectClip(client, clips[0]);
}

function addProducts(client) {
  if (client.products) return;
  const panel = elem(client.doc, "section", "products");
  const head = elem(client.doc, "div", "head");
  head.append(elem(client.doc, "h2", "", "Nachtarchiv"), elem(client.doc, "span", "eyebrow", "Allsky"));
  const grid = elem(client.doc, "div", "product-grid");
  const products = [["keogram", "Keogramm"], ["startrails", "Sternspuren"]].map(([key,title]) => {
    const tile = elem(client.doc, "article", "product-tile");
    const stage = elem(client.doc, "div", "stage");
    const image = elem(client.doc, "img");
    image.alt = title;
    image.decoding = "async";
    const button = elem(client.doc, "button", "enlarge");
    button.type = "button";
    button.hidden = true;
    button.setAttribute("aria-label", title + " vergrößern");
    button.setAttribute("aria-haspopup", "dialog");
    const hint = elem(client.doc, "span", "enlarge-icon", "⤢");
    hint.setAttribute("aria-hidden", "true");
    button.append(image, hint);
    const empty = elem(client.doc, "span", "empty", "Bild wird geladen …");
    const date = elem(client.doc, "p", "details");
    date.hidden = true;
    stage.append(empty, button);
    tile.append(elem(client.doc, "h3", "", title), stage, date);
    grid.append(tile);
    const product = {key, title, button, image, empty, date};
    button.addEventListener("click", () => void openZoom(client, product));
    return product;
  });
  client.products = products;
  panel.append(head, grid);
  client.layout.append(panel);
  const start = () => {
    client.productsObserver?.disconnect();
    for (const product of products) void loadProduct(client, product);
  };
  if (typeof client.view.IntersectionObserver === "function") {
    client.productsObserver = new client.view.IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) start();
    }, {rootMargin:"180px"});
    client.productsObserver.observe(panel);
  } else start();
}

async function loadProduct(client, product) {
  const controller = new AbortController();
  product.controller = controller;
  const deadline = client.view.setTimeout(() => controller.abort(), 18_000);
  try {
    const response = await client.hass.fetchWithAuth("/api/allsky_video/" + product.key, {
      cache:"no-store", redirect:"error", signal:controller.signal,
    });
    const bytes = Number(response.headers.get("Content-Length"));
    if (!response.ok || response.headers.get("Content-Type")?.split(";")[0] !== "image/jpeg" ||
        !bytes || bytes > 16 * 1024 * 1024) throw new Error("Bild nicht verfügbar");
    const blob = await response.blob();
    if (client.disposed || controller.signal.aborted || blob.size !== bytes) return;
    product.blob = blob;
    product.url = client.view.URL.createObjectURL(blob);
    product.image.src = product.url;
    await product.image.decode();
    if (client.disposed || controller.signal.aborted) return;
    product.button.hidden = false;
    product.empty.hidden = true;
    const stamp = Date.parse(response.headers.get("Last-Modified") ?? "");
    if (Number.isFinite(stamp)) {
      product.date.textContent = "Erstellt: " + formatDate(client, stamp, true);
      product.date.hidden = false;
    }
  } catch {
    if (!client.disposed) product.empty.textContent = "Kein Nachtbild verfügbar.";
  } finally { client.view.clearTimeout(deadline); }
}

async function checkSplitBridge(client) {
  const controller = new AbortController();
  client.splitController = controller;
  client.loadVideoButton.hidden = true;
  client.videoStatus.textContent = "Zeitrafferquellen werden geprüft …";
  const timeout = client.view.setTimeout(() => controller.abort(), 3500);
  let split = false;
  try {
    const r = await client.hass.fetchWithAuth("/api/allsky_video/split", {
      cache: "no-store", redirect: "error", signal: controller.signal,
    });
    if (r.ok) {
      const features = await r.json();
      split = features?.split === true;
      if (!client.disposed && features?.products === true) addProducts(client);
    }
  } catch {
    // Older versions offer only the combined archive and Mini.
  } finally {
    client.view.clearTimeout(timeout);
    client.splitController = null;
    if (!client.disposed) {
      client.splitBridge = split;
      updateVideos(client, client.mediaConfig);
    }
  }
}

async function loadClip(client) {
  const clip = client.selected;
  if (!clip || client.disposed || client.pendingVideo) return;
  clearVideo(client);
  const ticket = client.videoSequence;
  client.pendingVideo = true;
  client.loadVideoButton.disabled = true;
  client.videoStatus.textContent = "Zeitraffer wird vorbereitet …";
  try {
    const url = await signedClip(client, clip);
    if (client.disposed || client.videoSequence !== ticket) return;
    client.activeSource = url;
    client.emptyVideo.hidden = true;
    client.video.hidden = false;
    client.video.src = url;
    // Load metadata first. The first Play starts the bounded full download.
    client.video.load();
    client.videoStatus.textContent = "Videodaten werden geladen …";
    client.loadVideoButton.textContent = "Video aktualisieren";
    if (clip.path) void readClipDate(client, clip, ticket);
  } catch {
    if (client.disposed || client.videoSequence !== ticket) return;
    client.emptyVideo.textContent = "Keine Wiedergabe verfügbar.";
    client.videoStatus.textContent = "Home Assistant konnte die Videoquelle nicht öffnen.";
    client.loadVideoButton.textContent = "Erneut versuchen";
  } finally {
    if (!client.disposed && client.videoSequence === ticket) {
      client.pendingVideo = false;
      client.loadVideoButton.disabled = false;
    }
  }
}

async function signedClip(client, clip) {
  if (clip.mediaId) {
    const item = await client.hass.callWS({
      type: "media_source/resolve_media", media_content_id: clip.mediaId, expires: 3600,
    });
    if (!/^video\//i.test(item?.mime_type ?? "")) throw new Error("Keine Videoquelle");
    return safeLocalUrl(item?.url, client.view, (path) => path.startsWith("/media/local/"));
  }
  const signed = await client.hass.callWS({ type: "auth/sign_path", path: clip.path, expires: 3600 });
  return safeLocalUrl(signed?.path, client.view, (path) => path === clip.path);
}

async function downloadVideoPart(view, fetchPart, signal, start, file, mini=false) {
  const end = file ? Math.min(file.total - 1, start + VIDEO_CHUNK_BYTES - 1) : VIDEO_CHUNK_BYTES - 1;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (signal.aborted) throw new Error("cancel");
    const part = new AbortController();
    const abort = () => part.abort();
    signal.addEventListener("abort", abort, {once: true});
    const timer = view.setTimeout(abort, 12_000);
    let reader;
    try {
      const headers = {Range: "bytes=" + start + "-" + end};
      if (file?.validator) headers["If-Range"] = file.validator;
      const response = await fetchPart({cache: "no-store", redirect: "error", signal: part.signal, headers});
      if (mini && (response.status === 401 || response.status === 403)) throw new Error("denied");
      if (response.status >= 500) throw new Error("retry");
      if (response.status === 416 && file) throw new Error("changed");
      const type = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
      if (!VIDEO_TYPES.has(type) || !response.body?.getReader) throw new Error("failure");
      const etag = response.headers.get("ETag");
      const validator = (etag && !etag.startsWith("W/") ? etag : null) || response.headers.get("Last-Modified");
      const length = Number(response.headers.get("Content-Length"));
      // Some old Media Source servers ignore Range. Only the first request can
      // fall back to their full response, and it must still be a bounded read.
      if (response.status === 200 && file) throw new Error("changed");
      if (response.status === 200 && !response.headers.has("Content-Range")) {
        if (length > MAX_FULL_VIDEO) throw new Error("limit");
      } else if (response.status !== 206) throw new Error("failure");
      let total = length;
      let expected = length;
      if (response.status === 206) {
        const range = /^bytes (\d+)-(\d+)\/(\d+)$/i.exec(response.headers.get("Content-Range") || "");
        if (!range) throw new Error("failure");
        const lo = Number(range[1]), hi = Number(range[2]);
        total = Number(range[3]);
        if (total > MAX_FULL_VIDEO) throw new Error("limit");
        if (file && (total !== file.total || validator !== file.validator || type !== file.type)) throw new Error("changed");
        if (!total || lo !== start || hi < lo || hi !== Math.min(end, total - 1)) throw new Error("failure");
        expected = hi - lo + 1;
        if (length && length !== expected) throw new Error("failure");
      }
      reader = response.body.getReader();
      const parts = [];
      let size = 0;
      for (;;) {
        if (part.signal.aborted) throw new Error("retry");
        const next = await reader.read();
        if (next.done) break;
        size += next.value.byteLength;
        if (size > MAX_FULL_VIDEO) throw new Error("limit");
        if (expected && size > expected) throw new Error("failure");
        parts.push(next.value);
      }
      if (!size || (expected && size !== expected) || part.signal.aborted) throw new Error("retry");
      return {parts, type, validator, size, total: total || size};
    } catch (error) {
      if (signal.aborted || attempt === 2 || ["failure", "limit", "changed", "denied"].includes(error?.message)) throw error;
    } finally {
      view.clearTimeout(timer);
      signal.removeEventListener("abort", abort);
      void reader?.cancel().catch(() => {});
      part.abort();
    }
  }
}

async function loadFullClip(client) {
  const clip = client.selected;
  if (!clip || client.disposed || client.fullController || client.fullObjectUrl) return;
  const { video, view } = client;
  const controller = new AbortController();
  client.fullController = controller;
  let timedOut = false;
  const timeout = view.setTimeout(() => { timedOut = true; controller.abort(); }, FULL_VIDEO_TIMEOUT);
  const current = () => !client.disposed && client.fullController === controller;
  client.videoStatus.textContent = "Zeitraffer wird komplett geladen …";
  video.pause();
  try {
    let fetchPart;
    if (clip.path && typeof client.hass?.fetchWithAuth === "function") {
      fetchPart = (init) => client.hass.fetchWithAuth(clip.path, init);
    } else {
      const url = await signedClip(client, clip);
      if (!current() || controller.signal.aborted) return;
      fetchPart = (init) => view.fetch(url, init);
    }
    const parts = [];
    let file = null;
    let size = 0;
    while (!file || size < file.total) {
      const section = await downloadVideoPart(view, fetchPart, controller.signal, size, file);
      if (!current() || controller.signal.aborted) return;
      if (!file) file = {type: section.type, validator: section.validator, total: section.total};
      if (section.size < section.total && !file.validator) throw new Error("failure");
      for (const piece of section.parts) parts.push(piece);
      size += section.size;
      if (size < file.total) client.videoStatus.textContent = "Zeitraffer wird abschnittsweise geladen · " + Math.floor(100 * size / file.total) + " %";
    }
    client.fullAutoResume = true;
    client.fullResumeAt = video.ended ? 0 : (video.currentTime || 0);
    client.fullObjectUrl = view.URL.createObjectURL(new Blob(parts, {type: file.type === "application/mp4" ? "video/mp4" : file.type}));
    client.activeSource = client.fullObjectUrl;
    client.videoError = false;
    client.emptyVideo.hidden = true;
    video.hidden = false;
    video.src = client.fullObjectUrl;
    video.load();
    client.videoStatus.textContent = "Komplett geladen · Video wird vorbereitet …";
  } catch (error) {
    if (current()) {
      client.videoStatus.textContent = timedOut ? "Der Abruf hat zu lange gedauert. Tippe auf Play, um direkt abzuspielen."
        : error?.message === "limit" ? "Der Clip ist zu groß zum Komplettladen. Tippe auf Play, um direkt abzuspielen."
        : error?.message === "changed" ? "Der Zeitraffer wurde ersetzt. Tippe auf „Video aktualisieren“."
        : "Komplettes Laden fehlgeschlagen. Tippe auf Play, um direkt abzuspielen.";
    }
  } finally {
    view.clearTimeout(timeout);
    if (current()) {
      if (timedOut && !client.fullObjectUrl)
        client.videoStatus.textContent = "Der Abruf hat zu lange gedauert. Tippe auf Play, um direkt abzuspielen.";
      client.fullController = null;
    }
    controller.abort();
  }
}

async function readClipDate(client, clip, ticket) {
  if (typeof client.hass?.fetchWithAuth !== "function") return;
  const controller = new AbortController();
  client.metadataController = controller;
  const timeout = client.view.setTimeout(() => controller.abort(), 5000);
  try {
    const response = await client.hass.fetchWithAuth(clip.path, {
      method: "HEAD", cache: "no-store", redirect: "error", signal: controller.signal,
    });
    if (client.disposed || client.videoSequence !== ticket || controller.signal.aborted || !response.ok) return;
    const stamp = Date.parse(response.headers.get("Last-Modified") ?? "");
    if (!Number.isFinite(stamp) || stamp > Date.now() + 60_000) return;
    const oldMini = clip.key === "mini" && Date.now() - stamp > 15 * 60_000;
    client.videoDetails.textContent = "Dateistand: " + formatDate(client, stamp, true)
      + (oldMini ? " · Mini-Zeitraffer möglicherweise nicht aktuell." : "");
    client.videoDetails.hidden = false;
  } catch {
    // Older versions of the existing bridge may not expose HEAD/date metadata.
  } finally {
    client.view.clearTimeout(timeout);
    if (client.metadataController === controller) client.metadataController = null;
  }
}

function dispose(client) {
  if (client.disposed) return;
  client.disposed = true;
  client.view.clearInterval(client.stillTimer);
  client.doc.removeEventListener("visibilitychange", client.resumeStill);
  client.view.removeEventListener("pageshow", client.resumeStill);
  client.view.removeEventListener("focus", client.resumeStill);
  client.stillController?.abort();
  client.mini?.stop();
  stopLensSizing(client);
  client.iris?.destroy();
  client.splitController?.abort();
  client.productsObserver?.disconnect();
  for (const product of client.products ?? []) {
    product.controller?.abort();
    if (product.url) client.view.URL.revokeObjectURL(product.url);
  }
  closeZoom(client);
  clearImage(client);
  clearVideo(client);
  client.hass = null;
  client.host.remove();
}

export function pressSkyMini(container) {
  const client=mounted.get(container);
  if(!client?.compact||client.disposed||client.stationOffline||client.host.dataset.skyStyle==="plain"||!client.lensClips?.[client.lensMode])return;
  if(!client.mini)client.mini=createMiniIrisPlayer(client.stage,client.doc,{
    fetchClip:(signal,key)=>fetchLensClip(client,client.lensClips[key],signal),
    onClock:(on,stamp,kind)=>client.iris.setReplay(on,stamp,kind),
    onProgress:value=>client.iris.setProgress(value),

    onTransport:state=>client.host.dispatchEvent(new CustomEvent("wb-mini-state",{detail:state,bubbles:true,composed:true})),
    onState:(state,afterClose)=>{
      clearClipDateFit(client);
      if(state==="returning"){stopLensSizing(client);client.iris.setPlaybackPhase(state,afterClose);return;}
      if(state==="playing")startLensSizing(client);else stopLensSizing(client,true);
      client.iris.setPlaybackPhase(state,afterClose);
      client.host.dispatchEvent(new CustomEvent("wb-mini-state",{detail:state,bubbles:true,composed:true}));
    },
  });
  skyHaptic(client.host,"medium");
  client.mini.press(client.lensMode);
}
const LENS_MODE_LABELS={mini:"Mini",day:"Tag",night:"Nacht"};
function configureLensModes(client,config){
  const available=sources(config||{},true);
  client.lensClips=Object.fromEntries(available.filter(clip=>Object.hasOwn(LENS_MODE_LABELS,clip.key)).map(clip=>[clip.key,clip]));
  const list=["mini","day","night"].filter(key=>client.lensClips[key]);
  if(!list.includes(client.lensMode)){client.mini?.stop();client.lensMode=list[0];}
  const paint=()=>{
    if(client.lensMode)client.host.dataset.lensMode=client.lensMode;
    else delete client.host.dataset.lensMode;
    const next=list.length>1?list[(list.indexOf(client.lensMode)+1)%list.length]:null;
    client.iris.setMode(LENS_MODE_LABELS[client.lensMode],LENS_MODE_LABELS[next],()=>{
      if(!next||client.disposed||client.stationOffline||client.host.dataset.skyStyle==="plain")return;
      skyHaptic(client.host,"light");
      client.lensMode=next;paint();client.mini?.switchMode(next);
    });
  };
  paint();
}
const clipDateMonths=["JAN","FEB","MRZ","APR","MAI","JUN","JUL","AUG","SEP","OKT","NOV","DEZ"];
function clipDateLcd(key, frames, timezone, now=Date.now()){
  const first=frames?.[0]?.slice(0,8), last=frames?.at(-1)?.slice(0,8);
  const parse=s=>{
    if(!/^\d{8}$/.test(s??""))return null;
    const y=+s.slice(0,4),m=+s.slice(4,6),d=+s.slice(6,8);
    const date=new Date(Date.UTC(y,m-1,d));
    return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d?{s,y,m,d,date}:null;
  };
  const a=parse(first), b=parse(last);
  if(!a||!b||a.s>b.s||key==="mini")return null;
  const full=x=>String(x.d).padStart(2,"0")+"."+String(x.m).padStart(2,"0")+".";
  const single=x=>x.d+". "+clipDateMonths[x.m-1];
  if(key==="night"){
    const value=a.s===b.s?single(a):a.y===b.y&&a.m===b.m?a.d+"\u2192"+b.d+" "+clipDateMonths[b.m-1]:full(a)+"\u2192"+full(b);
    return {label:"NACHT VOM",value};
  }
  if(key!=="day"||a.s!==b.s)return null;
  const opts={year:"numeric",month:"2-digit",day:"2-digit",timeZone:timezone||"Europe/Berlin"};
  let parts;
  try{parts=new Intl.DateTimeFormat("en-CA",opts).formatToParts(now);}
  catch{parts=new Intl.DateTimeFormat("en-CA",{...opts,timeZone:"Europe/Berlin"}).formatToParts(now);}
  const byType=Object.fromEntries(parts.map(x=>[x.type,x.value]));
  const today=parse(byType.year+byType.month+byType.day);
  const days=today?(today.date-a.date)/86400000:NaN;
  return {label:days===0?"TAG \u00b7 HEUTE":days===1?"TAG \u00b7 GESTERN":"TAG VOM",value:single(a)};
}
function showClipDateDuringLoading(client,key,section,signal){
  if(key!=="day"&&key!=="night")return;
  void readMiniClock(new Blob(section.parts),key).then(metadata=>{
    if(signal.aborted||client.disposed||client.lensMode!==key||client.stage.dataset.replayPhase!=="loading")return;
    const date=clipDateLcd(key,metadata?.frames,client.timezone);
    if(!date)return;
    const label=client.stage.querySelector(".wb-camera-iris #stamp-label");
    const value=client.stage.querySelector(".wb-camera-iris #stamp-value");
    if(!label||!value)return;
    label.textContent=date.label;
    value.textContent=date.value;
    for(const node of [label,value]){
      if(typeof node.getComputedTextLength!=="function")continue;
      let width=0;
      try{width=node.getComputedTextLength();}catch{}
      if(width>42){node.setAttribute("textLength","42");node.setAttribute("lengthAdjust","spacingAndGlyphs");}
    }
  }).catch(()=>{});
}
function clearClipDateFit(client){
  for(const node of client.stage.querySelectorAll(".wb-camera-iris :is(#stamp-label,#stamp-value)[textLength]")){
    node.removeAttribute("textLength");
    node.removeAttribute("lengthAdjust");
  }
}

// Mini is regenerated while the player can be downloading it. Always
// restart from byte zero after a temporary failure; never join generations.
function miniRetryDelay(view,signal,ms){
  return new Promise((resolve,reject)=>{
    if(signal.aborted){reject(new Error("cancelled"));return;}
    const done=()=>{signal.removeEventListener("abort",cancel);resolve();};
    const cancel=()=>{view.clearTimeout(timer);signal.removeEventListener("abort",cancel);reject(new Error("cancelled"));};
    const timer=view.setTimeout(done,ms);
    signal.addEventListener("abort",cancel,{once:true});
  });
}
// ffmpeg may publish the header and partial mdat before writing moov.
// A successful HTTP transfer alone is not proof of a playable Mini MP4.
async function completeMiniMp4(blob){
  if(blob.type!=="video/mp4")return true;
  if(blob.size<16)return false;
  const bytes=new DataView(await blob.arrayBuffer());
  let offset=0,moov=false,mdat=false;
  while(offset+8<=bytes.byteLength){
    const type=String.fromCharCode(...new Uint8Array(bytes.buffer,offset+4,4));
    let size=bytes.getUint32(offset),header=8;
    if(size===1){
      if(offset+16>bytes.byteLength)return false;
      const hi=bytes.getUint32(offset+8),lo=bytes.getUint32(offset+12);
      size=hi*4294967296+lo;header=16;
    }else if(size===0)size=bytes.byteLength-offset;
    if(!Number.isSafeInteger(size)||size<header||offset+size>bytes.byteLength)return false;
    if(type==="moov"&&size>header)moov=true;
    if(type==="mdat"&&size>header)mdat=true;
    offset+=size;
  }
  return offset===bytes.byteLength&&moov&&mdat;
}
async function fetchLensClip(client,clip,signal){
  if(clip?.key!=="mini")return fetchLensClipOnce(client,clip,signal);
  const deadline=Date.now()+45000;
  let attempt=0;
  while(!signal.aborted&&Date.now()<deadline){
    const remaining=deadline-Date.now();
    const controller=new AbortController();
    const cancel=()=>controller.abort();
    signal.addEventListener("abort",cancel,{once:true});
    const timer=client.view.setTimeout(cancel,Math.min(24000,remaining));
    try{
      const result=await fetchLensClipOnce(client,clip,controller.signal);
      if(controller.signal.aborted)throw new Error("retry");
      if(!await completeMiniMp4(result))throw new Error("incomplete-mp4");
      if(controller.signal.aborted||signal.aborted)throw new Error("cancelled");
      return result;
    }catch(error){
      if(signal.aborted||Date.now()>=deadline||["limit","denied"].includes(error?.message))throw error;
      // Preserve the loading animation and show a useful status, not an error.
      client.host.dispatchEvent(new CustomEvent("wb-mini-state",{detail:"retrying",bubbles:true,composed:true}));
      console.debug("Wetterblick: Mini wartet auf fertige MP4",++attempt);
    }finally{
      client.view.clearTimeout(timer);
      signal.removeEventListener("abort",cancel);
      controller.abort();
    }
    await miniRetryDelay(client.view,signal,Math.min(1500,Math.max(0,deadline-Date.now())));
  }
  throw new Error(signal.aborted?"cancelled":"timeout");
}
async function fetchLensClipOnce(client,clip,signal){
  if(!clip||signal.aborted)throw new Error("Clip unavailable");
  const compactLimit=clip.key==="mini"?24*1024*1024:MAX_FULL_VIDEO;
  let fetchPart;
  if(clip.path&&typeof client.hass.fetchWithAuth==="function")fetchPart=init=>client.hass.fetchWithAuth(clip.path,init);
  else{
    const url=await signedClip(client,clip);
    if(signal.aborted)throw new Error("cancelled");
    fetchPart=init=>client.view.fetch(url,init);
  }
  const parts=[];
  let file=null, size=0;
  while(!file||size<file.total){
    let section;
    try{section=await downloadVideoPart(client.view,fetchPart,signal,size,file,clip.key==="mini");}
    catch(error){
      if(!signal.aborted&&clip.key!=="mini"&&error?.message==="limit")return signedClip(client,clip);
      throw error;
    }
    if(signal.aborted)throw new Error("cancelled");
    if(section.total>compactLimit)throw new Error("limit");
    if(!file)showClipDateDuringLoading(client,clip.key,section,signal);
    if(!file)file={type:section.type,validator:section.validator,total:section.total};
    if(section.size<section.total&&!file.validator)throw new Error("Unversioned multipart clip");
    for(const piece of section.parts)parts.push(piece);
    size+=section.size;
  }
  return new Blob(parts,{type:file.type==="application/mp4"?"video/mp4":file.type});
}
export function cleanupSkyCam(container) {
  const client = mounted.get(container);
  if (client) dispose(client);
  mounted.delete(container);
}

export function configureSkyCam(container, hass, config = {}, { compact = false, style = "body", stationOffline = false } = {}) {
  if (!container?.ownerDocument) return;
  let client = mounted.get(container);
  if (client?.disposed || client?.compact !== compact || (client && !container.contains(client.host))) {
    cleanupSkyCam(container);
    client = null;
  }
  if (!client) {
    client = createClient(container, compact);
    mounted.set(container, client);
  }
  if (compact) {
    const mode = style === "plain" ? "plain" : "body";
    if (client.host.dataset.skyStyle !== mode){
      const fromPlain=client.host.dataset.skyStyle==="plain";
      client.host.dataset.skyStyle=mode;
      if(mode==="plain")client.mini?.stop();
      else if(fromPlain&&client.displayedBlob){
        // Reuse the loaded still and its timestamp, but start the exposed iris shut.
        client.iris.clear("loading");
        client.iris.show(client.displayedBlob);
      }
    }
    configureLensModes(client,config);
  }
  client.stationOffline=stationOffline===true;
  client.hass = hass;
  client.timezone = hass?.config?.time_zone;
  updateCamera(client, hass, config ?? {});
  if (!compact) updateVideos(client, config ?? {});
}

