"""Render the production panel across browser viewports with a stand-in HA session."""
from datetime import datetime, timezone
from pathlib import Path
import os
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1] / "custom_components/wetterblick/frontend"
shell = """<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{margin:0}</style><script type=module src="/panel.js"></script><wetterblick-panel></wetterblick-panel>"""
fixture = r"""(mode) => {
  const panel = document.querySelector("wetterblick-panel");
  const source={
    temperature: ["temp",4.03,"°C"],
    humidity: ["humidity",87,"%"],
    dew_point: ["dew",-0.73,"°C"],
    pressure: ["pressure",950,"hPa"],
    wind_speed: ["wind",6.48,"km/h"],
    wind_gust: ["gust",14.76,"km/h"],
    wind_direction: ["bearing",251,"°"],
    rain_today: ["rain",0,"mm"],
    illuminance: ["lux",6240,"lx"],
    uv: ["uv",0,""],
    solar_radiation: ["rad",12,"W/m²"],
  };
  const mk=(n,unit,age=0)=>({state:String(n),attributes:{unit_of_measurement:unit},
    last_updated:new Date(Date.now()-age).toISOString()});
  const config={station_name:"Wetterstation Nordhang",forecast:"weather.forecast_home",camera:"camera.skycam",allsky_video:true};
  const stamps={temperature:"sensor.temp_sample",rain_today:"sensor.rain_sample"};
  const states={"weather.forecast_home":{state:"rainy",attributes:{temperature_unit:"°C"}}};
  for(const [key,[name,val,unit]] of Object.entries(source)){
    config[key]="sensor."+name;
    states[config[key]]=mk(val,unit,key==="rain_today"?7*60*60*1000:0);
  }
  states[stamps.temperature]=mk(new Date(Date.now()-6*60000).toISOString(),"");
  states[stamps.rain_today]=mk(new Date(Date.now()-4000).toISOString(),"");
  states["sensor.uv"].state="unavailable";
  window.calls=[];
  window.hassMock = {
    user:{is_admin:true},config:{time_zone:"Etc/UTC"},connection:{connected:true},states,
    callWS:async (msg) => {
      calls.push(msg);
      if (msg.type==="wetterblick/context"){
        if(mode==="notloaded")return {loaded:false,config:null};
        if(mode==="offline")throw Error("Offline");
        if(mode==="noforecast")config.forecast=undefined;
        return {loaded:true,config,timestamps:stamps,timezone:"Europe/Berlin"};
      }
      if (msg.type==="wetterblick/forecast"){
        if(window.failForecast)throw Error("unavailable");
        const daily=[0,1,2,3,4,5].map(i=>({datetime:new Date(Date.now()+i*86400000).toISOString(),temperature:6+i,templow:-1.2,precipitation_probability:0,condition:i%2?"cloudy":"rainy"}));
        const hourly=[0,1,2,3,4,5,6].map(i=>({datetime:new Date(Date.now()+i*3600000).toISOString(),temperature:4.03+i,precipitation_probability:0,condition:"rainy"}));
        return {hourly,daily,units:{temperature_unit:"°C"}};
      }
      if (msg.type==="history/history_during_period"){
        if (window.failHistory)throw Error("Recorder unavailable");
        if (window.noHistory)return {};
        if (window.slowHistory)await new Promise(r=>setTimeout(r,window.slowHistory));
        const start=Date.parse(msg.start_time)/1000,end=Date.parse(msg.end_time)/1000;
        const chosen=msg.entity_ids[0], bearing=chosen==="sensor.bearing";
        const a=bearing?350:+states[chosen]?.state;
        return {[chosen]:[
          {s:String(Number.isFinite(a)?a:0),lu:start+60},
          {state:String(bearing?10:Number.isFinite(a)?a+1:1),last_updated:new Date((start+3600)*1000).toISOString()},
          {s:"unavailable",lu:start+3900},
          {s:String(bearing?32:Number.isFinite(a)?a+3:3),lu:end-600},
          {s:String(bearing?320:Number.isFinite(a)?a+4:4),lu:end-120},
        ]};
      }
      throw Error("Unexpected call: "+JSON.stringify(msg));
    },
    callService: (...args) => { throw Error("No service writes expected"); },
  };
  panel.hass=window.hassMock;
  window.replaceValue=(e,v,t)=>{
    hassMock.states[e]=mk(v,hassMock.states[e].attributes.unit_of_measurement,0);
    if(t)hassMock.states[stamps.temperature]=mk(new Date(Date.now()).toISOString(),"");
    panel.hass={...hassMock,states:{...hassMock.states}};
  };
}"""
sky_stub = r"""export function configureSkyCam(container,hass,config,opts){
  if(container.querySelector('.sky-stub'))return;
  const text=document.createElement('span');
  text.className='sky-stub';
  text.textContent=opts.compact?'Test-Vorschaubild':'Test: Livebild und Zeitraffer';
  container.append(text);
}
export function cleanupSkyCam(container){window.skyRemoved=(window.skyRemoved||0)+1;container.replaceChildren();}"""

