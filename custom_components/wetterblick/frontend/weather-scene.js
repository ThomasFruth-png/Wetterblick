// Background only: combine Home Assistant weather with the local sky positions.
import {getPosition, getMoonPosition, getMoonIllumination} from "./astronomy.js";
import {windSceneMarkup, windSceneTheme} from "./wind-scene.js?v=automatic-weather";
const LAYERS={
  sunny:"sun",partlycloudy:"sun clouds",cloudy:"clouds",
  "clear-night":"stars",fog:"fog",rainy:"clouds rain",pouring:"clouds downpour",
  snowy:"clouds snow","snowy-rainy":"clouds rain snow",hail:"clouds hail",
  lightning:"clouds storm","lightning-rainy":"clouds storm downpour",
  windy:"wind","windy-variant":"clouds wind",exceptional:"haze",
};
export const weatherSceneKind=code=>Object.hasOwn(LAYERS,code)?code:"none";

const art=(w,h,body)=>`url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
)}")`;
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function rainTexture(seed, width, count, distance){
  const pick=random(seed),height=240;
  const shapes=Array.from({length:count},()=>{
    const x=(pick()*(width-1)).toFixed(1),y=pick()*height;
    const h=(distance?7+pick()*15:13+pick()*28).toFixed(1),w=(distance?.45+pick()*.55:.63+pick()*.85).toFixed(2);
    const o=(.30+pick()*.65).toFixed(2);
    const rect=(top)=>`<rect x="${x}" y="${top.toFixed(1)}" width="${w}" height="${h}" rx=".5" fill="url(#drop)" opacity="${o}"/>`;
    return rect(y)+(y+Number(h)>height?rect(y-height):"");
  }).join("");
  return art(width,height,`<defs><linearGradient id="drop" x1="0" x2="0" y2="1"><stop stop-color="#b3d9ec" stop-opacity="0"/><stop offset=".76" stop-color="#b4ddef" stop-opacity=".85"/><stop offset="1" stop-color="#e4f6ff"/></linearGradient></defs>${shapes}`);
}
function snowTexture(seed,width,count,far){
  const pick=random(seed),height=222;
  const shapes=Array.from({length:count},()=>{
    const x=2+pick()*(width-4),y=4+pick()*(height-8),r=far?.5+pick()*1.1:1+pick()*2.2;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" opacity="${(.34+pick()*.62).toFixed(2)}"/>`;
  }).join("");
  return art(width,height,`<defs><radialGradient id="flake"><stop stop-color="#eefbff"/><stop offset=".58" stop-color="#d9effc" stop-opacity=".84"/><stop offset="1" stop-color="#bddcf0" stop-opacity="0"/></radialGradient></defs><g fill="url(#flake)">${shapes}</g>`);
}
const rain=rainTexture(34213,218,23,false),rainFar=rainTexture(8392,173,29,true);
const snowFar=snowTexture(4281,257,17,true);
const hail=art(72,113,'<g fill="#c0dded"><circle cx="36" cy="8" r="2.3"/><circle cx="7" cy="36" r="1.8"/><circle cx="61" cy="46" r="2"/><circle cx="25" cy="76" r="2.4"/><circle cx="64" cy="101" r="2.1"/></g>');
const cloudBank=art(560,170,
  '<defs><linearGradient id="cloud-tone" x2="0" y2="100%"><stop stop-color="#b8cbdd" stop-opacity=".85"/><stop offset=".52" stop-color="#7891ab" stop-opacity=".72"/><stop offset="1" stop-color="#41617f" stop-opacity=".1"/></linearGradient><filter id="cloud-edge" x="-10%" y="-25%" width="120%" height="150%"><feGaussianBlur stdDeviation="3.3"/></filter></defs>'+
  '<g filter="url(#cloud-edge)"><path fill="url(#cloud-tone)" d="M7 139 C37 121 72 115 106 120 C124 98 150 87 180 92 C206 67 229 66 251 69 C270 40 310 40 339 58 C388 45 419 70 433 92 C463 88 481 102 499 118 C524 117 542 127 554 138 C524 150 484 156 443 150 C381 158 347 157 303 151 C259 164 203 161 164 151 C106 159 56 154 7 139Z"/>'+
  '<path fill="none" stroke="#cfdfef" stroke-opacity=".33" stroke-width="4" d="M34 134 Q82 117 110 123 Q143 87 181 94 Q226 62 252 73 Q286 37 338 62 Q396 49 434 95 Q470 87 501 121 Q526 121 547 136"/></g>'
);
function starCrosses(){
  const next=random(28179);
  return Array.from({length:42},(_,i)=>{
    const x=(3+94*next()).toFixed(1),y=(8+87*next()).toFixed(1);
    const size=(i%7===0?7+next()*2:3+next()*3).toFixed(1);
    const period=(3+next()*5.4).toFixed(2),delay=(-next()*8).toFixed(2);

    const light=(.56+next()*.39).toFixed(2);
    const style=["--x:"+x+"%","--y:"+y+"%","--size:"+size+"px","--period:"+period+"s","--delay:"+delay+"s","--peak:"+light].join(";");
    return '<span class="wx-star-point" style="'+style+'"></span>';
  }).join("");
}

