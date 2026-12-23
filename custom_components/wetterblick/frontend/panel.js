// Deliberately stable per metric: position never jumps when a reading updates.
function renderTileWaterFilm(key) {
  let seed=2166136261;
  for (const c of String(key)) seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
  const tag="wbwf"+seed.toString(36);
  let h=seed||137;
  const rnd=()=>{ h=(Math.imul(1664525,h)+1013904223)>>>0; return h/4294967296; };
  const n=x=>Math.round(x*100)/100;
  const dot=(x,y,r,k,a,o)=>`<use href="#${tag}-drop" opacity="${n(o)}" transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${n(r)} ${n(r*k)})"/>`;
  let drops="",fog="",traces="",runners="";
  for(let i=0;i<3;i++){const x=30+i*53+(rnd()-.5)*24,y=19+rnd()*72;fog+=`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(20+14*rnd())}" ry="${n(9+15*rnd())}" fill="url(#${tag}-fog)" opacity="${n(.18+.23*rnd())}"/>`;}
  for(let gy=0;gy<4;gy++)for(let gx=0;gx<6;gx++){
    const x=10+(gx+.18+.64*rnd())*26, y=8+(gy+.12+.76*rnd())*22;
    const r=(rnd()<.29 ? .86+.60*rnd():.37+.49*rnd());
    if(rnd()>.13)drops+=dot(x,y,r,.84+.7*rnd(),-32+64*rnd(),.36+.34*rnd());
  }
  for(let i=0;i<11;i++){let x=10+rnd()*156,y=7+rnd()*94;drops+=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(.29+.29*rnd())}" fill="#c2e7f2" opacity="${n(.10+.18*rnd())}"/>`;}
  for(let i=0;i<2;i++){
    const x=17+i*78+rnd()*36, y=7+rnd()*42, len=16+rnd()*14, end=x-3+rnd()*6;
    const curve=`M${n(x)},${n(y)} C${n(x-4)},${n(y+len*.34)} ${n(x+6)},${n(y+len*.66)} ${n(end)},${n(y+len)}`;
    traces+=`<path d="${curve}" fill="none" stroke="#081725" stroke-width="2.7" stroke-linecap="round" opacity=".37"/><path d="${curve}" fill="none" stroke="url(#${tag}-track)" stroke-width="1.05" stroke-linecap="round" transform="translate(-.65 0)" opacity=".51"/>`;
    if(i%2===0||rnd()>.47) traces+=dot(end,y+len,0.9+.43*rnd(),1.1+.36*rnd(),-9+18*rnd(),.65);
  }
  for(let i=0;i<1;i++){let x=36+rnd()*101,y=10+rnd()*26; runners+=`<g transform="translate(${n(x)} ${n(y)})"><g class="wb-film-run" style="--film-period:${n(6+3*rnd())}s;--film-lag:-${n(.4+6*rnd())}s"><path d="M1 -13C-1 -9 2 -5 0 0" fill="none" stroke="url(#${tag}-track)" stroke-width=".92" stroke-linecap="round"/>${dot(0,0,1.08,1.27,5,.73)}</g></g>`;}
  return `<span class="wb-tile-water${new URLSearchParams(location.search).get("wb-film-preview")==="1" ? " wb-tile-water-preview" : ""}" aria-hidden="true"><svg viewBox="0 0 176 108" preserveAspectRatio="none" focusable="false"><defs>
    <radialGradient id="${tag}-fog"><stop stop-color="#86b7c8" stop-opacity=".40"/><stop offset=".59" stop-color="#699eb7" stop-opacity=".18"/><stop offset="1" stop-color="#5e8a9e" stop-opacity="0"/></radialGradient>
    <radialGradient id="${tag}-skin" cx="33%" cy="23%" r="70%"><stop stop-color="#c6dce9" stop-opacity=".54"/><stop offset=".36" stop-color="#6295aa" stop-opacity=".31"/><stop offset=".66" stop-color="#2a617a" stop-opacity=".17"/><stop offset="1" stop-color="#061420" stop-opacity=".91"/></radialGradient>
    <linearGradient id="${tag}-track" x2="0%" y2="100%"><stop stop-color="#aadae7" stop-opacity=".07"/><stop offset=".52" stop-color="#9bc0cf" stop-opacity=".53"/><stop offset="1" stop-color="#d2e8eb" stop-opacity=".79"/></linearGradient>
    <g id="${tag}-drop"><path d="M-.48 -2.92 C.79 -3.2 2.26 -1.43 2.53 .33 C2.73 1.99 1.55 2.7 -.19 2.75 C-2.06 2.83 -2.74 1.86 -2.62 .48 C-2.44 -1.05 -1.29 -2.63 -.48 -2.92Z" fill="#03101b" opacity=".7" transform="translate(.45 .46)"/><path d="M-.48 -2.92 C.79 -3.2 2.26 -1.43 2.53 .33 C2.73 1.99 1.55 2.7 -.19 2.75 C-2.06 2.83 -2.74 1.86 -2.62 .48 C-2.44 -1.05 -1.29 -2.63 -.48 -2.92Z" fill="url(#${tag}-skin)" stroke="#a9c2ce" stroke-width=".32" stroke-opacity=".46"/><path d="M-1.63 -.27Q-1.53 -1.4 -.73 -1.95M1.46 1.4Q1.04 1.9 .25 1.99" fill="none" stroke="#def9fb" opacity=".7" stroke-width=".43" stroke-linecap="round"/></g></defs>${fog}${traces}${drops}${runners}</svg></span>`;
}

import theme from "./theme.js?v=skycam-controls-clean-20261216";
import {asNumber, bearing, drawHistory, historyRows, isoDay, localMidnight, number, safe, shiftDay, time, toMillis, validZone} from "./chart.js?v=history-touch-handle-20261214";
import {configureSkyCam, cleanupSkyCam, pressSkyMini} from "./skymedia-maintenance.js?v=20261223-mini-complete2";
import {paintWeatherScene, weatherSceneMarkup, weatherSceneTheme} from "./weather-scene.js?v=still-stars-dense-clouds-20261213";
import {mountRadar} from "./radar.js?v=forecast-layout-20261214";
import {stationElevation} from "./station-display.js?v=1";

