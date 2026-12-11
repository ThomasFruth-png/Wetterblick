/* Wetterblick wind: three drifting gusts, not precipitation particles. */
const bands = [
  ["far","M5 43C105 38 169 79 266 71C385 61 426 23 532 21C607 19 672 39 715 28",
    "M80 52C186 65 197 94 310 81C416 69 445 38 566 39C619 39 649 45 683 43",
    "M147 72C233 92 299 99 398 75C460 60 510 51 633 58"],
  ["middle","M9 99C118 83 178 26 295 27C402 28 442 85 531 80C615 75 659 48 714 47",
    "M65 106C187 78 205 52 308 52C408 52 456 100 549 93C623 87 663 69 687 69",
    "M143 95C225 70 284 63 359 77C418 88 452 112 560 106"],
  ["near","M2 81C104 106 174 111 282 63C377 20 412 10 501 24C585 38 638 68 715 61",
    "M53 103C155 119 219 103 312 69C395 40 458 36 532 55C603 73 644 89 691 76",
    "M160 122C253 119 334 84 411 73C470 65 528 67 631 96"],
];
const svg=(kind,a,b,c)=>`
  <span class="wx-windflow wx-wind-${kind}" aria-hidden="true">
    <svg viewBox="0 0 720 140" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="wx-wind-${kind}-ribbon" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop stop-color="#bff7ff" stop-opacity="0"/><stop offset=".21" stop-color="#bff7ff" stop-opacity=".36"/>
        <stop offset=".55" stop-color="#deffff" stop-opacity=".84"/><stop offset=".82" stop-color="#bff7ff" stop-opacity=".48"/>
        <stop offset="1" stop-color="#bff7ff" stop-opacity="0"/>
      </linearGradient></defs>
      <g fill="none" stroke="url(#wx-wind-${kind}-ribbon)" stroke-linecap="round">
        <path class="wx-wind-soft" d="${a}" />
        <path class="wx-wind-trail" d="${a}" />
        <path class="wx-wind-echo" d="${b}" />
        <path class="wx-wind-tail" d="${c}" />
      </g>
      <path class="wx-wind-bright" fill="none" d="${a}" pathLength="100" />
    </svg>
  </span>`;
export const windSceneMarkup=bands.map(args=>svg(...args)).join("");

export const windSceneTheme=`
.weather-scene .wx-windflow{
  position:absolute;display:none;pointer-events:none;left:0;top:var(--gust-top);
  width:clamp(340px,78vw,900px);transform:translate3d(-118%,0,0);opacity:0;
}
.weather-scene .wx-windflow svg{display:block;width:100%;height:auto;overflow:visible}
.weather-scene .wx-wind-far{--gust-top:10%;--gust-run:16s;--gust-seed:-10s;--gust-strength:.54;width:clamp(310px,62vw,760px)}
.weather-scene .wx-wind-middle{--gust-top:47%;--gust-run:12.8s;--gust-seed:-4s;--gust-strength:.71}
.weather-scene .wx-wind-near{--gust-top:73%;--gust-run:9.1s;--gust-seed:-5.5s;--gust-strength:.80;width:clamp(360px,89vw,1000px)}
.weather-scene[data-layers~="wind"] .wx-windflow{
  display:block;animation:wx-wetterblick-gust var(--gust-run) linear var(--gust-seed) infinite;will-change:transform,opacity;
}
.weather-scene[data-wind-flow="west"] .wx-windflow{animation-direction:reverse}
.weather-scene[data-wind-flow="west"] .wx-windflow svg{transform:scaleX(-1)}
.weather-scene .wx-windflow path{vector-effect:non-scaling-stroke}
.weather-scene .wx-wind-soft{stroke-width:6px;opacity:.10}
.weather-scene .wx-wind-trail{stroke-width:1.75px}
.weather-scene .wx-wind-echo{stroke-width:.9px;opacity:.66}
.weather-scene .wx-wind-tail{stroke-width:.65px;opacity:.46}
.weather-scene .wx-wind-far .wx-wind-trail{stroke-width:1px}
.weather-scene .wx-wind-bright{
  stroke:#e7fdff;stroke-width:1.25px;stroke-linecap:round;
  stroke-dasharray:12 88;stroke-dashoffset:18;opacity:.43;
}
.weather-scene[data-layers~="wind"] .wx-wind-bright{
  animation:wx-wetterblick-glint 5s ease-in-out var(--gust-seed) infinite;
}
@keyframes wx-wetterblick-gust {
  0%,7%{transform:translate3d(-118%,8px,0);opacity:0}
  24%{opacity:calc(var(--gust-strength) * .52)}
  47%{opacity:var(--gust-strength)}
  73%{opacity:calc(var(--gust-strength) * .64)}
  92%,100%{transform:translate3d(104vw,-11px,0);opacity:0}
}
@keyframes wx-wetterblick-glint {
  0%,11%{stroke-dashoffset:16;opacity:0}
  39%{opacity:.69}
  67%{opacity:.55}
  94%,100%{stroke-dashoffset:-98;opacity:0}
}
.weather-scene[data-motion="off"][data-layers~="wind"] .wx-windflow{
  animation:none;transform:translate3d(17vw,0,0);opacity:calc(var(--gust-strength) * .18);will-change:auto;
}
.weather-scene[data-motion="off"] .wx-wind-bright{animation:none;opacity:0}
@media (prefers-reduced-motion:reduce){
  .weather-scene[data-layers~="wind"] .wx-windflow{
    animation:none;transform:translate3d(17vw,0,0);opacity:calc(var(--gust-strength) * .18);will-change:auto;
  }
  .weather-scene[data-layers~="wind"] .wx-wind-bright{animation:none;opacity:0}
}
`;
