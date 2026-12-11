/* Wetterblick: browser-side formatting and measured Recorder history. */
const nums = new Map();
const dates = new Map();
export const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (c) =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const asNumber = (x) => {
  if(typeof x!=="number" && (typeof x!=="string" || !x.trim()))return null;
  const n=Number(x);
  return Number.isFinite(n)?n:null;
};
export function number(n,d=1){
  if(n===null||!Number.isFinite(n))return "–";
  if(!nums.has(d))nums.set(d,new Intl.NumberFormat("de-DE",{maximumFractionDigits:d}));
  return nums.get(d).format(n);
}
export function time(ms,zone,options){
  if(!Number.isFinite(ms))return "–";
  const key=zone+JSON.stringify(options);
  if(!dates.has(key))dates.set(key,new Intl.DateTimeFormat("de-DE",{...options,timeZone:zone}));
  return dates.get(key).format(new Date(ms));
}
export function toMillis(value){
  if(value==null||value==="")return NaN;
  if(typeof value==="number")return value<1e12?value*1000:value;
  return Date.parse(value);
}
export function validZone(value){
  try{if(value){new Intl.DateTimeFormat("en",{timeZone:value});return value;}}catch{}
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}
const localParts=new Map();
function parts(ms,zone){
  if(!localParts.has(zone))localParts.set(zone,new Intl.DateTimeFormat("en-CA",{
    timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",
    hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23",
  }));
  return Object.fromEntries(localParts.get(zone).formatToParts(new Date(ms)).map(({type,value})=>[type,value]));
}
export function isoDay(ms,zone){
  const {year,month,day}=parts(ms,zone);
  return year+"-"+month+"-"+day;
}
const parseDay = (day)=>{
  if(!/^\d{4}-\d\d-\d\d$/.test(day))return NaN;
  const d=Date.parse(day+"T00:00:00Z");
  return Number.isFinite(d)&&new Date(d).toISOString().slice(0,10)===day?d:NaN;
};
export function shiftDay(day,delta){
  const d=parseDay(day)+delta*86400000;
  return Number.isFinite(d)?new Date(d).toISOString().slice(0,10):null;
}
export function localMidnight(day,zone){
  const target=parseDay(day);
  if(!Number.isFinite(target))return NaN;
  let real=target;
  for(let i=0;i<3;i++){
    const p=parts(real,zone);
    const local=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);
    if(local===target)return real;
    real+=target-local;
  }
  return real;
}
export function historyRows(result,entity,start,end,circular=false){
  if(!Array.isArray(result?.[entity]))return [];
  const sorted=[];
  for(const row of result[entity]){
    if(!row||typeof row!=="object")continue;
    const raw=toMillis(row.lu??row.last_updated??row.lc??row.last_changed);
    if(!Number.isFinite(raw)||raw>end)continue;
    let v=asNumber(row.s??row.state);
    if(circular && v!==null)v=((v%360)+360)%360;
    sorted.push({t:raw,v});
  }
  sorted.sort((a,b)=>a.t-b.t);
  const pos=sorted.findIndex((point)=>point.t>=start);
  const previous=pos<0?sorted.at(-1):sorted[pos-1];
  const visible=pos<0?[]:sorted.slice(pos);
  if(previous&&visible[0]?.t!==start)visible.unshift({t:start,v:previous.v,carried:true});
  // A repeated state can have multiple rows at the same instant; use the last observation.
  const dedup=[];
  for(const p of visible){
    if(dedup.at(-1)?.t===p.t)dedup[dedup.length-1]=p;
    else dedup.push(p);
  }
  return dedup;
}
const cardinal=["N","NO","O","SO","S","SW","W","NW"];
export const bearing = n => !Number.isFinite(n)?"":cardinal[Math.round(((n%360)+360)%360/45)%8];
const DAY=86400000;
const dims = {w:760,h:260,l:64,r:24,t:13,b:35};
const WIDTH=dims.w-dims.r-dims.l, HEIGHT=dims.h-dims.b-dims.t;

