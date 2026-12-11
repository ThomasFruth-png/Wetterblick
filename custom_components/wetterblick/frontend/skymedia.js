// Read-only Allsky media for the authenticated Wetterblick HA panel.
const mounted = new WeakMap();
const STILL_MS = 35_000;
const CAMERA_ID = /^camera\.[a-z0-9_]+$/;
const IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/avif"]);
const CLIPS = [
  ["daily", "Letzte Aufzeichnung", "allsky_media_daily"],
  ["mini", "Mini-Zeitraffer", "allsky_media_mini"],
  ["day", "Tag", "allsky_media_day"],
  ["night", "Nacht", "allsky_media_night"],
];
const BRIDGE = { daily: "/api/allsky_video/daily", mini: "/api/allsky_video/mini" };
const INACTIVE_STATES = new Set(["off", "unavailable", "unknown"]);
const PLAY_ERRORS = {
  2: "Die Verbindung zum Zeitraffer wurde unterbrochen.",
  3: "Dieses Gerät konnte das Video nicht dekodieren.",
  4: "Der Zeitraffer ist über Home Assistant nicht verfügbar.",
};
const CSS = [
  ":host{display:block;min-width:0;color:var(--primary-text-color,#e4f0f3);font:inherit}",
  "[hidden]{display:none!important}",
  ".layout{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:16px;align-items:start}",
  "section{min-width:0;box-sizing:border-box;border:1px solid var(--divider-color,#2b434f);border-radius:18px;padding:14px;background:var(--card-background-color,#142631)}",
  ".compact section{padding:0;border:0;background:transparent;border-radius:12px}",
  ".head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin:0 0 10px}",
  "h2{font-size:clamp(16px,2.4vw,20px);margin:0} .eyebrow{font-size:10px;font-weight:800;letter-spacing:.13em;text-transform:uppercase;color:#76c2dd}",
  ".stage{position:relative;display:grid;place-items:center;min-width:0;overflow:hidden;background:radial-gradient(ellipse at 50% 25%,#152a3a,#070f19 74%);border-radius:12px;aspect-ratio:16/10}",
  ".compact .stage{aspect-ratio:auto;height:clamp(118px,15vw,138px)}",
  "img,video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}",
  ".empty{padding:12px;text-align:center;color:#a6bbc9;font-size:13px;font-weight:500;line-height:1.45}",
  ".status,.details{min-height:1.35em;margin:8px 0 0;color:var(--secondary-text-color,#aac2d0);font-size:12px;line-height:1.45;font-weight:500;overflow-wrap:anywhere}",
  ".minor{margin-top:10px}.tools{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0}",
  "button{font:inherit;font-size:13px;font-weight:650;padding:7px 12px;min-height:42px;border-radius:8px;border:1px solid #416070;color:inherit;background:#203744;cursor:pointer;text-align:center}",
  "button:focus-visible{outline:2px solid #8cdfec;outline-offset:3px} button:hover{border-color:#78c7de}",
  "button[aria-pressed=true]{color:#e6f9ff;border-color:#76c9df;background:#254e5d} button[disabled]{opacity:.55;cursor:default}",
  ".minor{background:transparent}.compact .status{font-size:11px;margin:6px 2px 0}",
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

function sources(config) {
  const used = new Set();
  return CLIPS.flatMap(([key, title, cfgKey]) => {
    const mediaId = safeMediaId(config[cfgKey]);
    if (mediaId && !used.has(mediaId)) {
      used.add(mediaId);
      return [{ key, title, mediaId }];
    }
    const path = config.allsky_video === true ? BRIDGE[key] : null;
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
  head.append(elem(doc, "h2", "", "Himmelskamera"), elem(doc, "span", "eyebrow", "Allsky"));
  if (!compact) still.append(head);
  const stage = elem(doc, "div", "stage");
  const emptyImage = elem(doc, "p", "empty", "Kamerabild noch nicht verfügbar.");
  const image = elem(doc, "img");
  image.alt = "Aktuelles Allsky-Kamerabild";
  image.decoding = "async";
  image.hidden = true;
  stage.append(emptyImage, image);
  const stillStatus = elem(doc, "p", "status");
  const refreshStill = elem(doc, "button", "minor", "Kamerabild aktualisieren");
  refreshStill.type = "button";
  still.append(stage, stillStatus);
  if (!compact) still.append(refreshStill);
  layout.append(still);
  shell.append(css, layout);
  container.replaceChildren(host);
  const client = {
    host, doc, view: doc.defaultView, compact, layout, image, emptyImage, stillStatus, refreshStill,
    stillController: null, stillTimer: null, stillKey: null, cameraReady: false, imageBlob: null,
    disposed: false, clips: [], selected: null, mediaKey: null, videoSequence: 0,
    videoError: false, pendingVideo: false, activeSource: null, metadataController: null,
  };
  if (!compact) buildVideo(client);
  refreshStill.addEventListener("click", () => void refreshFrame(client, true));
  image.addEventListener("load", () => {
    if (client.disposed || !client.imageBlob || image.getAttribute("src") !== client.imageBlob) return;
    image.hidden = false;
    emptyImage.hidden = true;
    stillStatus.textContent = "Zuletzt abgerufen um " + formatDate(client, Date.now());
  });
  image.addEventListener("error", () => {
    if (!client.disposed && client.imageBlob) {
      clearImage(client);
      reportCameraError(client);
    }
  });
  client.stillTimer = client.view.setInterval(() => {
    if (!client.host.isConnected) {
      dispose(client);
      return;
    }
    if (!client.host.getClientRects().length || doc.visibilityState === "hidden") return;
    void refreshFrame(client, false);
  }, STILL_MS);
  return client;
}

function clearImage(client) {
  const old = client.imageBlob;
  client.imageBlob = null;
  client.image.hidden = true;
  client.image.removeAttribute("src");
  if (old) client.view.URL.revokeObjectURL(old);
}

function reportCameraError(client) {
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
  const ready = Boolean(state && typeof state.state === "string" && !INACTIVE_STATES.has(state.state));
  const key = (camera ?? "") + "|" + String(ready);
  if (key === client.stillKey) return;
  client.stillKey = key;
  client.camera = camera;
  client.cameraReady = ready;
  client.stillController?.abort();
  client.stillController = null;
  clearImage(client);
  client.emptyImage.hidden = false;
  client.emptyImage.textContent = !camera ? "Keine Kamera ausgewählt."
    : !ready ? "Kamera ist in Home Assistant nicht verfügbar." : "Kamerabild wird geladen …";
  client.stillStatus.textContent = camera && !ready ? "Quelle ohne aktuellen Kamerazustand." : "";
  client.refreshStill.disabled = !ready;
  if (ready) void refreshFrame(client, false);
}

async function refreshFrame(client, interactive) {
  if (client.disposed || !client.cameraReady || client.stillController) return;
  if (!interactive && client.doc.visibilityState === "hidden") return;
  const size = client.compact ? 560 : 1100;
  const base = "/api/camera_proxy/" + encodeURIComponent(client.camera);
  const request = base + "?width=" + size + "&height=" + size;
  const controller = new AbortController();
  client.stillController = controller;
  client.refreshStill.disabled = true;
  const timeout = client.view.setTimeout(() => controller.abort(), 12_000);
  const init = { cache: "no-store", signal: controller.signal, redirect: "error" };
  try {
    let response;
    const hass = client.hass;
    if (typeof hass?.fetchWithAuth === "function") {
      response = await hass.fetchWithAuth(request, init);
    } else {
      const result = await hass.callWS({ type: "auth/sign_path", path: request, expires: 45 });
      if (client.disposed || client.stillController !== controller || controller.signal.aborted) return;
      const path = safeLocalUrl(result?.path, client.view, (name) => name === base);
      const url = new URL(path, client.view.location.origin);
      url.searchParams.set("width", size);
      url.searchParams.set("height", size);
      response = await client.view.fetch(url.pathname + url.search, init);
    }
    if (client.disposed || client.stillController !== controller || controller.signal.aborted) return;
    const type = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
    if (!response.ok || !IMAGE_TYPES.has(type) || Number(response.headers.get("Content-Length")) > 8_000_000) {
      throw new Error("Kein Kamerabild");
    }
    const blob = await response.blob();
    if (client.disposed || client.stillController !== controller || controller.signal.aborted) return;
    if (!blob.size || blob.size > 8_000_000) throw new Error("Bildgröße ungültig");
    const old = client.imageBlob;
    const next = client.view.URL.createObjectURL(blob);
    client.imageBlob = next;
    client.image.src = next;
    if (old) client.view.URL.revokeObjectURL(old);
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
  const status = elem(doc, "p", "status");
  status.setAttribute("role", "status");
  const details = elem(doc, "p", "details");
  details.setAttribute("hidden", "");
  panel.append(head, options, frame, load, status, details);
  client.layout.append(panel);
  Object.assign(client, { video, options, emptyVideo: empty, loadVideoButton: load, videoStatus: status, videoDetails: details });
  load.addEventListener("click", () => void loadClip(client));
  video.addEventListener("loadedmetadata", () => {
    if (!client.activeSource || client.videoError) return;
    client.emptyVideo.hidden = true;
    client.videoStatus.textContent = "Bereit zur Wiedergabe.";
  });
  for (const [event, label] of [
    ["playing", "Zeitraffer läuft."],
    ["waiting", "Video puffert …"],
    ["stalled", "Warte auf weitere Videodaten …"],
    ["ended", "Zeitraffer beendet."],
  ]) {
    video.addEventListener(event, () => {
      if (client.activeSource && !client.videoError) client.videoStatus.textContent = label;
    });
  }
  video.addEventListener("error", () => {
    if (!client.activeSource || client.disposed) return;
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
  client.metadataController?.abort();
  client.metadataController = null;
  client.videoDetails.hidden = true;
  client.videoDetails.textContent = "";
  client.video.pause();
  if (client.video.hasAttribute("src")) {
    client.video.removeAttribute("src");
    client.video.load();
  }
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
  client.videoStatus.textContent = clip ? "Wähle „Video laden“, um die Wiedergabe vorzubereiten." : "";
}

function updateVideos(client, config) {
  const clips = sources(config);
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
    client.videoStatus.textContent = "Die Himmelskamera funktioniert auch ohne Videoquelle.";
    return;
  }
  selectClip(client, clips[0]);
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
    let url;
    if (clip.mediaId) {
      const item = await client.hass.callWS({
        type: "media_source/resolve_media", media_content_id: clip.mediaId, expires: 3600,
      });
      if (!/^video\//i.test(item?.mime_type ?? "")) throw new Error("Keine Videoquelle");
      url = safeLocalUrl(item?.url, client.view, (path) => path.startsWith("/media/local/"));
    } else {
      const signed = await client.hass.callWS({ type: "auth/sign_path", path: clip.path, expires: 3600 });
      url = safeLocalUrl(signed?.path, client.view, (path) => path === clip.path);
    }
    if (client.disposed || client.videoSequence !== ticket) return;
    client.activeSource = url;
    client.emptyVideo.hidden = true;
    client.video.hidden = false;
    client.video.src = url;
    // The browser makes normal Range requests to HA. We intentionally do not fetch/mirror
    // the whole file into a blob or autoplay after the asynchronous signing step.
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
  client.stillController?.abort();
  clearImage(client);
  clearVideo(client);
  client.hass = null;
  client.host.remove();
}

export function cleanupSkyCam(container) {
  const client = mounted.get(container);
  if (client) dispose(client);
  mounted.delete(container);
}

export function configureSkyCam(container, hass, config = {}, { compact = false } = {}) {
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
  client.hass = hass;
  client.timezone = hass?.config?.time_zone;
  updateCamera(client, hass, config ?? {});
  if (!compact) updateVideos(client, config ?? {});
}

