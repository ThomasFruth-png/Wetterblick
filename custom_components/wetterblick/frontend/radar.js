/* Wetterblick: BKG basemap, RainViewer precipitation and city model values. */
const TILE="https://sgx.geodatenzentrum.de/wmts_topplus_open/tile/1.0.0/web_grau/default/WEBMERCATOR";
const MODEL="https://api.open-meteo.com/v1/forecast";
const RAINVIEWER="https://api.rainviewer.com/public/weather-maps.json";
const RAINVIEWER_TILES="https://tilecache.rainviewer.com";
const STEP=300000;
const RETRY=[15_000,45_000,90_000,120_000];
// Keep decoded source images across visits to the Forecast tab, not on disk.
const imageCaches=new WeakMap();
const radarTileCaches=new WeakMap();
const MODE={
  weather:["Wetter","RainViewer-Niederschlag und modellierte Temperaturen. Der türkise Punkt ist deine Station."],
  rain:["Niederschlag","Farbflächen zeigen Radarechos. Der Radarfilm zeigt die Entwicklung über 30 Minuten."],
  temp:["Temperatur","Aktuelle Modellwerte in °C für die beschrifteten Orte, keine Stationsmessungen."],
  wind:["Wind","Modellwerte in km/h. Der Pfeil zeigt, wohin der Wind weht."],
};
const TOWNS=[
  ["Regensburg",49.019,12.097],["Nürnberg",49.453,11.077],["Amberg",49.444,11.858],
  ["Ingolstadt",48.766,11.426],["Neumarkt",49.280,11.461],["München",48.137,11.575],
  ["Bayreuth",49.945,11.572],["Bamberg",49.893,10.887],["Augsburg",48.366,10.899],
  ["Landshut",48.544,12.150],["Parsberg",49.160,11.719],["Hof",50.317,11.918],
  ["Straubing",48.877,12.575],["Cham",49.225,12.656],["Weiden",49.677,12.156],
  ["Passau",48.574,13.462],["Würzburg",49.794,9.931],["Ansbach",49.300,10.572],
  ["Stuttgart",48.775,9.182],["Frankfurt",50.110,8.682],["Dresden",51.052,13.738],
  ["Leipzig",51.339,12.374],["Erfurt",50.978,11.031],["Berlin",52.520,13.405],
  ["Hannover",52.376,9.739],["Hamburg",53.551,9.993],["Köln",50.939,6.957],
  ["Rosenheim",47.856,12.128],["Pilsen",49.738,13.374],["Salzburg",47.801,13.044],
];
const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
const world=z=>256*2**z;
const snap=n=>Math.round(n*10)/10;
export function project(lat,lon,z){
  const n=world(z);
  return [(lon+180)*n/360,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*n/2];
}
export function unproject(x,y,z){
  const n=world(z);
  return [Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI,x*360/n-180];
}
function station(c){
  const {latitude:lat,longitude:lon}=c??{};
  return Number.isFinite(lat)&&Number.isFinite(lon)&&lat>=38&&lat<=65&&lon>=-15&&lon<=35?[lat,lon]:null;
}
function makeImage(doc,alt=""){
  const img=doc.createElement("img");img.alt=alt;img.draggable=false;img.decoding="async";
  img.referrerPolicy="no-referrer";return img;
}
function imageReady(img,url,signal){
  return new Promise((resolve,reject)=>{
    const clear=()=>{img.onload=img.onerror=null;signal.removeEventListener("abort",abort);};
    const abort=()=>{clear();img.removeAttribute("src");reject(new Error("Bildabruf abgebrochen"));};
    if(signal.aborted){abort();return;}
    img.onload=()=>{clear();resolve(img);};
    img.onerror=()=>{clear();reject(new Error("Bild nicht verfügbar"));};
    signal.addEventListener("abort",abort,{once:true});img.src=url;
  });
}
function coverage(box,v){
  const s=2**(v.z-box.z);
  const w=Math.min(v.left+v.w,(box.x+box.w)*s)-Math.max(v.left,box.x*s);
  const h=Math.min(v.top+v.h,(box.y+box.h)*s)-Math.max(v.top,box.y*s);
  return Math.max(w,0)*Math.max(h,0)/(v.w*v.h);
}
function canvasCopy(doc,img,w=img.width,h=img.height){
  const copy=doc.createElement("canvas");
  copy.width=w;copy.height=h;copy.getContext("2d").drawImage(img,0,0,w,h);
  return copy;
}
function recent(entry,now=Date.now()){
  return now-entry.stamp<=45*60_000;
}
let rvTimeline=null,rvCheckedAt=0,rvRetryAt=0,rvPending=null;
function rainViewerTimeline(view){
  const age=Date.now()-rvCheckedAt;
  if(rvTimeline&&age>=0&&age<180_000&&Date.now()-rvTimeline.at(-1).stamp<=20*60_000)return Promise.resolve(rvTimeline);
  if(rvPending)return rvPending;
  if(Date.now()<rvRetryAt)return Promise.reject(new Error("RainViewer vorübergehend nicht verfügbar"));
  const c=new AbortController(),timeout=view.setTimeout(()=>c.abort(),4500);
  rvPending=view.fetch(RAINVIEWER,{credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:c.signal})
    .then(async response=>{
      if(!response.ok)throw new Error("RainViewer nicht erreichbar");
      const {host,radar}=await response.json(),now=Date.now();
      if(host!==RAINVIEWER_TILES||!Array.isArray(radar?.past)||radar.past.length>30)throw new Error("RainViewer Antwort ungültig");
      const valid=radar.past.filter(f=>Number.isSafeInteger(f?.time)&&f.time*1000>=now-125*60_000&&
        f.time*1000<=now+3*60_000&&typeof f.path==="string"&&/^\/v2\/radar\/[A-Za-z0-9_-]{1,48}$/.test(f.path))
        .map(f=>({stamp:f.time*1000,path:f.path})).sort((a,b)=>a.stamp-b.stamp);
      if(!valid.length||now-valid.at(-1).stamp>20*60_000)throw new Error("RainViewer-Daten zu alt");
      rvTimeline=valid;rvCheckedAt=now;rvRetryAt=0;return valid;
    }).catch(error=>{rvRetryAt=Date.now()+12_000;throw error;})
    .finally(()=>{view.clearTimeout(timeout);rvPending=null;});
  return rvPending;
}
function tilesCover(box){
  let z=Math.min(7,box.z),s,startX,startY,endX,endY;
  do{
    s=2**(box.z-z);
    startX=Math.floor(box.x/(256*s));startY=Math.floor(box.y/(256*s));
    endX=Math.ceil((box.x+box.w)/(256*s));endY=Math.ceil((box.y+box.h)/(256*s));
    if((endX-startX)*(endY-startY)<=15||z<=2)break;
    z--;
  }while(true);
  const cells=[];
  for(let y=startY;y<endY;y++)for(let x=startX;x<endX;x++){
    if(x>=0&&y>=0&&x<2**z&&y<2**z)cells.push({x,y,z,s});
  }
  return cells;
}
async function rainViewerLayer(doc,view,box,stamp,signal,frames){
  const c=new AbortController(),abort=()=>c.abort();
  if(signal.aborted)throw new Error("Abgebrochen");
  signal.addEventListener("abort",abort,{once:true});
  const timeout=view.setTimeout(abort,6500);
  try{
    const timeline=stamp!==null&&rvTimeline?.some(f=>f.stamp===stamp)?rvTimeline:await rainViewerTimeline(view);
    const next=stamp===null?timeline.at(-1):timeline.find(f=>f.stamp===stamp);
    if(c.signal.aborted||!next)throw new Error("RainViewer-Bild nicht verfügbar");
    const key=`${next.path}:${box.z}:${box.x}:${box.y}:${box.w}:${box.h}:${stamp===null?"live":"film"}`;
    const cached=frames.get(key);
    if(cached)return cached;
    const cells=tilesCover(box);
    if(!cells.length)throw new Error("RainViewer-Karte außerhalb des Ausschnitts");
    const tiles=radarTileCaches.get(doc)??new Map();
    radarTileCaches.set(doc,tiles);
    const images=await Promise.all(cells.map(async cell=>{
      const {x,y,z}=cell,url=`${RAINVIEWER_TILES}${next.path}/256/${z}/${x}/${y}/2/1_1.png`;
      if(tiles.has(url))return tiles.get(url);
      const img=await imageReady(makeImage(doc),url,c.signal);
      if(img.naturalWidth!==256||img.naturalHeight!==256)throw new Error("RainViewer-Kachel ungültig");
      tiles.set(url,img);
      while(tiles.size>56)tiles.delete(tiles.keys().next().value);
      return img;
    }));
    if(c.signal.aborted)throw new Error("Abgebrochen");
    const canvas=doc.createElement("canvas"),ratio=Math.min(1,768/box.w,512/box.h);
    canvas.width=Math.round(box.w*ratio);canvas.height=Math.round(box.h*ratio);
    const sx=canvas.width/box.w,sy=canvas.height/box.h,ctx=canvas.getContext("2d");
    for(let i=0;i<images.length;i++){
      const {x,y,s}=cells[i],size=256*s;
      const x0=Math.round((x*size-box.x)*sx),x1=Math.round(((x+1)*size-box.x)*sx);
      const y0=Math.round((y*size-box.y)*sy),y1=Math.round(((y+1)*size-box.y)*sy);
      ctx.drawImage(images[i],x0,y0,x1-x0,y1-y0);
    }
    const entry={img:canvas,box,stamp:next.stamp,film:stamp!==null};
    frames.set(key,entry);
    while(frames.size>22)frames.delete(frames.keys().next().value);
    return entry;
  }finally{view.clearTimeout(timeout);signal.removeEventListener("abort",abort);c.abort();}
}
const fixedModelQuery=new URLSearchParams({latitude:TOWNS.map(a=>a[1]).join(","),
  longitude:TOWNS.map(a=>a[2]).join(","),current:"temperature_2m,wind_speed_10m,wind_direction_10m",timezone:"UTC"});
