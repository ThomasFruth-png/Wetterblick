export default `
:host{
  --bg:#0b141f; --surface:#122130; --raised:#172a3a; --edge:#2b4858; --text:#eaf7f9;
  --secondary:#a7bfca; --muted:#7795a7; --teal:#70e1d4; --blue:#91b8ff;
  --amber:#f7ce84; --plot:#70e1d4; --icon:#70e1d4;
  display:block;color:var(--text);min-height:100%;background:var(--bg);
  font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  color-scheme:dark;
}
*{box-sizing:border-box}
:where(button,select,input){font:inherit;color:inherit}
:where(button,select,input,a):focus-visible,[tabindex="0"]:focus-visible{
  outline:2px solid var(--teal);outline-offset:3px
}
button{cursor:pointer;background:none;border:0}
a{color:var(--teal);text-underline-offset:3px}
svg{display:block}
[hidden]{display:none!important}
.app{min-height:100vh;background:radial-gradient(ellipse at 98% -4%,#19384b66,transparent 58%),var(--bg)}
.topbar{border-bottom:1px solid #253e504f;background:#0d1925;}
.shell{max-width:1220px;margin:0 auto;padding-inline:clamp(14px,3vw,34px)}
.topbar .shell{height:60px;display:flex;align-items:center;gap:12px}
.menu{width:42px;height:42px;border-radius:12px;display:grid;place-items:center}
.menu:hover{background:#193247}
.menu svg,.tab svg{width:19px;height:19px}
.brand{font-weight:780;font-size:19px;letter-spacing:-.03em}
.brand-icon{width:31px;height:31px;display:grid;place-items:center;border:1px solid #407473;border-radius:10px;color:var(--teal)}
.brand-icon svg{width:20px;height:20px}
.header-tail{margin-left:auto;color:var(--secondary);font-size:12px;display:flex;align-items:center;gap:7px;min-width:0}
.header-tail span:last-child{text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
.signal{width:6px;height:6px;flex:none;border-radius:100%;background:var(--teal);box-shadow:0 0 10px #70e1d44c}
.header-tail[data-health="stale"] .signal{background:var(--amber);box-shadow:none}
.header-tail[data-health="missing"] .signal{background:var(--muted);box-shadow:none}
.navwrap{border-bottom:1px solid #253e5066;background:#0b1622c9}
.navwrap .shell{display:flex;gap:6px;align-items:stretch}
.tab{display:flex;justify-content:center;align-items:center;gap:7px;padding:12px 15px;min-height:49px;white-space:nowrap;
  border-bottom:2px solid transparent;color:var(--secondary);font-size:13px;font-weight:650;}
.tab:hover{color:var(--text);background:#253e502f}
.tab[aria-current="page"]{color:var(--teal);border-color:var(--teal);background:linear-gradient(0deg,#70e1d311,transparent 74%)}
main{padding-top:22px;padding-bottom:38px}
p,h1,h2,h3{margin:0}
.eyebrow{font-size:10px;letter-spacing:.13em;text-transform:uppercase;color:var(--teal);font-weight:800;}
h1,.hero h1{font-size:clamp(31px,5.1vw,53px);letter-spacing:-.055em;line-height:1.04;font-weight:790;}
h2{font-size:20px;letter-spacing:-.03em;}
h3{font-size:15px;letter-spacing:-.025em;}
.secondary{color:var(--secondary);font-size:13px;line-height:1.5;}
.quiet{color:var(--muted);font-size:12px;line-height:1.45;}
.head-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:17px 0 9px;}
.head-row .quiet{text-align:right}
.hero{position:relative;overflow:hidden;min-height:147px;border:1px solid #315368;border-radius:20px;
  background:radial-gradient(ellipse at 101% -30%,#608dd28c,transparent 64%),linear-gradient(123deg,#143040,#192b46);
  padding:clamp(16px,2.1vw,25px);display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:16px}
.hero:before{
  content:"";pointer-events:none;position:absolute;inset:auto -12% -285px 40%;height:420px;transform:rotate(-12deg);
  border-radius:50%;border:1px solid #b2d8e333;box-shadow:0 0 0 17px #b2d8e312,0 0 0 40px #b2d8e30b,0 0 0 74px #b2d8e309,0 0 0 111px #b2d8e305;
}
.hero-content,.hero-current{z-index:0;min-width:0}
.hero h1{margin-top:7px;overflow-wrap:anywhere}
.hero .secondary{margin-top:9px}
.hero-current{display:grid;grid-template-columns:auto auto;align-items:center;justify-items:end;gap:3px 9px}
.hero-current .hero-temp{font-size:clamp(37px,5.4vw,65px);line-height:1.05;font-weight:760;letter-spacing:-.07em;font-variant-numeric:tabular-nums;white-space:nowrap}
.hero-current .hero-temp small{font-size:.52em;font-weight:590;letter-spacing:-.034em;color:#ceeaf1}
.hero-current .weather-label{grid-column:1/-1;color:#d5eff0;font-size:13px}
.hero-current svg{color:#a7eee9;width:34px;height:34px;opacity:.92}
.hero-current[data-quality="stale"] .hero-temp{color:var(--amber)}
.grid{--columns:5;--tile-gap:9px;display:flex;flex-wrap:wrap;gap:var(--tile-gap)}
.grid:where(:has(>.metric:nth-child(6):last-child)){--columns:3}
.grid:where(:has(>.metric:nth-child(7):last-child),:has(>.metric:nth-child(8):last-child),:has(>.metric:nth-child(11):last-child)){--columns:4}
.metric{flex:1 1 calc((100% - (var(--columns) - 1) * var(--tile-gap)) / var(--columns));min-width:0;min-height:101px;display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:5px;padding:11px 13px;
  border:1px solid #2a4353;border-radius:15px;background:linear-gradient(154deg,#1a2c3b,#122130 60%);position:relative}
.metric:hover{background:linear-gradient(154deg,#20394b,#163144);border-color:#406475}
.metric-header{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--secondary);font-weight:650;min-width:0}
.metric-icon{color:var(--icon,var(--teal));width:18px;height:18px;flex:none}
.metric-icon svg{width:100%;height:100%}
.metric-go{margin-left:auto;font-size:18px;line-height:1;color:#7195a9}
.metric-value{font-size:clamp(23px,3vw,32px);line-height:1.1;letter-spacing:-.048em;font-weight:730;font-variant-numeric:tabular-nums;margin:5px 0 0;white-space:nowrap}
.measure-unit{font-size:.52em;font-weight:670;letter-spacing:0;color:var(--secondary);}
.metric-meta{font-size:11px;color:var(--muted);margin-top:auto;overflow-wrap:anywhere;line-height:1.22}
[data-quality="stale"] .metric-meta,[data-quality="stale"] .measure-meta{color:var(--amber)}
[data-quality="missing"] .metric-value{color:#94a9b9}
.tone-temp{--icon:#f7bc84;--plot:#ffc47d}
.tone-moisture{--icon:#86cdfc;--plot:#8cccf6}
.tone-air{--icon:#b8c5ff;--plot:#aebdff}
.tone-sun{--icon:#f5d686;--plot:#f5d686}
.tone-wind{--icon:#7de2d1;--plot:#7de2d1}
.duo{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:12px;align-items:start;margin-top:13px}
.duo .card{padding:14px}
.duo .card:only-child{grid-column:1/-1}
.duo .card-cap{margin-bottom:7px}
.card{padding:16px;background:var(--surface);border:1px solid #2b4757;border-radius:16px;min-width:0}
.card-cap{display:flex;justify-content:space-between;align-items:center;gap:9px;margin-bottom:12px}
.card-cap h2,.card-cap h3{margin:0}
.link-button{padding:7px 9px;border-radius:9px;color:var(--teal);font-size:12px;font-weight:680;min-height:34px}
.link-button:hover{background:#244759}
.sky-preview{cursor:pointer;border-radius:12px;background:#0a1621;overflow:hidden;}
.sky-preview:hover{outline:1px solid #7de2d16d}
.sky-preview:focus-visible{outline:2px solid var(--teal)}
.summary-strip{display:grid;gap:6px}
.summary-day{display:grid;grid-template-columns:2.6ch minmax(0,1fr) max-content minmax(4ch,auto);align-items:center;gap:9px;
  min-width:0;min-height:48px;padding:7px 10px;border-radius:10px;background:#1a3043;color:var(--secondary);font-size:12px}
.summary-day .summary-condition{display:flex;align-items:center;gap:6px;min-width:0}
.summary-day .summary-condition span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.summary-day svg{width:19px;height:19px;color:var(--teal);flex:none}
.summary-day b{color:var(--text);font-size:14px;letter-spacing:-.035em;white-space:nowrap}
.summary-day b small{color:var(--secondary);font-size:11px;font-weight:550}
.summary-day .forecast-rain{text-align:right}
.placeholder{padding:16px 3px;color:var(--secondary);font-size:13px;line-height:1.55}
.placeholder strong{color:var(--text)}
.back{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:650;color:var(--teal);min-height:40px;padding:0 8px 0 0;margin:-7px 0 6px}
.page-head{display:grid;gap:6px;margin-bottom:17px}
.page-head h1{font-size:clamp(31px,4vw,47px)}
.measure-top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}
.measure-main{display:grid;gap:5px}
.measure-current{font-size:clamp(32px,5.5vw,53px);font-weight:730;letter-spacing:-.06em;line-height:1.06;font-variant-numeric:tabular-nums}
.measure-meta{font-size:12px;color:var(--secondary);line-height:1.35}
.segments{display:inline-flex;align-self:start;gap:4px;padding:3px;border:1px solid #355568;border-radius:11px;background:#0d1b28;flex:none}
.segments button{font-size:12px;font-weight:650;color:var(--secondary);padding:5px 9px;min-height:33px;border-radius:8px;white-space:nowrap}
.segments button[aria-pressed="true"]{background:#24475a;color:#c5f6f1}
.segments button:hover{color:var(--text)}
.history{margin-top:10px}
.history-title{color:var(--secondary);font-size:12px;margin:6px 0 8px}
.history-graphic{border:1px solid #253f4f;border-radius:13px;padding:5px 5px 7px;background:#101d2a;min-width:0}
.history-graphic svg{width:100%;max-height:335px;min-height:155px}
.axis-label{font-size:14px;fill:var(--secondary);font-variant-numeric:tabular-nums}
.chart-probe{min-height:2em;padding:4px 10px 0;color:var(--secondary);font-size:12px}
.gridline{fill:none;stroke:#58749044;stroke-width:1;vector-effect:non-scaling-stroke;}
.hist-line{fill:none;stroke:var(--plot);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.hist-dot{fill:var(--plot)}
.crosshair{stroke:#b6d2e27f;stroke-dasharray:3 3;vector-effect:non-scaling-stroke}
.crosspoint{fill:var(--plot);stroke:#122130;stroke-width:1.5}
.history-message{display:grid;place-content:center;min-height:155px;text-align:center;padding:16px;color:var(--secondary);font-size:13px;line-height:1.45}
.history-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:9px}
.stat{min-width:0;border:1px solid #2e4856;background:#152838;border-radius:11px;padding:10px;display:grid;gap:3px}
.stat span{font-size:11px;color:var(--secondary)}
.stat strong{font-size:16px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.history-foot{margin-top:8px}
.form-row{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-bottom:12px}
.form-row label{display:grid;gap:5px;font-size:12px;color:var(--secondary);min-width:0}
.form-row input,.form-row select{background:#132638;border:1px solid #355568;border-radius:9px;min-height:39px;padding:6px 9px;color:var(--text);max-width:100%}
.form-row select{width:185px;}
.form-row input{width:151px;}
.form-row .segments{align-self:end}
.forecasts{display:grid;gap:12px}
.hour-strip{display:flex;gap:7px;overflow:auto;scrollbar-color:#466278 transparent;padding-bottom:5px}
.hour{display:grid;gap:7px;justify-items:center;min-width:75px;border-radius:11px;background:#1a3043;padding:10px 8px;color:var(--secondary);font-size:12px}
.hour svg{height:23px;width:23px;color:#93e5df}
.hour strong{font-size:16px;color:var(--text);white-space:nowrap}
.forecast-rain{color:#98d6fa;font-size:11px;white-space:nowrap}
.daily{display:grid;gap:5px}
.daily-row{display:grid;grid-template-columns:minmax(83px,.72fr) minmax(112px,1.3fr) minmax(80px,.7fr) minmax(74px,.62fr);align-items:center;
  gap:8px;padding:9px;border-radius:10px;background:#1a3043;color:var(--secondary);font-size:13px;}
.daily-row span:last-child{text-align:right}
.daily-row .condition{display:flex;align-items:center;gap:7px;min-width:0}
.daily-row svg{width:19px;height:19px;flex:none;color:var(--teal)}
.daily-row b{color:var(--text);font-weight:680;white-space:nowrap;text-align:right}
.daily-row b small{color:var(--secondary);font-size:.88em;font-weight:570}
.sky-full{background:#0b1623;min-height:185px;overflow:hidden;}
.failure{margin-top:10px;padding:20px;color:var(--secondary);line-height:1.6;border:1px solid #2a4353;border-radius:15px}
@media (max-width:1060px){.grid{--columns:4}}
@media (max-width:850px){.grid{--columns:3}}
@media (min-width:701px) and (max-width:1060px){
  .grid:where(:has(>.metric:nth-child(10):last-child)){--columns:4}
  .grid:where(:has(>.metric:nth-child(10):last-child))>.metric:nth-child(n+5){flex-basis:calc((100% - 2 * var(--tile-gap)) / 3)}
}
@media (min-width:621px) and (max-width:700px){
  .grid:where(:has(>.metric:nth-child(10):last-child))>.metric:nth-child(n+7){flex-basis:calc((100% - var(--tile-gap)) / 2)}
}
@media (max-width:620px){
  .grid{--columns:2;--tile-gap:8px;}
  .duo{grid-template-columns:1fr}
  main{padding-top:12px;}
  .topbar .shell{height:51px;gap:8px;}
  .header-tail{font-size:11px}
  .tab{flex:1;min-width:0;gap:4px;padding:9px 3px;font-size:11px;min-height:44px}
  .tab svg{width:14px;height:14px;}
  .hero{grid-template-columns:minmax(0,1fr) auto;min-height:130px;gap:8px;border-radius:17px;padding:14px}
  .hero h1{font-size:clamp(26px,7vw,38px)}
  .hero-current{grid-template-columns:auto}
  #hero-icon{display:none}
  .hero .secondary{font-size:12px}
  .hero-current .weather-label{text-align:right;font-size:11px}
  .hero-current svg{width:34px;height:34px}
  .hero-current .hero-temp{font-size:37px}
  .metric{min-height:94px;padding:9px 10px;}
  .metric-meta{font-size:10px}
  .card{padding:12px}
  .axis-label{font-size:22px}
  .daily-row{grid-template-columns:minmax(64px,.75fr) minmax(75px,1fr) auto auto;padding:7px;gap:6px;font-size:11px}
  .daily-row .condition{gap:4px}
  .daily-row svg{width:16px;height:16px}
  .daily-row .forecast-rain{font-size:10px}
}
@media (max-width:355px){.header-tail span:last-child{font-size:10px}.tab svg{display:none}.daily-row .condition svg{display:none}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;}}
`;
