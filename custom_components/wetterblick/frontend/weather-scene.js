// Background only: Home Assistant's current weather code determines the effect.
import {windSceneMarkup, windSceneTheme} from "./wind-scene.js";
const LAYERS={
  sunny:"sun",partlycloudy:"sun clouds",cloudy:"clouds",
  "clear-night":"stars",fog:"fog",rainy:"clouds rain",pouring:"clouds downpour",
  snowy:"clouds snow","snowy-rainy":"clouds rain snow",hail:"clouds hail",
  lightning:"clouds storm","lightning-rainy":"clouds storm downpour",
  windy:"wind","windy-variant":"clouds wind",exceptional:"haze",
};
export const weatherSceneKind=code=>Object.hasOwn(LAYERS,code)?code:"none";
export const weatherMotionKey="wetterblick-weather-motion";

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
const stars=art(167,142,'<g fill="#c0d8ff"><circle cx="10" cy="9" r="1.2"/><circle cx="36" cy="32" r="1.1" opacity=".7"/><circle cx="115" cy="16" r="1.7"/><circle cx="151" cy="56" r="1.1"/><circle cx="70" cy="56" r="1.4" opacity=".7"/><circle cx="134" cy="106" r="1.5"/><circle cx="50" cy="105" r="1.7"/><circle cx="96" cy="88" r="1.4"/></g>');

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
export const weatherSceneMarkup=`<div id="weather-scene" class="weather-scene" aria-hidden="true" data-condition="none" data-layers="" data-motion="on">
  <i class="wx-light"></i><i class="wx-cloud"></i>${windSceneMarkup}<i class="wx-fog wx-mist-back"></i><i class="wx-fog wx-mist-front"></i>
  <i class="wx-star"></i><i class="wx-rain"></i><i class="wx-rain wx-far"></i>
  <i class="wx-snow wx-flake-back"></i><span class="wx-snowfall">${snowCrystals()}</span>
  <i class="wx-hail"></i><i class="wx-storm"></i><i class="wx-haze"></i>
</div>`;
export function paintWeatherScene(layer, control, condition, paused, localWind=false, windFlow="east") {
  if(!layer)return;
  const official=weatherSceneKind(condition);
  const code=official==="none"&&localWind?"windy":official, active=code!=="none";
  const names=new Set((LAYERS[code]??"").split(" ").filter(Boolean));
  if(localWind)names.add("wind");
  const layers=[...names].join(" ");
  if(layer.dataset.condition!==code)layer.dataset.condition=code;
  if(layer.dataset.layers!==layers)layer.dataset.layers=layers;
  if(layer.dataset.windFlow!==windFlow)layer.dataset.windFlow=windFlow;
  const motion=paused?"off":"on";
  if(layer.dataset.motion!==motion)layer.dataset.motion=motion;
  if(!control)return;
  control.hidden=!active;
  const pressed=String(!paused);
  if(control.getAttribute("aria-pressed")!==pressed)control.setAttribute("aria-pressed",pressed);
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
.wx-motion{white-space:nowrap;display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:650;color:var(--secondary);padding:4px 8px;min-height:30px;border:1px solid #2e495a;border-radius:999px}
.wx-motion[aria-pressed="true"]::before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--teal)}
.wx-motion[aria-pressed="false"]::before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;border:1px solid var(--secondary)}
.wx-motion:hover{color:var(--text);border-color:#5a8b94}
.wx-head-actions{display:flex;gap:10px;justify-content:flex-end;align-items:center}
.weather-scene[data-motion="off"] :is(i,.wx-flake-fall,.wx-flake-turn){animation-play-state:paused!important}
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
.weather-scene[data-layers~="stars"] .wx-star{display:block;inset:-35%;background-image:${stars};background-size:167px 142px;
  opacity:.48;animation:wx-night-drift 32s ease-in-out infinite alternate}
.weather-scene[data-layers~="storm"] .wx-storm{display:block;inset:-20% -10%;
  background:radial-gradient(ellipse at 82% 26%,#ad9fde79,transparent 40%);
  opacity:.26;animation:wx-storm-light 10s ease-in-out infinite}
.weather-scene[data-layers~="haze"] .wx-haze{display:block;inset:-20%;
  background:radial-gradient(ellipse at 71% 64%,#9b95c064,transparent 57%);
  animation:wx-fog-bank 16s ease-in-out infinite alternate}
@keyframes wx-ray{from{transform:translate3d(-3%,0,0) rotate(-4deg)}to{transform:translate3d(5%,1%,0) rotate(6deg)}}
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
@keyframes wx-night-drift{from{transform:translate3d(-2%,0,0);opacity:.42}to{transform:translate3d(3%,-1%,0);opacity:.62}}
@keyframes wx-storm-light{0%,100%{opacity:.20}44%{opacity:.22}64%{opacity:.62}81%{opacity:.28}}
@media(max-width:620px){.wx-head-actions .quiet{display:none} .weather-scene{inset-block-start:81px} .weather-scene:after{background:linear-gradient(90deg,#11263580,transparent 72%)} .wx-flake-fall{animation-duration:calc(1.43 * var(--fall))} .wx-flake-fall:nth-child(4n){display:none}}
@media(prefers-reduced-motion:reduce){.weather-scene :is(i,.wx-flake-fall,.wx-flake-turn){animation:none!important}.wx-motion{display:none}}
${windSceneTheme}
`;

