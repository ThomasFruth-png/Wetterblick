"""Smoke-test all production JS modules loaded together with HA fixture responses."""
import io
import os
import subprocess
import tempfile
from pathlib import Path
from datetime import datetime, timezone
from PIL import Image, ImageDraw
from random import Random
from playwright.sync_api import sync_playwright, expect
from test_skymedia_browser import fixture_video

root=Path(__file__).resolve().parents[1]
src=root/'custom_components/wetterblick/frontend'
base='http://wetterblick-demo.test'
assets='/wetterblick-assets/0.2.0/'
now=datetime(2026,12,11,12,23,tzinfo=timezone.utc)
png=Image.new("RGB",(800,475),"#090e1b")
draw=ImageDraw.Draw(png)
for radius in range(209,0,-1):
    p=1-radius/209
    draw.ellipse((400-radius,237-radius,400+radius,237+radius),fill=(int(13+11*p),int(22+24*p),int(43+37*p)))
rng=Random(27)
for _ in range(225):
    a,b=rng.uniform(-1,1),rng.uniform(-1,1)
    if a*a+b*b>1: continue
    x,y=400+a*208,237+b*208
    radius=rng.choices([.7,1,1.8],[.8,.17,.03])[0]
    shade=rng.randrange(100,235)
    draw.ellipse((x-radius,y-radius,x+radius,y+radius),fill=(shade,shade,min(255,shade+25)))
draw.text((15,447),"Beispielbild",fill="#a7bacd")
buf=io.BytesIO();png.save(buf,format="PNG")
sky_png=buf.getvalue()
clip=fixture_video()
def serve(route):
    from urllib.parse import urlsplit
    path=urlsplit(route.request.url).path
    if path=='/':
        return route.fulfill(body='<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}</style><script type=module src="'+assets+'panel.js"></script><wetterblick-panel></wetterblick-panel>',content_type='text/html')
    if path.startswith(assets) and path.removeprefix(assets) in ('panel.js','chart.js','theme.js','skymedia.js','weather-scene.js','wind-scene.js'):
        return route.fulfill(path=src/path.removeprefix(assets),content_type='application/javascript')
    if path=='/api/camera_proxy/camera.demo' and route.request.headers.get('authorization')=='Bearer FIXTURE':
        return route.fulfill(body=sky_png,content_type='image/png')
    if path=='/api/allsky_video/daily' and 'authSig=FIXTURE' in route.request.url:
        return route.fulfill(body=clip if route.request.method!='HEAD' else b'',headers={'Accept-Ranges':'bytes','Content-Type':'video/mp4','Last-Modified':'Fri, 11 Dec 2026 06:36:43 GMT'})
    if path=='/media/local/allsky/latest.mp4' and 'authSig=FIXTURE' in route.request.url:
        return route.fulfill(body=clip,content_type='video/mp4')
    return route.fulfill(status=404,body="")