const modelLife=12*60_000;
let modelData=null, modelAt=0, modelPromise=null;
function modelValues(view){
  if(modelData&&Date.now()-modelAt<modelLife)return Promise.resolve(modelData);
  if(modelPromise)return modelPromise;
  const controller=new AbortController(), max=view.setTimeout(()=>controller.abort(),11000);
  modelPromise=view.fetch(MODEL+"?"+fixedModelQuery,{credentials:"omit",referrerPolicy:"no-referrer",signal:controller.signal})
    .then(async r=>{
      if(!r.ok)throw new Error("Keine Modellwerte");
      const list=await r.json();
      if(!Array.isArray(list)||list.length!==TOWNS.length)throw new Error("Unvollständige Modellwerte");
      modelData=TOWNS.map((_,i)=>list.find((item,j)=>(item.location_id??j)===i)?.current??{});
      modelAt=Date.now();return modelData;
    }).finally(()=>{view.clearTimeout(max);modelPromise=null;});
  return modelPromise;
}

export function mountRadar(host,config){
  const doc=host.ownerDocument, view=doc.defaultView;
  host.innerHTML=`
    <div class="radar-controls" role="group" aria-label="Kartenebenen">
      ${Object.entries(MODE).map(([id,[label]])=>`<button type="button" class="radar-layer" data-layer="${id}" aria-pressed="${id==="weather"}">${label}</button>`).join("")}
    </div>
    <div class="radar-frame" tabindex="0" role="region" aria-label="Wetterkarte, Pfeiltasten zum Verschieben">
      <div class="radar-plane"><div class="radar-base" aria-hidden="true"></div><div class="radar-data" aria-hidden="true"></div><div class="radar-labels"></div></div>
      <div class="radar-zoom" role="group" aria-label="Karte steuern">
        <button type="button" data-zoom="1" aria-label="Karte vergrößern">+</button>
        <button type="button" data-zoom="-1" aria-label="Karte verkleinern">−</button>
        <button type="button" class="radar-home" aria-label="Zur Wetterstation" title="Zur Wetterstation">⌖</button>
      </div>
      <span class="radar-loading" role="status">Wetterdaten werden geladen …</span>
    </div>
    <div class="radar-timeline" role="group" aria-label="Radarfilm und Bildzeit">
      <div class="radar-timeline-head">
        <div class="radar-clock-block">
          <span>Radarbild · Ortszeit</span><time class="radar-clock">–:–</time>
        </div>
        <div class="radar-timeline-actions">
          <button type="button" class="radar-film" aria-pressed="false" disabled>Radarfilm</button>
          <button type="button" class="radar-latest" title="Zum neuesten Radarbild" disabled>Aktuell</button>
        </div>
      </div>
      <input class="radar-scrubber" type="range" min="0" max="0" value="0" step="1" aria-label="Uhrzeit im Radarfilm" disabled>
      <div class="radar-timeline-scale" aria-hidden="true"><span>–:–</span><span>–:–</span></div>
      <div class="radar-time" role="status" aria-live="off">Radardaten werden geladen …</div>
    </div>
    <div class="radar-toolbar">
      <label>Ausschnitt <select aria-label="Kartenausschnitt">
        <option value="near">Umgebung</option><option value="region" selected>Region</option><option value="country">Deutschland</option>
      </select></label>
    </div>
    <p class="radar-explanation"></p>
    <p class="quiet radar-byline" style="margin-top:5px">Radardaten: <a href="https://www.rainviewer.com/" target="_blank" rel="noopener noreferrer">RainViewer</a></p>
    <details class="radar-legend"><summary>Karteninfos</summary>
      <p>Die Uhrzeit bezeichnet den Radarbildstand. Beim Reinzoomen bleibt die Auflösung der Radardaten gleich.</p>
      <p>Türkiser Punkt: deine Wetterstation. Karte ziehen oder mit den Pfeiltasten verschieben.</p>
      <p>TopPlusOpen: © BKG (2026), dl-de/by-2-0. Datenquellen: sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_topplusopen.pdf</p>
      <p>Ortswerte: Open-Meteo (CC BY 4.0).</p>
    </details>`;
  const get=selector=>host.querySelector(selector);
  const frame=get(".radar-frame"),plane=get(".radar-plane"),base=get(".radar-base"),data=get(".radar-data"),labels=get(".radar-labels");
  const select=get("select"),film=get(".radar-film"),latest=get(".radar-latest"),timeline=get(".radar-timeline");
  const clock=get(".radar-clock"),scrubber=get(".radar-scrubber"),[firstTick,lastTick]=host.querySelectorAll(".radar-timeline-scale span");
  const output=get(".radar-time"),status=get(".radar-loading"),info=get(".radar-explanation");
  const exact=station(config), home=(exact??[51,10]).map(snap);
  let center=[...home],zoom=7,mode="weather",disposed=false,scope="region";
  let weatherController=null,generation=0,resizeRaf=0,debounce=0,refreshAt=0,refresh=0,failures=0,filmRun=0,filmTimer=0,playing=false;
  let stamps=[],selectedStamp=null,seekTimer=0;
  let readings=modelData, modelFailed=false;
  const tiles=new Map(),pointers=new Map();
  let shown=null;
  const frames=imageCaches.get(doc)??new Map();
  imageCaches.set(doc,frames);
  let gesture=null;
  const time=new Intl.DateTimeFormat("de-DE",{hour:"2-digit",minute:"2-digit",timeZone:config?.time_zone});
  const watchText=(s)=>{status.textContent=s;status.hidden=!s;};
  function syncTimeline(stamp,message){
    if(stamp==null){clock.textContent="–:–";clock.removeAttribute("datetime");}
    else{clock.textContent=time.format(stamp);clock.dateTime=new Date(stamp).toISOString();}
    const last=Math.max(0,stamps.length-1),index=stamps.indexOf(stamp);
    scrubber.max=String(last);scrubber.value=String(index<0?last:index);
    scrubber.style.setProperty("--radar-progress",(last?Number(scrubber.value)/last*100:0)+"%");
    scrubber.setAttribute("aria-valuetext",stamp==null?"Kein Radarbild":time.format(stamp)+" Uhr");
    scrubber.disabled=last===0;film.disabled=last===0;latest.disabled=selectedStamp===null&&!playing;
    firstTick.textContent=stamps.length?time.format(stamps[0]):"–:–";
    lastTick.textContent=stamps.length?time.format(stamps.at(-1)):"–:–";
    output.textContent=message;
  }
  function viewport(){
    const w=frame.clientWidth,h=frame.clientHeight,[x,y]=project(...center,zoom);
    return {w,h,left:x-w/2,top:y-h/2,z:zoom};
  }
  function place(node,x,y,w,h,v){
    node.style.transform=`translate3d(${x-v.left}px,${y-v.top}px,0)`;
    if(w!=null){node.style.width=w+"px";node.style.height=h+"px";}
  }
  function placeLayer(img,box,v){
    const scale=2**(v.z-box.z);
    place(img,box.x*scale,box.y*scale,box.w*scale,box.h*scale,v);
  }
  function unshow(){
    shown?.img.remove();shown=null;
  }
  function show(entry,v=viewport()){
    if(shown?.entry===entry){placeLayer(shown.img,entry.box,v);return;}
    const img=canvasCopy(doc,entry.img);
    img.className="radar-overlay radar-echo";
    img.dataset.provider="rainviewer";
    img.dataset.stamp=String(entry.stamp);
    unshow();data.append(img);
    shown={...entry,img,entry};
    placeLayer(img,entry.box,v);
  }
  function lastFrame(v){
    const now=Date.now();
    return [...frames.values()].filter(e=>!e.film&&recent(e,now)&&coverage(e.box,v)>=.4)
      .sort((a,b)=>Math.round(coverage(b.box,v)*12)-Math.round(coverage(a.box,v)*12)||
        b.stamp-a.stamp||Math.abs(v.z-a.box.z)-Math.abs(v.z-b.box.z))[0];
  }
  function alignRadar(v){
    if(!shown)return;
    if(!radarSelected()||coverage(shown.box,v)<.12)unshow();
    else placeLayer(shown.img,shown.box,v);
  }
  function paintMap(){
    if(disposed)return;
    const v=viewport(), active=new Set(), n=2**zoom;
    frame.dataset.zoom=String(zoom);
    if(v.w<4||v.h<4)return;
    for(let y=Math.floor(v.top/256);y<=Math.floor((v.top+v.h)/256);y++){
      for(let x=Math.floor(v.left/256);x<=Math.floor((v.left+v.w)/256);x++){
        if(x<0||y<0||x>=n||y>=n)continue;
        const key=`${zoom}/${y}/${x}`;active.add(key);
        let img=tiles.get(key);
        if(!img){img=makeImage(doc);img.className="radar-tile";img.src=TILE+"/"+key+".png";tiles.set(key,img);base.append(img);}
        place(img,x*256,y*256,256,256,v);
      }
    }
    for(const [key,img] of tiles)if(!active.has(key)){img.remove();tiles.delete(key);}
    alignRadar(v);
    paintLabels(v);
  }
  function paintLabels(v=viewport()){
    const points=[];
    labels.replaceChildren();
    const label=(lat,lon,title,value,angle=null,pin=false)=>{
      const [x,y]=project(lat,lon,zoom), sx=x-v.left,sy=y-v.top;
      if(sx<32||sy<31||sx>v.w-42||sy>v.h-30||
        (!pin&&points.some(([px,py])=>Math.abs(px-sx)<(mode==="weather"?74:94)&&Math.abs(py-sy)<(mode==="weather"?39:51))))return;
      points.push([sx,sy]);
      const el=doc.createElement("div");el.className=pin?"radar-station":"radar-place";
      el.style.left=sx+"px";el.style.top=sy+"px";
      if(pin){el.setAttribute("role","img");el.setAttribute("aria-label","Deine Wetterstation");el.title=title;}
      else{
        const num=doc.createElement("strong");
        if(angle!==null){const arrow=doc.createElement("b");arrow.textContent="↑";arrow.style.transform=`rotate(${angle}deg)`;num.append(arrow);}
        num.append(doc.createTextNode(value));el.append(num);
        const name=doc.createElement("small");name.textContent=title;el.append(name);
      }
      labels.append(el);
    };
    if(exact)label(...exact,"Deine Wetterstation","",null,true);
    if(!["weather","temp","wind"].includes(mode)||!readings)return;
    TOWNS.forEach(([name,lat,lon],i)=>{
      const r=readings[i];
      if(mode==="wind"&&Number.isFinite(r?.wind_speed_10m)){
        const angle=Number.isFinite(r.wind_direction_10m)?(r.wind_direction_10m+180)%360:null;
        label(lat,lon,name,Math.round(r.wind_speed_10m)+" km/h",angle);
      }else if(mode!=="wind"&&Number.isFinite(r?.temperature_2m))
        label(lat,lon,name,Math.round(r.temperature_2m)+"°");
    });
  }
  function choose(key){
    mode=key;
    timeline.hidden=!radarSelected();
    for(const b of host.querySelectorAll("[data-layer]"))b.setAttribute("aria-pressed",String(key===b.dataset.layer));
    info.textContent=MODE[key][1];
    paintLabels();
  }
  function dataBox(v){
    const block=128;
    const x=Math.floor(v.left/block)*block, y=Math.floor(v.top/block)*block;
    return {x,y,w:Math.ceil((v.left+v.w-x)/block)*block,h:Math.ceil((v.top+v.h-y)/block)*block,z:zoom};
  }
  function radarSelected(){return mode==="weather"||mode==="rain";}
  function schedule(ms){
    view.clearTimeout(refresh);
    refreshAt=Date.now()+ms;
    if(selectedStamp===null&&!playing)refresh=view.setTimeout(resume,ms);
  }
  const shownTime=()=>shown?" · angezeigt: "+time.format(shown.stamp)+" Uhr":"";
  function offerRetained(v){
    if(shown&&!shown.film&&recent(shown)&&coverage(shown.box,v)>=.8)return;
    const cached=lastFrame(v);
    if(cached)show(cached,v);
    else if(shown&&(shown.film||!recent(shown)))unshow();
  }
  async function draw(stamp=null){
    if(disposed||doc.hidden)return false;
    const v=viewport();if(v.w<4||v.h<4)return false;
    const seq=++generation,box=dataBox(v);
    weatherController?.abort();view.clearTimeout(refresh);
    const c=new AbortController();weatherController=c;
    alignRadar(v);
    if(stamp===null&&["weather","temp","wind"].includes(mode)){
      modelValues(view).then(values=>{
        if(!disposed){readings=values;modelFailed=false;paintLabels();if(!radarSelected())watchText("");}
      }).catch(()=>{modelFailed=true;if(!disposed&&!radarSelected()&&!readings)watchText("Modellwerte gerade nicht verfügbar.");});
    }
    if(!radarSelected()){
      watchText(readings?"":modelFailed?"Modellwerte gerade nicht verfügbar.":"Modellwerte werden geladen …");
      weatherController=null;schedule(readings?STEP:45_000);return true;
    }
    if(stamp===null){
      offerRetained(v);
      if(!shown)stamps=[];
      syncTimeline(shown?.stamp,shown?"Letzter Radarstand · aktualisiert …":"Radardaten werden geladen …");
      watchText(shown?"Radar wird aktualisiert …":"Radardaten werden geladen …");
    }else{
      syncTimeline(stamp,"Radarbild lädt"+(shown?.stamp===stamp?"":shownTime())+" …");
      watchText("");
    }
    try{
      const entry=await rainViewerLayer(doc,view,box,stamp,c.signal,frames);
      if(disposed||seq!==generation||c.signal.aborted)return false;
      show(entry);
      watchText("");
      if(stamp===null){
        stamps=[...new Set(rvTimeline.filter(f=>f.stamp>=entry.stamp-6*STEP&&f.stamp<=entry.stamp).map(f=>f.stamp))];
        syncTimeline(entry.stamp,"Neuestes Radarbild");failures=0;schedule(STEP);
      }else syncTimeline(entry.stamp,playing?"Radarfilm läuft":"Historisches Radarbild");
      return true;
    }catch{
      if(disposed||seq!==generation||c.signal.aborted)return false;
      if(stamp===null){
        watchText(shown?"RainViewer antwortet nicht · zeige den letzten Radarstand.":"RainViewer gerade nicht verfügbar · neuer Versuch folgt.");
        syncTimeline(shown?.stamp,shown?"Letzter Radarstand":"Kein neues Radarbild");
        schedule(RETRY[Math.min(failures++,RETRY.length-1)]);
      }else syncTimeline(stamp,"Radarbild gerade nicht verfügbar"+shownTime());
      return false;
    }finally{
      if(weatherController===c)weatherController=null;
    }
  }
  function stop(){
    playing=false;filmRun++;
    view.clearTimeout(filmTimer);view.clearTimeout(seekTimer);
    film.setAttribute("aria-pressed","false");film.textContent="Radarfilm";
  }
  function latestFrame(){
    stop();selectedStamp=null;view.clearTimeout(debounce);void draw();
  }
  function updateView(){
    stop();weatherController?.abort();generation++;
    paintMap();view.clearTimeout(debounce);
    view.clearTimeout(refresh);
    debounce=view.setTimeout(()=>void draw(selectedStamp),190);
  }
  function setZoom(z){const next=limit(z,5,11);if(next!==zoom){zoom=next;updateView();}}
  function move(dx,dy,z=zoom){
    const [x,y]=project(...center,zoom);
    const [lat,lon]=unproject(x-dx,y-dy,zoom);
    center=[limit(lat,35,64),limit(lon,-14,34)];
    zoom=limit(z,5,11);updateView();
  }
  function recenter(key){
    scope=key;select.value=key;
    center=key==="country"?[51.1,10.3]:[...home];
    zoom=key==="country"?6:key==="near"?9:(frame.clientWidth>=550?8:7);
    updateView();
  }
  const pos=e=>[e.clientX,e.clientY];
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  frame.addEventListener("pointerdown",e=>{
    if(e.target.closest?.("button")||e.button!==0||pointers.size>=2)return;
    pointers.set(e.pointerId,pos(e));frame.setPointerCapture(e.pointerId);
    if(pointers.size===1){gesture={origin:pos(e),dx:0,dy:0,ratio:1};frame.dataset.dragging="true";}
    else {const [a,b]=pointers.values();gesture.origin=mid(a,b);gesture.distance=Math.max(1,distance(a,b));}
  });
  frame.addEventListener("pointermove",e=>{
    if(!gesture||!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,pos(e));
    const [a,b]=pointers.values(), cur=b?mid(a,b):a;
    gesture.dx=cur[0]-gesture.origin[0];gesture.dy=cur[1]-gesture.origin[1];
    if(b)gesture.ratio=limit(distance(a,b)/gesture.distance,.5,2);
    plane.style.transform=`translate3d(${gesture.dx}px,${gesture.dy}px,0) scale(${gesture.ratio})`;
  });
  const finish=(e,cancel=false)=>{
    if(!gesture||!pointers.has(e.pointerId))return;
    const g=gesture;gesture=null;
    const captured=[...pointers.keys()];pointers.clear();
    for(const id of captured)if(frame.hasPointerCapture(id))frame.releasePointerCapture(id);
    delete frame.dataset.dragging;plane.style.transform="";
    if(!cancel&&(Math.hypot(g.dx,g.dy)>3||Math.abs(g.ratio-1)>.16))
      move(g.dx,g.dy,zoom+Math.round(Math.log2(g.ratio)));
  };
  frame.addEventListener("pointerup",e=>finish(e));
  frame.addEventListener("pointercancel",e=>finish(e,true));
  frame.addEventListener("lostpointercapture",e=>finish(e,true));
  frame.addEventListener("keydown",e=>{
    if(e.target!==frame)return;
    const delta={ArrowLeft:[65,0],ArrowRight:[-65,0],ArrowUp:[0,65],ArrowDown:[0,-65]}[e.key];
    if(delta){e.preventDefault();move(...delta);}
    else if(e.key==="+"||e.key==="-"){e.preventDefault();setZoom(zoom+(e.key==="+"?1:-1));}
  });
  for(const b of host.querySelectorAll("[data-zoom]"))b.addEventListener("click",()=>setZoom(zoom+Number(b.dataset.zoom)));
  get(".radar-home").addEventListener("click",()=>recenter("region"));
  for(const b of host.querySelectorAll("[data-layer]"))b.addEventListener("click",()=>{
    const keep=radarSelected()&&["weather","rain"].includes(b.dataset.layer);
    stop();view.clearTimeout(debounce);if(!keep)selectedStamp=null;
    choose(b.dataset.layer);void draw(selectedStamp);
  });
  select.addEventListener("change",()=>recenter(select.value));
  latest.addEventListener("click",latestFrame);
  scrubber.addEventListener("input",()=>{
    const stamp=stamps[Number(scrubber.value)];if(stamp==null)return;
    stop();weatherController?.abort();generation++;
    view.clearTimeout(refresh);view.clearTimeout(debounce);
    selectedStamp=stamp;
    syncTimeline(stamp,"Radarbild lädt"+(shown?.stamp===stamp?"":shownTime())+" …");
    seekTimer=view.setTimeout(()=>void draw(stamp),125);
  });
  film.addEventListener("click",()=>{
    if(playing){
      stop();
      if(shown?.stamp===selectedStamp)syncTimeline(selectedStamp,"Radarfilm pausiert");
      return;
    }
    if(stamps.length<2)return;
    stop();view.clearTimeout(debounce);view.clearTimeout(refresh);
    playing=true;film.setAttribute("aria-pressed","true");film.textContent="Pause";
    const run=++filmRun;
    const start=stamps.indexOf(selectedStamp);
    let missed=0;
    const step=async(i)=>{
      if(disposed||filmRun!==run||doc.hidden)return;
      selectedStamp=stamps[i];const ok=await draw(selectedStamp);
      if(disposed||filmRun!==run)return;
      missed=ok?0:missed+1;
      if(missed>=stamps.length){stop();syncTimeline(selectedStamp,"Radarfilm gerade nicht verfügbar"+shownTime());return;}
      if(!ok){filmTimer=view.setTimeout(()=>void step((i+1)%stamps.length),100);return;}
      filmTimer=view.setTimeout(()=>void step((i+1)%stamps.length),i===stamps.length-1?1250:550);
    };void step(start<0||start===stamps.length-1?0:start);
  });
  const resume=()=>{
    if(doc.hidden){
      stop();weatherController?.abort();weatherController=null;generation++;refreshAt=0;
      view.clearTimeout(refresh);view.clearTimeout(debounce);return;
    }
    if(playing||weatherController)return;
    if(selectedStamp!==null){
      if(shown?.stamp!==selectedStamp)void draw(selectedStamp);
      else if(output.textContent==="Radarfilm läuft")syncTimeline(selectedStamp,"Radarfilm pausiert");
    }else if(Date.now()>=refreshAt)void draw();
  };
  doc.addEventListener("visibilitychange",resume);
  const online=()=>{if(!playing){refreshAt=0;resume();}};
  view.addEventListener("online",online);
  const resizer=new view.ResizeObserver(()=>{
    view.cancelAnimationFrame(resizeRaf);
    resizeRaf=view.requestAnimationFrame(()=>{if(!disposed)updateView();});
  });
  choose(config?.initialLayer==="rain"?"rain":"weather");recenter(scope);resizer.observe(frame);
  return ()=>{
    disposed=true;stop();weatherController?.abort();resizer.disconnect();
    view.clearTimeout(refresh);view.clearTimeout(debounce);view.cancelAnimationFrame(resizeRaf);
    view.removeEventListener("online",online);doc.removeEventListener("visibilitychange",resume);tiles.clear();unshow();
  };
}