// The asset directory is versioned by the integration manifest.
const WB_VERSION=new URL(import.meta.url).pathname.match(/\/wetterblick-assets\/(\d+\.\d+\.\d+)\//)?.[1]||"0.2.1";
const WB_BUILD="20261223-mini-complete2";

const ICONS={
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  archive:'<path d="M4 8h16l-1 13H5L4 8Z"/><rect x="3" y="3" width="18" height="5" rx="1"/><path d="M9 12h6"/>',
  camera:'<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="12" cy="12.5" r="3.3"/><path d="M7 5l1-2m8 2-1-2"/>',
  sky:'<path d="M4 18h14a3 3 0 0 0 .4-6 5.2 5.2 0 0 0-9.9-1 3.5 3.5 0 0 0-4.5 7Z"/><path d="M11 3v2M5.2 6.1l1.5 1.5M17 7l1.5-1.5"/>',
  "sky-night":'<path d="M4 19h14a3 3 0 0 0 .4-6 5.2 5.2 0 0 0-9.9-1 3.5 3.5 0 0 0-4.5 7Z"/><path class="forecast-moon-crescent" d="M9.5 8A4.3 4.3 0 0 1 11 2.8a3.7 3.7 0 0 0 4.5 4.7"/>',
  cloud:'<path d="M4 18h14a3 3 0 0 0 .4-6 5.2 5.2 0 0 0-9.9-1 3.5 3.5 0 0 0-4.5 7Z"/>',
  sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2m10-10 2-2"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  horizon:'<path d="M2 17h20M6 17a6 6 0 0 1 12 0M12 2v4M3.5 8l2.5 2.5m14.5-2.5L18 10.5M5 21h14"/>',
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
// Forecast icons carry weather meaning independent of the interface accent.
const forecastIcon=(id)=>{
  let shape=Object.hasOwn(ICONS,id)?ICONS[id]:ICONS.cloud;
  if(id==="sky")shape=shape.replace('/><path','/><path class="forecast-sun-rays"');
  if(id==="rain"||id==="snow")shape=shape.replace(/Z(?=m[27] )/, 'Z"/><path class="forecast-hydrometeors" d="M5 14');
  return icon(id).replace('<svg ', '<svg data-forecast-icon="'+id+'" ').replace(ICONS[id]||ICONS.cloud,()=>shape);
};
const forecastIconTheme=`
  .app{--wx-sun:#ffd36b;--wx-moon:#c9d5ff;--wx-cloud:#bbcad5;--wx-rain:#72b9ff;--wx-fog:#aabdc8;--wx-snow:#ebf9ff;--wx-storm:#d7adff;--wx-wind:#8edaca}
  :host([data-contrast="light"]) .app{--wx-sun:#936100;--wx-moon:#525eb0;--wx-cloud:#536574;--wx-rain:#1867af;--wx-fog:#5e707b;--wx-snow:#346d90;--wx-storm:#763bad;--wx-wind:#267064}
  .app svg[data-forecast-icon]{color:var(--wx-cloud)}
  .app svg[data-forecast-icon="sun"],.app .forecast-sun-rays{color:var(--wx-sun)}
  .app svg[data-forecast-icon="moon"],.app .forecast-moon-crescent{color:var(--wx-moon)}
  .app svg[data-forecast-icon="rain"] .forecast-hydrometeors{color:var(--wx-rain)}
  .app svg[data-forecast-icon="snow"] .forecast-hydrometeors{color:var(--wx-snow)}
  .app svg[data-forecast-icon="fog"]{color:var(--wx-fog)}
  .app svg[data-forecast-icon="storm"]{color:var(--wx-storm)}
  .app svg[data-forecast-icon="wind"]{color:var(--wx-wind)}
  .app .short-outlook-icon{background:color-mix(in srgb,var(--wx-cloud) 10%,transparent)}
  .app .forecast-hour small[data-wet="true"],.app .forecast-day-rain,.app .short-outlook-value small{color:var(--wx-rain)}
`;

const archiveKeys=["temperature","rain_today","wind_gust"];
const archiveMeasures=["Temperatur","Regen","Windböen"];
const archiveNum=v=>typeof v==="number"&&Number.isFinite(v)?v:null;
const archiveMean=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
const archiveHi=values=>values.length?Math.max(...values):null;
const archiveLo=values=>values.length?Math.min(...values):null;
const archiveArray=(v)=>Array.isArray(v)?v:[];
const archiveFmt=(day,mode)=>new Intl.DateTimeFormat("de-DE",{timeZone:"UTC",...(mode==="month"?{month:"long",year:"numeric"}:{day:"2-digit",month:"2-digit",year:"numeric"})}).format(new Date(day+"T12:00:00Z"));
function archivePeriods(day,mode,now,zone){
  const today=isoDay(now,zone),priorYear=Number(day.slice(0,4))-1,priorMonth=priorYear+day.slice(4,7)+"-01";
  const priorDay=priorYear+day.slice(4),validPrior=Number.isFinite(Date.parse(priorDay))&&new Date(priorDay).toISOString().slice(0,10)===priorDay;
  const startDay=mode==="month"?day.slice(0,7)+"-01":day, oldStartDay=mode==="month"?priorMonth:priorDay;
  const getMonthEnd=d=>new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7),1)).toISOString().slice(0,10);
  const period=(first,last)=>({day:first,start:localMidnight(first,zone),end:localMidnight(last,zone)});
  if(mode==="month"){
    const ongoing=day.slice(0,7)===today.slice(0,7);
    const countDays=d=>Number(shiftDay(getMonthEnd(d),-1).slice(8));
    const count=Math.min(ongoing?Number(today.slice(8))-1:31,countDays(startDay),countDays(oldStartDay));
    const current=period(startDay,shiftDay(startDay,count)), prior=period(oldStartDay,shiftDay(oldStartDay,count));
    return {periods:[current,prior], count, caption:count?"Tag 1–"+count+(ongoing?" · nur volle Tage":""):"Noch kein voller Tag"};
  }
  const current=period(day,shiftDay(day,1));
  const prior=validPrior?period(priorDay,shiftDay(priorDay,1)):{day:null};
  const ongoing=day===today;
  if(ongoing){
    const hour=Number(new Intl.DateTimeFormat("en-GB",{timeZone:zone,hour:"2-digit",hourCycle:"h23"}).formatToParts(now).find(p=>p.type==="hour")?.value??0);
    current.end=Math.max(current.start,Math.floor(now/3600000)*3600000);
    if(validPrior){
      const stop=prior.end,clock=new Intl.DateTimeFormat("en-GB",{timeZone:zone,hour:"2-digit",hourCycle:"h23"});
      prior.end=stop;
      for(let t=prior.start;t<stop;t+=3600000){const h=Number(clock.formatToParts(t).find(v=>v.type==="hour").value);if(h>=hour){prior.end=t;break;}}
    }
    return {periods:[current,prior],count:Math.ceil((current.end-current.start)/3600000),caption:hour?"Bis "+String(hour).padStart(2,"0")+":00 Uhr":"Noch keine volle Stunde"};
  }
  return {periods:[current,prior],count:Math.ceil((current.end-current.start)/3600000),caption:"Gleicher Kalendertag"};
}
function archiveSummarize(stats,ids,p,mode,zone){
  const byMetric=ids.map(id=>archiveArray(stats?.[id]).filter(r=>r.start>=p.start&&r.end<=p.end));
  const clocks=new Intl.DateTimeFormat("en-GB",{timeZone:zone,hour:"2-digit",hourCycle:"h23"});
  const buckets=byMetric.map(rows=>{const g=new Map();for(const r of rows){
    const k=mode==="month"?Number(isoDay(r.start,zone).slice(8))-1:Number(clocks.formatToParts(r.start).find(a=>a.type==="hour").value);
    if(!g.has(k))g.set(k,[]);g.get(k).push(r);
  }return g;});
  const width=mode==="month"?Math.round((Date.parse(isoDay(p.end,zone))-Date.parse(p.day))/86400000):24;
  const values=(rows,key)=>rows.map(r=>archiveNum(r[key])).filter(v=>v!==null);
  const rainLevel=r=>archiveNum(r?.state)??archiveNum(r?.max);
  const rainDay=(rows,end)=>{const ending=rows.find(r=>r.end===end);const level=rainLevel(ending);return level!==null&&level>=0?level:null;};
  const temps=byMetric[0],gusts=byMetric[2],low=archiveLo(values(temps,"min")),high=archiveHi(values(temps,"max"));
  const series=[[],[],[]],frost=[];
  for(let i=0;i<width;i++){
    const t=buckets[0].get(i)??[],r=buckets[1].get(i)??[],w=buckets[2].get(i)??[];
    series[0].push(archiveMean(values(t,"mean")));series[2].push(archiveHi(values(w,"max")));
    if(mode==="month"){
      const d=shiftDay(p.day,i),dStart=localMidnight(d,zone),dEnd=localMidnight(shiftDay(d,1),zone),min=archiveLo(values(t,"min"));
      series[1].push(rainDay(r,dEnd));
      frost.push(min!==null&&(min<0||values(t,"min").length===Math.round((dEnd-dStart)/3600000))?Number(min<0):null);
    }else{
      const latest=r.reduce((a,b)=>a&&a.end>b.end?a:b,null),level=rainLevel(latest);
      series[1].push(level!==null&&level>=0?level:null);
    }
  }
  const sumComplete=arr=>arr.length&&arr.every(x=>x!==null)?arr.reduce((a,b)=>a+b,0):null;
  const mean=archiveMean(values(temps,"mean")),peak=archiveHi(values(gusts,"max")),rain=mode==="month"?sumComplete(series[1]):rainDay(byMetric[1],p.end);
  return {series, summary:mode==="month"?[mean,high,low,rain,sumComplete(frost),peak]:[high,low,rain,peak], recorded:series.some(v=>v.some(x=>x!==null))||[high,low,rain,peak].some(x=>x!==null)};
}
function archivePlot(a,b,mode,metric,unit){
  const n=mode==="day"?24:Math.max(a.length,b.length,1);
  const domain=[...a,...b].filter(x=>x!==null);
  if(!domain.length)return '<p class="history-foot">Keine Messwerte für diese Auswahl.</p>';
  let lo=metric===0?Math.min(...domain):0,hi=Math.max(...domain);
  if(hi===lo){if(metric===0)lo-=1;hi+=1;}
  const px=i=>42+(i+.5)*292/n,py=v=>124-(v-lo)*105/(hi-lo);
  const ticks=[hi,(hi+lo)/2,lo];
  const paired=a.some(v=>v!==null)&&b.some(v=>v!==null);
  const axis=ticks.map(v=>'<path d="M42 '+py(v)+'H334"/><text x="37" y="'+(py(v)+4)+'" text-anchor="end">'+safe(number(v,1))+'</text>').join("");
  const mark=[0,Math.floor(n/3),Math.floor(2*n/3),n-1].filter((i,k,v)=>v.indexOf(i)===k).map(i=>'<text x="'+px(i)+'" y="145" text-anchor="middle">'+(mode==="day"?String(i).padStart(2,"0")+":00":(i+1)+".")+'</text>').join("");
  const seq=(values,cls)=>{
    if(mode==="month"&&metric===1){
      const w=Math.min(paired?8:17,292/n*(paired ? .37 : .56));
      return values.map((v,i)=>{
        if(v===null)return "";
        const x=px(i)+(paired?(cls==="wb-past"?1:-w-1):-w/2);
        const height=v===0?1:Math.max(1,124-py(v));
        return '<rect class="'+cls+'" x="'+x+'" y="'+(124-height)+'" width="'+w+'" height="'+height+'" rx="1"'+(v===0?' opacity=".38"':'')+'/>';
      }).join("");
    }
    let d="",on=false;
    for(let i=0;i<values.length;i++){const v=values[i];if(v===null){on=false;continue;}d+=(on?"L":"M")+px(i)+" "+py(v);on=true;}
    const dots=values.map((v,i)=>v!==null&&(values[i-1]==null&&values[i+1]==null)?'<circle class="'+cls+'" cx="'+px(i)+'" cy="'+py(v)+'" r="2.7"/>':"").join("");
    return '<path class="'+cls+'" d="'+d+'"/>'+dots;
  };
  return '<svg class="wb-archive-plot" data-plot-measure="'+metric+'" viewBox="0 0 342 152" role="img" aria-label="'+safe(archiveMeasures[metric]+(unit?" in "+unit:"")+", ausgewählter Zeitraum und Vorjahr")+'">'+axis+mark+seq(a,"wb-now")+seq(b,"wb-past")+'</svg>';
}
const archiveTheme=`
  .wb-archive{display:grid;gap:14px;--wb-old:#c2ccf7}
  :host([data-contrast="light"]) .wb-archive{--wb-old:#4753a0}
  .wb-archive-nav{display:grid;gap:12px;padding:12px;border:1px solid var(--border);border-radius:12px;background:var(--card,var(--raised))}
  .wb-archive-nav .segments>button{min-height:44px}
  .wb-archive-date{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:stretch;gap:8px}
  .wb-archive-nav button,.wb-archive-nav input,.wb-archive-nav select{font:inherit;min-height:44px;min-width:0}
  .wb-archive-date button,.wb-archive-actions button,.wb-archive-picker :is(input,select,button){border:1px solid var(--border);border-radius:8px;background:var(--raised);color:inherit;padding:5px 9px}
  .wb-archive-date button{font-size:23px;color:var(--accent);line-height:1}.wb-archive-date button:disabled{opacity:.42}
  .wb-archive-date div{text-align:center;align-content:center;line-height:1.25;overflow-wrap:anywhere}
  .wb-archive-date span,.wb-archive-prior,.wb-archive-picker label>span{display:block;color:var(--secondary);font-size:13px}
  .wb-archive-date strong{font-size:18px}.wb-archive-prior{margin:0;text-align:center}.wb-archive-prior strong{color:var(--wb-old)}
  .wb-archive-actions{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:start}
  .wb-archive-actions>details{min-width:0}.wb-archive-actions summary{min-height:44px;align-content:center;color:var(--accent);font-weight:720;cursor:pointer}
  .wb-archive-picker{display:grid;gap:8px;padding-top:5px}.wb-archive-picker label{display:grid;gap:4px;min-width:0}
  .wb-archive-fields{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:6px}
  .wb-archive-picker :is(input,select){width:100%;box-sizing:border-box;font-size:16px}
  .wb-archive-picker button{color:var(--accent);font-weight:720}.wb-archive-picker p{margin:0;color:var(--secondary);font-size:13px}
  .wb-archive table{width:100%;border-collapse:collapse;table-layout:auto;font-variant-numeric:tabular-nums}
  .wb-archive td,.wb-archive th{border-bottom:1px solid var(--border);padding:10px 0 10px 7px;text-align:right;font-size:14px;line-height:1.26}
  .wb-archive tr>:first-child{padding-left:0;text-align:left;color:var(--secondary)}
  .wb-archive tbody td{font-weight:750;white-space:nowrap;font-size:16px}
  .wb-archive tbody tr:last-child>*{border-bottom:0}
  .wb-archive .wb-past{color:var(--wb-old)}
  .wb-archive{--wb-archive-selected:#76ded3;--wb-archive-previous:#c3b9eb;--wb-archive-hot:#ffc27e;--wb-archive-cold:#a9d8fa;--wb-archive-rain:#81c4ff;--wb-archive-wind:#83ddd0;--wb-archive-muted:#9aabba;--wb-archive-focus-bg:rgba(118,222,211,.045);--wb-archive-prior-bg:rgba(195,185,235,.060);--wb-archive-divider:rgba(190,213,243,.22)}
  :host([data-contrast="light"]) .wb-archive{--wb-archive-selected:#176458;--wb-archive-previous:#584783;--wb-archive-hot:#8b4b12;--wb-archive-cold:#285e82;--wb-archive-rain:#1b5b9e;--wb-archive-wind:#176458;--wb-archive-muted:#526577;--wb-archive-focus-bg:rgba(23,100,88,.045);--wb-archive-prior-bg:rgba(88,71,131,.055);--wb-archive-divider:rgba(66,83,115,.26)}
  :host([data-contrast="high"]) .wb-archive{--wb-archive-muted:var(--secondary);--wb-archive-divider:var(--border)}
  .wb-archive-date strong{color:var(--wb-archive-selected)}.wb-archive-prior strong{color:var(--wb-archive-previous)}
  #archive-compare-table .wb-summary-table{table-layout:fixed;border-collapse:separate;border-spacing:0}
  #archive-compare-table .wb-summary-table col:first-child{width:46%}
  #archive-compare-table .wb-summary-table col:not(:first-child){width:27%}
  #archive-compare-table .wb-summary-table :is(td,th):not(:first-child){padding-inline:6px}
  #archive-compare-table .wb-summary-table :is(td,th):nth-child(2){background:var(--wb-archive-focus-bg)}
  #archive-compare-table .wb-summary-table :is(td,th):nth-child(3){background:var(--wb-archive-prior-bg);border-inline-start:1px solid var(--wb-archive-divider)}
  #archive-compare-table .wb-summary-table thead th{padding-block:11px;text-align:center;border-radius:8px 8px 0 0}
  #archive-compare-table .wb-summary-table thead th:first-child{text-align:start;font-size:12px;letter-spacing:.055em;text-transform:uppercase}
  #archive-compare-table .wb-summary-table thead th:nth-child(2){color:var(--wb-archive-selected)}
  #archive-compare-table .wb-summary-table thead th:nth-child(3){color:var(--wb-archive-previous)}
  #archive-compare-table .wb-summary-year{display:block;font-size:20px;line-height:1.15;font-weight:760}
  #archive-compare-table .wb-summary-period{display:block;font-size:11px;line-height:1.25;color:var(--secondary);font-weight:550;margin-top:3px}
  #archive-compare-table .wb-summary-table tbody th{padding-inline-end:5px;font-weight:660;overflow-wrap:normal}
  #archive-compare-table .wb-summary-table tbody td{color:var(--wb-row-value,var(--text,inherit));letter-spacing:-.02em}
  #archive-compare-table .wb-summary-table td .measure-unit{color:inherit;font-size:.72em}
  #archive-compare-table .wb-summary-table tbody tr:last-child td{border-radius:0 0 8px 8px}
  #archive-compare-table .wb-summary-table [data-wb-tone="hot"]{--wb-row-value:var(--wb-archive-hot)}
  #archive-compare-table .wb-summary-table [data-wb-tone="cold"]{--wb-row-value:var(--wb-archive-cold)}
  #archive-compare-table .wb-summary-table [data-wb-tone="rain"]{--wb-row-value:var(--wb-archive-rain)}
  #archive-compare-table .wb-summary-table [data-wb-tone="wind"]{--wb-row-value:var(--wb-archive-wind)}
  #archive-compare-table .wb-summary-dot{display:inline-block;width:6px;height:6px;margin-inline:1px 6px;border-radius:50%;vertical-align:.12em;background:var(--wb-row-value,var(--secondary))}
  #archive-compare-table .wb-summary-missing{color:var(--wb-archive-muted)}
  @media(max-width:370px){#archive-compare-table .wb-summary-table tbody th{font-size:12.5px}#archive-compare-table .wb-summary-table tbody td{font-size:14px}#archive-compare-table .wb-summary-table :is(td,th):not(:first-child){padding-inline:4px}}
  .wb-archive-plot{width:100%;display:block;margin-top:8px;overflow:visible}
  .wb-archive-plot text{fill:var(--secondary);font-size:10px}
  .wb-archive-plot path{stroke:var(--border,#314c60);fill:none}
  .wb-archive-plot path.wb-now,.wb-archive-plot path.wb-past{fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  #archive-compare-plot{--wb-series:#7bdccf;--wb-plot-prior:#beccfa}
  #archive-compare-plot[data-measure="1"]{--wb-series:#72b9ff}
  #archive-compare-plot[data-measure="0"]{--wb-series:#ffc27b}
  :host([data-contrast="light"]) #archive-compare-plot{--wb-series:#267064;--wb-plot-prior:#525eb0}
  :host([data-contrast="light"]) #archive-compare-plot[data-measure="1"]{--wb-series:#1867af}
  :host([data-contrast="light"]) #archive-compare-plot[data-measure="0"]{--wb-series:#9b5715}
  .wb-archive-plot path.wb-now{stroke:var(--wb-series,#7bdccf)}.wb-archive-plot path.wb-past{stroke:var(--wb-plot-prior,#beccfa);stroke-dasharray:5 4}
  .wb-archive-plot rect.wb-now,.wb-archive-plot circle.wb-now{fill:var(--wb-series,#7bdccf)}.wb-archive-plot rect.wb-past,.wb-archive-plot circle.wb-past{fill:var(--wb-plot-prior,#beccfa)}
  .wb-archive-plot-caption{display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap;margin:10px 0 0;color:var(--secondary,#a8bfce);font-size:13px}
  .wb-archive-plot-caption strong{color:inherit}
  .wb-archive-values{margin-top:12px;border-top:1px solid var(--border,#314c60);padding-top:10px}
  .wb-archive-values summary{font-weight:700;color:var(--wb-series,#7bdccf);cursor:pointer}
  .wb-archive-values table{margin-top:5px}

  .wb-archive-legend{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;font-weight:650}
  .wb-archive-legend span:before{content:"";display:inline-block;width:17px;border-top:2px solid currentColor;vertical-align:middle;margin-right:6px}
  .wb-archive-legend .wb-past:before{border-top-style:dashed}.wb-archive-legend .wb-now{color:var(--wb-series,#7bdccf)}
  .wb-archive-raw summary{font-weight:700;color:var(--accent);cursor:pointer}.wb-archive-raw[open] summary{margin-bottom:12px}
`;