fixture=r"""() => {
  const panel=document.querySelector("wetterblick-panel"), at=new Date(Date.now()-8000).toISOString();
  const vals={temperature:[3.8,"°C"],humidity:[74,"%"],dew_point:[-.4,"°C"],pressure:[1012,"hPa"],wind_speed:[9.5,"km/h"],wind_gust:[18.1,"km/h"],wind_direction:[306,"°"],rain_today:[2.4,"mm"],illuminance:[5820,"lx"],uv:[0,""]};
  const config={station_name:"Wetterstation Nordhang",camera:"camera.demo",forecast:"weather.demo",allsky_video:true,
    allsky_media_daily:"media-source://media_source/local/allsky/latest.mp4"};
  const states={"camera.demo":{state:"idle"},"weather.demo":{state:"cloudy",attributes:{temperature_unit:"°C",precipitation_unit:"mm"}}};
  const timestamps={};
  for(const [key,[value,unit]] of Object.entries(vals)){
    config[key]='sensor.'+key;
    timestamps[key]='sensor.'+key+'_time';
    states[config[key]]={state:String(value),attributes:{unit_of_measurement:unit},last_updated:at};
    states[timestamps[key]]={state:at,attributes:{}};
  }
  window.fixtureCalls=[];
  panel.hass={user:{is_admin:true},config:{time_zone:"Europe/Berlin"},connection:{connected:true},states,
    async callWS(m) {
      fixtureCalls.push(m);
      if(m.type==="wetterblick/context")return {loaded:true,config,timestamps,timezone:"Europe/Berlin"};
      if(m.type==="wetterblick/forecast"){
        const pack=(daily)=>Array.from({length:6},(_,i)=>({datetime:new Date(Date.now()+i*(daily?86400000:3600000)).toISOString(),temperature:3+i*.3,templow:-1.2+i*.2,condition:i%2?"cloudy":"rainy",precipitation_probability:30+i*3,precipitation:.2}));
        return {daily:pack(true),hourly:pack(false),units:{temperature_unit:"°C",precipitation_unit:"mm"}};
      }
      if(m.type==="history/history_during_period"){
        const k=m.entity_ids[0],start=Date.parse(m.start_time)/1000,end=Date.parse(m.end_time)/1000;
        return {[k]:Array.from({length:61},(_,i)=>({s:String(Math.round((2+3*Math.sin(i/9)+.6*Math.cos(i*.8))*10)/10),lu:start+(end-start)*i/61}))};
      }
      if(m.type==="auth/sign_path")return {path:m.path+"?authSig=FIXTURE"};
      if(m.type==="media_source/resolve_media")return {url:"/media/local/allsky/latest.mp4?authSig=FIXTURE",mime_type:"video/mp4"};
      throw Error("Unexpected read");
    },
    fetchWithAuth:(url,opts)=>fetch(url,{...opts,headers:{...(opts?.headers||{}),Authorization:"Bearer FIXTURE"}}),
    callService:()=>{throw Error("Read-only panel wrote to HA");}
  };
  window.setFixtureWeather=(code)=>{
    const h=panel.hass;
    const updated={...h.states["weather.demo"],state:code};
    panel.hass={...h,states:{...h.states,"weather.demo":updated}};
  };
  window.setFixtureWind=(speed,direction)=>{
    const h=panel.hass, at=new Date(Date.now()-1000).toISOString();
    const states={...h.states};
    for (const [key,value] of [["wind_speed",speed],["wind_direction",direction]]){
      states[config[key]]={...states[config[key]],state:String(value),last_updated:at};
      states[timestamps[key]]={state:at,attributes:{}};
    }
    panel.hass={...h,states};
  };
}"""