function axis(lo,hi,metric){
  if(metric.circular)return {lo:0,hi:360,ticks:[0,90,180,270,360]};
  if(lo===hi){
    const p = metric.key==="pressure"?2: Math.max(Math.abs(lo)*.06,.5);
    lo-=p;hi+=p;
  }else{
    const p=(hi-lo)*.10;
    lo-=p;hi+=p;
  }
  if(metric.nonnegative)lo=Math.max(0,lo);
  if(metric.key==="humidity"){lo=Math.max(0,lo);hi=Math.min(100,hi);}
  if(!(hi>lo))hi=lo+1;
  const raw=(hi-lo)/4, base=10**Math.floor(Math.log10(raw));
  const step = ([1,2,2.5,5,10].find(x=>x*base>=raw)||10)*base;
  const lower=Math.floor(lo/step)*step, upper=Math.ceil(hi/step)*step;
  const ticks=[];
  for(let i=0;i<=Math.round((upper-lower)/step);i++)ticks.push(lower+i*step);
  return {lo:lower,hi:upper,ticks};
}
function decimate(points,start,end){
  if(points.length<=1050)return points;
  const out=[];
  let bucket=-Infinity, first=null, lo=null, hi=null, last=null;
  const flush=()=>{
    if(!first)return;
    const ordered=Array.from(new Set([first,lo,hi,last])).sort((a,b)=>a.t-b.t);
    out.push(...ordered);first=lo=hi=last=null;
  };
  for(const p of points){
    const col=Math.floor((p.t-start)/(end-start)*220);
    if(p.v===null){flush();if(out.at(-1)?.v!==null)out.push(p);bucket=col;continue;}
    if(col!==bucket){flush();bucket=col;}
    if(!first)first=lo=hi=p;
    if(p.v<lo.v)lo=p;
    if(p.v>hi.v)hi=p;
    last=p;
  }
  flush();
  return out;
}
const svgNS="http://www.w3.org/2000/svg";
export function drawHistory(target,points,window,metric,unit,zone){
  const data = points.filter(p=>p.v!==null);
  if(!data.length)return false;
  const {start,end}=window;
  let min=Infinity,max=-Infinity;
  for(const point of data){min=Math.min(min,point.v);max=Math.max(max,point.v);}
  const scale=axis(min,max,metric), fx=(ms)=>dims.l+WIDTH*(ms-start)/(end-start);
  const fy=(v)=>dims.t+HEIGHT*(scale.hi-v)/(scale.hi-scale.lo);
  const graph=decimate(points,start,end);
  const round=(n)=>n.toFixed(2);
  const pos=(p)=>round(fx(p.t))+" "+round(fy(p.v));
  const plots=[];
  let line="",head=null,prior=null;
  const commit=()=>{
    if(!head)return;
    plots.push({line,head,tail:prior});
    line="";head=prior=null;
  };
  for(const point of graph){
    if(point.v===null){commit();continue;}
    if(metric.circular && prior && Math.abs(point.v-prior.v)>180){
      const crossDown=point.v-prior.v>0;
      const edge=crossDown?0:360;
      const adjusted=point.v+(crossDown?-360:360);
      const cut=prior.t+(point.t-prior.t)*(edge-prior.v)/(adjusted-prior.v);
      const a={t:cut,v:edge},b={t:cut,v:crossDown?360:0};
      line+=" L"+pos(a);prior=a;commit();
      head=prior=b;line="M"+pos(b);
    }
    if(!head){head=point;line="M"+pos(point);}
    else if(metric.key==="rain_today"){
      // A cumulative rain reading changes at the recorded instant, not between samples.
      line+=" H"+round(fx(point.t))+" V"+round(fy(point.v));
    }else line+=" L"+pos(point);
    prior=point;
  }
  commit();

  const grid=scale.ticks.map((v)=>{
    const y=round(fy(v));
    const label=metric.circular?(v===360?"N":bearing(v)):number(v,2);
    return `<path class="gridline" d="M${dims.l} ${y} H${dims.w-dims.r}"></path><text class="axis-label" x="${dims.l-10}" y="${+y+4}" text-anchor="end">${safe(label)}</text>`;
  }).join("");
  const bottom=dims.h-dims.b;
  const times=Array.from({length:5},(_,i)=>{
    const x=fx(start+(end-start)*i/4);
    const caption=time(start+(end-start)*i/4,zone,
      end-start>1.3*DAY?{day:"2-digit",month:"2-digit"}:{hour:"2-digit",minute:"2-digit"});
    return `<text class="axis-label axis-time" x="${round(x)}" y="${bottom+25}" text-anchor="${i===0?"start":i===4?"end":"middle"}">${safe(caption)}</text>`;
  }).join("");
  const fill=metric.circular?"":plots.filter(p=>p.head!==p.tail).map(({line,head,tail})=>
    `<path class="hist-fill" fill="url(#chart-gradient)" d="${line} L${round(fx(tail.t))} ${bottom} L${round(fx(head.t))} ${bottom} Z"></path>`
  ).join("");
  const lines=plots.map(p=>p.head===p.tail
    ?`<circle class="hist-dot" cx="${round(fx(p.head.t))}" cy="${round(fy(p.head.v))}" r="3.5"></circle>`
    :`<path class="hist-line" d="${p.line}"></path>`).join("");
  target.innerHTML=`<svg role="img" aria-label="Messreihe ${safe(metric.label)}${unit?", "+safe(unit):""}" viewBox="0 0 ${dims.w} ${dims.h}" aria-describedby="hist-key-tip">
      <defs><linearGradient id="chart-gradient" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="var(--plot)" stop-opacity=".28"/><stop offset="1" stop-color="var(--plot)" stop-opacity=".02"/></linearGradient></defs>
      ${grid}${times}${fill}${lines}
      <line class="crosshair" y1="${dims.t}" y2="${bottom}" opacity="0"></line><circle class="crosspoint" r="4" opacity="0"></circle>
    </svg><p class="chart-probe" id="hist-key-tip">Über das Diagramm fahren oder Pfeiltasten nutzen, um Messpunkte zu sehen.</p>`;
  target.tabIndex=0;
  target.setAttribute("aria-label",metric.label+" im Verlauf erkunden");
  const svg=target.querySelector("svg"), probe=target.querySelector(".chart-probe");
  const cross=target.querySelector(".crosshair"),mark=target.querySelector(".crosspoint");
  let index=data.length-1;
  const locate=(i)=>{
    index=Math.max(0,Math.min(data.length-1,i));
    const point=data[index],x=fx(point.t);
    for(const attr of ["x1","x2"])cross.setAttribute(attr,round(x));
    cross.setAttribute("opacity","1");
    mark.setAttribute("cx",round(x));mark.setAttribute("cy",round(fy(point.v)));
    mark.setAttribute("opacity","1");
    probe.textContent=time(point.t,zone,{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})
      +" · "+number(point.v,metric.dec)+(unit && unit!=="°"?" "+unit:unit)+(metric.circular?" "+bearing(point.v):"");
  };
  svg.addEventListener("pointermove",(event)=>{
    const box=svg.getBoundingClientRect();
    const ms=start+((event.clientX-box.left)/box.width*dims.w-dims.l)/WIDTH*(end-start);
    let lo=0,hi=data.length-1;
    while(lo<hi){const middle=(lo+hi)>>1;if(data[middle].t<ms)lo=middle+1;else hi=middle;}
    if(lo>0&&Math.abs(data[lo-1].t-ms)<Math.abs(data[lo].t-ms))lo--;
    locate(lo);
  });
  svg.addEventListener("pointerleave",()=>{
    if(target.getRootNode().activeElement!==target){
      cross.setAttribute("opacity","0");mark.setAttribute("opacity","0");
    }
  });
  target.onkeydown=(e)=>{
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
      e.preventDefault();locate(index+(e.key==="ArrowLeft"?-1:1));
    }else if(e.key==="Home"||e.key==="End"){
      e.preventDefault();locate(e.key==="Home"?0:data.length-1);
    }
  };
  const last=data.at(-1);
  return {min,max,last,observations:data.filter(p=>!p.carried).length};
}