function snowCrystals(){
  const pick=random(193129);
  return Array.from({length:26},(_,n)=>{
    const near=n%3!==0,size=(near?14+pick()*9:8+pick()*4).toFixed(1),drift=(-32+pick()*66).toFixed(1);
    const fall=(near?11+pick()*9:19+pick()*7),sway=2.6+pick()*5.6;
    const x=(100*(n+pick())/26).toFixed(2),opacity=(near?.44+pick()*.29:.37+pick()*.23).toFixed(2);
    const delay=(-fall*pick()).toFixed(2),rotate=(100+pick()*160).toFixed(1);
    const arms=Array.from({length:6},(_,i)=>{
      const end=(1.9+pick()*1.7).toFixed(1), joint=(6+pick()*2.2).toFixed(1);
      const branch=(1.6+pick()*1.5).toFixed(2),endBranch=(joint-2.65).toFixed(2);
      const inner=near&&n%4!==1?` M12 9.5 L10.2 7.8 M12 9.5 L13.9 7.8`:"";
      return `<path transform="rotate(${i*60} 12 12)" d="M12 12V${end} M12 ${joint} l-${branch} -2.4 M12 ${joint} L${(12+Number(branch)).toFixed(2)} ${endBranch}${inner}"/>`;
    }).join("");
    const timing=`--x:${x}%;--snow-size:${size}px;--drift:${drift}px;--fall:${fall.toFixed(2)}s;--delay:${delay}s;--sway:${sway.toFixed(2)}s;--turn:${rotate}deg;--flake-opacity:${opacity}`;
    return `<span class="wx-flake-fall ${near?"wx-flake-near":"wx-flake-mid"}" style="${timing}"><span class="wx-flake-turn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${arms}</svg>
    </span></span>`;
  }).join("");
}
export const weatherSceneMarkup=`<div id="weather-scene" class="weather-scene" aria-hidden="true" data-condition="none" data-layers="">
  <i class="wx-light"></i><svg class="wx-moon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path class="wx-moon-lit"/></svg><i class="wx-cloud"></i><span class="wx-cloud-forms"><span class="wx-cloud-bank"></span><span class="wx-cloud-bank"></span><span class="wx-cloud-bank"></span><span class="wx-cloud-bank wx-cloud-extra"></span><span class="wx-cloud-bank wx-cloud-extra"></span></span>${windSceneMarkup}<i class="wx-fog wx-mist-back"></i><i class="wx-fog wx-mist-front"></i>
  <i class="wx-star">${starCrosses()}</i><i class="wx-meteor wx-meteor-first"></i><i class="wx-meteor wx-meteor-later"></i><i class="wx-rain"></i><i class="wx-rain wx-far"></i>
  <i class="wx-snow wx-flake-back"></i><span class="wx-snowfall">${snowCrystals()}</span>
  <i class="wx-hail"></i><i class="wx-storm"></i><i class="wx-haze"></i>
</div>`;
let skyCache;
export function weatherSky({location, sunState, now=Date.now()}={}) {
  const knownDay=sunState==="above_horizon"?true:sunState==="below_horizon"?false:null;
  const {latitude:lat,longitude:lon}=location??{};
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||!Number.isFinite(now))
    return {day:knownDay,moon:null};
  const minute=Math.floor(now/60000);
  const key=[lat,lon,minute,knownDay].join(",");
  if(skyCache?.key===key)return skyCache.data;
  const date=new Date(now);
  const day=knownDay??(getPosition(date,lat,lon).altitude>0);
  let moon=null;
  if(!day&&getMoonPosition(date,lat,lon).altitude>0){
    const light=getMoonIllumination(date);
    if(light.fraction>.015)moon=light;
  }
  const data={day,moon};
  skyCache={key,data};
  return data;
}