def check_weather(page,panel):
    scene=panel.locator('#weather-scene')
    toggle=panel.get_by_role('button',name='Wetteranimation',exact=True)
    modes={
        "sunny":"sun","partlycloudy":"sun clouds","cloudy":"clouds","clear-night":"stars",
        "fog":"fog","rainy":"clouds rain","pouring":"clouds downpour","snowy":"clouds snow",
        "snowy-rainy":"clouds rain snow","hail":"clouds hail","lightning":"clouds storm",
        "lightning-rainy":"clouds storm downpour","windy":"wind","windy-variant":"clouds wind","exceptional":"haze",
    }
    initial=panel.locator('.hero').bounding_box()
    assert scene.evaluate("n=>getComputedStyle(n).pointerEvents==='none'")
    floor=panel.locator('.duo').bounding_box()
    sky=scene.bounding_box()
    assert sky["y"]<=initial["y"] and sky["y"]+sky["height"]>=floor["y"]+floor["height"],sky
    for code,layers in modes.items():
        page.evaluate("setFixtureWeather",code)
        expect(scene).to_have_attribute("data-condition",code)
        expect(scene).to_have_attribute("data-layers",layers)
        assert scene.evaluate("n=>n.getAnimations({subtree:true}).some(a=>a.playState==='running')"),code
        assert panel.locator('.hero').bounding_box()==initial,(code,initial)
        if code=="fog":
            durations=scene.evaluate("n=>n.getAnimations({subtree:true}).map(a=>a.effect.getTiming().duration)")
            assert sorted(durations)==[18000,27000],durations
        if code=="snowy":
            expect(scene.locator(".wx-snowfall")).to_be_visible()
            expect(scene.locator(".wx-flake-fall svg")).to_have_count(26)
            assert scene.locator(".wx-flake-fall").evaluate_all(
                "ns=>new Set(ns.map(n=>n.style.getPropertyValue('--fall'))).size")>18
            assert scene.evaluate("n=>n.getAnimations({subtree:true}).some(a=>a.animationName==='wx-crystal-flutter')")
        if code=="windy":
            assert scene.locator(".wx-windflow").count()==3
            assert scene.evaluate("n=>n.getAnimations({subtree:true}).filter(a=>a.animationName==='wx-wetterblick-gust').length")==3
    page.evaluate("setFixtureWeather","cloudy")
    page.evaluate("([s,d])=>setFixtureWind(s,d)",[36,85])
    expect(scene).to_have_attribute("data-layers","clouds wind")
    expect(scene).to_have_attribute("data-wind-flow","west")
    expect(scene.locator(".wx-windflow").first).to_have_css("animation-direction","reverse")
    page.evaluate("([s,d])=>setFixtureWind(s,d)",[35,251])
    expect(scene).to_have_attribute("data-wind-flow","east")
    page.evaluate("([s,d])=>setFixtureWind(s,d)",[6.48,251])
    expect(scene).to_have_attribute("data-layers","clouds")
    page.evaluate("setFixtureWeather","rainy")
    toggle.click()
    expect(toggle).to_have_attribute("aria-pressed","false")
    expect(scene).to_have_attribute("data-motion","off")
    assert scene.evaluate("n=>n.getAnimations({subtree:true}).every(a=>a.playState==='paused')")
    panel.get_by_role('button',name='Archiv',exact=True).click()
    expect(scene).to_have_attribute("data-layers","")
    panel.get_by_role('button',name='Übersicht',exact=True).click()
    expect(scene).to_have_attribute("data-motion","off")
    panel.get_by_role('button',name='Wetteranimation',exact=True).click()
    expect(scene).to_have_attribute("data-motion","on")
    page.emulate_media(reduced_motion="reduce")
    assert scene.evaluate("n=>n.getAnimations({subtree:true}).length")==0
    expect(toggle).to_be_hidden()
    page.emulate_media(reduced_motion="no-preference")
    for unknown in ("unavailable","unknown","<b>invalid</b>"):
        page.evaluate("setFixtureWeather",unknown)
        expect(scene).to_have_attribute("data-layers","")
        expect(toggle).to_be_hidden()
    page.evaluate("setFixtureWeather","cloudy")

