import theme from "./theme.js";
import {asNumber, bearing, drawHistory, historyRows, isoDay, localMidnight, number, safe, shiftDay, time, toMillis, validZone} from "./chart.js";
import {configureSkyCam, cleanupSkyCam} from "./skymedia.js";
import {paintWeatherScene, weatherMotionKey, weatherSceneMarkup, weatherSceneTheme} from "./weather-scene.js";

const ICONS={
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  archive:'<path d="M4 8h16l-1 13H5L4 8Z"/><rect x="3" y="3" width="18" height="5" rx="1"/><path d="M9 12h6"/>',
  camera:'<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="12" cy="12.5" r="3.3"/><path d="M7 5l1-2m8 2-1-2"/>',
  sky:'<path d="M4 18h14a3 3 0 0 0 .4-6 5.2 5.2 0 0 0-9.9-1 3.5 3.5 0 0 0-4.5 7Z"/><path d="M11 3v2M5.2 6.1l1.5 1.5M17 7l1.5-1.5"/>',
  cloud:'<path d="M4 18h14a3 3 0 0 0 .4-6 5.2 5.2 0 0 0-9.9-1 3.5 3.5 0 0 0-4.5 7Z"/>',
  sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2m10-10 2-2"/>',
  moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z"/><path d="M17 3v4m-2-2h4"/>',
  temp:'<path d="M14.4 14V5.4a2.4 2.4 0 0 0-4.8 0V14a4 4 0 1 0 4.8 0ZM12 10v7"/><path d="M17.5 7h3m-3 4h2.5"/><circle cx="12" cy="17" r="1"/>',
  drop:'<path d="M12 3C10 6 6 10 6 14a6 6 0 0 0 12 0c0-4-4-8-6-11Z"/><path d="M9 15a3 3 0 0 0 2 2.8"/>',
  dew:'<path d="M10 4c-2 2.8-5.5 6-5.5 9.5a5.5 5.5 0 0 0 11 0C15.5 10 12 6.8 10 4Z"/><path d="M18 7h3m-3 4h2m-2 4h3"/>',
  pressure:'<path d="M4 19a9 9 0 1 1 16 0M12 13l4-3M5.5 14h2M12 6.5v2m4.5 1 1.5-1.5m-11 0 1.5 1.5"/><path d="M8 19h8"/><circle cx="12" cy="13" r="1"/>',
  wind:'<path d="M3 8h12c4.5 0 4.5-5 1.5-5-1.3 0-2.2.9-2.2 2M3 12h16c3 0 3 4.7.5 4.7-.9 0-1.5-.5-1.7-1.2M3 16h10c3.3 0 3.2 5 .4 5-1.1 0-2-.9-2-1.8"/>',
  compass:'<circle cx="12" cy="12" r="8.5"/><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8 4.8-2Z"/>',
  rain:'<path d="M5 14h13a3 3 0 0 0 .3-6 5 5 0 0 0-9.4-1A3.5 3.5 0 0 0 5 14Zm2 3-1 3m6-3-1 3m6-3-1 3"/>',
  snow:'<path d="M5 14h13a3 3 0 0 0 .3-6 5 5 0 0 0-9.4-1A3.5 3.5 0 0 0 5 14Zm2 4h.01m5 2h.01m5-2h.01"/>',
  storm:'<path d="M4 14h4m7 0h3a3 3 0 0 0 .3-6 5 5 0 0 0-9.4-1A3.5 3.5 0 0 0 4 14Zm9-3-3 5h4l-3 5"/>',
  fog:'<path d="M5 12h12a3 3 0 0 0 .3-6 4.8 4.8 0 0 0-8.5-.5A3.5 3.5 0 0 0 5 12Zm-2 4h15m-12 4h15"/>',
  back:'<path d="m14 6-6 6 6 6m-5-6h10"/>',
};
const icon=(id)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id]||ICONS.cloud}</svg>`;
const WEATHER={
  "clear-night":["Klar","moon"],"sunny":["Sonnig","sun"],"partlycloudy":["Teilweise bewölkt","sky"],"cloudy":["Bewölkt","cloud"],
  "rainy":["Regen","rain"],"pouring":["Starkregen","rain"],"fog":["Nebel","fog"],"hail":["Hagel","storm"],
  "lightning":["Gewitter","storm"],"lightning-rainy":["Gewitter mit Regen","storm"],"snowy":["Schnee","snow"],
  "snowy-rainy":["Schneeregen","snow"],"windy":["Windig","wind"],"windy-variant":["Windig","wind"],
  "exceptional":["Außergewöhnlich","cloud"],
};
const wx=(code)=>Object.hasOwn(WEATHER,code)?WEATHER[code]:["Keine Angabe","cloud"];
const metrics=[
  {key:"temperature",label:"Außentemperatur",icon:"temp",tone:"temp",dec:1},
  {key:"humidity",label:"Luftfeuchte",icon:"drop",tone:"moisture",dec:1,nonnegative:true},
  {key:"dew_point",label:"Taupunkt",icon:"dew",tone:"moisture",dec:1},
  {key:"pressure",label:"Luftdruck",icon:"pressure",tone:"air",dec:1,nonnegative:true},
  {key:"wind_speed",label:"Wind",icon:"wind",tone:"wind",dec:1,nonnegative:true},
  {key:"wind_gust",label:"Windböen",icon:"wind",tone:"wind",dec:1,nonnegative:true},
  {key:"wind_direction",label:"Windrichtung",icon:"compass",tone:"wind",dec:0,circular:true},
  {key:"rain_today",label:"Regen heute",icon:"rain",tone:"moisture",dec:1,nonnegative:true},
  {key:"illuminance",label:"Helligkeit",icon:"sun",tone:"sun",dec:0,nonnegative:true},
  {key:"uv",label:"UV-Index",icon:"sun",tone:"sun",dec:1,nonnegative:true},
  {key:"solar_radiation",label:"Solarstrahlung",icon:"sun",tone:"sun",dec:0,nonnegative:true},
];
const nav=[["overview","Übersicht","grid"],["forecast","Vorhersage","sky"],["archive","Archiv","archive"],["allsky","Allsky","camera"]];
const byKey=new Map(metrics.map(m=>[m.key,m]));
const sensor=(s)=>typeof s==="string"&&/^sensor\.[a-z0-9_]+$/.test(s);
const entity=(s,d)=>typeof s==="string"&&new RegExp("^"+d+"\\.[a-z0-9_]+$").test(s);
const DAY=86400000;
const unitString=(s)=>typeof s==="string"&&s.length<=24?s:"";
const WIND_KMH_FACTORS=new Map([["km/h",1],["m/s",3.6],["mph",1.609344],["kn",1.852],["kt",1.852]]);
const text=(el,v)=>{if(el && el.textContent!==v)el.textContent=v;};
const makeButton=(key,label,aria)=>`<button type="button" class="link-button" data-nav="${key}" aria-label="${aria||label}">${label}</button>`;
const seg=(id,options,value)=>`<div class="segments" role="group" aria-label="Zeitraum">${options.map(([key,title])=>
  `<button type="button" ${id}="${key}" aria-pressed="${key===value}">${title}</button>`).join("")}</div>`;
const header=(section,info,desc)=>`<header class="page-head"><p class="eyebrow">${safe(info)}</p><h1>${safe(section)}</h1><p class="secondary">${safe(desc)}</p></header>`;
const unitsUI=(v,u)=>v===null||!u?"":(u==="°"?u:" "+u);
function escapedValue(v,u,d=1){
  return safe(number(v,d)) + (v!==null&&u ? `<small class="measure-unit">${safe(unitsUI(v,u))}</small>`:"");
}
function normalizeConfig(input){
  const raw=input && typeof input==="object"?input:{};
  const found={station_name:typeof raw.station_name==="string"&&raw.station_name.trim()?raw.station_name.trim().slice(0,100):"Wetterstation"};
  for(const m of metrics)if(sensor(raw[m.key]))found[m.key]=raw[m.key];
  if(entity(raw.camera,"camera"))found.camera=raw.camera;
  if(entity(raw.forecast,"weather"))found.forecast=raw.forecast;
  found.allsky_video=raw.allsky_video===true;
  for(const key of ["daily","mini","day","night"]){
    const field="allsky_media_"+key;
    if(typeof raw[field]==="string"&&raw[field].startsWith("media-source://media_source/local/")){
      found[field]=raw[field];
    }
  }
  return found;
}
function measurement(hass, config, sources, metric, now){
  const state=hass?.states?.[config?.[metric.key]];
  const n=asNumber(state?.state);
  const unit=unitString(state?.attributes?.unit_of_measurement);
  const source=sources?.[metric.key];
  const authoritative=sensor(source);
  const physical=toMillis(hass?.states?.[source]?.state);
  const report=toMillis(state?.last_reported??state?.last_updated);
  const stamp=authoritative?physical:report;
  const recent = Number.isFinite(stamp)&&stamp<=now+3*60000&&now-stamp<=(authoritative?2*60000:15*60000);
  const v=metric.circular&&n!==null?((n%360)+360)%360:n;
  return {v,unit,stamp,status:v===null?"missing":recent&&!state?.attributes?.restored?"ok":"stale",restore:state?.attributes?.restored===true};
}
function stampLabel(r,zone,long=false){
  if(r.v===null)return "Kein Messwert";
  if(r.restore)return "Zuletzt gespeicherter Wert";
  if(!Number.isFinite(r.stamp))return "Zeitstempel fehlt";
  const label=time(r.stamp,zone,long?{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"}
    :{hour:"2-digit",minute:"2-digit",second:"2-digit"});
  return r.status==="stale"?"Verzögert · "+label:label;
}
function windKmh(reading){
  if(reading?.status!=="ok"||reading.v===null||reading.v<0)return null;
  const scale=WIND_KMH_FACTORS.get(reading.unit);
  return scale===undefined?null:reading.v*scale;
}

export class WetterblickPanel extends HTMLElement{
  constructor(){
    super();
    this.attachShadow({mode:"open"});
    this.shadowRoot.innerHTML=`<style>${theme}${weatherSceneTheme}</style><div class="app">${weatherSceneMarkup}
      <header class="topbar"><div class="shell">
      <button type="button" class="menu" id="menu" aria-label="Home-Assistant-Seitenleiste öffnen">${icon("menu")}</button>
      <span class="brand-icon">${icon("sky")}</span><span class="brand">Wetterblick</span>
      <div class="header-tail" id="status" data-health="missing"><i class="signal" aria-hidden="true"></i><span id="status-text">Lädt …</span></div>
      </div></header>
      <nav class="navwrap" aria-label="Wetterstation"><div class="shell">${nav.map(([key,label,ico])=>
      `<button class="tab" type="button" data-nav="${key}">${icon(ico)}<span>${label}</span></button>`).join("")}</div></nav>
      <main class="shell" id="main"></main></div>`;
    this.main=this.shadowRoot.getElementById("main");
    this.weatherScene=this.shadowRoot.getElementById("weather-scene");
    this.status=this.shadowRoot.getElementById("status");
    this.statusText=this.shadowRoot.getElementById("status-text");
    this.nav="overview";
    this.zone=validZone();
    this.timestamps={};
    this.detailRange="24h";
    this.archiveRange="day";
    this.historyCache=new Map();
    this.historyRev=0;
    this.contextRev=0;
    this.forecastRev=0;
    try {this.weatherPaused=localStorage.getItem(weatherMotionKey)==="off";}catch{this.weatherPaused=false;}
    this.shadowRoot.addEventListener("click",e=>this.clickInPanel(e));
    this.shadowRoot.addEventListener("keydown",e=>{
      const control=e.target.closest?.('[role="button"][data-nav]');
      if(control&&(e.key==="Enter"||e.key===" ")){e.preventDefault();this.open(control.dataset.nav,true);}
    });
    this.shadowRoot.addEventListener("change",e=>this.changeFilter(e));
    this.render();
  }
  connectedCallback(){
    if(!this.timer)this.timer=setInterval(()=>this.paintReadings(),15000);
    this.ensureContext();
    this.render();
  }
  disconnectedCallback(){
    clearInterval(this.timer);this.timer=null;
    this.unmountSky();
    this.contextRev++;this.contextPending=false;this.historyRev++;this.forecastRev++;this.forecastPending=false;
  }
  set hass(value){
    const wasOffline=this._hass?.connection?.connected===false;
    this._hass=value;
    if(wasOffline&&value?.connection?.connected===true)this.ensureContext(true);
    else this.ensureContext();
    this.paintReadings();
    this.syncSky();
  }
  get hass(){return this._hass;}
  get available(){return metrics.filter(m=>sensor(this.config?.[m.key]));}
  get picked(){return byKey.get(this.detailKey||this.available[0]?.key);}
  get provider(){return this._hass?.states?.[this.config?.forecast]??null;}
  #find(sel){return this.main.querySelector(sel);}
  async ensureContext(force=false){
    if(!this.isConnected||!this._hass?.callWS||this.contextPending)return;
    if(!force&&(this.config||this.contextProblem))return;
    if(this._hass.connection?.connected===false)return;
    const rev=++this.contextRev;
    this.contextPending=true;
    this.contextProblem="";
    if(!this.config)this.render();
    try{
      const data=await this._hass.callWS({type:"wetterblick/context"});
      if(rev!==this.contextRev)return;
      const config=normalizeConfig(data?.config);
      if(!data?.loaded||!config.temperature){
        this.contextProblem="Die Wetterstation ist noch nicht eingerichtet.";
        this.config=null;
      }else{
        this.config=config;
        this.zone=validZone(data.timezone??this._hass?.config?.time_zone);
        this.timestamps=data.timestamps&&typeof data.timestamps==="object"?data.timestamps:{};
        this.archiveDay=this.archiveDay||isoDay(Date.now(),this.zone);
        this.archiveMetric=this.available.some(m=>m.key===this.archiveMetric)?this.archiveMetric:this.available[0]?.key;
        if(!this.available.some(m=>m.key===this.detailKey)&&this.nav==="detail")this.nav="overview";
        this.historyCache.clear();this.forecastRev++;this.forecastPending=false;this.forecastData=null;
      }
    }catch{
      if(rev!==this.contextRev)return;
      this.contextProblem="Wetterblick konnte nicht geladen werden. Prüfe deine Home-Assistant-Verbindung und Berechtigungen.";
    }finally{
      if(rev===this.contextRev){this.contextPending=false;this.render();}
    }
  }
  clickInPanel(e){
    const target=e.target.closest?.("button,[data-nav]");
    if(!target||target.disabled)return;
    if(target.id==="menu"){
      this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:true,composed:true}));return;
    }
    if(target.id==="weather-motion"){
      this.weatherPaused=!this.weatherPaused;
      try {localStorage.setItem(weatherMotionKey,this.weatherPaused?"off":"on");}catch{}
      this.paintReadings();return;
    }
    if(target.dataset.nav){this.open(target.dataset.nav,true);return;}
    if(target.dataset.metric && byKey.has(target.dataset.metric)){
      this.detailKey=target.dataset.metric;this.detailRange="24h";this.open("detail",true);return;
    }
    if(target.dataset.detailRange){
      if(this.detailRange===target.dataset.detailRange)return;
      this.detailRange=target.dataset.detailRange;
      this.selectRange("[data-detail-range]","detailRange",this.detailRange);this.loadHistory();
      return;
    }
    if(target.dataset.archiveRange){
      if(this.archiveRange===target.dataset.archiveRange)return;
      this.archiveRange=target.dataset.archiveRange;
      this.selectRange("[data-archive-range]","archiveRange",this.archiveRange);this.loadHistory();
      return;
    }
    if(target.id==="retry-context")this.ensureContext(true);
    if(target.id==="retry-history")this.loadHistory(true);
    if(target.dataset.action==="retry-forecast")this.loadForecast(true);
  }
  selectRange(selector,key,value){
    for(const button of this.main.querySelectorAll(selector))button.setAttribute("aria-pressed",String(button.dataset[key]===value));
  }
  changeFilter(e){
    const el=e.target;
    if(el.id==="archive-date"){
      this.archiveDay=el.value;
      this.loadHistory();
    }else if(el.id==="archive-metric"&&byKey.has(el.value)&&sensor(this.config[el.value])){
      this.archiveMetric=el.value;this.loadHistory();
    }
  }
  open(key,focus=false){
    if(!this.config||!["overview","forecast","archive","allsky","detail"].includes(key))return;
    if(this.nav===key&&key!=="detail")return;
    this.nav=key;
    this.render();
    if(focus){
      const h=this.#find("h1");
      if(h){ h.tabIndex=-1;h.focus({preventScroll:true}); }
      this.main.scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  render(){
    this.historyRev++;
    this.unmountSky();
    for(const tab of this.shadowRoot.querySelectorAll(".tab")){
      if(tab.dataset.nav===(this.nav==="detail"?"overview":this.nav))tab.setAttribute("aria-current","page");
      else tab.removeAttribute("aria-current");
    }
    if(!this.config){
      paintWeatherScene(this.weatherScene,null,null,this.weatherPaused);
      this.main.innerHTML=`<section class="failure"><h1>Wetterstation</h1><p>${safe(this.contextProblem||"Wetterstation wird geladen …")}</p>
        ${this.contextProblem?'<p><a href="/config/integrations/integration/wetterblick">Wetterblick einrichten</a> <button type="button" class="link-button" id="retry-context">Erneut versuchen</button></p>':""}</section>`;
      return;
    }
    switch(this.nav){
      case "detail":this.renderDetail();break;
      case "archive":this.renderArchive();break;
      case "forecast":this.renderForecast();break;
      case "allsky":this.renderAllsky();break;
      default:this.renderOverview();
    }
    this.paintReadings();
  }
  renderOverview(){
    const station=safe(this.config.station_name);
    this.main.innerHTML=`<section class="hero" aria-label="Deine Wetterstation">
      <div class="hero-content"><p class="eyebrow">Lokale Wetterstation</p><h1>${station}</h1>
      <p class="secondary">Messwerte direkt von deiner Station</p></div>
      <div class="hero-current" id="hero-current"><span id="hero-icon"></span><strong class="hero-temp"><span id="hero-value">–</span><small id="hero-unit"></small></strong><span class="weather-label" id="hero-label">Außentemperatur</span></div>
      </section>
      <section aria-labelledby="latest-title"><div class="head-row"><h2 id="latest-title">Messwerte</h2><div class="wx-head-actions"><p class="quiet">Kachel öffnen für den Verlauf</p><button class="wx-motion" id="weather-motion" type="button" aria-pressed="true" title="Aktuelle Wetterlage laut Wetterdienst" hidden>Wetteranimation</button></div></div>
        <div class="grid">${this.available.map(m=>`<button class="metric tone-${m.tone}" type="button" data-metric="${m.key}" aria-label="${safe(m.label)}: Verlauf öffnen">
          <span class="metric-header"><span class="metric-icon">${icon(m.icon)}</span>${safe(m.label)}<span class="metric-go" aria-hidden="true">›</span></span>
          <strong class="metric-value"><span data-value>–</span><small class="measure-unit" data-unit></small></strong>
          <span class="metric-meta" data-stamp></span></button>`).join("")}
        </div></section>
      ${this.config.forecast||this.config.camera? `<div class="duo">
        ${this.config.forecast?`<section class="card" aria-labelledby="summary-title"><div class="card-cap"><h2 id="summary-title">Vorhersage vor Ort</h2>${makeButton("forecast","Mehr ›","Vorhersage öffnen")}</div>
        <div id="short-forecast" aria-live="polite"></div></section>`:""}
        ${this.config.camera?`<section class="card" aria-labelledby="sky-title"><div class="card-cap"><h2 id="sky-title">Skycam</h2>${makeButton("allsky","Allsky ›","Allsky öffnen")}</div>
          <div class="sky-preview" id="sky-mount" role="button" tabindex="0" data-nav="allsky" aria-label="Skycam und Zeitraffer öffnen"></div>
        </section>`:""}
      </div>`:""}`;
    this.mountSky(true);
    this.paintForecast();this.loadForecast();
  }
  renderDetail(){
    const m=this.picked;
    if(!m){this.nav="overview";this.render();return;}
    this.main.innerHTML=`<button type="button" data-nav="overview" class="back">${icon("back").replace('viewBox','width="17" height="17" viewBox')} Übersicht</button>
      ${header(m.label,"Stationsmessung",this.config.station_name)}
      <section class="card tone-${m.tone}" id="series">
        <div class="measure-top"><div class="measure-main" id="detail-reading"><strong class="measure-current"><span id="detail-value">–</span><small class="measure-unit" id="detail-unit"></small></strong>
        <span class="measure-meta" id="detail-stamp">Kein Messwert</span></div>
        ${seg("data-detail-range",[["24h","24 Stunden"],["7d","7 Tage"]],this.detailRange)}</div>
        ${this.historyMarkup()}
      </section>`;
    this.loadHistory();
  }
  renderArchive(){
    const m=byKey.get(this.archiveMetric)||this.available[0];
    this.main.innerHTML=`${header("Messwertarchiv","Wetterstation",this.config.station_name)}
      <section class="card tone-${m?.tone||"temp"}" id="series">
      <div class="form-row">
        <label>Messgröße<select id="archive-metric">${this.available.map(k=>`<option value="${k.key}"${k.key===m?.key?" selected":""}>${safe(k.label)}</option>`).join("")}</select></label>
        <label>Datum<input id="archive-date" type="date" value="${safe(this.archiveDay)}" max="${isoDay(Date.now(),this.zone)}"></label>
        ${seg("data-archive-range",[["day","Einzeltag"],["week","7 Tage bis Datum"]],this.archiveRange)}
      </div>
      ${this.historyMarkup()}
      </section>`;
    this.loadHistory();
  }
  renderForecast(){
    this.main.innerHTML=`${header("Lokale Vorhersage","Wetterdienst",this.config.station_name+" · Vorhersagedaten, keine Messwerte der Station")}
      <div class="forecasts">
      <section class="card" aria-labelledby="hourly-title"><div class="card-cap"><h2 id="hourly-title">Nächste Stunden</h2></div><div id="hourly" aria-live="polite"></div></section>
      <section class="card" aria-labelledby="daily-title"><div class="card-cap"><h2 id="daily-title">Die nächsten Tage</h2></div><div id="daily" aria-live="polite"></div></section>
      </div>`;
    this.paintForecast();this.loadForecast();
  }
  renderAllsky(){
    this.main.innerHTML=`${header("Allsky","Himmelskamera","Aktuelles Bild und Zeitraffer · "+this.config.station_name)}
      <section class="card sky-full"><div id="sky-mount"></div></section>`;
    this.mountSky(false);
  }
  mountSky(compact){
    this.sky=this.#find("#sky-mount");
    this.skyCompact=compact;
    this.syncSky();
  }
  unmountSky(){
    if(this.sky)cleanupSkyCam(this.sky);
    this.sky=null;
  }
  syncSky(){
    if(this.sky&&this.config&&this._hass)configureSkyCam(this.sky,this._hass,this.config,{compact:this.skyCompact});
  }
  paintReadings(){
    if(!this.config)return;
    const now=Date.now();
    const rows=new Map(this.available.map(m=>[m.key,measurement(this._hass,this.config,this.timestamps,m,now)]));
    let good=0,bad=0;
    for(const r of rows.values()){if(r.status==="ok")good++;else bad++;}
    const disconnected=this._hass?.connection?.connected===false;
    this.status.dataset.health=disconnected||!good?"missing":bad?"stale":"ok";
    text(this.statusText,disconnected?"Verbindung getrennt":bad?(good?good+" von "+rows.size+" aktuell":"Keine aktuellen Werte"):good+" live");
    const format=(m)=>[number(rows.get(m.key)?.v??null,m.dec),unitsUI(rows.get(m.key)?.v??null,rows.get(m.key)?.unit)];
    for(const tile of this.main.querySelectorAll("[data-metric]")){
      const m=byKey.get(tile.dataset.metric),r=rows.get(m.key);
      const [v,u]=format(m);
      tile.dataset.quality=r.status;
      text(tile.querySelector("[data-value]"),v);
      text(tile.querySelector("[data-unit]"),u);
      text(tile.querySelector("[data-stamp]"),(m.circular&&r.v!==null?bearing(r.v)+" · ":"")+stampLabel(r,this.zone));
    }
    const hero=this.#find("#hero-current");
    if(hero){
      const m=byKey.get("temperature"),r=rows.get(m.key);
      const [v,u]=format(m), condition=this.provider?.state, i=condition==="unknown"||condition==="unavailable"||!condition?"temp":wx(condition)[1];
      hero.dataset.quality=r.status;
      text(this.#find("#hero-value"),v);text(this.#find("#hero-unit"),u);
      const ico=this.#find("#hero-icon");
      if(ico.dataset.icon!==i){ico.innerHTML=icon(i);ico.dataset.icon=i;}
      text(this.#find("#hero-label"),r.status==="ok"?"Außentemperatur":stampLabel(r,this.zone));
    }
    const sceneWeather=hero&&!this.provider?.attributes?.restored?this.provider?.state:null;
    const localWind=hero&&(windKmh(rows.get("wind_speed"))>=27||windKmh(rows.get("wind_gust"))>=37);
    const direction=rows.get("wind_direction");
    const windFlow=direction?.status==="ok"&&direction.v!==null&&Math.sin(direction.v*Math.PI/180)>.22?"west":"east";
    paintWeatherScene(this.weatherScene,this.#find("#weather-motion"),sceneWeather,this.weatherPaused,localWind,windFlow);
    const detail=this.#find("#detail-reading");
    if(detail){
      const m=this.picked,r=rows.get(m.key);
      const [v,u]=format(m);
      detail.dataset.quality=r.status;
      text(this.#find("#detail-value"),v);text(this.#find("#detail-unit"),u+(m.circular&&r.v!==null?" "+bearing(r.v):""));
      text(this.#find("#detail-stamp"),(r.status==="ok"?"Gemeldet · ":"")+stampLabel(r,this.zone,true));
    }
  }
  historyMarkup(){
    return `<div class="history">
      <p id="history-title" class="history-title"></p><div id="history-chart" class="history-graphic" hidden></div>
      <div id="history-message" class="history-message" role="status">Verlauf wird geladen …</div>
      <div id="history-stats" class="history-stats" hidden></div>
      <p class="quiet history-foot">Aufgezeichnete Werte aus Home Assistant. Lücken sind keine Nullwerte.</p>
    </div>`;
  }
  async loadHistory(force=false){
    const m=byKey.get(this.nav==="archive"?this.archiveMetric:this.detailKey);
    const msg=this.#find("#history-message"), graphic=this.#find("#history-chart"), stats=this.#find("#history-stats");
    if(!m||!msg||!graphic||!stats)return;
    const rev=++this.historyRev;
    const eid=this.config[m.key];
    const endNow=Date.now();
    let start,end,endLabel;
    if(this.nav==="archive"){
      const day=this.archiveDay;
      if(!day||day>isoDay(endNow,this.zone)){
        graphic.hidden=stats.hidden=true;msg.hidden=false;msg.textContent="Wähle ein gültiges Datum.";
        text(this.#find("#history-title"),"");return;
      }
      start=localMidnight(this.archiveRange==="week"?shiftDay(day,-6):day,this.zone);
      endLabel=localMidnight(shiftDay(day,1),this.zone);
      end=Math.min(endNow,endLabel);
    }else{start=endNow-(this.detailRange==="7d"?7:1)*DAY;end=endNow;}
    if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end){
      graphic.hidden=stats.hidden=true;msg.hidden=false;msg.textContent="Für diesen Zeitraum liegen noch keine Messwerte vor.";
      text(this.#find("#history-title"),"");return;
    }
    const opts={day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"};
    text(this.#find("#history-title"),m.label+" · "+time(start,this.zone,opts)+" bis "+time(end,this.zone,opts));
    this.#find("#series").className="card tone-"+m.tone;
    graphic.hidden=stats.hidden=true;msg.hidden=false;msg.textContent="Verlauf wird geladen …";
    const slot=(ms)=>Math.floor(ms/60000);
    const cacheKey=[eid,slot(start),slot(end)].join("|");
    try{
      let cached=force?null:this.historyCache.get(cacheKey);
      if(!cached){
        const result=await this._hass.callWS({type:"history/history_during_period",
          start_time:new Date(start).toISOString(),end_time:new Date(end).toISOString(),
          entity_ids:[eid],include_start_time_state:true,minimal_response:true,no_attributes:true,significant_changes_only:false});
        cached={data:historyRows(result,eid,start,end,m.circular),start,end};
        if(rev===this.historyRev){
          if(this.historyCache.size>=8)this.historyCache.delete(this.historyCache.keys().next().value);
          this.historyCache.set(cacheKey,cached);
        }
      }
      if(rev!==this.historyRev)return;
      const unit=unitString(this._hass.states?.[eid]?.attributes?.unit_of_measurement);
      const series=drawHistory(graphic,cached.data,cached,m,unit,this.zone);
      if(!series){msg.textContent="Keine aufgezeichneten Messwerte für diesen Zeitraum.";return;}
      graphic.hidden=false;msg.hidden=true;stats.hidden=false;
      const cell=(label,v)=>`<div class="stat"><span>${safe(label)}</span><strong>${escapedValue(v,unit,m.dec)}${m.circular?" "+safe(bearing(v)):""}</strong></div>`;
      stats.innerHTML=m.circular
        ?cell("Letzte Richtung",series.last.v)
        :cell("Tiefstwert",series.min)+cell("Höchstwert",series.max)+cell("Letzter Wert",series.last.v);
      if(!series.observations){
        text(this.#find(".history-foot"),"Im Zeitraum ist keine Änderung aufgezeichnet. Gezeigt wird der zuletzt gespeicherte Wert.");
      }else{
        text(this.#find(".history-foot"),"Aufgezeichnete Werte aus Home Assistant. Lücken sind keine Nullwerte.");
      }
    }catch{
      if(rev===this.historyRev){
        msg.innerHTML='<span>Der Verlauf ist gerade nicht verfügbar. Prüfe, ob Home Assistant diesen Sensor aufzeichnet.</span><button type="button" class="link-button" id="retry-history">Erneut versuchen</button>';
      }
    }
  }
  async loadForecast(force=false){
    if(!this.config?.forecast||this.forecastPending)return;
    if(!force&&this.forecastData && Date.now()-this.forecastAt<10*60000)return;
    const rev=++this.forecastRev;this.forecastPending=true;
    if(force||!this.forecastData){this.forecastData=null;this.paintForecast();}
    try{
      const result=await this._hass.callWS({type:"wetterblick/forecast"});
      if(rev===this.forecastRev){this.forecastData=result??{status:"unavailable"};this.forecastAt=Date.now();}
    }catch{
      if(rev===this.forecastRev){this.forecastData={status:"unavailable"};this.forecastAt=Date.now();}
    }finally{
      if(rev===this.forecastRev){this.forecastPending=false;this.paintForecast();}
    }
  }
  conditions(units,values,interval){
    if(!Array.isArray(values))return [];
    const u=unitString(units?.temperature_unit??this.provider?.attributes?.temperature_unit);
    const ru=unitString(units?.precipitation_unit??this.provider?.attributes?.precipitation_unit);
    return values.filter(x=>x&&Number.isFinite(toMillis(x.datetime))).slice(0,interval==="hourly"?18:7).map(row=>{
      const [condition,ico]=wx(row.condition), temperature=asNumber(row.temperature), low=asNumber(row.templow);
      const chance=asNumber(row.precipitation_probability), amount=asNumber(row.precipitation);
      return {day:toMillis(row.datetime),condition,ico,
        main:number(temperature)+unitsUI(temperature,u),low:low===null?"":number(low)+unitsUI(low,u),
        rain:chance===null?(amount===null?"–":number(amount)+unitsUI(amount,ru)):number(chance,0)+" %",
      };
    });
  }
  paintForecast(){
    const hourly=this.#find("#hourly"),daily=this.#find("#daily"),summary=this.#find("#short-forecast");
    if(!hourly&&!daily&&!summary)return;
    const msg=(which)=>{
      if(!this.config.forecast)return '<p class="placeholder">Noch keine Wetterquelle eingerichtet. <a href="/config/integrations/integration/wetterblick">Wetterblick konfigurieren</a></p>';
      if(!this.forecastData || this.forecastPending)return '<p class="placeholder">Vorhersage wird geladen …</p>';
      return `<p class="placeholder">${which==="hourly"?"Keine Stundenwerte":"Keine Tageswerte"} von dieser Wetterquelle.</p>
        <button type="button" class="link-button" data-action="retry-forecast">Neu abrufen</button>`;
    };
    const f=this.forecastData||{}, days=this.conditions(f.units,f.daily,"daily"), hours=this.conditions(f.units,f.hourly,"hourly");
    if(summary)summary.innerHTML=days.length?`<div class="summary-strip">${days.slice(0,3).map(d=>`<div class="summary-day">
      <span>${safe(time(d.day,this.zone,{weekday:"short"}))}</span>
      <span class="summary-condition">${icon(d.ico)}<span>${safe(d.condition)}</span></span>
      <b>${safe(d.main)}${d.low?" <small>/ "+safe(d.low)+"</small>":""}</b>
      <span class="forecast-rain" title="Niederschlag">${safe(d.rain)}</span></div>`).join("")}</div>`:msg("daily");
    if(hourly)hourly.innerHTML=hours.length?`<div class="hour-strip" tabindex="0" aria-label="Stundenprognose, horizontal scrollbar">
      ${hours.map(d=>`<div class="hour"><b>${safe(time(d.day,this.zone,{hour:"2-digit",minute:"2-digit"}))}</b>${icon(d.ico)}
      <strong title="${safe(d.condition)}">${safe(d.main)}</strong><span class="forecast-rain" title="Niederschlag">${safe(d.rain)}</span></div>`).join("")}
      </div>`:msg("hourly");
    if(daily)daily.innerHTML=days.length?`<div class="daily">${days.map(d=>`<div class="daily-row">
      <span>${safe(time(d.day,this.zone,{weekday:"short",day:"2-digit",month:"2-digit"}))}</span>
      <span class="condition">${icon(d.ico)}${safe(d.condition)}</span><b>${safe(d.main)}${d.low?" <small>/ "+safe(d.low)+"</small>":""}</b>
      <span class="forecast-rain" title="Niederschlag">${safe(d.rain)}</span></div>`).join("")}</div>`:msg("daily");
  }
}
if(!customElements.get("wetterblick-panel"))customElements.define("wetterblick-panel",WetterblickPanel);