function paintMoon(layer, moon) {
  const path=layer.querySelector(".wx-moon-lit");
  if(!path)return;
  const f=Math.min(1,Math.max(0,moon.fraction));
  const rx=(30*Math.abs(2*f-1)).toFixed(2);
  const d="M32 2 A30 30 0 0 1 32 62 A"+rx+" 30 0 0 "+(f>=.5?1:0)+" 32 2 Z";
  const transform=moon.phase>.5?"translate(64 0) scale(-1 1)":"";
  if(path.getAttribute("d")!==d)path.setAttribute("d",d);
  if((path.getAttribute("transform")??"")!==transform)path.setAttribute("transform",transform);
}

export function paintWeatherScene(layer, condition, localWind=false, windFlow="east", sky=null) {
  if(!layer)return;
  const official=weatherSceneKind(condition);
  const {day,moon}=sky?weatherSky(sky):{day:null,moon:null};
  let code=official==="none"&&localWind?"windy":official;
  if(day!==true&&code==="partlycloudy")code="cloudy";
  if(day!==true&&code==="sunny")code=day===false?"clear-night":"none";
  if(day===true&&code==="clear-night")code="sunny";
  const names=new Set((LAYERS[code]??"").split(" ").filter(Boolean));
  if(localWind)names.add("wind");
  if(day===false&&code==="clear-night")names.add("meteors");
  if(moon&&(code==="clear-night"||official==="partlycloudy")){
    names.add("moon");
    paintMoon(layer,moon);
  }
  const cover=sky?.cloudCover;
  const denseClouds=names.has("clouds")&&(names.has("storm")||names.has("downpour")||
    (Number.isFinite(cover)?cover>=82:official==="cloudy"));
  const density=denseClouds?"heavy":"normal";
  if(layer.dataset.cloudDensity!==density)layer.dataset.cloudDensity=density;
  const layers=[...names].join(" ");
  if(layer.dataset.condition!==code)layer.dataset.condition=code;
  if(layer.dataset.layers!==layers)layer.dataset.layers=layers;
  if(layer.dataset.windFlow!==windFlow)layer.dataset.windFlow=windFlow;
}

