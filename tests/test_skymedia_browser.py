"""Exercise the actual Skycam module against an authenticated, range-capable fixture."""
from __future__ import annotations

import base64
import os
from pathlib import Path
import re
import subprocess
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import urllib.parse as urls

from playwright.sync_api import expect, sync_playwright

HERE = Path(__file__).resolve().parent
BROWSER = Path(os.environ.get(
    "WETTERBLICK_CHROMIUM",
    str(HERE.parent / "allsky-core-lab-v2/tooling/chrome-headless-shell-linux64/chrome-headless-shell"),
))
MOCK_IMAGE = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAIAAAUAAen63NgAAAAASUVORK5CYII="
)
OLD_DATE = "Tue, 01 Dec 2026 20:18:00 GMT"
HTML = r'''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Wetterblick – Allsky-Test</title><style>body{margin:0;padding:12px;background:#10212c;font:16px system-ui} [data-test]{max-width:1000px;margin:auto}</style>
<div id="sky" data-test></div>
<script type="module">
import {configureSkyCam, cleanupSkyCam} from "./skymedia.js";
const container = document.getElementById("sky");
window.wsCalls = [];
window.fakeConfig = {camera:"camera.skycam",allsky_video:true};
window.hass = {
  config:{time_zone:"Europe/Berlin"},
  states:{"camera.skycam": {state:"idle"}},
  async fetchWithAuth(path, options) {
    return fetch(path, {...options, headers: {...options?.headers, Authorization:"Bearer TEST"}});
  },
  async callWS(request) {
    wsCalls.push({...request});
    if (window.errorMode === "sign") throw new Error("signed request unavailable");
    if (window.errorMode === "cross-origin") return {path:"//example.invalid/media?authSig=TEST"};
    if (window.errorMode === "unsigned") return {path:request.path};
    if (window.errorMode === "wait") await new Promise((resolve) => window.finishSigning=resolve);
    if (request.type === "auth/sign_path") {
      const url = new URL(request.path, location.origin);
      url.searchParams.set("authSig","TEST");
      return {path:url.pathname+url.search};
    }
    if (request.type === "media_source/resolve_media") {
      return {url:"/media/local/test.mp4?authSig=TEST",mime_type:"video/mp4"};
    }
    throw new Error("Unexpected websocket command");
  },
};
window.mount = (compact=false) => configureSkyCam(container, hass, fakeConfig, {compact});
window.unmount = () => cleanupSkyCam(container);
window.fixtureReady = true;
mount();
</script>'''


def fixture_video() -> bytes:
    return subprocess.check_output(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=s=160x96:r=12",
         "-t", "1.5", "-pix_fmt", "yuv420p", "-vcodec", "libx264", "-threads", "1", "-f", "mp4",
         "-movflags", "empty_moov+frag_keyframe+default_base_moof", "pipe:1"],
        timeout=15,
    )


