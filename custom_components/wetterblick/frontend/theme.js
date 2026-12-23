export default `
:host{
  --bg:#0b141f; --surface:#122130; --raised:#172a3a; --edge:#2b4858; --text:#eaf7f9;
  --secondary:#b8cdd5; --muted:#98b2c0; --teal:#70e1d4; --blue:#91b8ff;
  --amber:#f7ce84; --plot:#70e1d4; --icon:#70e1d4;
  display:block;color:var(--text);min-height:100%;background:var(--bg);
  font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  color-scheme:dark;
  font-size:15px;line-height:1.45;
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
.brand{font-weight:780;font-size:20px;letter-spacing:-.03em}
.brand-icon{width:31px;height:31px;display:grid;place-items:center;border:1px solid #407473;border-radius:10px;color:var(--teal)}
.brand-icon svg{width:20px;height:20px}
.header-tail{margin-left:auto;color:var(--secondary);font-size:14px;display:flex;align-items:center;gap:7px;min-width:0}
.header-tail span:last-child{text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
.signal{width:6px;height:6px;flex:none;border-radius:100%;background:var(--teal);box-shadow:0 0 10px #70e1d44c}
.header-tail[data-health="stale"] .signal{background:var(--amber);box-shadow:none}
.header-tail[data-health="missing"] .signal{background:var(--muted);box-shadow:none}
.navwrap{border-bottom:1px solid #253e5066;background:#0b1622c9}
.navwrap .shell{display:flex;gap:6px;align-items:stretch}
.tab{display:flex;justify-content:center;align-items:center;gap:7px;padding:12px 15px;min-height:49px;white-space:nowrap;
  border-bottom:2px solid transparent;color:var(--secondary);font-size:15px;font-weight:650;}
.tab:hover{color:var(--text);background:#253e502f}
.tab[aria-current="page"]{color:var(--teal);border-color:var(--teal);background:linear-gradient(0deg,#70e1d311,transparent 74%)}
main{padding-top:22px;padding-bottom:38px}
p,h1,h2,h3{margin:0}
.eyebrow{font-size:12px;letter-spacing:.10em;text-transform:uppercase;color:var(--teal);font-weight:800;}
h1,.hero h1{font-size:clamp(31px,5.1vw,53px);letter-spacing:-.055em;line-height:1.04;font-weight:790;}
h2{font-size:22px;letter-spacing:-.03em;}
h3{font-size:17px;letter-spacing:-.025em;}
.secondary{color:var(--secondary);font-size:15px;line-height:1.5;}
.quiet{color:var(--muted);font-size:14px;line-height:1.45;}
.head-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:17px 0 9px;}
.head-row .quiet{text-align:right}
.wx-credit{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;min-height:32px;padding:4px 9px;
  border:1px solid var(--edge);border-radius:999px;color:var(--secondary);background:var(--surface);
  font-size:12px;line-height:1;text-decoration:none}
.wx-credit strong{color:var(--text);font-weight:690}
.wx-credit span{color:var(--teal);font-size:13px;margin-left:2px}
.wx-credit:hover{border-color:var(--teal);text-decoration:underline}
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
.hero .station-title{display:flex;align-items:baseline;gap:.22em}
.station-title svg{color:var(--teal);width:.78em;height:.78em;flex:none;align-self:center}
.station-title span{min-width:0}
.hero .station-update{margin-top:12px;font-size:clamp(12px,1.35vw,15px);line-height:1.35}
.station-update strong,.station-sun strong{display:block;color:var(--text);font-variant-numeric:tabular-nums;font-weight:650}
.station-elevation{margin-top:3px;color:var(--secondary);font-size:clamp(12px,1.3vw,15px)}
.station-sun{display:flex;align-items:center;gap:8px;margin-top:12px;color:var(--secondary);font-size:clamp(12px,1.35vw,15px);line-height:1.3}
.station-sun svg{width:24px;height:24px;flex:none;color:var(--amber)}
.hero-current{display:grid;grid-template-columns:auto auto;align-items:center;justify-items:end;gap:3px 9px}
.hero-current .hero-temp{font-size:clamp(37px,5.4vw,65px);line-height:1.05;font-weight:760;letter-spacing:-.07em;font-variant-numeric:tabular-nums;white-space:nowrap}
.hero-current .hero-temp small{font-size:.52em;font-weight:590;letter-spacing:-.034em;color:#ceeaf1}
.hero-current .weather-label{grid-column:1/-1;color:#d5eff0;font-size:15px}
.hero-current svg{color:#a7eee9;width:34px;height:34px;opacity:.92}
.hero-current[data-quality="stale"] .hero-temp{color:var(--amber)}
.grid{--columns:5;--tile-gap:9px;display:flex;flex-wrap:wrap;gap:var(--tile-gap)}
.grid:where(:has(>.metric:nth-child(6):last-child)){--columns:3}
.grid:where(:has(>.metric:nth-child(7):last-child),:has(>.metric:nth-child(8):last-child),:has(>.metric:nth-child(11):last-child)){--columns:4}
.metric{flex:1 1 calc((100% - (var(--columns) - 1) * var(--tile-gap)) / var(--columns));min-width:0;min-height:114px;display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:4px;padding:10px 13px;
  border:1px solid #2a4353;border-radius:15px;background:linear-gradient(154deg,#1a2c3b,#122130 60%);position:relative}
.metric:hover{background:linear-gradient(154deg,#20394b,#163144);border-color:#406475}
.metric-header{display:flex;align-items:center;gap:7px;min-width:0;min-height:33px;padding-bottom:6px;
  border-bottom:1px solid #6b94a854;color:var(--text);font-size:15px;font-weight:750;line-height:1.2;overflow-wrap:anywhere}
.metric-icon{color:var(--icon,var(--teal));width:24px;height:24px;padding:4px;flex:none;border-radius:6px;
  background:#243949;background:color-mix(in srgb,var(--icon,var(--teal)) 14%,transparent)}
.metric-icon svg{width:100%;height:100%}
.metric-go{margin-left:auto;font-size:17px;line-height:1;color:#9eb9c7;flex:none}
.metric-value{font-size:clamp(26px,3vw,35px);line-height:1.1;letter-spacing:-.048em;font-weight:730;font-variant-numeric:tabular-nums;margin:2px 0 0;overflow-wrap:anywhere}
.measure-unit{font-size:max(13px,.53em);white-space:nowrap;font-weight:670;letter-spacing:0;color:var(--secondary);}
.metric-meta{font-size:13px;color:var(--muted);margin-top:auto;overflow-wrap:anywhere;line-height:1.28}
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
.link-button{padding:7px 9px;border-radius:9px;color:var(--teal);font-size:14px;font-weight:680;min-height:36px}
.link-button:hover{background:#244759}
.hero.has-sky{grid-template-columns:minmax(0,1fr) clamp(192px,27%,276px);padding:0;gap:0}
.hero.has-sky .hero-content{padding:clamp(16px,2.1vw,25px)}
.hero-sky{--wb-preview-height:100%;--wb-preview-container-height:100%;--wb-preview-radius:0;--sky-caption-space:27px;--sky-top-space:24px;--sky-preview-ratio:1.10;
  --wb-preview-empty-size:12px;--wb-preview-status:none;--wb-preview-background:transparent;
  position:relative;align-self:stretch;min-width:0;z-index:1;cursor:pointer;background:transparent;text-align:left}
.hero-sky::before{content:"";display:block;width:calc(100% - 8px);aspect-ratio:var(--sky-preview-ratio);box-sizing:content-box;padding-block-end:calc(var(--sky-top-space) + var(--sky-caption-space))}
.hero-sky #sky-mount{position:absolute;inset:var(--sky-top-space) 4px var(--sky-caption-space)}
.hero-sky #sky-mount>div{height:100%}
.hero-sky:focus-visible{outline-offset:-3px}
.hero-sky-live{position:absolute;right:9px;top:6px;display:inline-flex;align-items:center;gap:5px;height:17px;padding:0 6px;
  visibility:hidden;white-space:nowrap;border:1px solid #ffffff26;border-radius:999px;background:#101a25;color:#fff;
  font-size:9px;line-height:1;font-weight:760;letter-spacing:.08em}
.hero-sky:not([data-offline]):has(#sky-mount>[data-camera-live]) .hero-sky-live{visibility:visible}
.hero-sky-live i{width:6px;height:6px;flex:none;border-radius:50%;background:#ff5965;animation:wb-record-light 1.6s step-end infinite}
@keyframes wb-record-light{0%,100%{opacity:1}56%{opacity:0}}
@media (prefers-reduced-motion:reduce){.hero-sky-live i{animation:none}}
.hero-sky-caption{position:absolute;bottom:4px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:5px;height:20px;
  white-space:nowrap;padding:0 6px;border:1px solid #a2dae64f;border-radius:7px;background:#081825a8;color:#effbff;font-size:12px;font-weight:720;line-height:1}
.hero-sky:hover .hero-sky-caption,.hero-sky:focus-visible .hero-sky-caption{border-color:#9df6eb}
.hero-sky-caption svg{width:13px;height:13px;color:#90f0e2}
.hero-sky-caption span{color:#90f0e2;font-size:16px;line-height:1}
.contrast-control{display:flex;align-items:center;flex:none;gap:6px;color:var(--secondary);font-size:13px}
.contrast-control select{padding:4px 7px;min-height:34px;background:var(--surface);border:1px solid var(--edge);
  border-radius:8px;color:var(--text);font-weight:650;cursor:pointer}
.contrast-control select:hover{border-color:var(--teal)}
.summary-strip,.daily{display:grid;gap:7px}
.forecast-day{display:grid;grid-template-columns:minmax(0,1fr) max-content max-content;align-items:center;gap:clamp(8px,2.4vw,25px);
  min-width:0;min-height:68px;padding:10px 13px;border:1px solid var(--edge);border-radius:11px;background:#1a3043;color:var(--secondary)}
.forecast-when,.forecast-temp,.forecast-precip{display:grid;gap:3px;min-width:0}
.forecast-when>strong{color:var(--text);font-size:16px;line-height:1.2;overflow-wrap:anywhere}
.forecast-when>strong>small{font-size:12px;font-weight:650;color:var(--secondary);margin-inline-start:4px;white-space:nowrap}
.forecast-condition{display:flex;align-items:center;gap:5px;font-size:15px;line-height:1.2;overflow-wrap:anywhere}
.forecast-condition svg{width:18px;height:18px;color:var(--teal);flex:none}
.forecast-temp{text-align:right;font-variant-numeric:tabular-nums}
.forecast-temp>strong{color:var(--text);font-size:18px;line-height:1.1;white-space:nowrap}
.forecast-temp>small,.forecast-precip>small{font-size:12px;color:var(--secondary);white-space:nowrap}
.forecast-precip{text-align:right}
.forecast-rain{color:#a7dfff;font-size:15px;white-space:nowrap;line-height:1.2}
.radar{grid-column:1/-1}
.radar .card-cap{flex-wrap:wrap}
.radar-controls,.radar-toolbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.radar-controls{margin-bottom:9px}
.radar-toolbar{margin-top:9px}
.radar-controls button,.radar-timeline button,.radar-toolbar select{border:1px solid var(--edge);border-radius:9px;
  background:var(--raised);color:var(--text);min-height:44px;padding:5px 9px;font-size:14px;font-weight:650}
.radar-controls button:hover,.radar-timeline button:hover:not(:disabled){border-color:var(--teal)}
.radar-controls [aria-pressed=true],.radar-timeline [aria-pressed=true]{color:var(--bg);background:var(--teal);border-color:var(--teal)}
.radar-toolbar label{display:flex;gap:5px;align-items:center;color:var(--secondary);font-size:13px}
.radar-toolbar select{font-size:16px}
.radar-timeline{border:1px solid var(--edge);border-radius:12px;background:var(--raised);margin-top:9px;padding:10px 12px;min-width:0}
.radar-timeline-head{display:flex;gap:6px 12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.radar-clock-block{display:grid;gap:2px;color:var(--secondary);font-size:13px;font-weight:650}
.radar-clock{display:block;color:var(--text);font-size:clamp(28px,6.8vw,36px);line-height:1.04;font-weight:820;font-variant-numeric:tabular-nums}
.radar-timeline-actions{display:flex;align-items:center;gap:6px;max-width:100%;flex-wrap:wrap}
.radar-timeline .radar-film{min-width:84px}
.radar-timeline button:disabled{opacity:.55;cursor:default}
.radar-scrubber{display:block;width:100%;height:44px;margin:1px 0 0;padding:0;appearance:none;-webkit-appearance:none;background:transparent;
  --radar-track:linear-gradient(to right,var(--teal) 0%,var(--teal) var(--radar-progress,0%),var(--edge) var(--radar-progress,0%),var(--edge) 100%);cursor:pointer;touch-action:pan-y}
.radar-scrubber::-webkit-slider-runnable-track{height:8px;border-radius:20px;background:var(--radar-track)}
.radar-scrubber::-moz-range-track{height:8px;border-radius:20px;background:var(--radar-track)}
.radar-scrubber::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-8px;border:2px solid var(--bg);border-radius:50%;background:var(--teal);box-shadow:0 0 0 1px var(--teal)}
.radar-scrubber::-moz-range-thumb{width:20px;height:20px;border:2px solid var(--bg);border-radius:50%;background:var(--teal);box-shadow:0 0 0 1px var(--teal)}
.radar-scrubber:disabled{opacity:.48;cursor:default}
.radar-timeline-scale{display:flex;justify-content:space-between;padding:0 2px;color:var(--secondary);font-size:13px;font-variant-numeric:tabular-nums}
.radar-time{color:var(--secondary);font-size:13px;margin-top:3px;min-height:1.4em;font-variant-numeric:tabular-nums}
.radar-frame{position:relative;width:100%;height:clamp(320px,64vw,540px);overflow:hidden;
  border:1px solid var(--edge);border-radius:11px;background:#b4bec5;isolation:isolate;touch-action:none;cursor:grab;
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.radar-frame[data-dragging=true]{cursor:grabbing}
.radar-plane,.radar-base,.radar-data,.radar-labels{position:absolute;inset:0;pointer-events:none}
.radar-tile,.radar-overlay{position:absolute;left:0;top:0;display:block;max-width:none;transform-origin:top left}
.radar-clouds{z-index:1;opacity:.49}
.radar-echo{z-index:2;opacity:.91}
.radar-zoom{position:absolute;right:9px;top:9px;display:grid;gap:4px;z-index:3;touch-action:manipulation}
.radar-zoom button{width:43px;height:43px;display:grid;place-items:center;border:1px solid #7996aab0;border-radius:9px;
  background:#102431f5;color:#f2feff;font-size:23px;font-weight:730;line-height:1;padding:0}
.radar-zoom button:hover{border-color:#b3f6ef}
.radar-place{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;display:grid;justify-items:center;
  gap:1px;color:#edfbff;background:#0a1e2ee8;border:1px solid #bbd4e5cf;border-radius:8px;
  padding:2px 6px 3px;box-shadow:0 2px 6px #05121d4f;font-variant-numeric:tabular-nums}
.radar-place strong{font-size:14px;line-height:1.04;font-weight:850;display:flex;align-items:center;gap:4px}
.radar-place b{display:inline-block;font-size:16px;line-height:1;color:#9cf5e9}
.radar-place small{font-size:10px;font-weight:650;line-height:1.15}
.radar-station{position:absolute;width:18px;height:18px;transform:translate(-50%,-50%);border:2px solid #fff;
  border-radius:100%;background:#32cdb2;box-shadow:0 0 0 3px #0e344fa8;z-index:2}
.radar-loading{position:absolute;bottom:7px;left:8px;max-width:calc(100% - 16px);border-radius:7px;padding:4px 8px;
  color:#f1fbff;background:#102433eb;font-size:12px;pointer-events:none;z-index:3}
.radar-credit,.radar-explanation{color:var(--muted);font-size:13px}
.radar-credit{margin-top:7px}.radar .card-cap .radar-credit{margin:0}
.radar-explanation{margin-top:8px;color:var(--secondary)}
.radar-legend{color:var(--teal);font-size:13px;margin-top:8px}
.radar-legend summary{cursor:pointer;width:max-content}
.radar-legend img{display:block;margin-top:6px;max-width:100%;height:auto;border-radius:4px}
.radar-legend p{margin:5px 0;color:var(--secondary);overflow-wrap:anywhere}
.placeholder{padding:16px 3px;color:var(--secondary);font-size:15px;line-height:1.55}
.placeholder strong{color:var(--text)}
.back{display:inline-flex;align-items:center;gap:8px;font-size:15px;font-weight:760;
  color:var(--bg);background:var(--teal);border:1px solid var(--teal);border-radius:11px;min-height:46px;padding:8px 14px;margin:0 0 16px}
.back:hover{background:color-mix(in srgb,var(--teal) 89%,var(--bg))}
.back svg{width:20px;height:20px;flex:none;stroke-width:2}
.page-head{display:grid;gap:6px;margin-bottom:17px}
.page-head h1{font-size:clamp(31px,4vw,47px)}
.measure-top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}
.measure-main{display:grid;gap:5px}
.measure-current{font-size:clamp(32px,5.5vw,53px);font-weight:730;letter-spacing:-.06em;line-height:1.06;font-variant-numeric:tabular-nums}
.measure-meta{font-size:14px;color:var(--secondary);line-height:1.35}
.segments{display:inline-flex;align-self:start;gap:4px;padding:3px;border:1px solid #355568;border-radius:11px;background:#0d1b28;flex:none}
.segments button{font-size:14px;font-weight:650;color:var(--secondary);padding:5px 9px;min-height:33px;border-radius:8px;white-space:nowrap}
.segments button[aria-pressed="true"]{background:#24475a;color:#c5f6f1}
.segments button:hover{color:var(--text)}
.history{margin-top:10px}
.history-title{color:var(--secondary);font-size:14px;margin:6px 0 8px}
.history-graphic{border:1px solid #253f4f;border-radius:13px;padding:5px 5px 7px;background:#101d2a;min-width:0}
.history-graphic{
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none
}
.history-graphic svg{width:100%;max-height:335px;min-height:155px;touch-action:none;cursor:crosshair;-webkit-tap-highlight-color:transparent}
.axis-label{font-size:17px;fill:var(--secondary);font-variant-numeric:tabular-nums}
.chart-probe{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;
  min-height:53px;margin:3px 4px 0;padding:7px 10px;border:1px solid var(--edge);
  border-inline-start:3px solid var(--plot);border-radius:8px;background:var(--raised);font-variant-numeric:tabular-nums}
.chart-probe>div{display:grid;min-width:0}
.probe-label{color:var(--secondary);font-size:12px;line-height:1.2;font-weight:650}
.chart-probe time{color:var(--text);font-size:15px;font-weight:650}
.chart-probe strong{color:var(--text);font-size:21px;line-height:1.2;font-weight:780}
.chart-tip{margin:0;padding:0 7px 1px;color:var(--muted);font-size:12px;line-height:1.3}
.gridline{fill:none;stroke:#58749044;stroke-width:1;vector-effect:non-scaling-stroke;}
.hist-line{fill:none;stroke:var(--plot);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.hist-dot{fill:var(--plot)}
.crosshair{stroke:var(--text);stroke-width:1.6;stroke-dasharray:5 3;opacity:.86;vector-effect:non-scaling-stroke}
.crosspoint{fill:var(--plot);stroke:var(--text);stroke-width:1.8;vector-effect:non-scaling-stroke}
.history-message{display:grid;place-content:center;min-height:155px;text-align:center;padding:16px;color:var(--secondary);font-size:15px;line-height:1.45}
.history-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:9px}
.stat{min-width:0;border:1px solid #2e4856;background:#152838;border-radius:11px;padding:10px;display:grid;gap:3px}
.stat span{font-size:13px;color:var(--secondary)}
.stat strong{font-size:18px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.history-foot{margin-top:8px}
.form-row{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-bottom:12px}
.form-row label{display:grid;gap:5px;font-size:14px;color:var(--secondary);min-width:0}
.form-row input,.form-row select{background:#132638;border:1px solid #355568;border-radius:9px;min-height:42px;padding:6px 9px;font-size:16px;color:var(--text);max-width:100%}
.form-row select{width:185px;}
.form-row input{width:151px;}
.form-row .segments{align-self:end}
.forecasts{display:grid;gap:12px}
.hour-strip{display:flex;gap:7px;overflow:auto;scrollbar-color:#466278 transparent;padding-bottom:5px}
.hour{display:grid;gap:7px;justify-items:center;text-align:center;width:108px;flex:none;border:1px solid var(--edge);border-radius:11px;background:#1a3043;padding:10px 7px;color:var(--secondary);font-size:15px}
.hour svg{height:23px;width:23px;color:#93e5df}
.hour-condition{font-size:13px;line-height:1.15;min-height:2.3em;overflow-wrap:anywhere}
.hour strong{font-size:18px;color:var(--text);white-space:nowrap}
.hour .forecast-precip{text-align:center}
.sky-full{background:#0b1623;min-height:185px;overflow:hidden;}
.failure{margin-top:10px;padding:20px;color:var(--secondary);line-height:1.6;border:1px solid #2a4353;border-radius:15px}
@media (max-width:1060px){.grid{--columns:4}}
@media (max-width:850px){.grid{--columns:3}}
@media (min-width:851px){.summary-strip{grid-template-columns:repeat(3,minmax(0,1fr))}}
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
  .header-tail{font-size:13px}
  .contrast-control>span{display:none}
  .contrast-control select{font-size:16px;min-height:36px}
  .tab{flex:1;min-width:0;gap:4px;padding:9px 3px;font-size:13px;min-height:44px}
  .tab svg{width:14px;height:14px;}
  .hero{grid-template-columns:minmax(0,1fr) auto;min-height:130px;gap:8px;border-radius:17px;padding:14px}
  .hero h1{font-size:clamp(26px,7vw,38px)}
  .hero.has-sky{grid-template-columns:minmax(0,1fr) 48.5%}
  .hero-sky{--sky-preview-ratio:1}
  .hero.has-sky .hero-content{padding:14px 10px 14px 14px}
  .hero.has-sky h1{font-size:clamp(23px,6.6vw,36px)}
  .hero.has-sky .eyebrow{font-size:11px}
  .hero.has-sky .station-title{font-size:clamp(19px,5.7vw,34px);letter-spacing:-.043em}
  .hero.has-sky .station-update,.hero.has-sky .station-sun{margin-top:8px}
  .hero-current{grid-template-columns:auto}
  #hero-icon{display:none}
  .hero .secondary{font-size:14px}
  .hero-current .weather-label{text-align:right;font-size:13px}
  .hero-current svg{width:34px;height:34px}
  .hero-current .hero-temp{font-size:37px}
  .metric{min-height:108px;padding:9px 10px;}
  .metric-value{font-size:clamp(25px,6.7vw,32px)}
  .metric-meta{font-size:12px}
  .metric-header{font-size:14px;min-height:30px;gap:5px}
  .metric-icon{width:20px;height:20px;padding:3px}
  .card{padding:12px}
  .axis-label{font-size:27px}
  .axis-time:nth-child(2 of .axis-time),.axis-time:nth-child(4 of .axis-time){display:none}
  .forecast-day{padding:9px;gap:8px}
  .forecast-condition svg{width:15px;height:15px}
  .measure-top{flex-wrap:wrap}
}
@media (max-width:850px){.metric-go{display:none}}
@media (max-width:390px){.tab svg,.forecast-condition svg{display:none}}
@media (max-width:480px){.brand-icon{display:none}.brand{font-size:18px}.menu{width:34px}.hero-sky-caption{font-size:12px}}
@media (max-width:390px){.header-tail{display:none}.contrast-control{margin-left:auto}}
@media (max-width:350px){.metric-icon{display:none}.forecast-day{padding-inline:7px}.history-stats .stat{padding-inline:7px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;}}

/* Profiles only affect this panel and inherit through the Allsky viewer. */
:host([data-contrast="light"]){
  color-scheme:light;
  --bg:#e6eff6;--surface:#fff;--raised:#eef5fa;--edge:#849cac;--text:#142538;
  --secondary:#30495c;--muted:#415b6e;--teal:#005a53;--blue:#184d79;--amber:#823b14;
  --control-selected:#d1ede9;--control-selected-text:#124a45;--hero-a:#f9fcff;--hero-b:#dcebf6;
  --tile-a:#fff;--tile-b:#f3f8fc;--tile-hover:#dfedf6;--tone-temp:#974417;--tone-moisture:#195d88;
  --tone-air:#4f4a8f;--tone-sun:#7d5300;--tone-wind:#006155;
}
:host([data-contrast="high"]){
  --bg:#050708;--surface:#0c1115;--raised:#151e25;--edge:#94aab6;--text:#fff;
  --secondary:#f0f6f9;--muted:#c9d9e3;--teal:#91f5ed;--blue:#b2e2ff;--amber:#ffdb91;
  --control-selected:#91f5ed;--control-selected-text:#091a1b;--hero-a:#101820;--hero-b:#111b23;
  --tile-a:#172027;--tile-b:#0c1115;--tile-hover:#1e2d36;--tone-temp:#ffc09b;--tone-moisture:#a4e1ff;
  --tone-air:#d0ccff;--tone-sun:#ffe49e;--tone-wind:#a2f6e4;
}
:host([data-contrast="petrol"]){
  --bg:#071c1f;--surface:#10292c;--raised:#173438;--edge:#517976;--text:#ebfbf7;
  --secondary:#c0ddd8;--muted:#a5c6c1;--teal:#7defcf;--blue:#a1e1fa;--amber:#ffd990;
  --control-selected:#7defcf;--control-selected-text:#082c28;--hero-a:#174b4d;--hero-b:#0a2529;
  --tile-a:#113739ee;--tile-b:#0a2528f5;--tile-hover:#1b4648;--tone-temp:#ffba94;--tone-moisture:#9bdefb;
  --tone-air:#c1ceff;--tone-sun:#f6dfa1;--tone-wind:#86f4d0;--wx-opacity:.70;
}
:host([data-contrast="copper"]){
  --bg:#1a100d;--surface:#2b1d17;--raised:#38271e;--edge:#84624f;--text:#fff4e8;
  --secondary:#e4cfc1;--muted:#d3b6a4;--teal:#ffbf8a;--blue:#aed9f1;--amber:#ffe29a;
  --control-selected:#ffbf8a;--control-selected-text:#361c12;--hero-a:#4b2d22;--hero-b:#2b1b19;
  --tile-a:#39251ded;--tile-b:#241915f5;--tile-hover:#503327;--tone-temp:#ffb19b;--tone-moisture:#afdcfc;
  --tone-air:#e4c9f7;--tone-sun:#ffe09b;--tone-wind:#abe9cb;--wx-opacity:.57;
}
:host([data-contrast="oled"]){
  --bg:#000;--surface:#090b10;--raised:#11151e;--edge:#586477;--text:#f5f7ff;
  --secondary:#d0d5e0;--muted:#b2b9cb;--teal:#c7b5ff;--blue:#b2d6ff;--amber:#ffdb9c;
  --control-selected:#c7b5ff;--control-selected-text:#1e1433;--hero-a:#151322;--hero-b:#080a0f;
  --tile-a:#11131bea;--tile-b:#07090dfb;--tile-hover:#1d2230;--tone-temp:#ffb59d;--tone-moisture:#a4d5ff;
  --tone-air:#d7c3ff;--tone-sun:#ffe296;--tone-wind:#9beadd;--wx-opacity:.34;
}
:host([data-contrast]:not([data-contrast="night"])){
  --wb-media-text:var(--text);--wb-media-secondary:var(--secondary);--wb-media-edge:var(--edge);
  --wb-media-panel:var(--surface);--wb-media-button:var(--raised);--wb-media-accent:var(--teal);
  --wb-media-selected:var(--control-selected);--wb-media-selected-text:var(--control-selected-text);
}
:host([data-contrast]:not([data-contrast="night"])) .app{background:var(--bg)}
:host([data-contrast]:not([data-contrast="night"])) :is(.topbar,.navwrap){background:var(--surface);border-color:var(--edge)}
:host([data-contrast]:not([data-contrast="night"])) :is(.tab[aria-current="page"],.menu:hover,.tab:hover,.link-button:hover){background:var(--raised)}
:host([data-contrast]:not([data-contrast="night"])) :is(.brand-icon,.card,.segments,.stat,.failure,.form-row input,.form-row select,.hero-sky,.history-graphic){border-color:var(--edge)}
:host([data-contrast]:not([data-contrast="night"])) :is(.form-row input,.form-row select,.forecast-day,.hour,.stat,.segments){background:var(--raised)}
:host([data-contrast]:not([data-contrast="night"])) :is(.hero .secondary,.hero .eyebrow,.hero h1,.hero-current){text-shadow:none}
:host([data-contrast]:not([data-contrast="night"])) :is(.hero-current .weather-label,.hero-current .hero-temp small){color:var(--secondary)}
:host([data-contrast]:not([data-contrast="night"])) :is(.hero-current svg,.hour svg){color:var(--teal)}
:host([data-contrast]:not([data-contrast="night"])) :is(.metric-go,[data-quality="missing"] .metric-value){color:var(--muted)}
:host([data-contrast]:not([data-contrast="night"])) .metric-header{border-color:var(--edge)}
:host([data-contrast]:not([data-contrast="night"])) .forecast-rain{color:var(--blue)}
:host([data-contrast]:not([data-contrast="night"])) .segments button[aria-pressed="true"]{background:var(--control-selected);color:var(--control-selected-text)}
:host([data-contrast]:not([data-contrast="night"])) .history-graphic{background:var(--surface)}
:host([data-contrast]:not([data-contrast="night"])) .gridline{stroke:var(--edge)}
:host([data-contrast]:not([data-contrast="night"])) .tone-temp{--icon:var(--tone-temp);--plot:var(--tone-temp)}
:host([data-contrast]:not([data-contrast="night"])) .tone-moisture{--icon:var(--tone-moisture);--plot:var(--tone-moisture)}
:host([data-contrast]:not([data-contrast="night"])) .tone-air{--icon:var(--tone-air);--plot:var(--tone-air)}
:host([data-contrast]:not([data-contrast="night"])) .tone-sun{--icon:var(--tone-sun);--plot:var(--tone-sun)}
:host([data-contrast]:not([data-contrast="night"])) .tone-wind{--icon:var(--tone-wind);--plot:var(--tone-wind)}
:host([data-contrast]:not([data-contrast="night"])) .app:has(>.weather-scene) .hero{
  background:linear-gradient(124deg,var(--hero-a),var(--hero-b));border-color:var(--edge);box-shadow:none
}
:host([data-contrast]:not([data-contrast="night"])) .app:has(>.weather-scene[data-layers]) .metric{
  background:linear-gradient(154deg,var(--tile-a),var(--tile-b));border-color:var(--edge);box-shadow:none
}
:host([data-contrast]:not([data-contrast="night"])) .app:has(>.weather-scene[data-layers]) .metric:hover{background:var(--tile-hover);border-color:var(--teal)}
:host([data-contrast]:not([data-contrast="night"])) .app:has(>.weather-scene[data-layers]) .duo>.card{
  background:var(--surface);border-color:var(--edge);box-shadow:none
}
:host([data-contrast="light"]){--wx-opacity:.52}
:host([data-contrast="high"]){--wx-opacity:.38}
:host([data-contrast]:not([data-contrast="night"])) .weather-scene{opacity:var(--wx-opacity)}
:host(:is([data-contrast="petrol"],[data-contrast="copper"],[data-contrast="oled"])) .hero-sky-caption{
  background:var(--raised);border-color:var(--edge);color:var(--text)
}
:host(:is([data-contrast="petrol"],[data-contrast="copper"],[data-contrast="oled"])) .hero-sky-caption :is(svg,span){color:var(--teal)}

/* Astronomy: a dark-window summary, local solar schedule and current sky positions. */
.astro-body{display:grid;gap:12px}
.astro-hero{background:radial-gradient(ellipse at 100% -30%,color-mix(in srgb,var(--blue) 17%,transparent),transparent 70%),var(--surface)}
.astro-title{display:flex;align-items:flex-start;justify-content:space-between;gap:8px 14px;min-width:0}
.astro-title h2{margin-top:2px}
.astro-hero .astro-title{flex-wrap:wrap}
.astro-pill{font-size:13px;font-weight:720;border:1px solid var(--edge);background:var(--raised);border-radius:100px;padding:5px 10px;color:var(--secondary)}
.astro-pill[data-dark="true"]{border-color:var(--teal);color:var(--teal)}
.astro-windows,.astro-readings{margin:12px 0 0}
.astro-windows{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(88px,100%),1fr));gap:7px}
.astro-windows>div{border:1px solid var(--edge);border-radius:12px;background:var(--raised);padding:8px 10px;display:grid;gap:4px;min-width:0}
.astro-windows dt,.astro-readings dt,.astro-axis{color:var(--secondary);font-size:14px}
.astro-windows dd,.astro-readings dd{margin:0;color:var(--text);font-variant-numeric:tabular-nums;font-weight:730}
.astro-windows dd{font-size:clamp(16px,2.4vw,25px);line-height:1.15;overflow-wrap:anywhere}
.astro-moon-status{margin-top:8px}
.astro-track .astro-title{align-items:center;flex-wrap:wrap}
.astro-ribbon{display:block;width:100%;height:28px;border-radius:9px;margin-top:8px;border:1px solid var(--edge);background:var(--bg)}
.astro-now{stroke:var(--text);stroke-width:2;vector-effect:non-scaling-stroke}
.astro-axis{display:flex;justify-content:space-between;gap:4px;font-variant-numeric:tabular-nums;font-size:12px;margin:3px 0 8px}
.astro-key{list-style:none;padding:0;margin:0 0 12px;display:flex;flex-wrap:wrap;gap:5px 14px;color:var(--secondary);font-size:13px}
.astro-key li{display:flex;align-items:center;gap:5px}
.astro-key svg{border-radius:3px;outline:1px solid var(--edge);flex:none}
.astro-band-day{fill:#e9be6d}
.astro-band-civil{fill:#d68262}
.astro-band-nautical{fill:#7684c4}
.astro-band-astro{fill:#455897}
.astro-band-night{fill:#182845}
.astro-times{width:100%;border-collapse:collapse;text-align:left;font-size:15px;color:var(--text)}
.astro-times th,.astro-times td{padding:7px 5px;text-align:left;border-top:1px solid var(--edge)}
.astro-times thead th{color:var(--secondary);font-size:13px;font-weight:650}
.astro-times :is(th,td):not(:first-child){text-align:right;font-variant-numeric:tabular-nums}
.astro-times tbody th{font-weight:680;line-height:1.25}
.astro-times small{font-size:12px;color:var(--secondary);font-weight:550;white-space:nowrap}
.astro-objects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:stretch}
.astro-readings>div{padding:7px 0;border-top:1px solid var(--edge);display:flex;justify-content:space-between;gap:10px}
.astro-readings dd{text-align:right}
.astro-sun-disc{width:30px;height:30px;margin:8px;border-radius:50%;background:var(--amber);box-shadow:0 0 16px color-mix(in srgb,var(--amber) 35%,transparent);flex:none}
.astro-moon-disc{width:46px;height:46px;flex:none}
.astro-moon-base{fill:var(--bg)}
.astro-moon-lit{fill:var(--blue)}
.astro-moon-outline{fill:none;stroke:var(--edge);stroke-width:1.3}
.astro-note{padding:0 2px}
@media (max-width:760px){.navwrap .shell{gap:2px}.tab{flex:1 1 auto;padding-inline:5px}}
@media (max-width:620px){
  .navwrap .shell{gap:0}
  .astro-objects{grid-template-columns:1fr}
}
@media (max-width:480px){.navwrap .shell .tab svg{display:none}}
@media (max-width:375px){.navwrap .shell .tab{font-size:12px;padding-inline:3px}}
@media (max-width:350px){.astro-windows>div{padding-inline:7px}.astro-times th,.astro-times td{padding-inline:3px}}

/* Keep the inner Skycam diameter; the decorative housing uses extra layout space. */
.hero.has-sky{grid-template-columns:minmax(0,1fr) clamp(303px,42%,432px)}
.hero-sky{--sky-caption-space:35px;--sky-top-space:9px;--sky-preview-ratio:1.2465}
.hero-sky::before{width:calc(100% - 16px)}
.hero-sky #sky-mount{inset:var(--sky-top-space) 8px var(--sky-caption-space)}
.hero-sky-caption{bottom:4px;min-height:24px;padding-inline:8px}
@media(max-width:660px){
  .hero.has-sky{grid-template-columns:minmax(0,1fr)}
  .hero.has-sky .hero-content{padding-bottom:10px}
  .hero-sky{width:min(100%,350px);justify-self:center;--sky-top-space:2px;--sky-caption-space:43px}
  .hero-sky-caption{bottom:9px;min-height:27px}
}

/* Phone portrait: compact station heading; camera geometry is unchanged. */
.phone-measure-label{display:none}
@media(max-width:660px){
  .hero.has-sky .hero-content{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));align-items:center;row-gap:5px;padding:13px 14px 8px}
  .hero.has-sky .hero-content>.eyebrow{grid-column:1/-1;grid-row:1;margin:0;font-size:10px}
  .hero.has-sky .hero-content>.station-title{grid-column:1/10;grid-row:2;margin:0;line-height:1.13;font-size:clamp(20px,6.2vw,29px)}
  .hero.has-sky .hero-content>.station-elevation{grid-column:10/-1;grid-row:2;margin:0;text-align:right;white-space:nowrap;font-size:clamp(9px,2.7vw,12px);line-height:1.24}
  .hero.has-sky .hero-content>.station-update,.hero.has-sky .hero-content>.station-sun{grid-row:3;align-self:stretch;border-top:1px solid var(--edge,#ffffff29);padding-top:7px;margin:2px 0 0}
  .hero.has-sky .hero-content>.station-update{grid-column:1/7;display:grid;align-content:center;gap:2px}
  .hero.has-sky .hero-content>.station-update .station-update-full{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .hero.has-sky .hero-content>.station-update .phone-measure-label{display:block;color:var(--secondary);font-size:clamp(10px,2.85vw,12px);line-height:1.12}
  .hero.has-sky .hero-content>.station-update strong,.hero.has-sky .hero-content>.station-sun strong{font-size:clamp(12px,3.55vw,15px);line-height:1.16;font-variant-numeric:tabular-nums}
  .hero.has-sky .hero-content>.station-sun{grid-column:7/-1;display:flex;justify-content:flex-end;align-items:center;gap:6px;padding-left:4px;text-align:right}
  .hero.has-sky .hero-content>.station-sun[hidden]{display:none}
  .hero.has-sky .hero-content>.station-sun>svg{width:20px;height:20px}
  .hero.has-sky .hero-content>.station-sun>span>span{display:block;font-size:clamp(10px,2.85vw,12px);line-height:1.12}
  .hero.has-sky .hero-content>.station-sun strong{white-space:nowrap}
}
/* Per-account presentation controls, below the photo and outside the clickable image. */
.hero-sky{--sky-caption-space:42px}
.hero-sky[data-sky-style="plain"]{--sky-preview-ratio:1.55;--sky-top-space:9px}
.hero-sky[data-style-error]{--sky-caption-space:58px}
.hero-sky-live{z-index:2;pointer-events:none}
.hero-sky:not([data-sky-style="plain"]) .hero-sky-live{display:none}
.hero-sky-hit{position:absolute;inset:0 0 var(--sky-caption-space);z-index:1}
.hero-sky-tools{position:absolute;inset:auto 8px 7px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:default}
.hero-sky-tools .hero-sky-caption,.hero-sky-tools select{position:static;transform:none;height:auto;min-height:32px;margin:0;padding:4px 8px}
.hero-sky-tools select{border:1px solid var(--edge);border-radius:8px;background:var(--surface);color:var(--text);font:inherit;font-size:12px;cursor:pointer;max-width:100%}
.hero-sky-tools select:hover{border-color:var(--teal)}
.hero-sky-tools select:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.hero-sky-pref-error{position:absolute;bottom:4px;inset-inline:8px;text-align:center;color:var(--secondary);font-size:11px;cursor:default}
.hero-sky-pref-error[hidden]{display:none}
.hero-sky[data-style-error] .hero-sky-tools{bottom:22px}
@media(max-width:660px){
  .hero-sky{--sky-caption-space:53px}
  .hero-sky[data-style-error]{--sky-caption-space:70px}
  .hero-sky-tools .hero-sky-caption,.hero-sky-tools select{min-height:44px}
  .hero-sky-tools select{font-size:14px}
}

/* A small recessed transport key; the hit area is larger than the visible key. */
.hero-sky-play-pos{position:absolute;z-index:3;top:var(--sky-top-space);bottom:var(--sky-caption-space);left:50%;transform:translateX(-50%);width:min(calc(100% - 16px),416px);pointer-events:none}
.hero-sky[data-sky-style="plain"] .hero-sky-play-pos,.hero-sky-play-pos[hidden]{display:none}
.hero-sky-play{position:absolute;left:87.45%;top:87.9%;transform:translate(-50%,-50%);width:44px;height:44px;display:grid;place-items:center;padding:0;pointer-events:auto;color:#d4ebe6;background:none;border:0;box-shadow:none}
.hero-sky-play::before{content:"";position:absolute;inset:10px 7px;border-radius:5px;border:1px solid transparent}
.hero-sky-play:hover,.hero-sky-play:focus-visible{color:var(--teal)}
.hero-sky-play:focus-visible::before{border-color:var(--teal)}
.hero-sky-play svg{position:relative;width:14px;height:14px;fill:currentColor;filter:drop-shadow(0 1px 1px #070d11)}
.hero-sky-play :is(.mini-stop-shape,.mini-wait-shape){display:none}
.hero-sky-play[data-mini-state=playing] .mini-play-shape,.hero-sky-play[data-mini-state=loading] .mini-play-shape{display:none}
.hero-sky-play[data-mini-state=playing] .mini-stop-shape,.hero-sky-play[data-mini-state=loading] .mini-wait-shape{display:block}
.hero-mini-message{display:none;position:absolute;bottom:48px;right:5%;border:1px solid var(--edge);border-radius:7px;background:var(--surface);color:var(--text);padding:4px 7px;font-size:11px;text-align:right}
.hero-sky-play-pos[data-show-notice] .hero-mini-message{display:block}


/* Skycam housing follows the same current scene as the overview. */
.app:has(>.weather-scene[data-layers~="rain"]) .hero-sky{--wb-housing-wet:.78;--wb-housing-drip:running}
.app:has(>.weather-scene[data-layers~="downpour"]) .hero-sky{--wb-housing-wet:1;--wb-housing-drip:running}
.app:has(>.weather-scene[data-layers~="snow"]) .hero-sky{--wb-housing-snow:1}
.app:has(>.weather-scene[data-layers~="snow"][data-layers~="rain"]) .hero-sky{--wb-housing-wet:.48;--wb-housing-snow:.64}

/* Wetterblick freie Kachelflächen: Regen und Reif */
/* Wetterblick HA: just the outer margins of the ten overview measurement tiles.
   The existing mobile content padding is at least 9px. Highlights are clipped
   to an L-shaped 7px edge (1px inset + 6px strip), never over content. */
.app:where(
  [data-layers~="rain"], [data-layers~="downpour"],
  :not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))
){
  --wb-tile-wx-visible:.82;
  --wb-tile-wx-upper:
    radial-gradient(ellipse at 32% 26%,#d7f0f5a1 0 12%,#7799a789 31%,#34617028 57%,transparent 73%) right 13px top 2px/4px 4px,
    radial-gradient(ellipse at 32% 26%,#e0f6f7a8 0 13%,#9fb5bb78 35%,#1b394866 61%,transparent 75%) right 23px top 1px/5px 5px,
    radial-gradient(ellipse at 29% 26%,#efffffc4 0 11%,#97b6be8f 29%,#203b477f 57%,transparent 77%) right 32px top 2px/3px 4px,
    radial-gradient(ellipse at 33% 24%,#e7fdfbc1 0 13%,#8ca6b78a 35%,#242e3f7f 55%,transparent 72%) right 0 top 13px/5px 5px,
    radial-gradient(ellipse at 33% 24%,#e7fdfbc1 0 13%,#8ca6b78a 35%,#242e3f7f 55%,transparent 72%) right 1px top 23px/4px 6px,
    radial-gradient(ellipse at 35% 20%,#daf5f497 0 10%,#839cac59 27%,#344b6240 56%,transparent 73%) right 2px top 33px/3px 4px,
    linear-gradient(180deg,transparent 11%,#a7cdd247 36%,#bed3db64 53%,transparent 92%) right 3px top 25px/1px 14px;
  --wb-tile-wx-lower:
    radial-gradient(ellipse at 32% 26%,#dbf5faae 0 12%,#799da884 35%,#283d4f7e 56%,transparent 73%) left 0 bottom 12px/5px 5px,
    radial-gradient(ellipse at 40% 22%,#e4faff91 0 9%,#a1bac174 33%,#3348525e 58%,transparent 73%) left 1px bottom 23px/4px 4px,
    radial-gradient(ellipse at 32% 26%,#ecfffdab 0 10%,#86aeb87e 27%,#3145577f 58%,transparent 73%) left 14px bottom 0/5px 5px,
    radial-gradient(ellipse at 34% 26%,#dcf7fd8b 0 15%,#91b0c479 33%,#33475477 58%,transparent 76%) left 23px bottom 1px/4px 3px,
    radial-gradient(ellipse at 38% 30%,#e4f6fd8b 0 11%,#819aa172 34%,#304b5c77 56%,transparent 73%) left 31px bottom 0/3px 4px;
}
.app:where([data-layers~="downpour"],:not([data-layers]):has(>.weather-scene[data-layers~="downpour"])){
  --wb-tile-wx-visible:1;
}
.app:where(
  [data-layers~="snow"], [data-layers~="frost"], [data-layers~="ice"],
  :not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"]))
){
  --wb-tile-wx-visible:.92;
  --wb-tile-wx-upper:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 40'%3E%3Cpath d='M4 1.8H15l4 .8 4-.5 4 1 4-.9 4 1.5 4-.7 5 1.9 1 3.2.6 4.9 1.3 2.8-.9 3.6.7 3.7-.7 4.5.8 2.5.1 4.7' fill='none' stroke='%237ba5b6' stroke-opacity='.76' stroke-width='2.1' stroke-linecap='round'/%3E%3Cpath d='m10 1.4 5 .4 1.6 1.8 1.1-.1M20 2.1l2.4 3.1 1.2-.1m1.1-3.1 2.5 1 .7 3.9m3.3-4.1 2.4 1.2.7 2.5m2.8-2.8 1.9 3.1m3.8 5.2 1.1 2.5 1.1.9m-3.7 2.7 2.6.8 1.1 3.2m-3.2 1.5 2.7 2.8m-2.4 3.7 1.9 1.1 1 2.6' fill='none' stroke='%23e3f4f8' stroke-opacity='.92' stroke-width='.78' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M6 3.9h1.1m7.4.4h.3m4.2-.3h.8m10.7.8h.7m9.7-1 .6.2m4.1 4.9 .1.5m-2.8 6.4 .3.4m2.6 5.7 .1.7m-2.2 6.5 .3.8m1 4.2 .1.4m.4 3.6v.4' fill='none' stroke='%23c7e9ef' stroke-width='.94' stroke-opacity='.82' stroke-linecap='round'/%3E%3C/svg%3E") right top/100% 100%;
  --wb-tile-wx-lower:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 40'%3E%3Cpath d='M2 6.4l-.2 6.7 1.3 4.5-1.6 4.1.8 4.9.4 4.2 2 4.5 5.1 1.2 5.1 1.2 4.2-.8 4.2 1 3.3-.9 5.1.7 3.5-.3 4.8 1 2.2-.3' fill='none' stroke='%237fa8b9' stroke-opacity='.72' stroke-width='2.1' stroke-linecap='round'/%3E%3Cpath d='m2.5 10 2.1 1.6.4 2.6M3.3 17.1l2.3 2.6m-2.9 3.6 2.6 1 1 2.4m-2 2.9 1.3 2.5 1.2.6m2.2 2.4 2.4.5 1.3-1.1m3.3.8 2.3 1.2m3-.2 1.7-2 1.5.4m3.9 1.3 2.5-1.7 2 .4m5 1.7 1.6-.8 2.2 1.4' fill='none' stroke='%23e3f4f8' stroke-opacity='.86' stroke-width='.76' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M2 4v.4m2 3.5.2.4M5 15.9l.1.4m-3.9 5.6.3.7m4.2 5.8.2.5m-3.7 3.8.4.5m9.1 4.7h.5m8.7.1h.5m5.4-3h.5m5 2.4.5-.1m3.5-1.5.5-.1m7.2 2.1h.5' fill='none' stroke='%23dbf3f6' stroke-width='.94' stroke-opacity='.78' stroke-linecap='round'/%3E%3C/svg%3E") left bottom/100% 100%;
}
.app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::before,
.app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::after{
  --wb-tile-wx-strip:6px;
  content:"";
  position:absolute;
  width:48px;
  height:40px;
  max-width:42%;
  max-height:40%;
  pointer-events:none;
  opacity:var(--wb-tile-wx-visible,0);
  transition:opacity .32s ease;
}
.app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::before{
  inset:1px 1px auto auto;
  border-top-right-radius:13px;
  clip-path:polygon(0 0,100% 0,100% 100%,calc(100% - var(--wb-tile-wx-strip)) 100%,calc(100% - var(--wb-tile-wx-strip)) var(--wb-tile-wx-strip),0 var(--wb-tile-wx-strip));
  background:var(--wb-tile-wx-upper,none);
  background-repeat:no-repeat;
}
.app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::after{
  inset:auto auto 1px 1px;
  border-bottom-left-radius:13px;
  clip-path:polygon(0 0,var(--wb-tile-wx-strip) 0,var(--wb-tile-wx-strip) calc(100% - var(--wb-tile-wx-strip)),100% calc(100% - var(--wb-tile-wx-strip)),100% 100%,0 100%);
  background:var(--wb-tile-wx-lower,none);
  background-repeat:no-repeat;
}
:host([data-contrast="light"]) .app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::before,
:host([data-contrast="light"]) .app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::after{
  opacity:calc(.78 * var(--wb-tile-wx-visible,0));
}
:host([data-contrast="high"]) .app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::before,
:host([data-contrast="high"]) .app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::after{
  display:none;
}
@media (forced-colors:active){
  .app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::before,
  .app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::after{display:none}
}
@media (prefers-reduced-motion:reduce){
  .app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::before,
  .app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::after{transition:none}
}

/* Wetterblick water film below the foreground content. */
.app section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]>.wb-tile-water{display:none}
.app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]{isolation:isolate}
.app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]>.wb-tile-water{display:block;position:absolute;inset:1px;border-radius:inherit;overflow:hidden;z-index:0;pointer-events:none;user-select:none;opacity:.85}
.app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]>.wb-tile-water svg{display:block;width:100%;height:100%;pointer-events:none}
.app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]>:is(.metric-header,.metric-value,.metric-meta){position:relative;z-index:1;text-shadow:0 1px 3px #081720d6,0 0 7px #0e2232ad}
.app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::before,.app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]::after{opacity:0}
.app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric] .wb-film-run{opacity:0;animation:wb-film-slide var(--film-period,7.2s) var(--film-lag,-1s) linear infinite}
@keyframes wb-film-slide{0%,9%{opacity:0;transform:translate(0,0)}16%{opacity:.79;transform:translate(.1px,2px)}33%{opacity:.9;transform:translate(.5px,15px)}52%{opacity:.82;transform:translate(-1px,39px)}65%,100%{opacity:0;transform:translate(.8px,55px)}}
:host([data-contrast="light"]) .app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]>.wb-tile-water{opacity:.49}
:host([data-contrast="high"]) .app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]>.wb-tile-water{display:none}
:host([data-contrast="light"]) .app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]>:is(.metric-header,.metric-value,.metric-meta),:host([data-contrast="high"]) .app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]>:is(.metric-header,.metric-value,.metric-meta){text-shadow:none}
@media (forced-colors:active){.app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric]>.wb-tile-water{display:none}}
@media (prefers-reduced-motion:reduce){.app:where(:has(.wb-tile-water-preview),[data-layers~="rain"],[data-layers~="downpour"],:not([data-layers]):has(>.weather-scene:is([data-layers~="rain"],[data-layers~="downpour"]))):not(:where([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"],:not([data-layers]):has(>.weather-scene:is([data-layers~="snow"],[data-layers~="frost"],[data-layers~="ice"])))) section[aria-labelledby="latest-title"] .grid > button.metric[data-metric] .wb-film-run{animation:none}}
`;