export const weatherSceneTheme=`
.app{position:relative;isolation:isolate}
.hero:before{z-index:0}
.hero-content,.hero-current{z-index:1}
.hero .secondary,.hero .eyebrow,.hero h1,.hero-current{text-shadow:0 1px 5px #0e202bbb}
.weather-scene{position:absolute;inset:96px 0 0;z-index:-1;overflow:hidden;pointer-events:none;contain:strict;
  mask-image:linear-gradient(180deg,transparent 0,#000 64px,#000 calc(100% - 85px),#0001 100%)}
.weather-scene:after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(118deg,#08142263,transparent 57%,#08142228)}
.app:has(>.weather-scene:not([data-layers=""])){--glass-high:23,41,57;--glass-low:12,25,39;--glass-edge:#4d758899;--hero-tint:#17537582}
.app:has(>.weather-scene:is([data-condition="sunny"],[data-condition="partlycloudy"])){
  --glass-high:33,45,57;--glass-low:15,26,38;--glass-edge:#8b82677a;--hero-tint:#a5814673}
.app:has(>.weather-scene[data-condition="clear-night"]){
  --glass-high:21,30,57;--glass-low:10,20,36;--glass-edge:#6676a67c;--hero-tint:#434b8975}
.app:has(>.weather-scene:is([data-condition="snowy"],[data-condition="snowy-rainy"],[data-condition="fog"])){
  --glass-high:30,49,61;--glass-low:14,28,40;--glass-edge:#6d959e89;--hero-tint:#60888b73}
.app:has(>.weather-scene:not([data-layers=""])) .hero{
  background:radial-gradient(ellipse at 98% 0%,var(--hero-tint),transparent 64%),linear-gradient(126deg,#132c3dcc,#17283c61);
  border-color:var(--glass-edge);box-shadow:inset 0 1px 0 #d9eaff16,0 12px 30px #03091332}
.app:has(>.weather-scene:not([data-layers=""])) .hero:before{opacity:.42}
.app:has(>.weather-scene:not([data-layers=""])) :is(.metric,.duo>.card){
  background:linear-gradient(155deg,rgba(var(--glass-high),.91),rgba(var(--glass-low),.95));
  border-color:var(--glass-edge);box-shadow:inset 0 1px 0 #e2f1ff0b,0 5px 15px #030a122d}
.app:has(>.weather-scene:not([data-layers=""])) .metric:hover{
  background:linear-gradient(155deg,rgba(var(--glass-high),.99),rgba(var(--glass-low),.93));border-color:#88aeb4}
.weather-scene:not([data-layers]),.weather-scene[data-layers=""]{visibility:hidden}
.weather-scene i{display:none;position:absolute;inset:0;pointer-events:none}
.wx-head-actions{display:flex;gap:10px;justify-content:flex-end;align-items:center}
.weather-scene[data-layers~="sun"] .wx-light{display:block;inset:-28% -10% -30%;
  background:radial-gradient(ellipse at 86% 16%,#fff2bb93 2%,#eac5724d 22%,transparent 55%),
  conic-gradient(from 224deg at 85% 13%,transparent 0deg,#fbd88c39 3deg,transparent 11deg,#ffe6a86a 17deg,
  transparent 23deg,#ffc77137 27deg,transparent 36deg,#ffe7a66e 44deg,transparent 56deg,#ffe9864c 61deg,transparent 76deg),
  linear-gradient(137deg,transparent 34%,#ffd38318 44%,transparent 55%,#ffd38328 65%,transparent 86%);
  opacity:.90;transform-origin:84% 13%;animation:wx-ray 16s ease-in-out infinite alternate}
.weather-scene[data-condition="partlycloudy"] .wx-light{opacity:.68}
.weather-scene[data-layers~="clouds"] .wx-cloud{display:block;inset:-21% -20% -18%;
  background:radial-gradient(ellipse 42% 26% at 15% 29%,#8ca5c27a,transparent 100%),
  radial-gradient(ellipse 56% 19% at 46% 30%,#adc2d06b,transparent 100%),
  radial-gradient(ellipse 37% 27% at 80% 47%,#536d8f81,transparent 100%),
  radial-gradient(ellipse 65% 20% at 67% 71%,#496b8c5c,transparent 100%);
  animation:wx-cloud-pass 25s ease-in-out infinite alternate}
.weather-scene[data-condition="pouring"] .wx-cloud,.weather-scene[data-layers~="storm"] .wx-cloud{opacity:.73;
  background:radial-gradient(ellipse at 60% 22%,#263d6e 0,transparent 60%),
  radial-gradient(ellipse at 90% 30%,#657e9fad 0,transparent 46%)}
.weather-scene[data-layers~="rain"] .wx-rain,.weather-scene[data-layers~="downpour"] .wx-rain{display:block;inset:-240px -178px;
  background-image:${rain};background-size:218px 240px;opacity:.57;animation:wx-rain-fall 1.32s linear infinite}
.weather-scene[data-layers~="rain"] .wx-far,.weather-scene[data-layers~="downpour"] .wx-far{opacity:.36;background-image:${rainFar};
  background-size:173px 240px;background-position:17px 72px;animation-duration:1.98s;animation-delay:-.79s}
.weather-scene[data-layers~="downpour"] .wx-rain:not(.wx-far){opacity:.76;animation-duration:.94s}
.weather-scene[data-layers~="downpour"] .wx-far{opacity:.46;animation-duration:1.61s}
.weather-scene[data-layers~="snow"] .wx-flake-back{display:block;inset:-222px -105px;background-image:${snowFar};
  background-size:257px 222px;background-position:56px 33px;opacity:.56;animation:wx-snow-fall 13s ease-in-out -4s infinite}
.wx-snowfall{display:none;position:absolute;inset:0;pointer-events:none;color:#edfaff}
.weather-scene[data-layers~="snow"] .wx-snowfall{display:block}
.wx-flake-fall{display:block;position:absolute;left:var(--x);inset-block:-29px -30px;width:var(--snow-size);
  animation:wx-crystal-drop var(--fall) linear var(--delay) infinite}
.wx-flake-turn{position:absolute;display:block;left:0;top:0;width:100%;opacity:var(--flake-opacity);
  animation:wx-crystal-flutter var(--sway) ease-in-out var(--delay) infinite alternate}
.wx-flake-turn svg{width:100%;height:auto;overflow:visible}
.wx-flake-near .wx-flake-turn{filter:drop-shadow(0 0 3px #8ec8dc8e)}
.wx-flake-mid .wx-flake-turn{filter:blur(.28px)}
.weather-scene[data-condition="snowy-rainy"] .wx-flake-fall:nth-child(odd){display:none}
.weather-scene[data-condition="snowy-rainy"] .wx-snowfall{opacity:.80}
.weather-scene[data-condition="snowy-rainy"] .wx-snow{opacity:.59}
.weather-scene[data-condition="snowy-rainy"] .wx-rain{opacity:.31}
.weather-scene[data-layers~="hail"] .wx-hail{display:block;inset:-114px -73px;
  background-image:${hail};background-size:72px 113px;opacity:.64;animation:wx-hail-fall 1.64s linear infinite}
.weather-scene[data-layers~="fog"] .wx-fog{display:block;inset:12% -36% -9%;
  background:radial-gradient(ellipse 66% 8% at 34% 78%,#c2dbe987 0%,#94bac756 46%,transparent 100%),
  radial-gradient(ellipse 47% 9% at 53% 85%,#d1e9ed79 0%,transparent 100%),
  radial-gradient(ellipse 56% 10% at 22% 64%,#8aaabd62 0%,transparent 100%);
  animation:wx-fog-bank 18s ease-in-out infinite alternate}
.weather-scene[data-layers~="fog"] .wx-mist-back{
  background:radial-gradient(ellipse 71% 8% at 66% 43%,#8fb9c684 0%,transparent 100%),
  radial-gradient(ellipse 53% 6% at 54% 54%,#b6dadd85 0%,transparent 100%),
  radial-gradient(ellipse 48% 10% at 73% 60%,#9fbec460 0%,transparent 100%);
  animation-duration:27s;animation-direction:alternate-reverse;animation-delay:-11s}
.weather-scene[data-layers~="stars"] .wx-star{display:block;inset:0;opacity:.82}
.wx-star-point{position:absolute;left:var(--x);top:var(--y);width:var(--size);height:var(--size);opacity:.48;transform-origin:center;
  animation:wx-star-twinkle var(--period) ease-in-out var(--delay) infinite}
.wx-star-point::before,.wx-star-point::after{content:"";position:absolute;border-radius:100%;pointer-events:none}
.wx-star-point::before{width:100%;height:1px;left:0;top:calc(50% - .5px);
  background:linear-gradient(90deg,transparent 1%,#85aee582 24%,#f3f8ff 50%,#85aee582 76%,transparent 99%)}
.wx-star-point::after{height:100%;width:1px;top:0;left:calc(50% - .5px);
  background:linear-gradient(180deg,transparent 1%,#9fbfe588 25%,#f6fbff 50%,#9fbfe588 75%,transparent 99%)}
@keyframes wx-star-twinkle{
  0%,100%{opacity:.23}
  35%{opacity:var(--peak)}
  63%{opacity:.42}
  82%{opacity:.59}
}
@media(max-width:500px){.wx-star-point:nth-child(n+29){display:none}}
@media(prefers-reduced-motion:reduce){.wx-star-point{animation:none!important;opacity:.48;transform:none}}
.weather-scene[data-layers~="storm"] .wx-storm{display:block;inset:-20% -10%;
  background:radial-gradient(ellipse at 82% 26%,#ad9fde79,transparent 40%);
  opacity:.26;animation:wx-storm-light 10s ease-in-out infinite}
.weather-scene[data-layers~="haze"] .wx-haze{display:block;inset:-20%;
  background:radial-gradient(ellipse at 71% 64%,#9b95c064,transparent 57%);
  animation:wx-fog-bank 16s ease-in-out infinite alternate}
.weather-scene .wx-moon{display:none;position:absolute;inset:auto;top:clamp(54px,12vh,135px);left:clamp(20px,8vw,180px);width:clamp(34px,4.7vw,68px);height:auto;pointer-events:none;opacity:.81;filter:drop-shadow(0 0 9px #b1c9f155)}
.weather-scene[data-layers~="moon"] .wx-moon{display:block}
.weather-scene[data-layers~="clouds"] .wx-moon{opacity:.64}
.wx-moon circle{fill:#4a60802e;stroke:#a8bed141;stroke-width:.7}
.wx-moon-lit{fill:#e2ecfe}
.weather-scene[data-layers~="meteors"] .wx-meteor{display:block;inset:auto;top:24%;left:17%;width:clamp(46px,8vw,114px);height:1.5px;border-radius:100%;opacity:0;
  --meteor-tilt:25deg;--meteor-travel-x:155px;--meteor-travel-y:72px;
  background:linear-gradient(90deg,transparent 1%,#9fb5e3a8 72%,#fcfcff 100%);filter:drop-shadow(0 0 2px #c5d9ff);
  animation:wx-meteor-streak 47s linear -24s infinite}
.weather-scene[data-layers~="meteors"] .wx-meteor-later{top:36%;left:67%;width:clamp(42px,6vw,86px);
  --meteor-tilt:16deg;--meteor-travel-x:108px;--meteor-travel-y:32px;animation-duration:79s;animation-delay:-38s}
@keyframes wx-meteor-streak{
  0%,97%{opacity:0;transform:translate3d(0,0,0) rotate(var(--meteor-tilt))}
  97.65%{opacity:.8}
  99.3%,100%{opacity:0;transform:translate3d(var(--meteor-travel-x),var(--meteor-travel-y),0) rotate(var(--meteor-tilt))}
}
@keyframes wx-ray{from{transform:translate3d(-3%,0,0) rotate(-4deg)}to{transform:translate3d(5%,1%,0) rotate(6deg)}}
.wx-cloud-forms{display:none;position:absolute;inset:0;pointer-events:none}
.weather-scene[data-layers~="clouds"] .wx-cloud-forms{display:block}
.wx-cloud-bank{position:absolute;display:block;aspect-ratio:56/17;
  background:${cloudBank} center/contain no-repeat;opacity:.63;
  animation:wx-cloud-drift 52s ease-in-out infinite alternate}
.wx-cloud-bank:nth-child(1){top:0%;left:33%;width:clamp(340px,69vw,1050px);--cloud-x0:-32%;--cloud-x1:16%;animation-delay:-17s}
.wx-cloud-bank:nth-child(2){top:17%;left:-12%;width:clamp(300px,62vw,940px);--cloud-x0:-21%;--cloud-x1:30%;opacity:.48;animation-duration:64s;animation-delay:-7s}
.wx-cloud-bank:nth-child(3){top:34%;left:48%;width:clamp(290px,49vw,830px);--cloud-x0:-23%;--cloud-x1:16%;opacity:.34;animation-duration:76s;animation-delay:-30s}
.weather-scene[data-layers~="sun"] .wx-cloud-forms{opacity:.57}
.weather-scene[data-layers~="storm"] .wx-cloud-forms{opacity:.70}
.wx-cloud-extra{display:none}
.weather-scene[data-cloud-density="heavy"] .wx-cloud-extra{display:block}
.weather-scene[data-cloud-density="heavy"] .wx-cloud-bank:nth-child(1){animation-duration:31s}
.weather-scene[data-cloud-density="heavy"] .wx-cloud-bank:nth-child(2){animation-duration:41s}
.weather-scene[data-cloud-density="heavy"] .wx-cloud-bank:nth-child(3){animation-duration:48s}
.wx-cloud-bank:nth-child(4){top:40%;left:5%;width:clamp(290px,56vw,870px);--cloud-x0:-37%;--cloud-x1:29%;opacity:.44;animation-duration:39s;animation-delay:-10s}
.wx-cloud-bank:nth-child(5){top:2%;left:57%;width:clamp(280px,48vw,740px);--cloud-x0:-19%;--cloud-x1:21%;opacity:.42;animation-duration:46s;animation-delay:-32s}
@media(max-width:500px){
  .weather-scene[data-cloud-density="heavy"] .wx-cloud-bank:nth-child(3){display:block}
  .weather-scene[data-cloud-density="heavy"] .wx-cloud-bank:nth-child(5){display:none}
}
@keyframes wx-cloud-drift{from{transform:translate3d(var(--cloud-x0),0,0)}to{transform:translate3d(var(--cloud-x1),6%,0)}}
@media(max-width:500px){.wx-cloud-bank:nth-child(3){display:none}}
@media(prefers-reduced-motion:reduce){.wx-cloud-bank{animation:none!important}}
@keyframes wx-cloud-pass{from{transform:translate3d(-9%,0,0)}to{transform:translate3d(9%,2%,0)}}
@keyframes wx-rain-fall{from{transform:skewX(-17deg) translate3d(0,0,0)}to{transform:skewX(-17deg) translate3d(0,240px,0)}}
@keyframes wx-snow-fall{0%{transform:translate3d(0,0,0)}34%{transform:translate3d(39px,76px,0)}70%{transform:translate3d(-16px,155px,0)}100%{transform:translate3d(0,222px,0)}}
@keyframes wx-crystal-drop{
  0%{transform:translate3d(0,0,0)}
  33%{transform:translate3d(calc(var(--drift) * .75),33%,0)}
  69%{transform:translate3d(calc(var(--drift) * .4),69%,0)}
  100%{transform:translate3d(var(--drift),100%,0)}
}
@keyframes wx-crystal-flutter{
  from{transform:translate3d(-7px,0,0) rotate(calc(-1 * var(--turn))) scaleX(.70)}
  48%{transform:translate3d(9px,0,0) rotate(15deg) scaleX(1)}
  to{transform:translate3d(-3px,0,0) rotate(var(--turn)) scaleX(.83)}
}
@keyframes wx-hail-fall{to{transform:translate3d(-72px,113px,0)}}
@keyframes wx-fog-bank{from{transform:translate3d(-19%,2%,0)}to{transform:translate3d(19%,-2%,0)}}
@keyframes wx-storm-light{0%,100%{opacity:.20}44%{opacity:.22}64%{opacity:.62}81%{opacity:.28}}
@media(max-width:620px){.wx-head-actions .quiet{display:none} .weather-scene{inset-block-start:81px} .weather-scene:after{background:linear-gradient(90deg,#11263580,transparent 72%)} .wx-flake-fall{animation-duration:calc(1.43 * var(--fall))} .wx-flake-fall:nth-child(4n){display:none}}
@media(prefers-reduced-motion:reduce){.weather-scene :is(i,.wx-flake-fall,.wx-flake-turn){animation:none!important}}
${windSceneTheme}
`;