def main() -> None:
    script = (HERE.parent / "custom_components/wetterblick/frontend/skymedia.js").read_bytes()
    source_video = fixture_video()
    assert len(source_video) > 1024
    requests: list[tuple[str, str, str | None, int]] = []
    camera_fails = threading.Event()
    serving_time = threading.Event()

    class TestServer(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def do_GET(self):
            self.serve()

        def do_HEAD(self):
            self.serve()

        def serve(self):
            url = urls.urlsplit(self.path)
            path = url.path
            authorized = self.headers.get("Authorization") == "Bearer TEST" or (
                urls.parse_qs(url.query).get("authSig") == ["TEST"]
            )
            range_value = self.headers.get("Range")
            extra = {}
            status = 200
            if path == "/":
                payload, kind = HTML.encode(), "text/html; charset=utf-8"
            elif path == "/skymedia.js":
                payload, kind = script, "application/javascript; charset=utf-8"
            elif path == "/api/camera_proxy/camera.skycam" and authorized and not camera_fails.is_set():
                payload, kind = MOCK_IMAGE, "image/png"
            elif path in ("/api/allsky_video/daily", "/api/allsky_video/mini", "/media/local/test.mp4") and authorized:
                payload, kind = source_video, "video/mp4"
                extra = {"Accept-Ranges": "bytes", "Last-Modified": OLD_DATE}
                if range_value:
                    match = re.fullmatch(r"bytes=(\d+)-(\d*)", range_value)
                    if match is None or int(match[1]) >= len(source_video):
                        status, payload = 416, b""
                    else:
                        a = int(match[1])
                        b = min(len(source_video) - 1, int(match[2]) if match[2] else len(source_video) - 1)
                        if b < a:
                            status, payload = 416, b""
                        else:
                            status, payload = 206, source_video[a : b + 1]
                            extra["Content-Range"] = f"bytes {a}-{b}/{len(source_video)}"
            else:
                status, payload, kind = (503 if authorized and path.startswith("/api/camera_proxy/") else 404), b"", "text/plain"
            requests.append((self.command, path, range_value, status))
            self.send_response(status)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-store")
            for key, value in extra.items():
                self.send_header(key, value)
            self.end_headers()
            if self.command != "HEAD":
                try:
                    self.wfile.write(payload)
                except (BrokenPipeError, ConnectionResetError):
                    pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), TestServer)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=str(BROWSER), args=["--no-sandbox", "--disable-gpu"])
            mobile = browser.new_page(viewport={"width": 375, "height": 812}, is_mobile=True, has_touch=True)
            errors = []
            mobile.on("pageerror", lambda error: errors.append(str(error)))
            mobile.goto(f"http://127.0.0.1:{server.server_port}/")
            mobile.wait_for_function("window.fixtureReady === true")
            camera = mobile.get_by_role("img", name="Aktuelles Allsky-Kamerabild")
            expect(camera).to_be_visible(timeout=5000)
            expect(mobile.get_by_text("Zuletzt abgerufen um", exact=False)).to_be_visible()
            assert mobile.evaluate("document.documentElement.scrollWidth <= innerWidth")
            count = len([r for r in requests if r[1].startswith("/api/camera_proxy")])
            mobile.evaluate("for (let i=0; i<20; i++) mount();")
            assert len([r for r in requests if r[1].startswith("/api/camera_proxy")]) == count
            assert mobile.evaluate("wsCalls.length") == 0
            assert not any(r[1].startswith("/api/allsky_video") for r in requests)

            # A failed refresh must label (but not silently replace) the previous frame.
            camera_fails.set()
            source = camera.get_attribute("src")
            mobile.get_by_role("button", name="Kamerabild aktualisieren").click()
            expect(mobile.get_by_text("Letzter Abruf fehlgeschlagen.", exact=False)).to_be_visible()
            expect(camera).to_have_attribute("src", source)
            camera_fails.clear()

            expect(mobile.get_by_role("button", name="Letzte Aufzeichnung")).to_have_attribute("aria-pressed", "true")
            expect(mobile.get_by_role("button", name="Mini-Zeitraffer")).to_be_visible()
            mobile.get_by_role("button", name="Video laden").click()
            expect(mobile.get_by_role("status")).to_have_text("Bereit zur Wiedergabe.", timeout=8000)
            video = mobile.locator("video")
            expect(video).to_be_visible()
            expect(video).to_have_attribute("playsinline", "")
            assert video.evaluate("(v) => v.controls && v.paused && !v.autoplay && v.preload === 'metadata'")
            assert any(r[0] == "GET" and r[1] == "/api/allsky_video/daily" and r[2] and r[3] == 206 for r in requests)
            video.evaluate("(v) => v.play()")
            mobile.wait_for_function("""() => document.querySelector('#sky > div').shadowRoot.querySelector('video').currentTime > .15""")

            # Switching to the existing mini item tears down the old native player source.
            mobile.get_by_role("button", name="Mini-Zeitraffer").click()
            expect(video).not_to_have_attribute("src", re.compile(".+"))
            mobile.get_by_role("button", name="Video laden").click()
            expect(mobile.get_by_role("status")).to_have_text("Bereit zur Wiedergabe.", timeout=8000)
            expect(mobile.get_by_text("möglicherweise nicht aktuell.", exact=False)).to_be_visible()
            assert any(r[0] == "GET" and r[1] == "/api/allsky_video/mini" and r[2] and r[3] == 206 for r in requests)

            # An off-origin result or an unsigned URL must never reach the native element.
            mobile.evaluate("errorMode='cross-origin'")
            mobile.get_by_role("button", name="Video aktualisieren").click()
            expect(mobile.get_by_role("status")).to_have_text("Home Assistant konnte die Videoquelle nicht öffnen.")
            expect(video).not_to_have_attribute("src", re.compile(".+"))
            mobile.evaluate("errorMode='unsigned'")
            mobile.get_by_role("button", name="Erneut versuchen").click()
            expect(mobile.get_by_role("status")).to_have_text("Home Assistant konnte die Videoquelle nicht öffnen.")
            expect(video).not_to_have_attribute("src", re.compile(".+"))

            # A pending signing reply cannot remount a video after requested teardown.
            mobile.evaluate("errorMode='wait'")
            mobile.get_by_role("button", name="Erneut versuchen").click()
            mobile.wait_for_function("typeof window.finishSigning === 'function'")
            mobile.evaluate("unmount(); finishSigning();")
            expect(mobile.locator("#sky > *")).to_have_count(0)
            expect(video).to_have_count(0)
            assert not errors, errors

            desktop = browser.new_page(viewport={"width": 1200, "height": 860})
            desktop.goto(f"http://127.0.0.1:{server.server_port}/")
            desktop.wait_for_function("window.fixtureReady === true")
            desktop.evaluate("hass.states['camera.skycam']={state:'unavailable'}; fakeConfig.allsky_video=false; mount();")
            expect(desktop.get_by_text("Kamera ist in Home Assistant nicht verfügbar.")).to_be_visible()
            expect(desktop.get_by_text("Kein Zeitraffer eingebunden.")).to_be_visible()
            expect(desktop.get_by_role("button", name="Video laden")).to_be_hidden()
            desktop.evaluate("""() => {
              delete hass.fetchWithAuth;
              hass.states['camera.skycam']={state:'idle'};
              mount(true);
            }""")
            expect(desktop.get_by_role("img", name="Aktuelles Allsky-Kamerabild")).to_be_visible()
            expect(desktop.get_by_role("heading", name="Zeitraffer")).to_have_count(0)
            assert desktop.evaluate("wsCalls.at(-1).path.startsWith('/api/camera_proxy/camera.skycam?')")
            desktop.evaluate("""() => {
              fakeConfig.allsky_media_day='media-source://media_source/local/test.mp4';
              fakeConfig.allsky_media_night='media-source://media_source/local/test.mp4';
              mount();
            }""")
            expect(desktop.get_by_role("button", name="Tag", exact=True)).to_be_visible()
            expect(desktop.get_by_role("button", name="Nacht", exact=True)).to_have_count(0)
            desktop.get_by_role("button", name="Video laden").click()
            expect(desktop.get_by_role("status")).to_have_text("Bereit zur Wiedergabe.", timeout=8000)
            assert any(r[1] == "/media/local/test.mp4" and r[2] and r[3] == 206 for r in requests)
            desktop.evaluate("unmount()")
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
    print("Skycam desktop + 375px: authenticated still, retry, stable mount, native MP4 video + HTTP 206 Range, stale Mini date, media-source, teardown and unsafe URL rejection: PASS")


if __name__ == "__main__":
    main()