origin = "http://wetterblick.test/"
screens = os.environ.get("WETTERBLICK_SCREENSHOTS")
def supply(route):
    path = route.request.url.removeprefix(origin)
    if not path:
        return route.fulfill(body=shell,content_type="text/html; charset=utf-8")
    if path == "skymedia.js":
        return route.fulfill(body=sky_stub,content_type="application/javascript; charset=utf-8")
    if path in {"panel.js","theme.js","chart.js","weather-scene.js","wind-scene.js"}:
        return route.fulfill(path=root/path,content_type="application/javascript; charset=utf-8")
    return route.abort()

def init(page,mode="normal"):
    page.route(origin+"**",supply)
    page.clock.set_fixed_time(datetime(2026,12,11,12,23,0,tzinfo=timezone.utc))
    page.goto(origin)
    page.evaluate("customElements.whenDefined('wetterblick-panel').then(()=>true)")
    page.evaluate(fixture,mode)
    return page.locator("wetterblick-panel")

def picture(page,name):
    if screens:
        out=Path(screens);out.mkdir(parents=True,exist_ok=True)
        page.screenshot(path=str(out/name),full_page=True)

keys = ["Außentemperatur","Luftfeuchte","Taupunkt","Luftdruck","Wind","Windböen","Windrichtung","Regen heute","Helligkeit","UV-Index","Solarstrahlung"]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),
                               args=["--no-sandbox","--disable-gpu"])
    for width in (375,1280):
        page=browser.new_page(viewport={"width":width,"height":920},device_scale_factor=1,has_touch=width==375)
        errors=[];page.on("pageerror",lambda e: errors.append(str(e)))
        panel=init(page)
        expect(panel.get_by_role("heading",name="Wetterstation Nordhang")).to_be_visible()
        expect(panel.get_by_role("button",name="Regen heute: Verlauf öffnen")).to_contain_text("0 mm")
        expect(panel.get_by_role("button",name="Regen heute: Verlauf öffnen")).to_have_attribute("data-quality","ok")
        expect(panel.get_by_role("button",name="Außentemperatur: Verlauf öffnen")).to_have_attribute("data-quality","stale")
        expect(panel.get_by_role("button",name="UV-Index: Verlauf öffnen")).to_contain_text("Kein Messwert")
        expect(panel.get_by_text("Test-Vorschaubild",exact=True)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert panel.locator(".metric").count()==len(keys)
        tile = panel.get_by_role("button",name="Außentemperatur: Verlauf öffnen")
        tile.focus()
        page.evaluate("""() => {window.originalTile=document.querySelector('wetterblick-panel').shadowRoot.querySelector('[data-metric="temperature"]');replaceValue('sensor.temp',7,true)}""")
        expect(tile).to_contain_text("7 °C")
        expect(tile).to_be_focused()
        assert page.evaluate("""document.querySelector('wetterblick-panel').shadowRoot.querySelector('[data-metric="temperature"]')===window.originalTile""")
        picture(page,f"uebersicht-{width}.png")

        for label in keys:
            panel.get_by_role("button",name=label+": Verlauf öffnen").click()
            expect(panel.get_by_role("heading",name=label,exact=True)).to_be_visible()
            expect(panel.get_by_role("button",name="24 Stunden",exact=True)).to_have_attribute("aria-pressed","true")
            expect(panel.locator("#history-chart")).to_be_visible()
            if label == "Windrichtung":
                assert panel.locator(".hist-line").count()==4, "Windrichtung muss am Nordübergang getrennt werden."
                expect(panel.locator("#history-stats")).not_to_contain_text("Höchstwert")
                picture(page,f"wind-{width}.png")
            if label == "Außentemperatur":
                panel.get_by_role("button",name="7 Tage",exact=True).click()
                expect(panel.get_by_role("button",name="7 Tage",exact=True)).to_have_attribute("aria-pressed","true")
                expect(panel.locator("#history-chart")).to_be_visible()
                assert panel.locator(".hist-line").count()==2, "Unverfügbare Messwerte sind Lücken"
                panel.locator("#history-chart").focus()
                panel.locator("#history-chart").press("ArrowLeft")
                expect(panel.locator(".chart-probe")).to_contain_text("°C")
                picture(page,f"verlauf-{width}.png")
            panel.locator(".back").click()
        queried=page.evaluate("calls.filter(c=>c.type==='history/history_during_period')")
        assert queried and all(len(c["entity_ids"])==1 and c["no_attributes"] and c["minimal_response"] for c in queried), queried
        assert any((datetime.fromisoformat(c["end_time"])-datetime.fromisoformat(c["start_time"])).days==7 for c in queried)

        panel.get_by_role("button",name="Vorhersage",exact=True).click()
        expect(panel.get_by_role("heading",name="Lokale Vorhersage")).to_be_visible()
        expect(panel.get_by_text("4 °C",exact=True)).to_be_visible()
        expect(panel.locator(".forecast-rain").first).to_have_text("0 %")
        expect(panel.locator(".daily-row").first).to_contain_text("−1,2 °C" if False else "-1,2 °C")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        picture(page,f"vorhersage-{width}.png")

        panel.get_by_role("button",name="Archiv",exact=True).click()
        expect(panel.get_by_role("heading",name="Messwertarchiv")).to_be_visible()
        panel.get_by_label("Messgröße").select_option("pressure")
        panel.get_by_label("Datum",exact=True).fill("2026-03-29")
        expect(panel.locator("#history-chart")).to_be_visible()
        archive=page.evaluate("calls.filter(c=>c.type==='history/history_during_period').at(-1)")
        assert archive["entity_ids"]==["sensor.pressure"], archive
        assert archive["start_time"]=="2026-03-28T23:00:00.000Z" and archive["end_time"]=="2026-03-29T22:00:00.000Z", archive
        panel.get_by_role("button",name="7 Tage bis Datum",exact=True).click()
        expect(panel.locator("#history-chart")).to_be_visible()
        archive=page.evaluate("calls.filter(c=>c.type==='history/history_during_period').at(-1)")
        assert archive["start_time"]=="2026-03-22T23:00:00.000Z",archive
        picture(page,f"archiv-{width}.png")

        page.evaluate("window.failHistory=true")
        panel.get_by_label("Datum",exact=True).fill("2026-03-20")
        expect(panel.locator("#history-message")).to_contain_text("gerade nicht verfügbar")
        page.evaluate("window.failHistory=false;window.noHistory=true")
        panel.get_by_role("button",name="Erneut versuchen",exact=True).click()
        expect(panel.locator("#history-message")).to_contain_text("Keine aufgezeichneten Messwerte")
        expect(panel.locator("#history-chart")).to_be_hidden()

        panel.get_by_role("button",name="Übersicht",exact=True).click()
        panel.get_by_role("button",name="Skycam und Zeitraffer öffnen").press("Enter")
        expect(panel.get_by_role("heading",name="Allsky",exact=True)).to_be_visible()
        expect(panel.get_by_text("Test: Livebild und Zeitraffer",exact=True)).to_be_visible()
        assert page.evaluate("skyRemoved>0")
        assert page.evaluate("calls.filter(c=>c.type==='wetterblick/context').length") == 1
        assert not errors, errors
    for mode in ("noforecast","notloaded","offline"):
        page = browser.new_page(viewport={"width":375,"height":820})
        panel=init(page,mode)
        if mode=="noforecast":
            expect(panel.get_by_role("heading",name="Vorhersage vor Ort")).to_have_count(0)
            expect(panel.get_by_role("heading",name="Skycam")).to_be_visible()
            panel.get_by_role("button",name="Vorhersage",exact=True).click()
            expect(panel.get_by_text("Noch keine Wetterquelle eingerichtet.",exact=False).first).to_be_visible()
            assert not page.evaluate("calls.some(c=>c.type==='wetterblick/forecast')")
        elif mode=="notloaded":
            expect(panel.get_by_text("Die Wetterstation ist noch nicht eingerichtet.")).to_be_visible()
        else:
            expect(panel.get_by_text("Wetterblick konnte nicht geladen werden.",exact=False)).to_be_visible()
    print("Wetterblick: 375/1280 px, 11 Karten, 24h/7d, verlustarmes Recorder-Archiv, DST 23h, Wind-Nordübergang, Forecast, No-data und Sky-Einstieg: PASS")