const astroEventSources={imo26:"https://www.imo.net/files/meteor-shower/cal2026.pdf",imo27:"https://www.imo.net/files/data/calendar/cal2027.pdf",nasa:"https://eclipse.gsfc.nasa.gov/OH/OH2027.html",naoj:"https://eco.mtk.nao.ac.jp/cgi-bin/koyomi/cande/phenomena_en.cgi?lst=1&year=2027"};
// Editorial observing calendar. Date spans are local, peak forecasts are not guarantees.
const astroHighlights=[
  ["2026-12-22","2026-12-23","Sternschnuppen","Ursiden","Kleiner Meteorstrom aus Richtung Kleiner Bär. Der fast volle Mond überstrahlt schwächere Sternschnuppen.","imo26"],
  ["2027-01-03","2027-01-04","Sternschnuppen","Quadrantiden","Kurzes, kräftiges Sternschnuppenmaximum. Hier lohnt sich ein Blick in der zweiten Nachthälfte; die schmale Mondsichel stört wenig.","imo27"],
  ["2027-02-11","2027-02-11","Planet","Jupiter in Opposition","Jupiter steht der Sonne gegenüber und ist daher fast die ganze Nacht zu sehen. Im Fernglas sind bei guter Sicht seine größten Monde erkennbar.","naoj"],
  ["2027-02-20","2027-02-21","Finsternis","Halbschatten-Mondfinsternis","Der Mond streift nur den Halbschatten der Erde. Rund um das Maximum um 00:13 Uhr Ortszeit wirkt ein Teil der Mondscheibe etwas dunkler, nicht rot.","nasa"],
  ["2027-04-22","2027-04-23","Sternschnuppen","Lyriden","Sternschnuppen aus Richtung Leier. Der helle Mond kurz nach Vollmond erschwert den Blick auf schwächere Meteore.","imo27"],
  ["2027-08-02","2027-08-02","Finsternis","Partielle Sonnenfinsternis","In Dettenhofen verdeckt der Mond nur einen Teil der Sonne. Die Totalität ist weiter südlich zu sehen. Direkt nur mit geeigneter Sonnenfinsternisbrille beobachten; für Kameras, Ferngläser und Teleskope braucht es einen geeigneten Sonnenfilter vor der Optik.","nasa"],
  ["2027-08-12","2027-08-13","Sternschnuppen","Perseiden","Der bekannte August-Meteorstrom aus Richtung Perseus. Der zunehmende Mond hellt den Himmel zunächst auf; nach Monduntergang sind schwächere Meteore leichter zu sehen.","imo27"],
  ["2027-12-14","2027-12-15","Sternschnuppen","Geminiden","Ein kräftiger Dezember-Meteorstrom aus Richtung Zwillinge. 2027 fällt das Maximum in die Vollmondzeit; vor allem helle Meteore dürften auffallen.","imo27"]
];
function upcomingLunarPhases(phaseAt,start){
  const targets=[["new",0],["full",.5]],step=6*3600000,stop=start+38*86400000;
  const signed=(p,target)=>((p-target+1.5)%1)-.5;
  const result={new:[],full:[]};let prev=phaseAt(start);
  for(let t=start+step;t<=stop;t+=step){
    const next=phaseAt(t);
    for(const [name,target] of targets){
      if(!(signed(prev,target)<0&&signed(next,target)>=0))continue;
      let lo=t-step,hi=t;
      while(hi-lo>1000){const mid=(lo+hi)/2;if(signed(phaseAt(mid),target)>=0)hi=mid;else lo=mid;}
      result[name].push(Math.round((hi+lo)/2));
    }
    prev=next;
  }
  return result;
}
function astroAlmanacMarkup(today,zone,nextNew,nextFull){
  const calDate=new Intl.DateTimeFormat("de-DE",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
  const localDate=new Intl.DateTimeFormat("de-DE",{weekday:"short",day:"numeric",month:"long",year:"numeric",timeZone:zone});
  const localTime=new Intl.DateTimeFormat("de-DE",{hour:"2-digit",minute:"2-digit",timeZone:zone,hourCycle:"h23"});
  const when=ms=>Number.isFinite(ms)?'<time datetime="'+new Date(ms).toISOString()+'"><strong>'+safe(localDate.format(ms))+'</strong><span>ca. '+safe(localTime.format(ms))+' Uhr</span></time>':'<strong>Kein Termin verfügbar</strong>';
  const phase=(type,label,ms,desc)=>'<div class="astro-next-phase" data-phase="'+type+'"><i aria-hidden="true"></i><div><h3>'+label+'</h3>'+when(ms)+'<p>'+desc+'</p></div></div>';
  const dated=(first,last)=>{
    const a=calDate.format(new Date(first+"T12:00:00Z")),b=calDate.format(new Date(last+"T12:00:00Z"));
    return first===last?a:first.slice(0,7)===last.slice(0,7)?Number(first.slice(8))+".–"+b:a+" bis "+b;
  };
  const entries=astroHighlights.filter(e=>e[1]>=today),sourceLabel={imo26:"IMO",imo27:"IMO",nasa:"NASA",naoj:"NAOJ"};
  const event=([start,end,type,title,description,source])=>'<li class="astro-almanac-event"><div class="astro-event-date"><time datetime="'+start+'">'+safe(dated(start,end))+'</time><span>'+safe(type)+'</span></div><h3>'+safe(title)+'</h3><p>'+safe(description)+'</p><a href="'+safe(astroEventSources[source])+'" target="_blank" rel="noopener noreferrer" aria-label="Quelle für '+safe(title)+': '+sourceLabel[source]+'">'+sourceLabel[source]+'</a>'+((source==='nasa'&&title==='Partielle Sonnenfinsternis')?' <a href="https://science.nasa.gov/eclipses/safety/" target="_blank" rel="noopener noreferrer">Sicher beobachten</a>':'')+'</li>';
  return '<section class="card" aria-labelledby="astro-next-title"><div class="astro-title"><h2 id="astro-next-title">Nächster Neu- und Vollmond</h2><span class="quiet">Ortszeit</span></div><div class="astro-next-phases">'+phase('new','Neumond',nextNew,'Rund um Neumond stört kaum Mondlicht bei Himmelsaufnahmen.')+phase('full','Vollmond',nextFull,'Der helle Mond erschwert Aufnahmen schwacher Himmelsobjekte.')+'</div><p class="quiet">Berechnete Phasenzeitpunkte, nicht Mondaufgang oder Monduntergang.</p></section>'+
    '<details class="card astro-events-fold" id="astro-events-fold"><summary id="astro-events-title"><strong>Besondere Himmelsereignisse</strong></summary><p class="secondary">Was sich bei klarem Himmel in der Region zu beobachten lohnt.</p>'+
    (entries.length?'<ol class="astro-events-list">'+entries.slice(0,3).map(event).join('')+'</ol>':'<p class="secondary">Für die Zukunft sind noch keine weiteren Termine im Kalender hinterlegt.</p>')+
    (entries.length>3?'<details id="astro-events-more"><summary>Weitere Termine bis Ende 2027</summary><ol class="astro-events-list" start="4">'+entries.slice(3).map(event).join('')+'</ol></details>':'')+'</details>';
}
const astroAlmanacTheme=`
  .astro-almanac{display:grid;gap:14px;margin-top:14px}
  .astro-next-phases{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:12px 0}
  .astro-next-phase{display:flex;gap:10px;padding:12px;min-width:0;border:1px solid var(--border,#2c4a5d);border-radius:11px;background:var(--raised,#193347)}
  .astro-next-phase i{display:block;width:24px;height:24px;flex:none;margin-top:2px;border-radius:50%;border:1px solid #9aa8bb;background:#162337}
  .astro-next-phase[data-phase="full"] i{background:#e5e9fb;border-color:#a6afca;box-shadow:0 0 11px #c6d3ff45}
  .astro-next-phase h3,.astro-almanac-event h3{margin:0 0 5px;font-size:16px;line-height:1.25}
  .astro-next-phase time{display:grid;gap:1px;line-height:1.32}.astro-next-phase time span{font-variant-numeric:tabular-nums;color:var(--secondary,#adc3cf)}
  .astro-next-phase p,.astro-almanac-event p{margin:6px 0 0;font-size:14px;color:var(--secondary,#adc3cf);line-height:1.45}
  .astro-events-list{display:grid;gap:0;list-style:none;padding:0;margin:6px 0 0}
  .astro-almanac-event{padding:12px 0;border-top:1px solid var(--border,#2c4a5d)}
  .astro-event-date{display:flex;flex-wrap:wrap;gap:5px 12px;align-items:baseline;color:var(--secondary,#adc3cf);font-size:13px;margin-bottom:4px}
  .astro-event-date time,.astro-almanac summary,.astro-almanac-event a{color:var(--accent,#83e2d7);font-weight:700}
  .astro-almanac-event a{display:inline-block;font-size:12px;margin:5px 8px 0 0}
  .astro-almanac summary{cursor:pointer;padding:7px 0}
  .astro-events-fold>summary{min-height:44px;box-sizing:border-box;align-content:center;color:inherit;font-size:clamp(17px,4vw,21px);line-height:1.28}
  .astro-events-fold>summary::marker{color:var(--accent,#83e2d7)}
  .astro-events-fold[open]>summary{margin-bottom:8px}
  @media(max-width:480px){.astro-next-phases{grid-template-columns:1fr}}
`;
const skyControlTheme=`
  .wb-credit-steel{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;width:clamp(117px,33vw,130.5px);height:44px;min-width:0;color:rgb(200 203 207 / 70%);--wb-steel-light:#242b33}
  .wb-credit-metal{position:absolute;inset:9.25px 0;border-radius:4px;border:1px solid #2b333b;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%2242%22%3E%3Cpath%20d%3D%22M-62.7%2026.32h171.2%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.05%22%2F%3E%3Cpath%20d%3D%22M5.0%206.37h93.3%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.11%22%2F%3E%3Cpath%20d%3D%22M-60.0%2020.84h118.3%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.14%22%2F%3E%3Cpath%20d%3D%22M17.1%2038.93h71.7%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.12%22%2F%3E%3Cpath%20d%3D%22M-57.5%2021.75h75.6%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M-27.8%2011.32h93.5%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M-0.1%203.49h180.6%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.07%22%2F%3E%3Cpath%20d%3D%22M104.7%2028.15h71.8%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.12%22%2F%3E%3Cpath%20d%3D%22M-25.8%2030.46h125.4%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M63.2%2039.40h51.8%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M12.6%2028.43h104.6%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M-19.7%2017.45h175.3%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M-42.5%2010.03h177.0%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.07%22%2F%3E%3Cpath%20d%3D%22M-67.4%200.03h122.8%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M27.0%2040.40h167.9%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M-47.4%2041.53h161.1%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M67.9%2026.89h114.3%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M51.2%2030.21h148.8%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M78.2%205.01h34.2%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.11%22%2F%3E%3Cpath%20d%3D%22M72.0%201.74h146.5%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M22.8%2038.39h86.2%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M96.6%2024.69h49.5%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.12%22%2F%3E%3Cpath%20d%3D%22M18.7%2026.89h54.7%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.07%22%2F%3E%3Cpath%20d%3D%22M-38.7%2036.24h64.9%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M-7.4%2010.93h135.9%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.05%22%2F%3E%3Cpath%20d%3D%22M44.8%206.02h59.4%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M69.4%205.79h138.1%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.14%22%2F%3E%3Cpath%20d%3D%22M87.4%208.05h55.3%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M71.8%2038.14h134.7%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M1.3%2032.77h53.3%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.07%22%2F%3E%3Cpath%20d%3D%22M-68.7%206.69h139.7%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M-27.8%201.27h91.8%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M-69.5%2038.92h171.3%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.05%22%2F%3E%3Cpath%20d%3D%22M32.3%2023.58h88.0%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M56.4%2041.97h98.9%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M4.2%2019.13h69.0%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M85.4%201.65h181.4%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M-3.6%201.30h183.5%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.11%22%2F%3E%3Cpath%20d%3D%22M39.1%2021.52h173.0%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M9.6%2018.14h39.7%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M-68.6%2018.23h33.1%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M95.0%201.16h104.5%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.15%22%2F%3E%3Cpath%20d%3D%22M67.4%2038.83h114.4%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M-16.7%2026.26h148.2%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M92.6%2024.29h68.5%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M-15.4%2020.83h54.4%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M34.2%2027.16h116.3%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M100.5%208.92h108.0%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M93.3%201.26h125.1%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M47.0%2012.58h152.1%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.11%22%2F%3E%3Cpath%20d%3D%22M88.4%203.64h138.0%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M8.0%2029.26h47.0%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.07%22%2F%3E%3Cpath%20d%3D%22M-10.1%2010.50h77.5%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M-38.7%201.42h62.1%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M106.4%2019.40h142.5%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M95.0%2030.19h137.4%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M21.6%2017.45h74.7%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.15%22%2F%3E%3Cpath%20d%3D%22M-25.0%2035.19h143.4%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M63.1%2025.71h182.2%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M64.7%2036.50h72.9%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M81.9%209.72h169.5%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.14%22%2F%3E%3Cpath%20d%3D%22M14.9%208.70h167.7%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M43.4%2034.09h180.0%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M25.6%2021.06h66.2%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M89.7%2031.26h100.4%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M58.8%2033.86h164.3%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.12%22%2F%3E%3Cpath%20d%3D%22M73.2%2024.41h167.1%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.12%22%2F%3E%3Cpath%20d%3D%22M-37.5%2022.85h174.6%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M0.8%206.43h136.8%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.12%22%2F%3E%3Cpath%20d%3D%22M-33.6%2011.80h50.0%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M-49.3%2021.07h64.3%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.09%22%2F%3E%3Cpath%20d%3D%22M107.9%2013.18h81.7%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.12%22%2F%3E%3Cpath%20d%3D%22M-1.1%2026.18h100.5%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.11%22%2F%3E%3Cpath%20d%3D%22M30.8%202.99h170.2%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M-22.1%201.10h72.0%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M53.4%2013.73h94.4%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.11%22%2F%3E%3Cpath%20d%3D%22M-33.2%204.14h59.2%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M89.6%209.39h169.0%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.07%22%2F%3E%3Cpath%20d%3D%22M71.6%2012.26h146.7%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.12%22%2F%3E%3Cpath%20d%3D%22M20.4%204.73h164.8%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M38.0%204.75h108.2%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.07%22%2F%3E%3Cpath%20d%3D%22M76.3%208.53h137.9%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.12%22%2F%3E%3Cpath%20d%3D%22M-45.4%2039.20h87.7%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.05%22%2F%3E%3Cpath%20d%3D%22M-28.0%201.07h127.7%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.15%22%2F%3E%3Cpath%20d%3D%22M67.7%2025.40h151.7%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.05%22%2F%3E%3Cpath%20d%3D%22M31.3%2029.68h94.0%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.13%22%2F%3E%3Cpath%20d%3D%22M67.2%2037.56h77.6%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.05%22%2F%3E%3Cpath%20d%3D%22M-16.0%202.43h89.9%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.14%22%2F%3E%3Cpath%20d%3D%22M4.0%2030.53h140.3%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M-66.5%2019.95h65.3%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.06%22%2F%3E%3Cpath%20d%3D%22M-41.7%2010.14h160.3%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.15%22%2F%3E%3Cpath%20d%3D%22M76.0%2027.37h59.6%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.10%22%2F%3E%3Cpath%20d%3D%22M79.3%2027.78h156.8%22%20stroke%3D%22%23202930%22%20stroke-width%3D%22.45%22%20opacity%3D%220.08%22%2F%3E%3Cpath%20d%3D%22M71.1%204.40h175.9%22%20stroke%3D%22%23fff%22%20stroke-width%3D%22.45%22%20opacity%3D%220.14%22%2F%3E%3C%2Fsvg%3E") repeat center/248px 56px,linear-gradient(#1e252c,var(--wb-steel-light) 48%,#1e252c);box-shadow:inset 0 1px 0 #d7d9da08;overflow:hidden}
  .wb-credit-steel[data-hit="3"]{--wb-steel-light:#272f37}
  .wb-credit-glint{position:absolute;inset:0 auto 0 0;width:30%;opacity:0;pointer-events:none;background:linear-gradient(104deg,transparent 16%,#cbd7e2 49%,transparent 80%)}
  .wb-credit-engraving{position:relative;display:inline-flex;align-items:baseline;gap:3px;margin:0;line-height:1;font-size:clamp(10.5px,3vw,11.75px);font-weight:650;letter-spacing:.018em;white-space:nowrap;color:inherit;text-shadow:0 1px 0 #11171da0;pointer-events:none}
  .wb-credit-by{font-family:"Snell Roundhand","Segoe Script","Apple Chancery",cursive;font-size:.9em;font-weight:700;font-style:italic;letter-spacing:.02em;color:inherit}
  .wb-credit-hit,.wb-credit-steel .wb-credit-arrow{position:absolute;z-index:3;inset:0;display:grid;place-items:center;border:0;border-radius:8px;background:transparent;color:inherit;padding:0;touch-action:manipulation;cursor:pointer;text-decoration:none}
  .wb-credit-steel [hidden]{display:none!important}
  .wb-credit-steel .wb-credit-arrow{inset:0;width:100%;justify-items:end;padding-inline-end:4px;color:inherit}
  .wb-credit-arrow svg{width:10px;height:10px;fill:currentColor}
  .wb-credit-hit:focus-visible,.wb-credit-arrow:focus-visible{outline:2px solid #76e3da;outline-offset:1px}
  .wb-credit-cracks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.wb-credit-crack{opacity:0;transition:opacity 85ms}.wb-credit-steel[data-hit="1"] .wb-credit-c1,.wb-credit-steel[data-hit="2"] .wb-credit-crack{opacity:1}.wb-credit-steel[data-hit="3"] .wb-credit-cracks{display:none}
  .wb-credit-shard{position:absolute;top:24px;left:var(--sx);height:calc(var(--ss) * .8);width:var(--ss);pointer-events:none;z-index:4;opacity:0;background:linear-gradient(148deg,#babdbf,#85888a 45%,#383a3c 80%,#a6a8aa);clip-path:polygon(5% 12%,69% 0,100% 55%,56% 100%,0 76%)}
  .wb-credit-steel[data-break] .wb-credit-shard{animation:wb-credit-fall var(--st) cubic-bezier(.36,.1,.76,1) var(--sd) both}
  @keyframes wb-credit-fall{0%{opacity:1;transform:translate(0,0) rotate(-22deg)}16%{opacity:1;transform:translate(calc(var(--dx) * .35),-5px) rotate(25deg)}65%{opacity:.9}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--sr))}}
  .wb-credit-status{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  @media(prefers-reduced-motion:reduce){.wb-credit-steel[data-break] .wb-credit-shard{animation:none}}

  .hero-sky[data-sky-style="body"]{--sky-caption-space:8px;cursor:default}
  @media(max-width:660px){.hero-sky[data-sky-style="body"]{--sky-caption-space:32px}}
  #sky-mini-play{color:#7df6a6;--wb-key-light:#7df6a6;--wb-key-glow:#4eef7d49}
  #sky-mini-play[data-mini-state="loading"]{color:#ffdc91;--wb-key-light:#ffdc91;--wb-key-glow:#ffce7042}
  #sky-mini-play[data-mini-state="playing"]{color:#ff737b;--wb-key-light:#ff737b;--wb-key-glow:#ff49575e}
  #sky-mini-play .mini-stop-shape{display:none;fill:currentColor}
  #sky-mini-play[data-mini-state="playing"] .mini-play-shape{display:none}
  #sky-mini-play[data-mini-state="playing"] .mini-stop-shape{display:inline}
  #sky-mini-play[data-mini-state="returning"]{pointer-events:none}
  #sky-mini-play::before{border-color:transparent;background:radial-gradient(ellipse at center,var(--wb-key-glow),transparent 74%);pointer-events:none}
  @media(prefers-reduced-motion:no-preference){#sky-mini-play svg{transition:transform 90ms ease-out}#sky-mini-play:active svg{transform:translateY(1px) scale(.93)}}
  #sky-mini-play svg{filter:drop-shadow(0 0 3px var(--wb-key-light)) drop-shadow(0 1px 1px #070d11)}
  #sky-mini-play:focus-visible::before{border-color:var(--wb-key-light)}
`;
const WEATHER={
  "clear-night":["Klar","moon"],"sunny":["Sonnig","sun"],"partlycloudy":["Teilweise bewölkt","sky"],"cloudy":["Bewölkt","cloud"],
  "rainy":["Regen","rain"],"pouring":["Starkregen","rain"],"fog":["Nebel","fog"],"hail":["Hagel","storm"],
  "lightning":["Gewitter","storm"],"lightning-rainy":["Gewitter mit Regen","storm"],"snowy":["Schnee","snow"],
  "snowy-rainy":["Schneeregen","snow"],"windy":["Windig","wind"],"windy-variant":["Windig","wind"],
  "exceptional":["Außergewöhnlich","cloud"],
};
const wx=(code)=>Object.hasOwn(WEATHER,code)?WEATHER[code]:["Keine Angabe","cloud"];
function forecastHourAtNight(at, location){
  const lat=location?.latitude, lon=location?.longitude;
  if(!Number.isFinite(at)||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return false;
  // Approximate solar elevation for the forecast instant and station, not the viewer's time zone.
  const rad=Math.PI/180, days=at/86400000-10957.5;
  const mean=(280.46+.9856474*days)*rad, anomaly=(357.528+.9856003*days)*rad;
  const ecliptic=mean+(1.915*Math.sin(anomaly)+.020*Math.sin(2*anomaly))*rad;
  const tilt=(23.439-.0000004*days)*rad;
  const decl=Math.asin(Math.sin(tilt)*Math.sin(ecliptic));
  const ra=Math.atan2(Math.cos(tilt)*Math.sin(ecliptic),Math.cos(ecliptic));
  const hourAngle=(280.46061837+360.98564736629*days+lon)*rad-ra;
  return Math.sin(lat*rad)*Math.sin(decl)+Math.cos(lat*rad)*Math.cos(decl)*Math.cos(hourAngle)<Math.sin(-.833*rad);
}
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
const nav=[["overview","Übersicht","grid"],["forecast","Vorhersage","sky"],["archive","Archiv","archive"],["allsky","Allsky","camera"],["astronomy","Astronomie","moon"]];
const contrastProfiles=[["night","Nachtblau"],["light","Hell"],["high","Hoher Kontrast"],
  ["petrol","Petrol"],["copper","Kupfer"],["oled","OLED-Schwarz"]];
const contrastKey="wetterblick-contrast";
const byKey=new Map(metrics.map(m=>[m.key,m]));
const sensor=(s)=>typeof s==="string"&&/^sensor\.[a-z0-9_]+$/.test(s);
const entity=(s,d)=>typeof s==="string"&&new RegExp("^"+d+"\\.[a-z0-9_]+$").test(s);
const DAY=86400000;
const HOUR=3600000;
const forecastTabTheme=`
  #forecast-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
  #forecast-layout>.card{min-width:0}
  #forecast-layout .card-cap{flex-wrap:wrap;gap:4px 10px}
  #local-rain:not([hidden]){display:flex;align-items:center;gap:10px;border-radius:10px;padding:8px 11px;margin:0 0 10px;background:color-mix(in srgb,var(--wx-rain) 12%,transparent);color:var(--wx-rain);font-size:14px;line-height:1.35}
  #local-rain svg{width:24px;height:24px;flex:none}
  #local-rain small{display:block;color:var(--text);font-size:12px;font-variant-numeric:tabular-nums}
  .forecast-brief{margin:0 0 10px;color:var(--text);font-size:14px;line-height:1.35}
  .forecast-hours{display:grid;grid-auto-flow:column;grid-auto-columns:max(47px,calc((100% - 25px)/6));gap:5px;overflow-x:auto;overscroll-behavior-x:contain;touch-action:pan-x pan-y;scroll-snap-type:x proximity;padding:1px 1px 7px}
  .forecast-hour{min-width:0;display:grid;grid-template-rows:auto 24px auto auto;gap:4px;justify-items:center;align-items:center;padding:8px 1px 7px;background:var(--raised,#193347);border:1px solid var(--border,#2e5062);border-radius:9px;white-space:nowrap;scroll-snap-align:start;text-align:center}
  .forecast-hour time{font-size:11px;color:var(--secondary);font-weight:700}
  .forecast-hour svg{width:22px;height:22px;color:var(--accent,#83e2d7)}
  .forecast-hour strong{font-size:16px}.forecast-hour small{font-size:11px;color:var(--secondary);line-height:1.2}
  .forecast-hour small[data-wet="true"],.forecast-day-rain{color:var(--accent,#83e2d7)}
  .forecast-days,.forecast-more-days{display:grid;gap:0}
  .forecast-dayline{display:grid;grid-template-columns:30px minmax(0,1fr) max-content minmax(60px,max-content);gap:7px;align-items:center;min-height:46px;padding:9px 0;border-top:1px solid var(--border,#294858);font-size:16px}
  .forecast-dayline:first-child{border-top:0}
  .forecast-day-kind{display:flex;align-items:center;gap:5px;min-width:0;color:var(--secondary);font-size:14px;line-height:1.2}
  .forecast-day-kind span{min-width:0;overflow-wrap:anywhere;hyphens:auto}
  .forecast-day-kind svg{width:19px;height:19px;flex:none;color:var(--accent,#83e2d7)}
  .forecast-day-temp,.forecast-day-rain{white-space:nowrap;text-align:right}.forecast-day-rain{font-size:14px}
  .forecast-range{display:inline-flex;align-items:center;justify-content:flex-end;gap:8px;white-space:nowrap;font-variant-numeric:tabular-nums;max-width:100%}
  .forecast-range-part{display:inline-flex;align-items:center;gap:3px;color:var(--text);line-height:1.15}
  .forecast-range-part svg{width:20px;height:20px;flex:none;color:#35b5ff}
  .forecast-range-part[data-limit="high"] svg{color:#ff5863}
  :host([data-contrast="light"]) .forecast-range-part svg{color:#006ab1}
  :host([data-contrast="light"]) .forecast-range-part[data-limit="high"] svg{color:#c02036}
  .short-outlook-value .forecast-range{font-size:clamp(16px,4.8vw,20px)}
  .forecast-day-temp .forecast-range{font-size:18px}
  @media(max-width:350px){.forecast-range{gap:5px}.forecast-range-part{gap:2px}.forecast-range-part svg{width:17px;height:17px}.forecast-day-temp .forecast-range{font-size:16px}}
  .forecast-disclosure{margin-top:7px;border-top:1px solid var(--border,#294858);padding-top:8px}
  .forecast-disclosure>summary{cursor:pointer;color:var(--accent,#83e2d7);font-size:13px;font-weight:650}
  .forecast-cloud-chart{display:block;width:100%;height:auto;margin:8px 0 0;--cloud-line:#a9c5e1;--cloud-window:#68dccb;--cloud-grid:#2f4d5e;--cloud-axis:#b1c6d3}
  :host([data-contrast="light"]) .forecast-cloud-chart{--cloud-line:#486685;--cloud-window:#287369;--cloud-grid:#c3d4dd;--cloud-axis:#4f6472}
  .forecast-cloud-chart text{fill:var(--cloud-axis);font-size:12px;font-variant-numeric:tabular-nums}
  .forecast-cloud-chart .cloud-gridline{stroke:var(--cloud-grid);stroke-width:1}
  .forecast-cloud-chart .cloud-plotline{stroke:var(--cloud-line);stroke-width:2.2;fill:none;stroke-linecap:round;stroke-linejoin:round}
  .forecast-cloud-chart .cloud-point{fill:var(--cloud-line)}
  .forecast-cloud-chart .cloud-band{fill:var(--cloud-window);fill-opacity:.16}
  .forecast-cloud-chart .cloud-band-edge{stroke:var(--cloud-window);stroke-width:1;stroke-opacity:.72;stroke-dasharray:3 3}
  .forecast-cloud-chart .cloud-band-base{stroke:var(--cloud-window);stroke-width:3}
  .forecast-cloud-caption{display:flex;flex-wrap:wrap;gap:6px 13px;color:var(--secondary,#adc3cf);font-size:12px;line-height:1.35;margin:5px 0 10px}
  .forecast-cloud-caption span{display:inline-flex;align-items:center;gap:5px}
  .forecast-cloud-caption i{display:inline-block;width:12px;height:7px;border-radius:2px;background:#68dccb33;border:1px solid #68dccb}
  :host([data-contrast="light"]) .forecast-cloud-caption i{border-color:#287369;background:#28736933}
  @media(min-width:1000px){#forecast-layout{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start}#forecast-layout>.forecast-hours-card,#forecast-layout>.cloud-card{grid-column:1/-1} .forecast-hours{grid-auto-columns:max(58px,calc((100% - 55px)/12))}}
  @media(max-width:350px){.forecast-dayline{grid-template-columns:23px minmax(0,1fr) max-content minmax(50px,max-content);gap:4px}.forecast-day-temp{font-size:15px}.forecast-day-rain{font-size:13px}}
`;
function forecastRange(low,high,u){
  const part=(value,isLow)=>{
    if(!Number.isFinite(value))return "";
    const n=Math.round(value), sign=n<0?"−":n>0?"+":"", reading=sign+number(Math.abs(n),0);
    const spoken=(isLow?"Tiefsttemperatur ":"Höchsttemperatur ")+reading+unitsUI(n,u);
    const visible=reading+(u.startsWith("°")?"°":unitsUI(n,u));
    const path=isLow?"M8 2.5v11m-4.5-4.5 4.5 4.5 4.5-4.5":"M8 13.5v-11m-4.5 4.5 4.5-4.5 4.5 4.5";
    return `<span class="forecast-range-part" data-limit="${isLow?"low":"high"}" role="img" aria-label="${safe(spoken)}" title="${safe(spoken)}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg><span aria-hidden="true">${safe(visible)}</span></span>`;
  };
  const parts=part(low,true)+part(high,false);
  return parts?`<span class="forecast-range">${parts}</span>`:"–";
}
const RAIN_COUNTER="sensor.ecowitt_wn90lp_regen", RAIN_WINDOW=300000, RAIN_GAP=45000;
function counterSample(state){
  const a=state?.attributes??state?.a;
  const value=asNumber(state?.state??state?.s);
  if(!a||a.register!==364||a.unit_of_measurement!=="mm"||a.state_class!=="total_increasing"||
     a.device_class!=="precipitation"||a.restored||a.stale!==false||a.status!=="fresh"||
     value===null||value<0||typeof a.last_success!=="string")return null;
  const t=toMillis(a.last_success);
  return Number.isFinite(t)?{t,value}:null;
}
function rainWindow(samples,now){
  const end=samples.at(-1);
  if(!end||end.t>now+5000||now-end.t>RAIN_GAP)return null;
  const cutoff=end.t-RAIN_WINDOW;
  let start=end;
  for(let i=samples.length-2;i>=0;i--){
    const prev=samples[i];
    if(start.t-prev.t>RAIN_GAP||prev.value>start.value)break;
    if(prev.t<cutoff)break;
    start=prev;
  }
  // An increase inside the window proves rain. Never infer zero from a short history.
  const delta=end.value-start.value;
  if(!delta&&end.t-start.t<RAIN_WINDOW-15000)return null;
  return {stamp:end.t,rate:delta*12};
}
function stationWeather(code,reading){
  if(!reading)return code;
  if(!reading.rate){
    if(code==="lightning-rainy")return "lightning";
    return code==="rainy"||code==="pouring"?"cloudy":code;
  }
  if(["snowy","snowy-rainy","hail","exceptional","pouring"].includes(code))return code;
  return code==="lightning"||code==="lightning-rainy"?"lightning-rainy":"rainy";
}
function forecastBrief(hours,zone,now){
  const nearby=hours.filter(h=>h.day>=now).slice(0,6),first=nearby[0];
  if(!first)return "Keine weiteren Stundenwerte verfügbar.";
  const clock=h=>time(h.day,zone,forecastClock).replace(/:00$/,"")+" Uhr";
  const dry=h=>h.amount===0&&["clear-night","sunny","partlycloudy","cloudy","fog","windy","windy-variant"].includes(h.code);
  const complete=first.day-now<=HOUR&&nearby.every((h,i)=>!i||h.day-nearby[i-1].day===HOUR);
  if(complete&&nearby.length>=3&&nearby.every(dry))
    return "Ab "+clock(first)+" laut Modell trocken.";
  if(complete){
    const wet=nearby.find(h=>h.ico==="rain"&&(h.amount>0||SHORT_WET.has(h.code)));
    if(wet)return "Ab "+clock(wet)+" laut Modell Regen möglich.";
  }
  return first.condition==="Keine Angabe"?"Keine verlässliche Wetterangabe.":"Um "+clock(first)+" laut Modell "+first.condition+".";
}
const shortForecastTheme=`
  .hero-sky[data-sky-style="body"]{margin-block-start:clamp(35px,10vw,46px)}
  .station-title .station-live-temp{display:inline-flex;align-items:baseline;gap:.17em;flex:none;white-space:nowrap;margin-inline-start:.12em;font-size:clamp(21px,6.65vw,38px);font-weight:850;line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums;color:#ffe1a8}
  .station-title .station-live-temp small{font-size:.64em;font-weight:750;letter-spacing:0}
  :host([data-contrast="light"]) .station-title .station-live-temp{color:#8f4000}
  .station-title .station-live-temp[hidden]{display:none}
  @media(max-width:600px){.hero .station-title .station-live-temp{font-size:.84em}}
  @media(max-width:350px){.hero .station-title .station-live-temp{margin-inline-start:0}}
  .short-hours{margin-block-start:13px;padding-block-start:12px;border-top:1px solid var(--border,#2e5062)}
  .short-hours h3{margin:0 0 8px;color:var(--text);font-size:clamp(16px,2.4vw,20px);line-height:1.2}
  .short-hours-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(4px,1.3vw,9px)}
  .short-hours-grid .forecast-hour{padding-block:7px;gap:3px;grid-template-rows:auto 24px auto auto;white-space:normal}
  .short-hours-grid .forecast-hour time{font-size:clamp(12px,3vw,15px)}
  .short-hours-grid .forecast-hour strong{font-size:clamp(16px,4.2vw,21px)}
  .short-hours-grid .forecast-hour small{font-size:clamp(10px,2.5vw,13px);line-height:1.2;overflow-wrap:anywhere}
  @media(max-width:350px){.short-hours-grid .forecast-hour svg{width:20px;height:20px}}
  .short-outlook{display:grid;gap:7px}
  .short-outlook-row{display:grid;grid-template-columns:34px minmax(0,1fr) max-content;align-items:center;gap:9px;padding:8px 10px;border:1px solid var(--border,#2e5062);border-radius:11px;background:var(--raised,#193347);min-height:53px}
  .short-outlook-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:9px;color:var(--accent,#83e2d7);background:color-mix(in srgb,currentColor 10%,transparent)}
  .short-outlook-icon svg{width:20px;height:20px}
  .short-outlook-when,.short-outlook-value{display:grid;gap:2px;min-width:0;line-height:1.2}
  .short-outlook-when strong{font-size:14px}.short-outlook-when small{font-size:12px;color:var(--secondary);overflow-wrap:anywhere}
  .short-outlook-value{text-align:right;font-size:15px;white-space:nowrap}
  .short-outlook-value small{font-size:11px;font-weight:650;color:var(--accent,#83e2d7)}
  @media(min-width:851px){.short-outlook{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:350px){.short-outlook-row{grid-template-columns:28px minmax(0,1fr) max-content;gap:6px;padding-inline:7px}.short-outlook-icon{width:28px;height:30px}}
`;
const forecastClock={hour:"2-digit",minute:"2-digit",hourCycle:"h23"};
// Compute civil-time boundaries with the configured station timezone, including DST.
function stationHour(day,hour,zone){
  if(hour===0)return localMidnight(day,zone);
  let stamp=localMidnight(day,zone)+hour*HOUR;
  for(let i=0;i<2;i++){
    const [h,m]=time(stamp,zone,forecastClock).split(":").map(Number);
    const drift=(hour*60-h*60-m+2160)%1440-720;
    if(!drift)break;
    stamp+=drift*60000;
  }
  return stamp;
}
function shortForecastPeriods(now,zone,hourly){
  const today=isoDay(now,zone),tomorrow=shiftDay(today,1);
  const at=(d,h)=>stationHour(d,h,zone);
  const dawn=at(today,6), evening=at(today,18), nextDawn=at(tomorrow,6), nextEvening=at(tomorrow,18);
  const day={label:"Heute",start:dawn,end:evening};
  const night={label:"Heute Nacht",start:evening,end:nextDawn,night:true};
  const next={label:"Morgen",start:nextDawn,end:nextEvening};
  if(now<dawn)return [{label:"Bis 6 Uhr",start:at(today,0),end:dawn,night:true},day];
  if(now>=evening)return [night,next];
  const showNight=!summarizeShortForecast(hourly,day,now).hasData&&summarizeShortForecast(hourly,night,now).hasData;
  return [showNight?night:day,next];
}
function shortForecastAppearance(code,period){
  if(period.night){
    if(code==="sunny")return ["Klar","moon"];
    if(code==="partlycloudy")return [wx(code)[0],"sky-night"];
  }
  return wx(code);
}
const SHORT_WET=new Set(["rainy","pouring","hail","lightning-rainy","snowy","snowy-rainy"]);
function summarizeShortForecast(raw,period,now){
  const {start,end}=period, from=Math.max(start,now);
  const byTime=new Map();
  for(const entry of Array.isArray(raw)?raw:[]){
    const stamp=toMillis(entry?.datetime);
    if(Number.isFinite(stamp)&&stamp>=start&&stamp+HOUR>from&&stamp<end)byTime.set(stamp,entry);
  }
  const rows=[...byTime.values()];
  const temps=rows.map(r=>asNumber(r.temperature)).filter(v=>v!==null);
  const kinds=new Map();
  for(const {condition} of rows)if(Object.hasOwn(WEATHER,condition))kinds.set(condition,(kinds.get(condition)||0)+1);
  // The precipitation amount belongs to an hourly interval. Do not count elapsed time or missing hours as zero.
  const first=start+Math.ceil((from-start)/HOUR)*HOUR;
  let total=0,complete=first<end;
  for(let stamp=first;stamp<end;stamp+=HOUR){
    const amount=asNumber(byTime.get(stamp)?.precipitation);
    if(amount===null||amount<0){complete=false;break;}
    total+=amount;
  }
  const ordered=[...kinds.keys()].sort((a,b)=>kinds.get(b)-kinds.get(a));
  const condition=(complete&&total>=.05?ordered.find(x=>SHORT_WET.has(x)):null)??ordered[0]??null;
  return {condition,low:temps.length?Math.min(...temps):null,high:temps.length?Math.max(...temps):null,
    amount:complete?total:null,hasData:!!rows.length};
}

const CLOUD_CLEAR=25;
const CLOUD_BLOCKED=new Set(["fog","rainy","pouring","hail","lightning","lightning-rainy","snowy","snowy-rainy","exceptional"]);
const cloudForecastTheme=`
.cloud-card .card-cap{flex-wrap:wrap}
.cloud-digest{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 14px;padding:11px 13px;
  background:var(--raised);border:1px solid var(--edge);border-radius:11px;margin:2px 0 11px}
.cloud-digest b{color:var(--text);font-size:clamp(16px,2.4vw,20px)}
.cloud-digest[data-clear="true"] b{color:var(--teal)}
.cloud-digest small{color:var(--secondary);font-size:13px}
.cloud-hours{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(63px,1fr);gap:6px;overflow:auto;
  margin:0;padding:0 1px 5px;list-style:none;overscroll-behavior-inline:contain;scrollbar-color:var(--edge) transparent}
.cloud-hour{display:grid;grid-template-rows:auto 37px auto auto;gap:4px;justify-items:center;min-height:96px;
  color:var(--secondary);padding:5px 3px;border:1px solid var(--edge);border-radius:9px;background:var(--surface);
  font-variant-numeric:tabular-nums;font-size:12px;line-height:1.2}
.cloud-hour b{font-size:14px;color:var(--text)}
.cloud-hour[data-level="clear"]{border-color:var(--teal)}
.cloud-hour[data-level="clear"] b{color:var(--teal)}
.cloud-meter{position:relative;width:14px;height:100%;border-radius:999px;background:var(--raised);overflow:hidden}
.cloud-meter i{position:absolute;inset:auto 0 0;height:var(--cloud-percent);background:var(--blue)}
.cloud-hour[data-level="clear"] .cloud-meter i{background:var(--teal)}
.cloud-hour[data-level="missing"] .cloud-meter{background:repeating-linear-gradient(45deg,var(--raised) 0 3px,var(--surface) 3px 6px)}
.cloud-foot{margin-top:7px}
`;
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
function stationIsOffline(hass,sampleTime,rows,now){
  if(hass?.connection?.connected===false)return true;
  const stamp=toMillis(hass?.states?.[sampleTime]?.state);
  if(sampleTime&&Number.isFinite(stamp))return stamp>now+3*60000||now-stamp>2*60000;
  return rows.size>0&&![...rows.values()].some(r=>r.status==="ok");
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
import {getPosition, getMoonPosition, getMoonIllumination} from "./astronomy.js";

// Angles are north-clockwise. Map east to the left shoulder and west to the right.
let housingEphemeris;
function housingLight(sky, condition) {
  const {latitude:lat,longitude:lon}=sky.location??{};
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return null;
  const minute=Math.floor(sky.now/60000);
  if(housingEphemeris?.minute!==minute||housingEphemeris.lat!==lat||housingEphemeris.lon!==lon){
    const date=new Date(sky.now);
    const sun=getPosition(date,lat,lon);
    const night=sun.altitude<0;
    const source=night?getMoonPosition(date,lat,lon):sun;
    const brightness=night?getMoonIllumination(date).fraction**2:1;
    housingEphemeris={minute,lat,lon,source,night,brightness};
  }
  const {source,night,brightness}=housingEphemeris;
  if(source.altitude<=0||CLOUD_BLOCKED.has(condition))return null;
  const cover=Number.isFinite(sky.cloudCover)?sky.cloudCover/100:
    condition==="cloudy"?1:condition==="partlycloudy"?.55:condition==="sunny"||condition==="clear-night"?0:.65;
  const strength=Math.max(0,1-Math.max(0,cover)**1.5)*Math.min(1,source.altitude/9)*brightness;
  const x=-Math.sin(source.azimuth*Math.PI/180);
  return {angle:Math.round(58*x), color:night?"#b5d9ff":source.altitude>26?"#f6fcff":x>0?"#ffc78b":"#ffe6b7",
    power:(night?.42:.49)*strength};
}

function paintHousing(mount,rows,sky,condition,offline) {
  const live=key=>!offline&&rows.get(key)?.status==="ok"?rows.get(key):null;
  const celsius=r=>!Number.isFinite(r?.v)?null:r.unit==="°F"?(r.v-32)/1.8:r.unit==="K"?r.v-273.15:r.v;
  const temp=celsius(live("temperature")),dew=celsius(live("dew_point"));
  const humidity=live("humidity")?.v;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const moisture=temp===null?0:dew!==null?clamp((1.6-(temp-dew))/1.4):
    Number.isFinite(humidity)?clamp((humidity-91)/8):0;
  const rain=offline?0:condition==="pouring"||condition==="lightning-rainy"?1:
    condition==="rainy"?.8:condition==="snowy-rainy"?.48:condition==="hail"?.65:0;
  const snow=offline?0:condition==="snowy"?1:condition==="snowy-rainy"?.64:0;
  const ice=temp!==null&&temp<=0?clamp(.24-temp*.09+Math.max(moisture,rain)*.56):0;
  const wind=windKmh(live("wind_speed"))??0, bearing=live("wind_direction")?.v;
  // Meteorological direction is where the wind comes from.
  const drift=Number.isFinite(bearing)?-Math.sin(bearing*Math.PI/180)*clamp(wind/38):0;
  const light=offline?null:housingLight(sky,condition);
  const set=(key,v)=>{
    const prop="--wb-"+key, value=String(v);
    if(mount.style.getPropertyValue(prop)!==value)mount.style.setProperty(prop,value);
  };
  set("housing-wet",rain);
  set("housing-snow",snow);
  set("housing-ice",Math.max(ice,snow).toFixed(2));
  set("housing-dew",rain||snow||temp<=0?0:moisture.toFixed(2));
  set("housing-drip",rain?"running":"paused");
  set("drift",rain?Math.round(-drift*10)+"deg":"0deg");
  set("drip-speed",rain?(1.55-rain*.67-clamp(wind/50)*.21).toFixed(2):1);
  set("rim-angle",(light?.angle??0)+"deg");
  set("rim-color",light?.color??"#fff");
  set("rim-power",(light?.power??0).toFixed(2));
}

function cloudHours(rows,now){
  if(!Array.isArray(rows))return [];
  const start=Math.floor(now/HOUR)*HOUR, seen=new Map();
  for(const row of rows){
    const at=toMillis(row?.datetime);
    if(!Number.isFinite(at)||at<start||at>=start+36*HOUR)continue;
    const n=asNumber(row.cloud_coverage),rain=asNumber(row.precipitation);
    const cover=n!==null&&n>=0&&n<=100?Math.round(n):null;
    seen.set(at,{at,cover,clear:cover!==null&&cover<=CLOUD_CLEAR&&!CLOUD_BLOCKED.has(row.condition)&&!(rain>0)});
  }
  return [...seen.values()].sort((a,b)=>a.at-b.at).slice(0,36);
}
function clearWindows(rows,eligible=()=>true){
  const windows=[];
  let current=[];
  for(const r of rows){
    if(r.clear&&eligible(r)){
      if(current.length&&r.at-current.at(-1).at!==HOUR){
        if(current.length>=2)windows.push(current);
        current=[];
      }
      current.push(r);
    }else{
      if(current.length>=2)windows.push(current);
      current=[];
    }
  }
  if(current.length>=2)windows.push(current);
  return windows;
}

export class WetterblickPanel extends HTMLElement{
  constructor(){
    super();
    this.attachShadow({mode:"open"});
    this.shadowRoot.innerHTML=`<style>${theme}${cloudForecastTheme}${weatherSceneTheme}${shortForecastTheme}${forecastTabTheme}${forecastIconTheme}${archiveTheme}${astroAlmanacTheme}${skyControlTheme}
      .brand{display:inline-flex;align-items:baseline;gap:7px;white-space:nowrap;flex:none}
      .wb-version{font-size:11px;font-weight:550;letter-spacing:0;color:var(--secondary);line-height:1.15}
      @media(max-width:480px){.brand{flex-direction:column;align-items:flex-start;gap:1px;line-height:1.05}.wb-version{font-size:10px}}
      .maintenance-banner[hidden]{display:none!important}
      .maintenance-banner{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px;padding:13px 15px;border:1px solid #ba925c;border-radius:12px;background:#392f25;color:#ffe0ac}
      .maintenance-banner svg{width:26px;height:26px;flex:none;color:#edba79}
      .maintenance-banner strong{display:block;font-size:clamp(16px,2.4vw,20px)}
      .maintenance-banner small{display:block;font-size:clamp(12px,1.8vw,14px);color:#e4d7c6;line-height:1.45}
      .maintenance-banner .maintenance-check{margin-left:auto;color:#edba79;font-size:12px;font-weight:650}
      @media(max-width:600px){.maintenance-banner{gap:9px;padding:12px}.maintenance-banner .maintenance-copy{flex:1;min-width:0}.maintenance-banner .maintenance-check{margin-left:35px}}
      :host([data-contrast="light"]) .maintenance-banner{background:#fff1d7;color:#6b4317;border-color:#bc8b46}
      :host([data-contrast="light"]) .maintenance-banner small,:host([data-contrast="light"]) .maintenance-banner svg,:host([data-contrast="light"]) .maintenance-banner .maintenance-check{color:#76501c}
      </style><div class="app">${weatherSceneMarkup}
      <header class="topbar"><div class="shell">
      <button type="button" class="menu" id="menu" aria-label="Home-Assistant-Seitenleiste öffnen">${icon("menu")}</button>
      <span class="brand-icon">${icon("sky")}</span><span class="brand">Wetterblick<small class="wb-version" title="Build ${WB_BUILD}">v${WB_VERSION}</small></span>
      <div class="header-tail" id="status" data-health="missing"><i class="signal" aria-hidden="true"></i><span id="status-text">Lädt …</span></div>
      <label class="contrast-control"><span>Kontrast</span><select id="contrast" aria-label="Farbkontrast">
      ${contrastProfiles.map(([key,label])=>`<option value="${key}">${label}</option>`).join("")}</select></label>
      </div></header>
      <nav class="navwrap" aria-label="Wetterstation"><div class="shell">${nav.filter(([key])=>key!=="allsky").map(([key,label,ico])=>
      `<button class="tab" type="button" data-nav="${key}">${icon(ico)}<span>${label}</span></button>`).join("")}</div></nav>
      <main class="shell" id="main"></main></div>`;
    this.main=this.shadowRoot.getElementById("main");
    this.weatherScene=this.shadowRoot.getElementById("weather-scene");
    this.contrastSelect=this.shadowRoot.getElementById("contrast");
    this.status=this.shadowRoot.getElementById("status");
    this.statusText=this.shadowRoot.getElementById("status-text");
    this.nav="overview";
    this.zone=validZone();
    this.timestamps={};
    this.detailRange="24h";
    this.archiveRange="day";
    this.archiveMode="month";
    this.historyCache=new Map();
    this.historyRev=0;
    this.contextRev=0;
    this.forecastRev=0;
    this.shadowRoot.addEventListener("click",e=>this.clickInPanel(e));
    this.shadowRoot.addEventListener("keydown",e=>{
      const control=e.target.closest?.('[role="button"][data-nav]');
      if(control&&(e.key==="Enter"||e.key===" ")){e.preventDefault();this.open(control.dataset.nav,true);}
    });
    this.shadowRoot.addEventListener("change",e=>this.changeFilter(e));
    this.shadowRoot.addEventListener("wb-open-allsky",e=>{if(this.nav==="overview"&&this.config?.camera){e.target.dispatchEvent(new CustomEvent("haptic",{bubbles:true,composed:true,detail:"medium"}));this.open("allsky",true);}});
    this.shadowRoot.addEventListener("wb-mini-state",e=>this.paintSkyMini(e.detail));
    this.render();
  }
  connectedCallback(){
    let contrast=this.getAttribute("data-contrast");
    try {contrast=localStorage.getItem(contrastKey);}catch{}
    this.setContrast(contrast);
    if(!this.timer)this.timer=setInterval(()=>{
      this.paintReadings();
      if(!this.ownerDocument.hidden){
        if(this.nav==="overview")this.paintShortForecast();
        if(this.nav==="forecast"||this.nav==="overview")void this.loadForecast();
      }
    },15000);
    this.ensureContext();
    this.render();
  }
  disconnectedCallback(){
    clearTimeout(this.creditAccent);clearTimeout(this.creditResetTimer);this.creditHits=0;
    this.rainBuffer=null;clearInterval(this.timer);this.timer=null;
    this.unmountSky();
    this.radarCleanup?.();this.radarCleanup=null;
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
  setContrast(value,remember=false){
    const profile=contrastProfiles.some(([key])=>key===value)?value:"night";
    this.setAttribute("data-contrast",profile);
    this.contrastSelect.value=profile;
    if(remember)try{localStorage.setItem(contrastKey,profile);}catch{}
  }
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
        this.sampleTime=sensor(data.sample_time)?data.sample_time:null;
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
    if(target.classList.contains("wb-credit-hit")){this.strikeCredit(target,e);return;}
    if(target.id==="sky-mini-play"){if(this.sky)pressSkyMini(this.sky);return;}
    if(target.id==="menu"){
      this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:true,composed:true}));return;
    }
    if(target.dataset.nav){
      // Top tabs keep the current viewport; in-content links can move focus to the new heading.
      const topTab=target.classList.contains("tab");
      if(topTab&&target.getAttribute("aria-current")!=="page")target.dispatchEvent(new CustomEvent("haptic",{bubbles:true,composed:true,detail:"light"}));
      this.open(target.dataset.nav,!topTab);return;
    }
    if(target.dataset.metric && byKey.has(target.dataset.metric)){
      this.detailKey=target.dataset.metric;this.detailRange="24h";this.open("detail",true);return;
    }
    if(target.dataset.detailRange){
      if(this.detailRange===target.dataset.detailRange)return;
      this.detailRange=target.dataset.detailRange;
      this.selectRange("[data-detail-range]","detailRange",this.detailRange);this.loadHistory();
      return;
    }
    if(this.nav==="archive"&&this.archiveControl(target))return;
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
    if(el===this.contrastSelect){
      this.setContrast(el.value,true);
    }else if(el.id==="archive-pick-year"){
      const limit=isoDay(Date.now(),this.zone),pick=this.#find("#archive-pick-month");
      if(pick){const max=el.value===limit.slice(0,4)?Number(limit.slice(5,7)):12;
        for(const opt of pick.options)opt.disabled=Number(opt.value)>max;
        if(Number(pick.value)>max||!pick.value)pick.value=String(max);
      }
    }else if(el.id==="archive-date"){
      this.archiveDetailDay=el.value;
      this.loadHistory();
    }else if(el.id==="archive-metric"&&byKey.has(el.value)&&sensor(this.config[el.value])){
      this.archiveMetric=el.value;this.loadHistory();
    }
  }
  open(key,focus=false){
    if(!this.config||!(key==="detail"||nav.some(([keyName])=>keyName===key)))return;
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
    this.radarCleanup?.();this.radarCleanup=null;
    for(const tab of this.shadowRoot.querySelectorAll(".tab")){
      if(tab.dataset.nav===(this.nav==="detail"?"overview":this.nav))tab.setAttribute("aria-current","page");
      else tab.removeAttribute("aria-current");
    }
    if(!this.config){
      paintWeatherScene(this.weatherScene,null);
      this.main.innerHTML=`<section class="failure"><h1>Wetterstation</h1><p>${safe(this.contextProblem||"Wetterstation wird geladen …")}</p>
        ${this.contextProblem?'<p><a href="/config/integrations/integration/wetterblick">Wetterblick einrichten</a> <button type="button" class="link-button" id="retry-context">Erneut versuchen</button></p>':""}</section>`;
      return;
    }
    switch(this.nav){
      case "detail":this.renderDetail();break;
      case "archive":this.renderArchive();break;
      case "forecast":this.renderForecast();break;
      case "allsky":this.renderAllsky();break;
      case "astronomy":this.renderAstronomy();break;
      default:this.renderOverview();
    }
    this.paintReadings();
  }
  renderCredit(){
    const hits=this.creditHits||0;
    const paths=["M176 33l-13-5-7 1-7-8-7-1-9-9-3-7m19 17-11 0-5 5m23 3-2 7","M142 20l-11 3-8-4-13 6-12-4-10 5-7-5-12 1-12-10-10 1-10-8m73 20-6 7-5 1-5 7m-13-19-3-10 3-8m-24 9-8 9-7 2"];
    const cracks=paths.map((d,i)=>`<g class="wb-credit-crack wb-credit-c${i+1}"><path d="${d}" stroke="#b9bbbd" stroke-width=".85" transform="translate(.7 .75)"/><path d="${d}" stroke="#282a2c" stroke-width="1.3"/></g>`).join("");
    const chips=[[20,7,-24,52,-65],[31,11,-18,71,160],[43,6,6,76,200],[52,13,-8,62,-141],[61,8,18,80,218],[71,10,26,70,-159],[84,8,30,57,185],[91,5,21,55,90]];
    const debris=chips.map(([x,size,dx,dy,rot],i)=>`<i class="wb-credit-shard" aria-hidden="true" style="--sx:${x}%;--ss:${size}px;--dx:${dx}px;--dy:${dy}px;--sr:${rot}deg;--sd:${i%4*22}ms;--st:${440+i%3*65}ms"></i>`).join("");
    return `<div class="wb-credit-steel" data-hit="${hits}"><div class="wb-credit-metal" aria-hidden="true"><svg class="wb-credit-cracks" viewBox="0 0 180 38" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round">${cracks}</svg><i class="wb-credit-glint"></i></div><span class="wb-credit-engraving"><span class="wb-credit-by">by</span> <span>thomasfruth</span></span><button type="button" class="wb-credit-hit" aria-label="thomasfruth: GitHub-Link freiklopfen, ${hits} von 3" ${hits>=3?"hidden":""}></button><a class="wb-credit-arrow" ${hits>=3?'href="https://github.com/ThomasFruth-png"':"hidden"} target="_blank" rel="noopener noreferrer" aria-label="GitHub-Profil von thomasfruth öffnen"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.86c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg></a><span class="wb-credit-status" role="status"></span>${debris}</div>`;
  }
  resetCredit(){
    clearTimeout(this.creditAccent);this.creditHits=0;
    const plate=this.#find(".wb-credit-steel");if(!plate)return;
    const arrow=plate.querySelector(".wb-credit-arrow"), button=plate.querySelector(".wb-credit-hit");
    const refocus=this.shadowRoot.activeElement===arrow;
    plate.dataset.hit="0";delete plate.dataset.break;arrow.hidden=true;arrow.removeAttribute("href");button.hidden=false;
    button.setAttribute("aria-label","thomasfruth: GitHub-Link freiklopfen, 0 von 3");
    plate.querySelector(".wb-credit-status").textContent="Plakette zurückgesetzt.";
    if(refocus)button.focus({preventScroll:true});
  }
  strikeCredit(button,event){
    const plate=button.closest(".wb-credit-steel"), hits=(this.creditHits||0)+1;
    if(!plate||hits>3)return;
    this.creditHits=hits;
    clearTimeout(this.creditResetTimer);
    this.creditResetTimer=setTimeout(()=>this.resetCredit(),5000);
    button.dispatchEvent(new CustomEvent("haptic",{bubbles:true,composed:true,detail:"medium"}));
    if(hits===3)this.creditAccent=setTimeout(()=>{
      if(this.creditHits===3&&plate.isConnected)plate.dispatchEvent(new CustomEvent("haptic",{bubbles:true,composed:true,detail:"heavy"}));
    },90);
    plate.dataset.hit=String(hits);
    plate.querySelector(".wb-credit-status").textContent=hits===3?"GitHub-Link freigelegt.":hits+" von 3 Klopfern";
    button.setAttribute("aria-label","thomasfruth: GitHub-Link freiklopfen, "+hits+" von 3");
    if(hits===3){
      const arrow=plate.querySelector(".wb-credit-arrow");arrow.href="https://github.com/ThomasFruth-png";arrow.hidden=false;button.hidden=true;plate.dataset.break="";
      if(event.detail===0)arrow.focus({preventScroll:true});
    }
    if(!this.ownerDocument.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches&&typeof plate.animate==="function"){
      this.creditMotion?.cancel();
      this.creditGlint?.cancel();
      this.creditGlint=plate.querySelector(".wb-credit-glint").animate([{transform:"translateX(-110%)",opacity:0},{opacity:.19,offset:.34},{opacity:.12,offset:.68},{transform:"translateX(350%)",opacity:0}],{duration:480,easing:"ease-out"});
      this.creditMotion=plate.animate([{transform:"translate(0,0)"},{transform:"translate(1px,1.3px) scale(.978)",offset:.18},{transform:"translate(-1px,-.5px)",offset:.42},{transform:"translate(0,0)"}],{duration:185,easing:"ease-out"});
    }
  }
  renderOverview(){
    const station=safe(this.config.station_name.replace(/^Wetterstation\s+(?:(?:in)\s+|[·–—-]\s*)?/i,"").trim()||this.config.station_name);
    const elevation=Number.isFinite(stationElevation)?`<p class="station-elevation">${safe(number(stationElevation,0))} m ü. NHN</p>`:"";
    this.main.innerHTML=`<section id="maintenance-banner" class="maintenance-banner" role="status" hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M14.4 6.1a5 5 0 0 0-6.5 6.6l-5.3 5.3a2 2 0 0 0 2.8 2.8l5.3-5.3a5 5 0 0 0 6.6-6.5l-3.1 3.1-3-3z"/></svg>
      <div class="maintenance-copy"><strong>Wartungsarbeiten</strong><small>Die Wetterstation ist vorübergehend offline.</small></div>
      <span class="maintenance-check">● Verbindung wird geprüft</span></section>
      <section class="hero${this.config.camera?" has-sky":""}" aria-label="Deine Wetterstation">
      <div class="hero-content"><p class="eyebrow">Lokale Wetterstation</p><h1 class="station-title">${icon("pin")}<span>${station}</span><span id="station-live-temp" class="station-live-temp" title="Aktuelle Außentemperatur" hidden><span data-live-value></span><small data-live-unit></small></span></h1>
      <p class="station-update secondary"><span class="station-update-full">Letzte Aktualisierung der Messwerte</span><span class="phone-measure-label" aria-hidden="true">Messwerte</span><strong id="station-update">–</strong></p>
      ${elevation}
      <p class="station-sun" id="station-sun" hidden>${icon("horizon")}<span><span id="station-sun-label"></span><strong id="station-sun-count"></strong></span></p></div>
      ${this.config.camera?`<div class="hero-sky" data-sky-style="body">
        <div id="sky-mount"></div>
        <div class="hero-sky-play-pos"><button type="button" class="hero-sky-play" id="sky-mini-play" aria-label="Mini-Zeitraffer abspielen" title="Mini-Zeitraffer abspielen">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path class="mini-play-shape" d="M4.5 3.5L11.5 8L4.5 12.5Z"/><rect class="mini-stop-shape" x="4" y="4" width="8" height="8" rx="1"/><path class="mini-wait-shape" d="M4 8h.1m3.9 0h.1m3.9 0h.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button><span class="hero-mini-message" aria-live="polite"></span></div>
        </div>`:
      `<div class="hero-current" id="hero-current"><span id="hero-icon"></span><strong class="hero-temp"><span id="hero-value">–</span><small id="hero-unit"></small></strong><span class="weather-label" id="hero-label">Außentemperatur</span></div>`}
      </section>
      <section aria-labelledby="latest-title"><div class="head-row"><h2 id="latest-title">Messwerte</h2><div class="wx-head-actions">${this.renderCredit()}</div></div>
        <div class="grid">${this.available.map(m=>`<button class="metric tone-${m.tone}" type="button" data-metric="${m.key}" aria-label="${safe(m.label)}: Verlauf öffnen">
          <span class="metric-header"><span class="metric-icon">${icon(m.icon)}</span>${safe(m.label)}<span class="metric-go" aria-hidden="true">›</span></span>
          ${renderTileWaterFilm(m.key)}<strong class="metric-value"><span data-value>–</span><small class="measure-unit" data-unit></small></strong>
          <span class="metric-meta" data-stamp></span></button>`).join("")}
        </div></section>
      ${this.config.forecast?`<div class="duo"><section class="card" aria-labelledby="summary-title">
        <div class="card-cap"><h2 id="summary-title">Vorhersage vor Ort</h2>${makeButton("forecast","Mehr ›","Vorhersage öffnen")}</div>
        <div id="short-forecast" aria-live="polite"></div></section></div>`:""}`;
    this.#find(".hero-sky-play-pos")?.toggleAttribute("hidden",!this.config.allsky_video&&!this.config.allsky_media_mini);
    this.mountSky(true);
    this.paintForecast();this.loadForecast();
  }
  renderDetail(){
    const m=this.picked;
    if(!m){this.nav="overview";this.render();return;}
    this.main.innerHTML=`<button type="button" data-nav="overview" class="back">${icon("back")} Zurück zur Übersicht</button>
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
    const today=isoDay(Date.now(),this.zone),mode=this.archiveMode||"month",month=mode==="month";
    if(!this.archiveDay||this.archiveDay>today)this.archiveDay=today;
    const chosen=month?this.archiveDay.slice(0,7):this.archiveDay, limit=month?today.slice(0,7):today;
    const metric=this.archiveCompareMetric||0;
    const period=archivePeriods(this.archiveDay,mode,Date.now(),this.zone);
    const year=Number(chosen.slice(0,4)),monthNum=Number(chosen.slice(5,7));
    const maxYear=Number(today.slice(0,4)),maxMonth=Number(today.slice(5,7));
    const months=Array.from({length:12},(_,i)=>new Intl.DateTimeFormat("de-DE",{month:"long",timeZone:"UTC"}).format(new Date(Date.UTC(2024,i,1))));
    const pickFields=month?
      '<div class="wb-archive-fields"><label><span>Monat</span><select id="archive-pick-month">'+months.map((label,i)=>'<option value="'+(i+1)+'"'+(monthNum===i+1?' selected':'')+(year===maxYear&&i+1>maxMonth?' disabled':'')+'>'+safe(label)+'</option>').join('')+'</select></label>'+
      '<label><span>Jahr</span><select id="archive-pick-year">'+Array.from({length:maxYear-Math.min(2000,year)+1},(_,i)=>maxYear-i).map(y=>'<option value="'+y+'"'+(y===year?' selected':'')+'>'+y+'</option>').join('')+'</select></label></div>':
      '<label><span>Kalendertag</span><input id="archive-pick-day" type="date" value="'+safe(chosen)+'" max="'+today+'"></label>';
    this.main.innerHTML=`${header("Archiv",this.config.station_name,"Vergleiche deine Messwerte mit dem Vorjahr.")}
      <div class="wb-archive">
      <section class="wb-archive-nav" aria-label="Zeitraum auswählen">
        ${seg("data-compare-mode",[["day","Einzelner Tag"],["month","Ganzer Monat"]],mode)}
        <div class="wb-archive-date"><button type="button" data-compare-step="-1" aria-label="${month?"Vorheriger Monat":"Vorheriger Tag"}">‹</button>
          <div><span>${month?"Ausgewählter Monat":"Ausgewählter Tag"}</span><strong>${safe(archiveFmt(period.periods[0].day,mode))}</strong></div>
          <button type="button" data-compare-step="1" aria-label="${month?"Nächster Monat":"Nächster Tag"}"${chosen>=limit?" disabled":""}>›</button></div>
        <p class="wb-archive-prior">Vergleich mit <strong>${period.periods[1].day?safe(archiveFmt(period.periods[1].day,mode)):"Vorjahr ohne 29. Februar"}</strong></p>
        <div class="wb-archive-actions"><details><summary>${month?"Monat auswählen":"Datum auswählen"}</summary>
          <div class="wb-archive-picker">${pickFields}<button type="button" data-compare-apply>Zeitraum anzeigen</button><p id="archive-picker-message" role="status" hidden></p></div></details>
          <button type="button" data-compare-step="today"${chosen>=limit?" disabled":""}>${month?"Dieser Monat":"Heute"}</button></div>
      </section>
      <section class="card" aria-labelledby="archive-compare-title"><div class="card-cap"><h2 id="archive-compare-title">${month?"Monatsvergleich":"Tagesvergleich"}</h2><span class="quiet" id="archive-compare-caption"></span></div>
        <div id="archive-compare-table" aria-live="polite"></div></section>
      <section class="card" aria-labelledby="archive-plot-title"><div class="card-cap"><h2 id="archive-plot-title">${month?"Monatsverlauf":"Tagesverlauf"}</h2></div>
        ${seg("data-compare-metric",archiveMeasures.map((l,i)=>[String(i),l]),String(metric))}
        <div id="archive-compare-plot" aria-live="polite"></div></section>
      <details class="card wb-archive-raw" id="archive-raw"><summary>Einzelne Messwerte im Detail</summary>
      <section class="tone-${m?.tone||"temp"}" id="series">
      <div class="form-row">
        <label>Messgröße<select id="archive-metric">${this.available.map(k=>`<option value="${k.key}"${k.key===m?.key?" selected":""}>${safe(k.label)}</option>`).join("")}</select></label>
        <label>Datum<input id="archive-date" type="date" value="${safe(this.archiveDay)}" max="${today}"></label>
        ${seg("data-archive-range",[["day","Einzeltag"],["week","7 Tage bis Datum"]],this.archiveRange)}
      </div>
      ${this.historyMarkup()}
      </section></details></div>`;
    this.archiveDetailDay=this.archiveDay;
    const details=this.#find("#archive-raw");
    details?.addEventListener("toggle",()=>{if(details.open&&this.nav==="archive")this.loadHistory();});
    void this.loadArchiveCompare();
  }
  archiveControl(target){
    if(target.hasAttribute("data-compare-apply")){
      const raw=this.#find("#archive-pick-day")?.value;
      const mo=this.#find("#archive-pick-month")?.value,year=this.#find("#archive-pick-year")?.value;
      const selected=this.archiveMode==="month"&&mo&&year?year+"-"+mo.padStart(2,"0")+"-01":raw;
      const today=isoDay(Date.now(),this.zone);
      if(!selected||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(selected)||selected>today){
        const msg=this.#find("#archive-picker-message");if(msg){msg.hidden=false;msg.textContent="Wähle einen gültigen Zeitraum bis heute.";}return true;
      }
      this.archiveDay=selected;this.renderArchive();return true;
    }
    if(target.dataset.compareMode){
      if(target.dataset.compareMode!==this.archiveMode){this.archiveMode=target.dataset.compareMode;this.renderArchive();}
      return true;
    }
    if(target.dataset.compareMetric!==undefined){
      this.archiveCompareMetric=Number(target.dataset.compareMetric);
      this.selectRange("[data-compare-metric]","compareMetric",String(this.archiveCompareMetric));
      this.paintArchiveComparePlot();return true;
    }
    if(target.dataset.compareStep){
      const step=target.dataset.compareStep,today=isoDay(Date.now(),this.zone);
      if(step==="today")this.archiveDay=today;
      else if(this.archiveMode==="month"){
        const d=this.archiveDay;
        this.archiveDay=new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7)-1+Number(step),1)).toISOString().slice(0,10);
      }else this.archiveDay=shiftDay(this.archiveDay,Number(step));
      this.renderArchive();return true;
    }
    return false;
  }
  async loadArchiveCompare(){
    const host=this.#find("#archive-compare-table");if(!host||!this._hass)return;
    const rev=(this.archiveCompareRev||0)+1;this.archiveCompareRev=rev;this.archiveComparison=null;
    const mode=this.archiveMode||"month",args=archivePeriods(this.archiveDay,mode,Date.now(),this.zone);
    const ids=archiveKeys.map(k=>this.config[k]),allowed=ids.filter(id=>sensor(id));
    const units=ids.map(id=>unitString(this._hass.states?.[id]?.attributes?.unit_of_measurement));
    const plot=this.#find("#archive-compare-plot");
    text(this.#find("#archive-compare-caption"),args.caption);
    host.innerHTML='<p class="history-foot">Messwerte werden geladen …</p>';
    if(plot)plot.innerHTML='<p class="history-foot">Messwerte werden geladen …</p>';
    this.archiveCompareCache??=new Map();
    const get=async p=>{
      if(!allowed.length||!p.day||!(p.start<p.end))return null;
      const key=[p.start,p.end,...allowed].join("|");
      let hit=this.archiveCompareCache.get(key);
      if(!hit||Date.now()-hit.at>5*60000){
        const data=await this._hass.callWS({type:"recorder/statistics_during_period",period:"hour",statistic_ids:allowed,types:["min","max","mean","state"],start_time:new Date(p.start).toISOString(),end_time:new Date(p.end).toISOString()});
        if(this.archiveCompareCache.size>=12)this.archiveCompareCache.delete(this.archiveCompareCache.keys().next().value);
        this.archiveCompareCache.set(key,hit={at:Date.now(),data});
      }
      return archiveSummarize(hit.data,ids,p,mode,this.zone);
    };
    const res=await Promise.allSettled(args.periods.map(get));
    if(rev!==this.archiveCompareRev||this.nav!=="archive"||!host.isConnected)return;
    const data=res.map(v=>v.status==="fulfilled"?v.value:null);
    const headers=args.periods.map(p=>p.day?archiveFmt(p.day,mode):"Vorjahr");
    const isMonth=mode==="month";
    const fields=isMonth?["Ø Temperatur","Höchsttemperatur","Tiefsttemperatur","Niederschlag","Frosttage","Stärkste Böe"]:["Höchstwert","Tiefstwert","Niederschlag","Stärkste Böe"];
    const fieldUnits=isMonth?[units[0],units[0],units[0],units[1],"",units[2]]:[units[0],units[0],units[1],units[2]];
    const notes=res.map((v,i)=>v.status==="rejected"?headers[i]+": Abruf fehlgeschlagen.":!data[i]?.recorded&&args.count>0?headers[i]+": Keine gespeicherten Werte.":"").filter(Boolean);
    if(!args.count)notes.push(isMonth?"Der Monatsvergleich beginnt mit dem ersten abgeschlossenen Tag.":"Die erste Stundenstatistik liegt noch nicht vor.");
    if(isMonth&&data.some(d=>d?.recorded&&(d.summary[3]===null||d.summary[4]===null)))notes.push("Bei Lücken bleiben Regen- und Frostsummen leer.");
    const entry=(i,key)=>{const v=data[i]?.summary[key];return v==null?'<span class="wb-summary-missing" aria-label="Keine Daten">–</span>':escapedValue(v,fieldUnits[key],isMonth&&key===4?0:1);};
    const tones=isMonth?["neutral","hot","cold","rain","cold","wind"]:["hot","cold","rain","wind"];
    const yearTitle=(i,label)=>'<th scope="col" title="'+safe(headers[i])+'"><span class="wb-summary-year">'+safe(args.periods[i].day?.slice(0,4)||"Vorjahr")+'</span><span class="wb-summary-period">'+label+'</span></th>';
    host.innerHTML=`<table class="wb-summary-table" aria-label="Messwerte beider Jahre"><colgroup><col><col><col></colgroup><thead><tr><th scope="col">Messwert</th>${yearTitle(0,"Gewählt")}${yearTitle(1,"Vergleich")}</tr></thead><tbody>${fields.map((f,i)=>`<tr data-wb-tone="${tones[i]}"><th scope="row"><span class="wb-summary-dot" aria-hidden="true"></span>${safe(f)}</th><td>${entry(0,i)}</td><td>${entry(1,i)}</td></tr>`).join("")}</tbody></table>${notes.map(v=>`<p class="history-foot">${safe(v)}</p>`).join("")}`;
    this.archiveComparison={data,mode,args,units};this.paintArchiveComparePlot();
  }
  paintArchiveComparePlot(){
    const el=this.#find("#archive-compare-plot"),c=this.archiveComparison;if(!el||!c)return;
    const i=this.archiveCompareMetric||0,a=c.data[0]?.series[i]??[],b=c.data[1]?.series[i]??[];
    if(![...a,...b].some(v=>v!==null)){el.innerHTML='<p class="history-foot">Keine Messwerte für diese Auswahl.</p>';return;}
    const years=c.args.periods.map(p=>p.day?p.day.slice(0,4):"Vorjahr");
    el.dataset.measure=String(i);
    const isMonth=c.mode==="month",unit=c.units[i]||"",hasPrior=b.some(v=>v!==null);
    const label=isMonth?["Tagesmittel", "Regen pro Tag", "Stärkste Böe pro Tag"][i]:["Stundenmittel", "Regen seit Mitternacht", "Stärkste Böe pro Stunde"][i];
    const item=(v)=>v==null?'<span aria-label="Keine Daten">–</span>':escapedValue(v,unit,1);
    const detail=isMonth?'<details class="wb-archive-values"><summary>Tageswerte anzeigen</summary><table aria-label="Messwerte je Kalendertag"><thead><tr><th scope="col">Tag</th><th scope="col">'+safe(years[0])+'</th>'+(hasPrior?'<th scope="col">'+safe(years[1])+'</th>':'')+'</tr></thead><tbody>'+Array.from({length:Math.max(a.length,b.length)},(_,k)=>'<tr><th scope="row">'+(k+1)+'.</th><td>'+item(a[k])+'</td>'+(hasPrior?'<td class="wb-past">'+item(b[k])+'</td>':'')+'</tr>').join('')+'</tbody></table></details>':'';
    el.innerHTML='<p class="wb-archive-plot-caption"><strong>'+safe(label+(unit?' · '+unit:''))+'</strong><span>'+safe(c.args.caption)+'</span></p>'+archivePlot(a,b,c.mode,i,unit)+'<div class="wb-archive-legend">'+(a.some(v=>v!==null)?'<span class="wb-now">'+safe(years[0])+'</span>':'')+(hasPrior?'<span class="wb-past">'+safe(years[1])+'</span>':'')+'</div>'+detail;
  }
  renderForecast(){
    this.main.innerHTML=`${header("Vorhersage",this.config.station_name,"Modellprognose und Regenradar")}
      <div class="forecasts" id="forecast-layout">
      <section class="card forecast-hours-card" aria-labelledby="hourly-title"><div class="card-cap"><h2 id="hourly-title">Nächste Stunden</h2><span class="quiet" id="model-source">Modellprognose</span></div>
        <div id="local-rain" role="status" hidden>${forecastIcon("rain")}<div><strong>Jetzt: Regen vor Ort</strong><small></small></div></div>
        <div id="hourly" aria-live="polite"></div></section>
      <section class="card radar" aria-labelledby="radar-title">
        <div class="card-cap"><h2 id="radar-title">Regenradar</h2><span class="radar-credit">Messbilder · RainViewer</span></div>
        <div id="radar-content"></div>
      </section>
      <section class="card" aria-labelledby="daily-title"><div class="card-cap"><h2 id="daily-title">Die nächsten Tage</h2></div><div id="daily" aria-live="polite"></div></section>
      <section class="card cloud-card" aria-labelledby="cloud-title"><div class="card-cap"><h2 id="cloud-title">Wolken &amp; klare Nacht</h2><span class="quiet">Nächste 36 Stunden</span></div>
        <div id="cloud-outlook"></div></section>
      </div>`;
    this.radarCleanup=mountRadar(this.#find("#radar-content"),{...this._hass?.config,time_zone:this.zone,initialLayer:"rain"});
    this.paintForecast();this.loadForecast();
  }
  renderAstronomy(){
    this.main.innerHTML=`${header("Astronomie","Himmel über der Station",this.config.station_name)}
      <div id="astronomy" class="astro-body" aria-busy="true"><p class="placeholder" role="status">Berechne Sonne und Mond …</p></div><div class="astro-almanac" id="astro-almanac"></div>`;
    this.astroPaintKey=null;
    this.paintAstronomy();
    if(this.astroModule||this.astroLoading)return;
    const pending=import("./astronomy.js");
    this.astroLoading=pending;
    pending.then(mod=>{
      this.astroModule=mod;
      this.astroCache=new Map();
      this.paintAstronomy();
    }).catch(()=>{
      const body=this.#find("#astronomy");
      if(body){
        body.setAttribute("aria-busy","false");
        body.innerHTML='<p class="placeholder">Astronomie konnte nicht geladen werden. Lade Wetterblick neu.</p>';
      }
    }).finally(()=>{if(this.astroLoading===pending)this.astroLoading=null;});
  }
  paintAstronomy(now=Date.now()){
    if(this.nav!=="astronomy"||!this.astroModule)return;
    const body=this.#find("#astronomy"),config=this._hass?.config;
    if(!body)return;
    const key=JSON.stringify([config?.latitude,config?.longitude,this.zone,Math.floor(now/60000)]);
    if(this.astroPaintKey===key)return;
    this.astroPaintKey=key;
    const data=this.astroModule.astronomyData(config,this.zone,now,this.astroCache);
    body.innerHTML=this.astroModule.astronomyMarkup(data,this.zone);
    body.setAttribute("aria-busy","false");
    const almanac=this.#find("#astro-almanac");
    if(!almanac||!data)return;
    const start=Math.floor(now/86400000)*86400000;
    if(this.astroPhaseWindow?.start!==start){
      const phaseAt=t=>this.astroModule.getMoonIllumination(new Date(t)).phase;
      this.astroPhaseWindow={start,...upcomingLunarPhases(phaseAt,start)};
    }
    const full=this.astroPhaseWindow.full.find(v=>v>=now),fresh=this.astroPhaseWindow.new.find(v=>v>=now);
    const paneKey=[data.day,this.zone,full,fresh].join("|");
    if(almanac.dataset.rendered!==paneKey){
      const keepOpen=almanac.querySelector("#astro-events-more")?.open;
      const keepEventsOpen=almanac.querySelector("#astro-events-fold")?.open;
      almanac.innerHTML=astroAlmanacMarkup(data.day,this.zone,fresh,full);
      if(keepEventsOpen){const details=almanac.querySelector("#astro-events-fold");if(details)details.open=true;}
      if(keepOpen){const details=almanac.querySelector("#astro-events-more");if(details)details.open=true;}
      almanac.dataset.rendered=paneKey;
    }
  }
  renderAllsky(){
    this.main.innerHTML=`${header("Allsky","Skycam","Aktuelles Bild und Zeitraffer · "+this.config.station_name)}
      <section class="card sky-full"><div id="sky-mount"></div></section>`;
    this.mountSky(false);
  }
  paintSkyMini(state){
    const button=this.#find("#sky-mini-play");
    const notice=this.#find(".hero-mini-message"), wrapper=this.#find(".hero-sky-play-pos");
    if(!button||!notice||!wrapper)return;
    const label=state==="playing"?"Zeitraffer stoppen und zum Livebild":(state==="loading"||state==="retrying")?"Laden abbrechen":"Zeitraffer abspielen";
    button.dataset.miniState=state==="retrying"?"loading":state;
    button.setAttribute("aria-label",label);button.title=label;
    notice.textContent=state==="retrying"?"Mini-Zeitraffer wird aktualisiert …":state==="error"?"Zeitraffer gerade nicht verfügbar":state==="ready"?"Zum Abspielen nochmal tippen":"";
    wrapper.toggleAttribute("data-show-notice",Boolean(notice.textContent));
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
    if(this.sky&&this.config&&this._hass)configureSkyCam(this.sky,this._hass,this.config,{compact:this.skyCompact,stationOffline:this.stationOffline===true});
  }
  paintStationOverview(rows,now,disconnected){
    const stampNode=this.#find("#station-update");
    if(!stampNode)return;
    const sample=toMillis(this._hass?.states?.[this.sampleTime]?.state);
    const timestamps=[...rows.values()].filter(r=>r.v!==null&&!r.restore&&Number.isFinite(r.stamp)&&r.stamp<=now+3*60000);
    const stamp=Number.isFinite(sample)&&sample<=now+3*60000?sample:
      timestamps.length?Math.max(...timestamps.map(r=>r.stamp)):null;
    if(stamp===null)text(stampNode,"Kein Zeitstempel");
    else {
      const clock=time(stamp,this.zone,{hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
      const day=isoDay(stamp,this.zone)===isoDay(now,this.zone)?"":time(stamp,this.zone,{day:"2-digit",month:"2-digit"})+" · ";
      const delayed=!disconnected&&(Number.isFinite(sample)&&stamp===sample?now-stamp>2*60000:!timestamps.some(r=>r.status==="ok"));
      text(stampNode,day+clock+(disconnected?" · Offline":delayed?" · Verzögert":""));
    }
    const sky=this.#find(".hero-sky");
    if(sky)sky.toggleAttribute("data-offline",disconnected);

    const sun=this._hass?.states?.["sun.sun"]?.attributes;
    const next=[["Sonnenaufgang in",toMillis(sun?.next_rising)],["Sonnenuntergang in",toMillis(sun?.next_setting)]]
      .filter(([,at])=>Number.isFinite(at)&&at>now).sort((a,b)=>a[1]-b[1])[0];
    const sunNode=this.#find("#station-sun");
    sunNode.hidden=!next;
    if(next){
      const minutes=Math.ceil((next[1]-now)/60000),hours=Math.floor(minutes/60);
      text(this.#find("#station-sun-label"),next[0]);
      text(this.#find("#station-sun-count"),hours?hours+" Std. "+minutes%60+" Min.":minutes+" Min.");
    }
  }
  stationRain(now){
    const state=this._hass?.states?.[RAIN_COUNTER], sample=counterSample(state);
    if(this._hass?.connection?.connected===false||!sample||now-sample.t>RAIN_GAP||sample.t>now+5000){
      this.rainBuffer=null;return null;
    }
    let buf=this.rainBuffer;
    if(!buf){
      buf=this.rainBuffer={samples:[],last:null};
      const start=new Date(now-RAIN_WINDOW-RAIN_GAP).toISOString();
      // Seed once from the same raw station register, never from the daily utility meter.
      this._hass.callWS({type:"history/history_during_period",start_time:start,
        entity_ids:[RAIN_COUNTER],include_start_time_state:false,minimal_response:false,
        no_attributes:false,significant_changes_only:false}).then(data=>{
        if(!this.isConnected||this.rainBuffer!==buf)return;
        const past=[];
        for(const row of data?.[RAIN_COUNTER]??[]){
          const point=counterSample(row);
          if(!point){past.length=0;continue;}
          if(point.t<buf.samples[0].t&&point.t!==past.at(-1)?.t)past.push(point);
        }
        buf.samples=past.concat(buf.samples);
        this.paintReadings();
      }).catch(()=>{}); // Live samples still accumulate if Recorder is unavailable.
    }
    if(buf.last!==sample.t||buf.samples.at(-1)?.value!==sample.value){
      if(buf.last!==null&&(sample.t<=buf.last||sample.t-buf.last>RAIN_GAP||sample.value<buf.samples.at(-1).value)){
        buf.samples=[];this.rainBuffer=buf={samples:[],last:null};
      }
      buf.samples.push(sample);buf.last=sample.t;
      buf.samples=buf.samples.filter(p=>p.t>=sample.t-RAIN_WINDOW-RAIN_GAP);
    }
    return rainWindow(buf.samples,now);
  }
  paintLocalRain(reading){
    const bar=this.#find("#local-rain");
    if(!bar)return;
    bar.hidden=!(reading?.rate>0);
    const title=this.#find("#hourly-title");
    if(reading)title.title="Ecowitt · "+time(reading.stamp,this.zone,forecastClock)+" Uhr · "+number(reading.rate,2)+" mm/h (5-Minuten-Mittel)";
    else title.removeAttribute("title");
    if(!bar.hidden){
      text(bar.querySelector("small"),"Wetterstation · "+time(reading.stamp,this.zone,forecastClock)+" Uhr");
      bar.title="Ecowitt · "+number(reading.rate,2)+" mm/h · aus dem Zähleranstieg der letzten 5 Minuten";
    }
    const source=this.#find("#model-source");
    const met=this.provider?.attributes?.attribution?.startsWith?.("Weather forecast from met.no, delivered by the Norwegian Meteorological Institute");
    text(source,met?"Modellprognose · Met.no":"Modellprognose");
  }
  paintReadings(){
    if(!this.config)return;
    const now=Date.now();
    const localRain=this.stationRain(now);
    if(this.nav==="forecast"){
      this.paintLocalRain(localRain);
      if(this.briefHour!==Math.floor(now/HOUR))this.paintForecast();
    }
    const rows=new Map(this.available.map(m=>[m.key,measurement(this._hass,this.config,this.timestamps,m,now)]));
    let good=0,bad=0;
    for(const r of rows.values()){if(r.status==="ok")good++;else bad++;}
    const disconnected=this._hass?.connection?.connected===false;
    const stationOffline=stationIsOffline(this._hass,this.sampleTime,rows,now);
    const stateChanged=this.stationOffline!==stationOffline;
    this.stationOffline=stationOffline;
    const banner=this.#find("#maintenance-banner");
    if(banner)banner.hidden=!stationOffline;
    const play=this.#find("#sky-mini-play");
    if(play)play.disabled=stationOffline;
    if(stateChanged)this.syncSky();
    if(this.nav==="overview")this.paintStationOverview(rows,now,stationOffline);
    this.status.dataset.health=stationOffline||!good?"missing":bad?"stale":"ok";
    text(this.statusText,stationOffline?"Wartungsarbeiten":bad?(good?good+" von "+rows.size+" aktuell":"Keine aktuellen Werte"):good+" live");
    const format=(m)=>stationOffline?["-",""]:[number(rows.get(m.key)?.v??null,m.dec),unitsUI(rows.get(m.key)?.v??null,rows.get(m.key)?.unit)];
    const titleTemp=this.#find("#station-live-temp");
    if(titleTemp){
      const current=rows.get("temperature"), fresh=!stationOffline&&current?.status==="ok"&&Number.isFinite(current.v);
      titleTemp.hidden=!fresh;
      if(fresh){
        const [value,unit]=format(byKey.get("temperature"));
        text(titleTemp.querySelector("[data-live-value]"),value);
        text(titleTemp.querySelector("[data-live-unit]"),unit);
      }
    }
    for(const tile of this.main.querySelectorAll("[data-metric]")){
      const m=byKey.get(tile.dataset.metric),r=rows.get(m.key);
      const [v,u]=format(m);
      tile.dataset.quality=stationOffline?"stale":r.status;
      text(tile.querySelector("[data-value]"),v);
      text(tile.querySelector("[data-unit]"),u);
      text(tile.querySelector("[data-stamp]"),stationOffline?"Keine aktuellen Daten":(m.circular&&r.v!==null?bearing(r.v)+" · ":"")+stampLabel(r,this.zone));
    }
    const hero=this.#find("#hero-current");
    if(hero){
      const m=byKey.get("temperature"),r=rows.get(m.key);
      const [v,u]=format(m), condition=this.provider?.state, i=condition==="unknown"||condition==="unavailable"||!condition?"temp":wx(condition)[1];
      hero.dataset.quality=stationOffline?"stale":r.status;
      text(this.#find("#hero-value"),v);text(this.#find("#hero-unit"),u);
      const ico=this.#find("#hero-icon");
      if(ico.dataset.icon!==i){ico.innerHTML=icon(i);ico.dataset.icon=i;}
      text(this.#find("#hero-label"),stationOffline?"Keine aktuellen Daten":r.status==="ok"?"Außentemperatur":stampLabel(r,this.zone));
    }
    const overview=this.nav==="overview";
    const providerWeather=overview&&!this.provider?.attributes?.restored?this.provider?.state:null;
    const sceneWeather=overview?stationWeather(providerWeather,localRain):null;
    const localWind=overview&&(windKmh(rows.get("wind_speed"))>=27||windKmh(rows.get("wind_gust"))>=37);
    const direction=rows.get("wind_direction");
    const windFlow=direction?.status==="ok"&&direction.v!==null&&Math.sin(direction.v*Math.PI/180)>.22?"west":"east";
    const sky=overview?{location:this._hass?.config,sunState:this._hass?.states?.["sun.sun"]?.state,cloudCover:this.provider?.attributes?.cloud_coverage,now}:null;
    paintWeatherScene(this.weatherScene,sceneWeather,localWind,windFlow,sky);
    if(overview&&this.sky)paintHousing(this.sky,rows,sky,sceneWeather,stationOffline);
    if(this.nav==="astronomy")this.paintAstronomy(now);
    const detail=this.#find("#detail-reading");
    if(detail){
      const m=this.picked,r=rows.get(m.key);
      const [v,u]=format(m);
      detail.dataset.quality=stationOffline?"stale":r.status;
      text(this.#find("#detail-value"),v);text(this.#find("#detail-unit"),u+(!stationOffline&&m.circular&&r.v!==null?" "+bearing(r.v):""));
      text(this.#find("#detail-stamp"),stationOffline?"Keine aktuellen Daten":(r.status==="ok"?"Gemeldet · ":"")+stampLabel(r,this.zone,true));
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
      const day=this.archiveDetailDay||this.archiveDay;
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
        text(this.#find("#series .history-foot"),"Im Zeitraum ist keine Änderung aufgezeichnet. Gezeigt wird der zuletzt gespeicherte Wert.");
      }else{
        text(this.#find("#series .history-foot"),"Aufgezeichnete Werte aus Home Assistant. Lücken sind keine Nullwerte.");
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
      const day=toMillis(row.datetime);
      const night=interval==="hourly"&&(row.condition==="sunny"||row.condition==="partlycloudy")&&forecastHourAtNight(day,this._hass?.config);
      const [condition,ico]=night?(row.condition==="sunny"?["Klar","moon"]:["Teilweise bewölkt","sky-night"]):wx(row.condition);
      const temperature=asNumber(row.temperature), low=asNumber(row.templow);
      const chance=asNumber(row.precipitation_probability), amount=asNumber(row.precipitation);
      return {day,condition,ico,code:row.condition,temperature,lowValue:low,amount,u,ru,
        main:number(temperature)+unitsUI(temperature,u),low:low===null?"":number(low)+unitsUI(low,u),
        rain:chance===null?(amount===null?"–":number(amount)+unitsUI(amount,ru)):number(chance,0)+" %",
        rainLabel:chance!==null?"Niederschlagsrisiko":"Niederschlag",
      };
    });
  }
  paintHomeHours(f,now){
    const byTime=new Map();
    for(const entry of this.conditions(f.units,f.hourly,"hourly"))if(entry.day+HOUR>now)byTime.set(entry.day,entry);
    const hours=[...byTime.values()].sort((a,b)=>a.day-b.day).slice(0,4);
    if(!hours.length)return "";
    const cards=hours.map(d=>{
      const rain=d.amount!==null&&d.amount>=.05&&d.ru?number(d.amount,1)+unitsUI(d.amount,d.ru):"";
      const temperature=d.temperature===null?"–":number(d.temperature,0)+(d.u.startsWith("°")?"°":unitsUI(d.temperature,d.u));
      const rainLabel=d.amount===null||d.amount<0||!d.ru?"Keine Niederschlagsmenge verfügbar":rain||"Kein Niederschlag erwartet";
      return `<div class="forecast-hour" data-icon="${d.ico}" title="${safe(d.condition)}">
        <time datetime="${new Date(d.day).toISOString()}">${safe(time(d.day,this.zone,forecastClock))}</time>
        <span role="img" aria-label="${safe(d.condition)}">${forecastIcon(d.ico)}</span>
        <strong>${safe(temperature)}</strong><small data-wet="${Boolean(rain)}" aria-label="${safe(rainLabel)}">${safe(rain||"–")}</small>
      </div>`;
    });
    return `<section class="short-hours" aria-labelledby="short-hours-title"><h3 id="short-hours-title">Nächste Stunden</h3>
      <div class="short-hours-grid">${cards.join("")}</div></section>`;
  }
  paintShortForecast(){
    const host=this.#find("#short-forecast");
    if(!host)return;
    const f=this.forecastData;
    const update=html=>{
      if(host._shortForecastMarkup===html)return;
      host._shortForecastMarkup=html;host.innerHTML=html;
    };
    if(!f){update('<p class="placeholder">Vorhersage wird geladen …</p>');return;}
    const now=Date.now();
    const u=unitString(f.units?.temperature_unit??this.provider?.attributes?.temperature_unit);
    const ru=unitString(f.units?.precipitation_unit??this.provider?.attributes?.precipitation_unit);
    const rows=shortForecastPeriods(now,this.zone,f.hourly).map(period=>{
      const forecast=summarizeShortForecast(f.hourly,period,now);
      const {low,high,amount}=forecast,[condition,ico]=shortForecastAppearance(forecast.condition,period);
      const rain=amount!==null&&amount>=.05&&ru?number(amount,1)+unitsUI(amount,ru)+" erwartet":"";
      return `<div class="short-outlook-row" title="${safe(time(period.start,this.zone,forecastClock)+"–"+time(period.end,this.zone,forecastClock)+" Uhr · Stundenprognose")}">
        <span class="short-outlook-icon" aria-hidden="true">${forecastIcon(ico)}</span><span class="short-outlook-when">
          <strong>${safe(period.label)}</strong><small>${forecast.hasData?safe(condition):"Keine Stundenprognose"}</small></span>
        <span class="short-outlook-value"><strong>${forecastRange(low,high,u)}</strong>${rain?`<small title="Niederschlag aus den verbleibenden vollen Prognosestunden">${safe(rain)}</small>`:""}</span>
      </div>`;
    });
    update(`<div class="short-outlook">${rows.join("")}</div>${this.paintHomeHours(f,now)}`);
  }
  paintForecast(){
    this.paintShortForecast();
    const hourly=this.#find("#hourly"),daily=this.#find("#daily");
    if(!hourly&&!daily)return;
    const msg=(which)=>{
      if(!this.config.forecast)return '<p class="placeholder">Noch keine Wetterquelle eingerichtet. <a href="/config/integrations/integration/wetterblick">Wetterblick konfigurieren</a></p>';
      if(!this.forecastData || this.forecastPending)return '<p class="placeholder">Vorhersage wird geladen …</p>';
      return `<p class="placeholder">${which==="hourly"?"Keine Stundenwerte":"Keine Tageswerte"} von dieser Wetterquelle.</p>
        <button type="button" class="link-button" data-action="retry-forecast">Neu abrufen</button>`;
    };
    const now=Date.now(),f=this.forecastData||{};
    const today=isoDay(now,this.zone);
    const days=this.conditions(f.units,f.daily,"daily").filter(d=>isoDay(d.day,this.zone)>today);
    this.briefHour=Math.floor(now/HOUR);
    const hours=this.conditions(f.units,f.hourly,"hourly").filter(h=>h.day+HOUR>now).sort((a,b)=>a.day-b.day);
    this.paintCloudOutlook(f.hourly);
    const put=(el,html)=>{if(el._forecastHtml!==html){el._forecastHtml=html;el.innerHTML=html;}};
    const amount=d=>d.amount!==null&&d.amount>=.05&&d.ru?number(d.amount)+unitsUI(d.amount,d.ru):"";
    const hourCard=d=>`<div class="forecast-hour" data-icon="${d.ico}" title="${safe(d.condition)}">
      <time datetime="${new Date(d.day).toISOString()}">${safe(time(d.day,this.zone,forecastClock))}</time><span role="img" aria-label="${safe(d.condition)}">${forecastIcon(d.ico)}</span>
      <strong>${safe(d.temperature===null?"–":number(d.temperature,0)+(d.u.startsWith("°")?"°":unitsUI(d.temperature,d.u)))}</strong>
      <small data-wet="${Boolean(amount(d))}" aria-label="${safe(d.amount===null?"Keine Niederschlagsmenge verfügbar":amount(d)||"Kein Niederschlag angezeigt")}">${safe(amount(d)||"–")}</small></div>`;
    const dayCard=d=>{
      return `<div class="forecast-dayline">
        <strong title="${safe(time(d.day,this.zone,{weekday:"long",day:"numeric",month:"long"}))}">${safe(time(d.day,this.zone,{weekday:"short"}).replace(".",""))}</strong>
        <span class="forecast-day-kind">${forecastIcon(d.ico)}<span>${safe(d.condition)}</span></span>
        <strong class="forecast-day-temp">${forecastRange(d.lowValue,d.temperature,d.u)}</strong>
        <span class="forecast-day-rain" title="Erwarteter Niederschlag">${safe(amount(d))}</span></div>`;
    };
    if(hourly)put(hourly,hours.length?`<p class="forecast-brief">${safe(forecastBrief(hours,this.zone,now))}</p>
      <div class="forecast-hours" tabindex="0" aria-label="Stundenprognose, horizontal scrollbar">${hours.map(hourCard).join("")}</div>`:msg("hourly"));
    if(daily)put(daily,days.length?`<div class="forecast-days">${days.slice(0,3).map(dayCard).join("")}</div>
      ${days.length>3?`<details class="forecast-disclosure"><summary>Weitere Tage</summary><div class="forecast-more-days">${days.slice(3).map(dayCard).join("")}</div></details>`:""}`:msg("daily"));
  }
  paintCloudOutlook(raw){
    const host=this.#find("#cloud-outlook");
    if(!host)return;
    const now=Date.now(),rows=cloudHours(raw,now),known=rows.filter(r=>r.cover!==null);
    if(!known.length){
      text(host,!this.config.forecast?"Keine Wetterquelle eingerichtet.":this.forecastPending||!this.forecastData?
        "Wolkenprognose wird geladen …":"Diese Wetterquelle liefert zurzeit keine Wolkenwerte pro Stunde.");
      return;
    }
    const clock=at=>time(at,this.zone,{hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
    const day=at=>time(at,this.zone,{weekday:"short"});
    const sun=this._hass?.states?.["sun.sun"];
    const rise=toMillis(sun?.attributes?.next_rising),set=toMillis(sun?.attributes?.next_setting);
    const knownNight=Number.isFinite(rise)&&rise>now?
      (Number.isFinite(set)&&set>now&&set<rise?[set,rise]:sun?.state==="below_horizon"?[now,rise]:null):null;
    const nights=knownNight?clearWindows(rows,r=>r.at>=knownNight[0]&&r.at<knownNight[1]):[];
    const clear=nights[0]??clearWindows(rows)[0];
    const best=known.reduce((a,b)=>a.cover<=b.cover?a:b);
    const axisStart=Math.floor(now/HOUR)*HOUR,axisEnd=axisStart+36*HOUR;
    const formatSpan=list=>{
      const a=list[0].at,b=list.at(-1).at+HOUR;
      return day(a)+" "+clock(a)+" bis "+(isoDay(a,this.zone)===isoDay(b,this.zone)?"":day(b)+" ")+clock(b)+" Uhr";
    };
    const digest=clear?formatSpan(clear):day(best.at)+" "+clock(best.at)+" Uhr · "+best.cover+" % Wolken";
    const note=nights.length?"Mögliches klares Nachtfenster":clear?"Voraussichtlich wenig Wolken":"Geringste Bewölkung der verfügbaren Stunden";
    const x=stamp=>Math.min(346,Math.max(43,43+303*(stamp-axisStart)/(axisEnd-axisStart)));
    const y=cover=>100-.86*cover;
    let last=null;
    const path=rows.map(r=>{
      if(r.cover===null){last=null;return "";}
      const point=(last!==null&&r.at-last===HOUR?"L":"M")+x(r.at).toFixed(2)+" "+y(r.cover).toFixed(1);
      last=r.at;return point;
    }).join(" ");
    const singles=rows.filter((r,i)=>r.cover!==null&&!(rows[i-1]?.cover!=null&&r.at-rows[i-1].at===HOUR)&&!(rows[i+1]?.cover!=null&&rows[i+1].at-r.at===HOUR));
    const band=clear?[x(clear[0].at),x(clear.at(-1).at+HOUR)]:null;
    const times=[0,12,24,36].map((h,i)=>{const at=axisStart+h*HOUR,xx=x(at);
      return '<path class="cloud-gridline" d="M'+xx+' 14V100"/><text x="'+xx+'" y="121" text-anchor="'+(i===0?'start':i===3?'end':'middle')+'">'+safe(day(at)+' '+clock(at))+'</text>';
    }).join("");
    const levels=[100,50,0].map(c=>'<path class="cloud-gridline" d="M43 '+y(c)+'H346"/><text x="37" y="'+(y(c)+4)+'" text-anchor="end">'+c+' %</text>').join("");
    const graphicBand=band?'<rect class="cloud-band" x="'+band[0]+'" y="14" width="'+(band[1]-band[0])+'" height="86"/><path class="cloud-band-edge" d="M'+band[0]+' 14V100M'+band[1]+' 14V100"/><path class="cloud-band-base" d="M'+band[0]+' 100H'+band[1]+'"/>':'';
    const graph='<svg class="forecast-cloud-chart" viewBox="0 0 354 128" role="img" aria-label="Wolkenbedeckung in Prozent über 36 Stunden. Null Prozent bedeutet wolkenlos, hundert Prozent bedeckt.">'+times+levels+graphicBand+'<path class="cloud-plotline" d="'+path+'"/>'+singles.map(r=>'<circle class="cloud-point" r="2.5" cx="'+x(r.at)+'" cy="'+y(r.cover)+'"/>').join('')+'</svg><div class="forecast-cloud-caption"><span>0 % = wolkenlos · 100 % = bedeckt</span>'+(band?'<span><i aria-hidden="true"></i>'+ (nights.length?'Mögliches Nachtfenster':'Wenig Wolken')+'</span>':'')+'</div>';
    const markup=`<div class="cloud-digest" data-clear="${Boolean(clear)}"><small>${note}</small><b>${safe(digest)}</b></div>
      ${graph}<details class="forecast-disclosure"><summary>Wolkenwerte pro Stunde</summary>
      <ul class="cloud-hours" tabindex="0" aria-label="Wolkenbedeckung pro Stunde">
      ${rows.map(r=>`<li class="cloud-hour" data-level="${r.cover===null?"missing":r.clear?"clear":"covered"}">
        <span>${safe(day(r.at))}</span><span class="cloud-meter" aria-hidden="true">${r.cover===null?"":`<i style="--cloud-percent:${r.cover}%"></i>`}</span>
        <b${r.cover===null?' aria-label="Wolkenwert fehlt"':""}>${r.cover===null?"–":r.cover+" %"}</b><time datetime="${new Date(r.at).toISOString()}">${safe(clock(r.at))}</time></li>`).join("")}</ul>
      <p class="quiet cloud-foot">Markierung: mindestens zwei Stunden mit höchstens ${CLOUD_CLEAR} % Wolken, ohne vorhergesagten Niederschlag oder Nebel. „Nachtfenster“ nur, wenn der Zeitraum laut Sonnenstand nachts liegt.</p></details>`;
    if(this.cloudMarkup===markup&&host.querySelector(".cloud-hours"))return;
    const offset=host.querySelector(".cloud-hours")?.scrollLeft??0;
    const open=host.querySelector("details")?.open??false;
    host.innerHTML=markup;
    host.querySelector("details").open=open;
    this.cloudMarkup=markup;
    if(offset)host.querySelector(".cloud-hours").scrollLeft=offset;
  }
}
if(!customElements.get("wetterblick-panel"))customElements.define("wetterblick-panel",WetterblickPanel);