def render_reel(page,panel,dest):
    examples=[
        ("snowy","Schneefall",56),
        ("snowy-rainy","Schneeregen",32),
        ("windy-variant","Windböen",48),
    ]
    page.set_viewport_size({'width':1120,'height':850})
    page.evaluate("""() => {
      const el=document.createElement("aside");
      el.id="fixture-caption";
      el.style.cssText="position:fixed;top:51px;right:36px;font:650 13px system-ui;color:#b1d9e3;z-index:5;background:#122231;padding:7px 12px;border-radius:20px;letter-spacing:.02em";
      document.body.append(el);
    }""")
    fps=16
    with tempfile.TemporaryDirectory(prefix="wetterblick-reel-") as work:
        i=0
        for code,title,frames in examples:
            page.evaluate("setFixtureWeather",code)
            page.evaluate("text=>document.getElementById('fixture-caption').textContent='Beispiel · '+text",title)
            scene=panel.locator('#weather-scene')
            for frame in range(frames):
                scene.evaluate("(n,t)=>n.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t})",float(frame)*1000/fps+1900)
                page.screenshot(path=str(Path(work)/f'{i:04d}.png'),clip={'x':0,'y':0,'width':1120,'height':834})
                i+=1
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-framerate",str(fps),"-i",f"{work}/%04d.png",
                        "-c:v","libx264","-crf","20","-threads","2","-pix_fmt","yuv420p","-movflags","+faststart",str(dest)],check=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-gpu'])
    out=root/'previews';out.mkdir(exist_ok=True)
    for width in (410,1280):
        page=browser.new_page(viewport={'width':width,'height':910},device_scale_factor=1,has_touch=width==410)
        errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
        page.route(base+'/**',serve)
        page.clock.set_fixed_time(now)
        page.goto(base+'/')
        page.evaluate("customElements.whenDefined('wetterblick-panel').then(()=>true)")
        page.evaluate(fixture)
        panel=page.locator('wetterblick-panel')
        expect(panel.get_by_role('heading',name='Wetterstation Nordhang')).to_be_visible()
        expect(panel.get_by_role('img',name='Aktuelles Allsky-Kamerabild')).to_be_visible()
        expect(panel.locator('.summary-day')).to_have_count(3)
        check_weather(page,panel)
        if width==1280:
            for viewport,expected in [(320,[2,2,2,2,2]),(410,[2,2,2,2,2]),(655,[3,3,2,2]),(730,[4,3,3]),(930,[4,3,3]),(1280,[5,5])]:
                page.set_viewport_size({'width':viewport,'height':910})
                layout=panel.locator('.grid').evaluate("""grid=>{
                  const rows=[],bounds=grid.getBoundingClientRect();
                  for(const node of grid.children){
                    const r=node.getBoundingClientRect(), last=rows.at(-1);
                    if(!last||Math.abs(r.top-last.top)>1)rows.push({top:r.top,count:1,right:r.right});
                    else {last.count++;last.right=r.right;}
                  }
                  return {counts:rows.map(r=>r.count),gaps:rows.map(r=>bounds.right-r.right)};
                }""")
                assert layout["counts"]==expected,(viewport,layout)
                assert all(abs(n)<1 for n in layout["gaps"]),(viewport,layout)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), viewport
            heights=panel.locator('.duo .card').evaluate_all("n=>n.map(e=>e.getBoundingClientRect().height)")
            assert abs(heights[0]-heights[1])<24,heights
            assert panel.locator('.hero').bounding_box()['height']<=168
        page.screenshot(path=str(out/f'Wetterblick-Uebersicht-{width}.png'),full_page=True)
        panel.get_by_role('button',name='Außentemperatur: Verlauf öffnen').click()
        expect(panel.locator('#history-chart')).to_be_visible()
        panel.get_by_role('button',name='7 Tage').click()
        expect(panel.locator('#history-chart')).to_be_visible()
        page.screenshot(path=str(out/f'Wetterblick-Verlauf-{width}.png'),full_page=True)
        panel.locator('[data-nav="allsky"].tab').click()
        expect(panel.get_by_role('img',name='Aktuelles Allsky-Kamerabild')).to_be_visible()
        expect(panel.get_by_text('Letzte Aufzeichnung',exact=False).first).to_be_visible()
        expect(panel.get_by_text('Mini-Zeitraffer',exact=False).first).to_be_visible()
        page.screenshot(path=str(out/f'Wetterblick-Allsky-{width}.png'),full_page=True)
        panel.get_by_role('button',name='Video laden',exact=True).click()
        expect(panel.locator('video')).to_have_attribute('src','/media/local/allsky/latest.mp4?authSig=FIXTURE')
        assert page.evaluate("fixtureCalls.some(x=>x.type==='media_source/resolve_media'&&x.media_content_id==='media-source://media_source/local/allsky/latest.mp4')")
        assert not errors,errors
        if width==1280 and os.environ.get("WETTERBLICK_WEATHER_REEL"):
            panel.get_by_role('button',name='Übersicht',exact=True).click()
            render_reel(page,panel,out/'Wetterblick-Schnee-und-Wind.mp4')
    browser.close()
print("PASS: Assembled desktop/mobile integration frontend, actual Sky module, chart, navigation and camera fetch")
