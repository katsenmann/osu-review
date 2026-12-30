"use strict";
/* The new interface: top bar, dock at the bottom, one glass style. A layer over the existing pages – they keep their own code.
   Settings -> Interface switches back to the classic sidebar. */
(() => {
const css = `
body.nx{overflow:hidden;--gl:color-mix(in srgb,var(--panel) 58%,transparent);--gl2:#ffffff0a;--nxl:color-mix(in srgb,var(--ink) 9%,transparent)}
.nx .app,.nx .app.mini{display:block;height:100vh}
.nx .side{display:none!important}
.nx .main{height:100vh;overflow:auto;scrollbar-gutter:stable;padding:88px 0 148px;-webkit-mask-image:linear-gradient(180deg,transparent 62px,#000 96px,#000 calc(100% - 150px),#0000 calc(100% - 62px));mask-image:linear-gradient(180deg,transparent 62px,#000 96px,#000 calc(100% - 150px),#0000 calc(100% - 62px))}
body.nx.theater-on .main,.nx .main:fullscreen{-webkit-mask-image:none;mask-image:none;padding:0}
body.nx.theater-on #nxT,body.nx.theater-on #nxD{display:none}
.nx #appbg::after{background:linear-gradient(180deg,#0d091480,#0d091440 40%,#0d0914a0);opacity:1}
/* top bar */
#nxT{position:fixed;left:0;right:0;top:0;height:92px;z-index:20;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 36px}
#nxT>*{pointer-events:auto}#nxT .nb{display:flex;align-items:center;gap:13px;background:none;border:0;padding:0;justify-self:start;color:var(--ink);font-size:23px;font-weight:700;letter-spacing:-.2px}
#nxT .nb i{width:39px;height:39px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:24px;color:var(--on,#fff);background:radial-gradient(circle at 34% 28%,var(--accent-l),var(--accent) 52%,var(--accent-d));box-shadow:0 0 20px color-mix(in srgb,var(--accent) 45%,transparent),inset 0 0 0 1.5px #ffffff45}
#nxT .nb span span{color:var(--accent)}
#nxT .nm{display:flex;gap:11px}#nxT .np{display:flex;align-items:center;gap:11px;height:46px;border-radius:99px;padding:0 18px;color:var(--ink2);font-size:14px;background:var(--gl);border:1px solid var(--edge);backdrop-filter:blur(18px)}
#nxT .np:hover{color:var(--ink);border-color:color-mix(in srgb,var(--accent) 55%,transparent)}#nxT .np .si{width:18px;height:18px}
#nxT .ns{width:396px}#nxT .ns span{flex:1;text-align:left}#nxT .ns kbd{border-radius:8px;padding:3px 9px;font-size:12px;margin-right:-7px}
#nxT .nr{justify-self:end;display:flex;align-items:center;gap:13px;position:relative;background:none;border:0;color:var(--ink);font-size:16.5px;padding:0}
#nxT .nr>em{width:10px;height:10px;border-radius:50%;background:#4ade80;box-shadow:0 0 10px #4ade8088}#nxT .nr>i{width:43px;height:43px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;font-size:19px;background:color-mix(in srgb,var(--accent) 28%,var(--panel-solid,#1b1b21));border:1.5px solid var(--accent-l)}
#nxM{position:fixed;right:36px;top:84px;z-index:21;width:236px;padding:8px;border-radius:20px;background:color-mix(in srgb,var(--panel-solid,#1b1b21) 94%,transparent);border:1px solid var(--edge);box-shadow:0 30px 60px -20px #000;opacity:0;transform:translateY(-8px) scale(.98);transform-origin:90% 0;pointer-events:none;transition:.22s var(--ease)}
#nxM.open{opacity:1;transform:none;pointer-events:auto}#nxM button{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border:0;border-radius:13px;background:none;color:var(--ink);font-size:14px;text-align:left}#nxM button:hover{background:#ffffff12}#nxM .si{width:18px;height:18px;color:var(--accent-l)}#nxM kbd{margin-left:auto;background:none;border:0;color:var(--ink3)}
/* dock */
#nxD{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:20;height:96px;width:min(1132px,calc(100vw - 32px));border-radius:30px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:color-mix(in srgb,var(--panel-solid,#1b1b21) 62%,transparent);border:1px solid var(--edge);backdrop-filter:blur(22px) saturate(1.2);box-shadow:inset 0 1px 0 #ffffff12,0 24px 50px -24px #000}
#nxD button{position:relative;z-index:1;flex:1 1 0;max-width:86px;min-width:0;height:74px;border-radius:20px;background:none;border:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:13px;color:var(--ink);transition:background .2s,transform .2s var(--ease)}
#nxD button:hover{background:#ffffff10}#nxD button:active{transform:scale(.95)}#nxD .si{width:25px;height:25px;transition:transform .3s var(--ease)}#nxD button:hover .si{transform:translateY(-2px)}#nxD .on{font-weight:600;color:var(--on,#fff)}#nxD .on:hover{background:none}
#nxD .ind{position:absolute;left:0;top:11px;height:74px;border-radius:20px;background:linear-gradient(150deg,var(--accent-l),var(--accent) 50%,var(--accent-d));box-shadow:0 10px 30px -10px var(--accent),inset 0 0 0 1px #ffffff40;transition:transform .5s var(--ease),width .5s var(--ease)}
@media (max-width:1050px){#nxD button{font-size:0;gap:0}#nxD,#nxD button,#nxD .ind{height:62px}#nxD .ind{height:48px;top:7px}#nxD button{height:48px}#nxT .ns{width:220px}#nxT .np span,#nxT .nr>span{display:none}#nxT .ns span{display:block;overflow:hidden;white-space:nowrap}}
/* page frame + one heading style */
.nx .page,.nx .sp2,.nx .kb-page,.nx .sgp,.nx .tbl-page,.nx #ovlPage,.nx #prPage,.nx .studio,.nx .content,.nx .ah,.nx .abar{max-width:1560px;margin-left:auto;margin-right:auto;padding-left:52px;padding-right:46px}
.nx .page,.nx .sp2,.nx .kb-page,.nx .sgp,.nx .tbl-page,.nx #ovlPage,.nx #prPage{padding-top:20px}
.nx .ph{padding-top:0;margin-top:0;min-height:0;justify-content:flex-start}.nx .ph-bg,.nx .ph-eb,.nx .pgh .si,.nx .h2-hero,.nx .pr-cover:not([style*=url]){display:none}
.nx .ph h1,.nx .pgh,.nx #ovlPage .ovlhd h2,.nx .sp2 .hd h2,.nx .tbl-page h2.pgh{font-size:35px;line-height:1.2;font-weight:300;letter-spacing:-.3px;margin:0;color:var(--ink)}
.nx .ph h1 em{background:none;-webkit-text-fill-color:currentColor;color:var(--ink);font-weight:700;padding:0;margin:0}.nx .pgh b,.nx .hd h2 b{font-weight:700}
.nx .pgh{display:block}
.nx .ph p,.nx .pgsub,.nx .sp2 .hd p,.nx .ovlhd p{font-size:15px;color:var(--ink2);margin:5px 0 0}
.nx .ph p::after,.nx .pgsub::after,.nx .sp2 .hd p::after{content:"";display:block;width:82px;height:3px;border-radius:3px;background:linear-gradient(90deg,var(--accent),transparent);margin:13px 0 15px}
.nx .ph-chips{gap:0}.nx .ph-chips span{background:none!important;border:0;border-radius:0;padding:2px 16px;font-size:14.5px;box-shadow:none;height:auto;border-left:1px solid var(--nxl)}.nx .ph-chips span:first-child{padding-left:0;border-left:0}.nx .ph-chips .si{color:var(--accent-l)}
/* one panel style */
.nx .card,.nx .gcard,.nx .hc,.nx .stbl,.nx .pr-card,.nx .pr-head,.nx .kb-page .card,.nx .rfdz,.nx #ovlPage .ssec{background:var(--gl);border:1px solid var(--edge);border-radius:24px;backdrop-filter:none;box-shadow:inset 0 1px 0 #ffffff12,0 24px 50px -30px #000}
.nx .card,.nx .gcard,.nx .content .card,.nx .pr-card{padding:20px 24px}
.nx .card h3,.nx .gcard h3,.nx .hc h4,.nx .pr-card h3{font-size:18px;font-weight:600}
/* stat rows: one strip instead of many boxes */
.nx .hs-grid:has(>.stl),.nx .ah .big,.nx .pr-tiles{display:flex;gap:0;padding:18px 0;background:var(--gl);border:1px solid var(--edge);border-radius:24px;box-shadow:inset 0 1px 0 #ffffff12,0 24px 50px -30px #000}
.nx .hs-grid>.stl,.nx .ah .big>.stat,.nx .pr-tiles>.pr-tile{flex:1 1 0;min-width:0;background:none;border:0;border-left:1px solid var(--nxl);border-radius:0;box-shadow:none;backdrop-filter:none;padding:2px 24px}
.nx .hs-grid>.stl:first-child,.nx .ah .big>.stat:first-child,.nx .pr-tiles>.pr-tile:first-child{border-left:0}
.nx .ah .big>.stat:last-child{flex:1.7}.nx .stl .ic{background:none;border:0;box-shadow:none;width:26px;height:26px;color:var(--accent-l)}
.nx .pr-tile .k{text-transform:none;letter-spacing:0;font-size:13px}.nx .insights>*,.nx .hs-tile,.nx .kc-tile,.nx .ins,.nx .sum .k4 div{background:#ffffff08;border-color:transparent;border-radius:16px}
.nx .sum{gap:0;background:var(--gl);border:1px solid var(--edge);border-radius:28px;padding:6px 24px;box-shadow:inset 0 1px 0 #ffffff12,0 24px 50px -30px #000}.nx .sum>.hc{background:none;border:0;border-radius:0;box-shadow:none;padding:20px 0;border-top:1px solid var(--nxl)}.nx .sum>.hc:first-child{border-top:0}
.nx .sum .k4{gap:16px 0}.nx .sum .k4 div{background:none;padding:0;border:0}
/* tables, controls */
.nx .stbl{border-radius:28px;padding:4px 10px 8px}.nx .scrow{border-color:var(--nxl);border-radius:0;padding:11px 14px}.nx .scrow:not(.head):hover{border-radius:16px}.nx .scrow .im{height:50px;border-radius:12px;border:1px solid #ffffff1c}
.nx .btn,.nx select,.nx .seg2 button,.nx .flt input[type=text],.nx .vtog,.nx .pill3,.nx .kbtabs,.nx .pill3 button,.nx .kbtabs button,.nx .sgfb .grp button,.nx .sgvw{border-radius:99px}
.nx select,.nx .flt input[type=text]{padding-left:15px;background-color:var(--gl);border:1px solid var(--edge)}
.nx .btn{background:var(--gl);border:1px solid var(--edge);padding-left:17px;padding-right:17px}.nx .btn.small{padding-left:13px;padding-right:13px}
.nx .btn.primary,.nx .ah .actions .btn.primary,.nx .studio .st-go,.nx .pill3 button.on,.nx .kbtabs button.on,.nx .sgfb .grp button.on,.nx .seg2 button.on{background:linear-gradient(135deg,var(--accent),var(--accent-l));border:0;color:var(--on,#fff);box-shadow:0 10px 26px -12px var(--accent),inset 0 0 0 1px #ffffff45}
.nx .ah .actions .btn{border-radius:99px;padding:13px 24px}.nx .studio .st-go{border-radius:99px}
.nx .sp2 .hd{position:relative}.nx .sp2 .srch{position:absolute;right:0;top:4px;width:min(400px,40%);height:46px}
.nx .scrow .tg .tag{display:inline-block;font-size:10.5px;padding:1px 8px;border-radius:99px}
.nx input[type=range],.nx input[type=checkbox]{accent-color:var(--accent)}
.nx .kb-page .insights{grid-template-columns:repeat(2,minmax(0,1fr))}
.nx .content .card.theater,.nx .card.theater{background:#0b0b0e;border:0;border-radius:0;padding:10px 16px 12px;box-shadow:none}
.nx #ovlPage .ssec{overflow:visible}
/* analysis + profile */
.nx .ah{padding-top:14px}.nx .ah-th{width:150px;height:150px;border-radius:24px;border:1px solid var(--accent)}.nx .ah h2{font-size:36px}.nx .abar{padding-top:10px;background:none;border:0;position:static}
.nx .pr-head{border-radius:28px}.nx .pr-cover:not([style*=url])+.pr-row{margin-top:0;padding-top:20px}
.nx .studio{grid-template-rows:auto auto auto 1fr}.nx .studio .st-side .btn,.nx .studio .st-side button{border-radius:12px}
.nx .sgfb{gap:0;padding:16px 0;background:var(--gl);border:1px solid var(--edge);border-radius:24px;box-shadow:inset 0 1px 0 #ffffff12,0 24px 50px -30px #000}.nx .sgfb>.gcard{background:none;border:0;border-left:1px solid var(--nxl);border-radius:0;box-shadow:none;padding:2px 22px}.nx .sgfb>.gcard:first-child{border-left:0}
.nx #ovlPage .ovx>.ovxpv{top:20px}
/* things that used to sit at the bottom edge */
.nx .rjob,.nx .uptoast{bottom:138px}.nx .updbar{bottom:138px}.nx .hs-toast{bottom:138px}
.nx #hlPanel{top:92px;bottom:138px}
.nx .rfhero{min-height:calc(100vh - 240px)}
@keyframes nxIn{from{opacity:0;transform:translateY(14px)}}
.nx .nx-go #view>*,.nx .nx-go #ovlPage>*{animation:nxIn .5s var(--ease) backwards}
@media (prefers-reduced-motion:reduce){.nx .nx-go #view>*,.nx .nx-go #ovlPage>*{animation:none}#nxD .ind,#nxD .si{transition:none}}
/* ---- shared: big preview left, settings panel with tabs right */
.nx .studio.sx,.nx #ovlPage.sx{display:block;padding-top:8px;padding-bottom:0}
.sx-h{display:flex;align-items:center;gap:28px;min-height:62px;margin-bottom:14px}.sx-h>:first-child{flex:1 0 auto}.nx .sx-h .pgsub,.nx .sx-h p{margin:2px 0 0!important;font-size:14px!important}.nx .sx-h .pgsub::after,.nx .sx-h .meta{display:none}
.sx-g{display:grid;grid-template-columns:minmax(420px,calc((100vh - 478px)*1.7778 + 34px)) minmax(400px,1fr);gap:20px;align-items:stretch}
.sx-l,.sx-r{background:var(--gl);border:1px solid var(--edge);border-radius:26px;box-shadow:inset 0 1px 0 #ffffff12,0 24px 50px -30px #000;min-width:0}
.sx-r{display:flex;flex-direction:column;overflow:hidden;min-height:480px}
.sx-t{display:flex;gap:4px;padding:14px 16px 0;position:relative}.sx-t button{flex:1;height:42px;border:0;border-radius:99px;background:none;color:var(--ink2);font-size:14px;font-weight:500;transition:color .2s,background .2s}.sx-t button:hover{color:var(--ink);background:#ffffff0c}.sx-t button.on{color:var(--ink);font-weight:600;background:#ffffff17;box-shadow:inset 0 0 0 1px #ffffff14}
.sx-b{flex:1 1 0;min-height:0;overflow:auto;padding:8px 24px 16px;scrollbar-width:thin;scrollbar-color:#ffffff2e transparent}
.sx-f{display:flex;align-items:center;gap:12px;padding:14px 18px;border-top:1px solid var(--nxl);background:#00000026}.sx-f .nfo{flex:1;min-width:0;font-size:12.5px;color:var(--ink2);line-height:1.4}.sx-f .nfo b{display:block;color:var(--ink);font-size:14px;font-weight:600}
.nx .sx-f .btn{height:46px;padding:0 20px;white-space:nowrap;border-radius:99px;font-size:14px;justify-content:center}.nx .sx-f .btn.st-go,.nx .sx-f .btn.primary{flex:none;width:auto;padding:0 30px;font-size:15.5px;font-weight:600}
.nx .sx input[type=range]{-webkit-appearance:none;appearance:none;height:20px;background:none;margin:0;cursor:pointer}
.nx .sx input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--accent),var(--accent-l)) 0/var(--v,50%) 100% no-repeat #ffffff1f}
.nx .sx input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;margin-top:-5px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 35%,transparent),0 2px 6px #0008}
.nx .sx select,.nx .sx input[type=text]{height:38px;border-radius:12px;padding:0 13px;font-size:13.5px;background-color:#ffffff0d;border:1px solid #ffffff1a;color:var(--ink);box-sizing:border-box;width:100%}.nx .sx select option{background:#1b1b21}
/* studio */
.nx .sx .st-q{flex:0 1 auto;min-width:0;padding:0;margin-left:auto;justify-content:flex-start}.nx .sx .st-q .qi{width:236px;height:58px;border-radius:17px}.nx .sx .st-q .qadd{width:150px;height:58px;padding:0 10px;border-radius:17px;line-height:1.3}
.nx .sx .st-prevwrap{max-width:none;margin:0}.nx .studio.sx #rcard:not(.theater):not(:fullscreen){background:none;border:0;box-shadow:none;padding:14px 16px 12px}
.sx-m{display:flex;align-items:baseline;gap:10px;font-size:14px;color:var(--ink2);min-width:0}.sx-m b{flex:0 1 auto;color:var(--ink);font-size:16.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sx-m span{white-space:nowrap;flex:0 9999 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}.nx .sx #rcard:not(.theater) .th-head h3{display:none}.nx .sx #rcard .th-head{align-items:center!important;margin-bottom:12px;flex-wrap:nowrap!important}.nx .sx .theater .sx-m{display:none}
.nx .sx .viewer{display:flex;flex-direction:column;gap:0}.nx .sx .pf-wrap{border-radius:18px}.nx .sx .ptime{display:none}
.sx-bar{display:flex;align-items:center;gap:14px;margin-top:12px}.sx-bar #scrub{height:34px!important;flex:1;min-width:0;width:0}#scT{font-size:13.5px;font-variant-numeric:tabular-nums;color:var(--ink2);white-space:nowrap}
.nx .sx #vPlay{width:46px;height:46px;flex:none;padding:0;border:0;border-radius:50%;font-size:0;background:linear-gradient(135deg,var(--accent),var(--accent-l));box-shadow:0 8px 22px -8px var(--accent),inset 0 0 0 1px #ffffff45;position:relative}.nx .sx #vPlay::before{content:"";position:absolute;left:15px;top:14px;width:16px;height:18px;background:var(--on,#fff);clip-path:polygon(12% 0,100% 50%,12% 100%)}.nx .sx #vPlay.pl::before{clip-path:polygon(0 0,34% 0,34% 100%,66% 100%,66% 0,100% 0,100% 100%,66% 100%,34% 100%,0 100%)}
.nx .sx .controls{display:none}.nx .sx .volrow{margin:4px 0 0;padding:0 0 0 2px;background:none;border:0;gap:10px;font-size:12.5px;color:var(--ink2)}.nx .sx .volrow input[type=range]{width:96px}.nx .sx .volrow .btn{height:30px;padding:0 10px}.nx .sx .volrow .num{height:30px;border-radius:10px}.nx .sx .volrow .na{font-size:12px;color:var(--ink3);min-width:0;flex:1 1 60px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nx .sx .volrow{flex-wrap:nowrap}
.nx .sx .st-side{display:block}.nx .sx .st-side>.card.st-sec{display:none;background:none;border:0;box-shadow:none;border-radius:0;padding:18px 0;font-size:13.5px;border-top:1px solid var(--nxl)}
.sx[data-tab="0"] .st-side>:is(:nth-child(1),:nth-child(3)),.sx[data-tab="1"] .st-side>:is(:nth-child(2),:nth-child(4)),.sx[data-tab="2"] .st-side>:nth-child(5),.sx[data-tab="3"] .st-side>:nth-child(6){display:block!important}
.sx[data-tab="0"] .st-side>:nth-child(1),.sx[data-tab="1"] .st-side>:nth-child(2),.sx[data-tab="2"] .st-side>:nth-child(5),.sx[data-tab="3"] .st-side>:nth-child(6){border-top:0!important;padding-top:12px!important}
.nx .studio.sx .st-side .card h3{font-size:16px;font-weight:600;margin-bottom:12px;letter-spacing:0}.nx .sx .st-sub{font-size:13px;font-weight:600;text-transform:none;letter-spacing:0;color:var(--ink2);margin:16px 0 9px}
.nx .sx .sr{grid-template-columns:130px minmax(0,1fr) 44px;min-height:42px;gap:14px}.nx .sx .sr>em{font-size:13px;color:var(--ink2)}.nx .sx .sr:has(>select){grid-template-columns:130px minmax(0,1fr)}.nx .sx .sr:has(>select)>em{display:none}
.nx .sx .st-pre{grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-bottom:12px}.nx .studio.sx .st-side .pre{height:60px;padding:0 14px;border-radius:16px!important;text-align:left;background:#ffffff0a;border:1px solid #ffffff12;box-shadow:none}.nx .sx .pre b{font-size:14px;font-weight:600;color:var(--ink)}.nx .sx .pre b,.nx .sx .pre small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.nx .sx .pre small{display:block;font-size:12px;color:var(--ink3);margin-top:1px}
.nx .studio.sx .st-side .pre.on{background:color-mix(in srgb,var(--accent) 22%,transparent);border-color:var(--accent)}.nx .sx .pre.on small{color:var(--accent-l)}
.nx .sx .chips{gap:8px}.nx .sx .chips .chk{font-size:13px;padding:7px 14px;background:#ffffff0a;border-color:#ffffff14}.nx .sx .chips .chk:has(input:checked){background:color-mix(in srgb,var(--accent) 24%,transparent);border-color:color-mix(in srgb,var(--accent) 70%,transparent)}
.nx .sx .st-hud{display:flex;flex-direction:column;gap:6px}.nx .sx .st-hud .themes{grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:10px}.nx .sx .thm{border-radius:14px!important}.nx .sx .thm span{font-size:12.5px;padding:5px 0}.nx .sx .pals{gap:8px}.nx .sx .pal{padding:9px 10px;font-size:12.5px;background:#ffffff0a}.nx .sx .cols{grid-template-columns:repeat(3,1fr);gap:6px 14px}.nx .sx .cp{font-size:13px;min-height:32px}.nx .sx .cp input[type=color]{width:30px;height:24px;border-radius:8px}
.nx .sx .st-elrow{grid-template-columns:minmax(0,1fr) 92px auto;gap:10px;margin:7px 0}.nx .sx .st-elrow .langsel button{width:30px;height:30px;font-size:13px;border-radius:9px!important}.nx .sx .dzsimple,.nx .sx .dzgrid{grid-template-columns:1fr;columns:1}
.nx .sx .st-pre .pre:last-child{grid-column:1/-1;height:46px!important;display:flex;align-items:center;gap:12px}.nx .sx .st-side>:first-child>.sr[style]{display:none}
.nx .studio.sx .st-side .wide h3>span:not(.conf){display:none}.nx .sx .dzr{grid-template-columns:minmax(0,1fr) 190px 54px!important;font-size:13px;min-height:38px}.nx .sx .dzg{background:none;border:0;border-radius:0;padding:8px 0}.nx .sx .dzg summary{font-size:14px}.nx .sx .st-q .in{padding:9px 14px}
/* overlay */
.nx .sx-h p{color:var(--ink2)!important}.nx .sx select,.nx .sx input{font-family:inherit!important}
.sx-ov .sx-l{padding:14px 16px 16px}.sx-ph{display:flex;align-items:center;gap:16px;height:44px;margin-bottom:10px;font-size:13.5px;color:var(--ink2)}.sx-ph b{flex:1;color:var(--ink);font-size:16.5px;font-weight:600}.sx-seg{display:flex;padding:3px;border-radius:99px;background:#ffffff0f}.sx-seg button{border:0;background:none;color:var(--ink2);height:30px;padding:0 13px;border-radius:99px;font-size:13px}.sx-seg button.on{background:#ffffff20;color:var(--ink)}
.nx #ovlPage.sx .ovxpv{position:static;height:calc((100vh - 478px));min-height:236px;display:flex;align-items:center;justify-content:center;background:#07050b;border-radius:18px;overflow:hidden}.nx #ovlPage.sx .ovxpv #ovxPrev{width:min(100%,calc(max(100vh - 478px,236px)*var(--ar,1.7778)));height:auto;aspect-ratio:var(--ar,1.7778)!important;flex:none;margin:0;border:0;border-radius:0;box-shadow:none}.nx .sx .ovxbar{display:none}
.sx-pr{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:9px;margin-top:13px}.sx-pr button{height:62px;border-radius:15px;border:1px solid #ffffff14;background:#ffffff0a;color:var(--ink2);font-size:12px;padding:0 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;transition:border-color .2s,background .2s}.sx-pr button:hover{color:var(--ink);background:#ffffff14}.sx-pr button.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 20%,transparent);color:var(--ink)}.sx-pr i{width:38px;height:17px;border-radius:6px;border:1px solid #ffffff2e;display:flex;align-items:center;gap:3px;padding:0 4px;box-sizing:border-box}.sx-pr i::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--c)}.sx-pr i::after{content:"";flex:1;height:3px;border-radius:2px;background:var(--x);opacity:.8}.sx-pr span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.nx #ovlPage.sx .ssec{background:none;border:0;box-shadow:none;padding:0;border-radius:0}.sx-pg{display:none}.sx-pg.on{display:block}.sx-pg h4{margin:0;padding:18px 0 8px;font-size:16px;font-weight:600;border-top:1px solid var(--nxl)}.sx-pg h4:first-child{border-top:0;padding-top:12px}.sx-pg h4:not(:first-child){margin-top:12px}
.nx .sx .ovxf{display:grid;grid-template-columns:130px minmax(0,1fr) 44px;align-items:center;gap:14px;min-height:46px;font-size:13.5px;margin:0!important}.nx .sx .ovxf>span:first-child{font-size:13.5px}.nx .sx .ovxf>em{font-style:normal;text-align:right;font-variant-numeric:tabular-nums;font-size:13px;color:var(--ink2)}.nx .sx .ovxf:not(:has(>em)){grid-template-columns:130px minmax(0,1fr)}.nx .sx .ovxc:not(.on){display:none}.nx .sx .ovxf input[type=color]{width:44px;height:36px;border-radius:12px;flex:none;padding:4px;background:#ffffff0d;border:1px solid #ffffff1a}.nx .sx .ovxf input[type=color]::-webkit-color-swatch-wrapper{padding:0}.nx .sx .ovxf input[type=color]::-webkit-color-swatch{border:0;border-radius:8px}
.nx .sx .sx-bl{display:block}.nx .sx .sx-bl>span:first-child{display:none}.nx .sx .ovxb{display:flex;flex-direction:column;gap:0}.nx .sx .ovxb .bk{border:0;border-radius:12px;padding:0 6px;height:40px;gap:12px;font-size:14px;color:var(--ink2);flex:none}.nx .sx .ovxb .bk:has(input:checked){color:var(--ink)}.nx .sx .ovxb .bk:hover{background:#ffffff0c}.nx .sx .ovxb .bk button{order:3;width:28px;height:28px;border-radius:9px;transform:rotate(90deg);font-size:11px;padding:0;color:var(--ink3)}.nx .sx .ovxb .bk button:hover{color:var(--ink);background:#ffffff17}.nx .sx .ovxb .bk button:first-of-type{margin-left:auto}
.nx .sx input[type=checkbox]:not(.sw input):not(.chips input){-webkit-appearance:none;appearance:none;width:20px;height:20px;flex:none;margin:0;border-radius:7px;border:1.5px solid #ffffff3d;background:#ffffff0a;display:inline-grid;place-items:center;cursor:pointer}.nx .sx input[type=checkbox]:not(.sw input):not(.chips input):checked{background:linear-gradient(135deg,var(--accent),var(--accent-l));border-color:transparent}.nx .sx input[type=checkbox]:not(.sw input):not(.chips input):checked::after{content:"";width:9px;height:5px;border:solid var(--on,#fff);border-width:0 0 2px 2px;transform:translateY(-1px) rotate(-45deg)}
.nx .sx .sx-pg>.chk{display:flex;align-items:center;gap:12px;min-height:42px;margin:0;font-size:14px}.nx .sx .srow{background:none;border:0;border-radius:0;padding:12px 0;margin:0;border-top:1px solid #ffffff0d}.nx .sx .srow b{font-size:14px;font-weight:600}.nx .sx .srow small{font-size:12.5px;line-height:1.45}.nx .sx h4+.srow{border-top:0}
@media (max-width:1050px){.sx-g{grid-template-columns:1fr}.sx-b{flex:none}.nx .sx .volrow{flex-wrap:wrap}}
/* ---- home */
.nx .h2{padding:0 46px 0 52px;max-width:1560px;margin:0 auto}.nx .h2-top,.nx .h2-strip{display:none}
.nxh{padding:14px 0 26px}.nxh h2{margin:0;font-size:35px;font-weight:300;letter-spacing:-.3px;line-height:1.2}.nxh h2 b{font-weight:700}.nxh h2 i{font-style:normal;font-weight:700;color:var(--accent)}
.nxh>div{display:flex;align-items:center;flex-wrap:wrap;gap:6px 15px;margin-top:9px;font-size:16.5px;color:var(--ink2)}.nxh>div b{color:var(--ink)}.nxh .si{width:20px;height:20px;margin-right:-7px;color:var(--accent-l)}.nxh u{width:1px;height:19px;background:#ffffff30}.nxh em{font-style:normal;font-size:14px;color:#4ade80}.nxh em.dn{color:#ff8097}
.nx .h2-grid.hl2{gap:20px}.nx .h2-row{gap:28px}.nx .hc{background:var(--gl);border:1px solid var(--edge);border-radius:24px;padding:20px 26px;backdrop-filter:none;box-shadow:inset 0 1px 0 #ffffff12,0 24px 50px -30px #000}
.nx .hc h4{font-size:18.5px;font-weight:700}.nx .hc h4 .si{filter:none}.nx .hc h4 .lk{font-size:14px;font-weight:600}
.nx .hc.nxl{background:none;border-color:transparent;box-shadow:none;padding:8px 0 0}body.nx.hl-edit .hc.nxl{padding:8px 14px 14px}
.nxl-g{display:grid;grid-template-columns:minmax(150px,31%) minmax(0,1fr);gap:32px;align-items:start}.nxl .art{aspect-ratio:1;border-radius:22px;background:linear-gradient(140deg,color-mix(in srgb,var(--accent) 38%,#1b1b21),#1b1b21) center/cover;border:1px solid color-mix(in srgb,var(--accent) 45%,transparent);box-shadow:0 26px 60px -24px #000,0 0 50px -18px var(--accent);display:grid;place-items:center;font-size:54px;color:#ffffff40}
.nxl .d{min-width:0}.nxl .tt{font-size:clamp(24px,2.45vw,40px);font-weight:700;letter-spacing:-.8px;line-height:1.16;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.nxl .aa{font-size:16px;color:var(--ink2);margin:3px 0 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nxl .tg2{display:flex;flex-wrap:wrap;gap:8px}.nxl .tg2 span{height:30px;border-radius:15px;padding:0 13px;display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:600;background:#ffffff12;border:1px solid #ffffff22}.nxl .tg2 .a{background:color-mix(in srgb,var(--accent) 28%,transparent);border-color:color-mix(in srgb,var(--accent) 60%,transparent)}.nxl .tg2 .si{width:14px;height:14px;fill:currentColor}
.nxl canvas{display:block;width:100%;height:92px;margin:14px 0 4px}.nx .nx-go .nxl canvas,.nx .nx-go .nxr canvas{animation:nxWipe 1.1s .25s var(--ease) backwards}@keyframes nxWipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
.nxl .kx{display:flex;align-items:center;padding:4px 0 12px;border-bottom:1px solid #ffffff1c}.nxl .kx .g{flex:none;min-width:84px;padding-right:18px;font-size:58px;font-weight:800;font-style:italic;line-height:1}.nxl .kx>div:not(.g){flex:1;border-left:1px solid #ffffff22;text-align:center;min-width:0}.nxl .kx b{display:block;font-size:22px;font-variant-numeric:tabular-nums;white-space:nowrap}.nxl .kx small{color:var(--ink2);font-size:13px}
.nxl .mx{display:flex;flex-wrap:wrap;gap:4px 15px;font-size:14.5px;color:var(--ink2);padding-top:11px}.nxl .mx b{color:var(--ink)}.nxl .mx button{margin-left:auto;background:none;border:0;padding:0;color:var(--accent-l);font-weight:600;font-size:14.5px}.nxl .mx button:hover{color:var(--accent)}
.nxl .ax{display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:14px;margin-top:26px}.nxl .ax button{height:52px;min-width:0;border-radius:26px;font-size:16.5px;font-weight:650;display:flex;align-items:center;justify-content:center;gap:10px;border:1px solid var(--edge);background:var(--gl);color:var(--ink);white-space:nowrap;transition:transform .25s var(--ease),filter .2s,background .2s}.nxl .ax button:hover{transform:translateY(-2px);background:color-mix(in srgb,var(--panel) 75%,transparent)}.nxl .ax .si{width:20px;height:20px}
.nxl .ax .p{background:linear-gradient(100deg,var(--accent),var(--accent-l));border-color:var(--accent-l);color:var(--on,#fff);box-shadow:0 14px 34px -14px var(--accent),inset 0 1px 0 #ffffff55}.nxl .ax .p:hover{background:linear-gradient(100deg,var(--accent),var(--accent-l));filter:brightness(1.07)}.nxl .ax .p .si{fill:currentColor}
.nxr .rs{display:block!important;margin:0 0 12px}.nx .nxr .rs button{display:grid;grid-template-columns:76px minmax(0,1fr) auto 42px;gap:14px;align-items:center;width:calc(100% + 20px);margin:0 -10px;padding:6px 10px;background:none;border:0;border-radius:14px;text-align:left;color:var(--ink)}.nx .nxr .rs button:hover{background:#ffffff0f;transform:none}
.nxr .rs .m{height:44px;border-radius:10px;background:#ffffff12 center/cover}.nxr .rs b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nxr .rs small{display:block;color:var(--ink2);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nxr .rs span{min-width:0}.nxr .rs .q{text-align:right}.nxr .rs .g{font-size:31px;font-weight:800;font-style:italic;text-align:center;line-height:1}
.nxr section{border-top:1px solid #ffffff1c;padding-top:12px}.nxr section h4{margin:0}.nxr .ss{display:flex;margin:8px 0 12px}.nxr .ss div{flex:1;border-left:1px solid #ffffff20;padding-left:15px;min-width:0}.nxr .ss div:first-child{border:0;padding-left:0}.nxr .ss b{font-size:18.5px;display:block;white-space:nowrap}.nxr .ss small{font-size:12.5px;color:var(--ink2);white-space:nowrap}.nxr canvas{display:block;width:100%;height:86px;margin-top:8px}
@media (max-height:880px){.nxr .rs button:nth-child(4){display:none!important}}
@media (max-width:1330px){.nxl .ax button{font-size:14.5px;gap:7px;height:48px}.nxl-g{gap:24px}.nx .h2-row{gap:22px}.nxl .kx .g{min-width:62px;font-size:46px;padding-right:12px}.nxl .kx b{font-size:18.5px}.nx .hc{padding:18px 20px}}
/* status, import by drag and drop */
#nxT .nr>em.off{background:#8b8794;box-shadow:none}#nxM .status{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px 10px;margin:0 0 6px;border-bottom:1px solid var(--nxl);background:none}
.nx #drop{display:none}.nx #drop.over{display:grid;place-items:center;position:fixed;inset:18px;z-index:70;margin:0;border:2px dashed var(--accent);border-radius:30px;background:color-mix(in srgb,var(--panel-solid) 82%,transparent);font-size:20px;font-weight:600;color:var(--ink)}
@media (max-width:1250px){.nxl .ax{grid-template-columns:1fr 1fr}.nxl .ax .p{grid-column:1/-1}}
`;

/* studio + overlay: same page plan. Existing controls are moved, not rebuilt, so every handler stays. */
const mk = (c, h = "") => { const d = document.createElement("div"); d.className = c; d.innerHTML = h; return d; };
const fills = r => (r || document).querySelectorAll(".sx input[type=range]").forEach(i => i.style.setProperty("--v", (i.value - i.min) / ((i.max || 100) - i.min) * 100 + "%"));
const tabs = (root, names, set) => { const t = mk("sx-t", names.map((n, i) => `<button data-i="${i}">${n}</button>`).join("")); const go = i => { t.querySelectorAll("button").forEach((b, j) => b.classList.toggle("on", j === i)); set(i); }; t.onclick = e => { const b = e.target.closest("button"); if(b) go(+b.dataset.i); }; go(0); return t; };
let stTab = 0;
function studio(){
  const S = $("#view .studio"); if(!S) return;
  if(!S.classList.contains("sx")){
    S.classList.add("sx"); const hd = S.querySelector(".st-hd"), pv = S.querySelector(".st-prevwrap"), side = $("#stSide"), q = $("#stQ"), rc = $("#rcard");
    const h = mk("sx-h"), g = mk("sx-g"), l = mk("sx-l"), r = mk("sx-r"), b = mk("sx-b"), f = mk("sx-f", `<div class="nfo"></div>`);
    const keep = stTab, t = tabs(S, ["Video", "Look", "HUD", "Advanced"], i => { stTab = i; S.dataset.tab = i; b.scrollTop = 0; if(i === 3 && !VW.dzOpen){ const a = $("#dzAllH"); if(a) a.click(); } });
    h.append(hd, q); l.append(pv); b.append(side); f.append($("#sPrev"), $("#sGo")); r.append(t, b, f); g.append(l, r); S.querySelectorAll(".st-step,.st-bar").forEach(x => x.remove()); S.append(h, g);
    const noEmo = e => { if(e) e.textContent = e.textContent.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").trim(); }; noEmo($("#sGo")); noEmo($("#hudT")); $("#sPrev").removeAttribute("style"); $("#sPrev").title = T("stPrevHint"); if(keep) t.children[keep].click();
    if(rc){ const m = hd.querySelector(".meta"), box = rc.querySelector(".th-head>div"), mm = mk("sx-m", m ? m.innerHTML : ""); box.prepend(mm); box.style.minWidth = 0;
      const bar = mk("sx-bar"), sc = $("#scrub"), pl = $("#vPlay"), tm = document.createElement("span"); tm.id = "scT"; sc.before(bar); bar.append(pl, sc, tm);
      const s = () => pl.classList.toggle("pl", !!VW.playing); new MutationObserver(s).observe(pl, { childList: true, characterData: true, subtree: true }); s(); requestAnimationFrame(() => { VW.redraw && VW.redraw(); dispatchEvent(new Event("resize")); }); }
  }
  const o = studioOpt(), P = RST && RST.presets || {}; S.querySelectorAll(".pre:not([data-nx])").forEach(b => { b.dataset.nx = 1; const p = P[b.dataset.p]; b.insertAdjacentHTML("beforeend", `<small>${p ? `${p.w}×${p.h}${p.mb >= 8 ? " · motion blur" : p.mb ? " · light blur" : ""}` : b.dataset.p === "custom" ? "Your own values" : ""}</small>`); });
  const n = S.querySelector(".nfo"), v = `<b>${o.w}×${o.h} · ${o.fps} FPS</b>${o.hud ? "With your HUD" : "Without HUD"}`; if(n && n._v !== v){ n._v = v; n.innerHTML = v; }
  fills(S);
}
function overlay(){
  const P = $("#ovlPage"), X = P && P.querySelector(".ovx"); if(!X || P.classList.contains("sx") || !P.querySelector(".ovxpv") || !$("#ovx_preset").options.length) return;
  P.classList.add("sx", "sx-ov"); const sec = X.closest(".ssec"), hd = P.querySelector(".ovlhd"), pv = P.querySelector(".ovxpv"), F = id => $("#ovx_" + id).closest(".ovxf,.chk,.srow");
  const h = mk("sx-h"), g = mk("sx-g"), l = mk("sx-l"), r = mk("sx-r"), b = mk("sx-b"), f = mk("sx-f"), live = $("#ovlLive").closest("label"), rat = $("#ovlRatio");
  h.append(hd.querySelector("div"));
  const ph = mk("sx-ph", "<b>Preview</b>"), sg = mk("sx-seg", [...rat.options].map((o, i) => `<button data-v="${o.value}" class="${i ? "" : "on"}">${o.text}</button>`).join(""));
  sg.onclick = e => { const x = e.target.closest("button"); if(!x) return; sg.querySelectorAll("button").forEach(y => y.classList.toggle("on", y === x)); rat.value = x.dataset.v; rat.dispatchEvent(new Event("change")); const [a, c] = x.dataset.v.split("/"); pv.style.setProperty("--ar", a / c); };
  live.style.cssText = "display:flex;align-items:center;gap:9px;margin:0"; ph.append(live, sg);
  const pr = mk("sx-pr", Object.entries(OVX_PRE).map(([k, v]) => `<button data-k="${k}" title="${v.n}"><i style="--c:${v.ac || OVX_DEF.ac};--x:${v.tx || OVX_DEF.tx};background:${v.bg || OVX_DEF.bg};border-radius:${Math.min(8, (v.rad ?? 10) / 2)}px"></i><span>${v.n.replace(/^. · /, "").replace(/^Frosted g/, "G").replace(/ table$/, "")}</span></button>`).join(""));
  const sel = $("#ovx_preset"); pr.onclick = e => { const x = e.target.closest("button"); if(x){ sel.value = x.dataset.k; sel.dispatchEvent(new Event("input", { bubbles: true })); } };
  l.append(ph, pv, pr);
  const H = t => { const x = document.createElement("h4"); x.textContent = t; return x; }, pg = (...n) => { const d = mk("sx-pg"); d.append(...n); return d; };
  $("#ovx_ac").closest(".ovxf").firstElementChild.textContent = "Colours"; const bl = $("#ovxBlocks").closest(".ovxf"); bl.classList.add("sx-bl"); const W = [...X.querySelectorAll(".srow")];
  const pages = [pg(H("Style"), F("sty"), F("ff"), F("tt"), $("#ovx_ac").closest(".ovxf"), H("Size & shape"), F("op"), F("sz"), F("wd"), F("rad"), F("bw"), F("hdr"), F("glass")),
    pg(H("Blocks"), bl, H("Numbers"), F("cmp"), F("cs"), F("np"), F("lay"), F("hide_unplayed")), pg(H("Position"), F("pos"), $("#ovxCust"), F("anim"), F("only_select"), H("Where it shows"), ...W)];
  b.append(...pages); const bk = P.querySelector(".ovlhd"); f.append(mk("nfo"), $("#ovxExport"), $("#ovxImport"), $("#ovxReset"), $("#ovlSave")); f.firstChild.append($("#ovlDirty"));
  r.append(tabs(P, ["Design", "Content", "Placement"], i => { pages.forEach((p, j) => p.classList.toggle("on", i === j)); b.scrollTop = 0; }), b, f); g.append(l, r);
  sel.style.display = "none"; P.append(h); X.remove(); sec.prepend(sel, g); rat.style.display = "none"; sec.append(rat); P.append(sec); hd.remove();
  const U = { op: "%", sz: "%", wd: "px", rad: "px", bw: "px", np: "" }; Object.keys(U).forEach(k => F(k).append(document.createElement("em")));
  const sync = () => { Object.entries(U).forEach(([k, u]) => { F(k).querySelector("em").textContent = $("#ovx_" + k).value + (u && " " + u); }); pr.querySelectorAll("button").forEach(x => x.classList.toggle("on", x.dataset.k === OVX.preset)); fills(P); };
  const os = ovxSync; window.ovxSync = function(){ const x = os.apply(this, arguments); sync(); return x; }; P.addEventListener("input", () => setTimeout(sync)); sync();
}
/* ---- home: the first two cards are drawn bigger; they stay normal cards, so Customize works with them */
let DET = null, detFor = null;
const gc = g => shGradeCol(shGL(g)), mmss = x => `${Math.floor(x / 60000)}:${String(Math.floor(x / 1000) % 60).padStart(2, "0")}`, nf = x => Math.round(x).toLocaleString("en-US");
const pic = p => p.has_bg ? `background-image:url('/api/bg/${p.id}')` : "";
function sessionOf(P){ const S = P.slice(0, 1); for(const p of P.slice(1)){ if(S[S.length - 1].added - p.added > 5400) break; S.push(p); } return S; }
function homePre(){
  const R = document.querySelector("#view .h2"); if(!R || R.querySelector(".nxh")) return;
  const P = APL(), last = P[0], me = homeMe(), pm = PR.mini && PR.mini.known ? PR.mini : null, nw = pm && pm.now || {}, sp = (pm && pm.spark || []).filter(x => x.rank), dr = sp.length > 1 && nw.rank ? sp[0].rank - nw.rank : 0;
  const hd = [nw.rank ? `${shI("user")}<span>Global <b>#${nf(nw.rank)}</b></span>${dr ? `<em class="${dr < 0 ? "dn" : ""}" title="since the start of your rank curve">${dr > 0 ? "↑" : "↓"} ${nf(Math.abs(dr))}</em>` : ""}` : "", nw.pp ? `${shI("chart")}<b>${nf(nw.pp)} pp</b>` : "", nw.acc ? `${shI("target")}<b>${nw.acc.toFixed(2)}% acc</b>` : ""].filter(Boolean).join("<u></u>") || (P.length ? `${shI("trophy")}<b>${nf(P.length)}</b> scores analysed` : "Play a map in osu! – it shows up here by itself.");
  R.insertAdjacentHTML("afterbegin", `<div class="nxh"><h2>${me ? `Welcome back, <b>${esc(pm && pm.name || me)}</b><i>!</i>` : "Welcome to <b>osu!review</b>"}</h2><div>${hd}</div></div>`);
  if(!last) return;
  const A = R.querySelector('[data-hk="latest"]'), B = R.querySelector('[data-hk="recent"]'), g = shGrade(last);
  if(A){ A.classList.add("nxl");
    A.innerHTML = `<h4>${shI("play")}Latest play<small>${ago(last.added)}</small></h4><div class="nxl-g"><div class="art" style="${pic(last)}">${last.has_bg ? "" : "♪"}</div><div class="d"><div class="tt">${esc(last.title || "?")}</div><div class="aa">${last.artist ? esc(last.artist) + " · " : ""}[${esc(last.version || "?")}]</div>
      <div class="tg2">${last.stars ? `<span class="a">${shI("star")}${last.stars.toFixed(2)}</span>` : ""}<span>${esc((last.mods || []).join("")) || "NM"}</span><span>${last.lazer ? "lazer" : "stable"}</span><span id="nxLen" hidden></span>${last.passed === false ? "<span>Failed</span>" : ""}</div>
      <canvas id="nxDens" title="How dense the map is over time · red = your misses"></canvas>
      <div class="kx"><div class="g" style="color:${gc(g)};text-shadow:0 0 26px ${gc(g)}88">${shGL(g)}</div><div><b>${last.acc.toFixed(2)}%</b><small>Accuracy</small></div><div><b>${last.pp != null ? Math.round(last.pp) + " pp" : "–"}</b><small>Performance</small></div><div><b>${last.combo || 0}x</b><small>Combo</small></div></div>
      <div class="mx"><span><b>${last.miss}</b> miss${last.miss === 1 ? "" : "es"}</span>${last.ur != null ? `<span><b>${last.ur.toFixed(1)}</b> UR</span>` : ""}<button id="nxFirst" hidden></button></div></div></div>
      <div class="ax"><button class="p" data-open="${last.id}">${shI("play")}Review replay</button><button data-nx="render">${shI("studio")}Render as video</button><button data-nx="osu">${shI("cube")}Watch in osu!</button></div>`; }
  if(B){ B.classList.add("nxr"); const S = sessionOf(P), best = Math.max(0, ...S.map(p => p.pp || 0)), today = new Date(last.added * 1000).toDateString() === new Date().toDateString(), min = Math.max(1, Math.round((S[0].added - S[S.length - 1].added) / 60));
    B.innerHTML = `<h4>${shI("clock")}Recent scores<button class="lk" data-goto="list">View all ${shI("chev")}</button></h4>${P.length > 1 ? `<div class="rs">${P.slice(1, 5).map(p => { const q = shGrade(p); return `<button data-id="${p.id}"><span class="im m" style="${pic(p)}"></span><span><b>${esc(p.title || "?")}</b><small>[${esc(p.version || "?")}] · ${ago(p.added)}</small></span><span class="q"><b>${p.acc.toFixed(2)}%</b><small>${p.pp ? Math.round(p.pp) + " pp" : p.miss + "✕"}</small></span><span class="g" style="color:${gc(q)}">${shGL(q)}</span></button>`; }).join("")}</div>` : '<div class="ypnone">Your next scores show up here.</div>'}
      <section><h4>${shI("pulse")}${today ? "Today's session" : "Last session"}<button class="lk" data-goto="session">Session review ${shI("chev")}</button></h4><div class="ss"><div><b>${S.length}</b><small>Plays</small></div><div><b>${(S.reduce((a, p) => a + p.acc, 0) / S.length).toFixed(2)}%</b><small>Avg. accuracy</small></div><div><b>${best ? Math.round(best) + " pp" : "–"}</b><small>Best pp</small></div>${S.length > 1 ? `<div><b>${min} min</b><small>Played</small></div>` : ""}</div></section>
      ${P.filter(p => p.passed !== false).length > 2 ? `<section><h4>${shI("progress")}Accuracy trend<small>last ${Math.min(14, P.filter(p => p.passed !== false).length)} plays</small></h4><canvas id="nxTrend"></canvas></section>` : ""}`; }
}
function homePost(){
  const last = APL()[0]; if(!last) return;
  document.querySelectorAll("#view [data-nx]").forEach(b => b.onclick = () => { if(b.dataset.nx === "osu") return api(`/api/open/${last.id}/osu`, { method: "POST" }).catch(() => toast("Couldn't open osu!")); showViewQuiet("studio"); select(last.id); });
  trend(); if(detFor === last.id){ detail(); return; }
  detFor = last.id; DET = null; api("/api/play/" + last.id).then(d => { if(detFor !== last.id) return; const O = d.analysis && d.analysis.objects || [], len = O.length ? O[O.length - 1].t : 0; if(O.length < 5 || !len) return;
    const N = 120, v = Array(N).fill(0); O.forEach(o => v[Math.max(0, Math.min(N - 1, Math.floor(o.t / len * N)))] += 1 + (o.jd || 0) / 180); const s = v.map((x, i) => ((v[i - 1] ?? x) + 2 * x + (v[i + 1] ?? x)) / 4), hi = Math.max(...s);
    DET = { bars: s.map(x => x / hi), miss: O.filter(o => o.res === "miss").map(o => o.t / len), first: (O.find(o => o.res === "miss") || {}).t, len: d.beatmap && d.beatmap.length || len }; detail(); }).catch(() => {});
}
function detail(){
  const l = $("#nxLen"), f = $("#nxFirst"), last = APL()[0]; if(!DET) return;
  if(l){ l.textContent = mmss(DET.len); l.hidden = false; } if(f && DET.first != null){ f.textContent = `First miss at ${mmss(DET.first)} ↗`; f.hidden = false; f.onclick = async () => { showViewQuiet("scores"); await select(last.id); if(VW.seek) VW.seek(Math.max(0, DET.first - 1500)); }; }
  density();
}
const cvs = (id, fn) => { const c = document.getElementById(id); if(!c || !c.clientWidth) return null; autoSize(c, fn); const d = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight; c.width = W * d; c.height = H * d; const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); return [g, W, H]; };
function density(){ const c = cvs("nxDens", density); if(!c || !DET) return; const [g, W, H] = c, l = UI.acl || UI.ac, M = Math.min(DET.bars.length, Math.floor(W / 4.6)), st = W / M, mid = (H - 16) / 2;
  for(let i = 0; i < M; i++){ const b = DET.bars[Math.floor(i / M * DET.bars.length)], h = Math.max(2, (.05 + .95 * b ** 1.4) * (H - 20)), q = g.createLinearGradient(0, mid - h / 2, 0, mid + h / 2); q.addColorStop(0, l); q.addColorStop(1, UI.ac); g.fillStyle = q; g.beginPath(); g.roundRect(i * st, mid - h / 2, Math.max(2, st * .58), h, 1.5); g.fill(); }
  g.fillStyle = "#ffffff2e"; g.beginPath(); g.roundRect(0, H - 8, W, 3, 1.5); g.fill(); g.fillStyle = "#ff4d6d"; DET.miss.forEach(m => g.fillRect(Math.min(W - 2, m * W), H - 13, 2, 13)); }
function trend(){ const c = cvs("nxTrend", trend); if(!c) return; const [g, W, H] = c, L = APL().filter(p => p.passed !== false).slice(0, 14).reverse().map(p => p.acc); if(L.length < 3) return;
  const hi = 100; let lo = Math.floor(Math.min(...L)); if(hi - lo < 3) lo = hi - 3; while((hi - lo) % 3) lo--; const X = i => 44 + i / (L.length - 1) * (W - 52), Y = v => H - 10 - (v - lo) / (hi - lo) * (H - 20);
  g.font = "12px " + getComputedStyle(document.body).fontFamily; g.fillStyle = "#ffffff99"; g.strokeStyle = "#ffffff1c"; g.setLineDash([3, 4]); for(let i = 0; i <= 3; i++){ const v = lo + (hi - lo) * i / 3; g.fillText(v.toFixed(0) + "%", 0, Y(v) + 4); g.beginPath(); g.moveTo(44, Y(v)); g.lineTo(W, Y(v)); g.stroke(); } g.setLineDash([]);
  const path = () => { g.beginPath(); L.forEach((v, i) => i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v))); }; path(); g.lineTo(X(L.length - 1), H - 8); g.lineTo(44, H - 8); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, UI.ac + "80"); q.addColorStop(1, UI.ac + "00"); g.fillStyle = q; g.fill(); path(); g.strokeStyle = UI.ac; g.lineWidth = 2.5; g.lineJoin = "round"; g.stroke();
  L.forEach((v, i) => { g.beginPath(); g.arc(X(i), Y(v), 3.6, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2; g.stroke(); }); }
const NAV = [["home","Home"],["list","Scores"],["session","Sessions"],["progress","Progress"],["scores","Analysis"],["studio","Studio"],["tablet","Tablet"],["keyboard","Keyboard"],["suggest","Suggest"],["overlay","Overlay"],["profile","Profile"],["gear","Settings"]];
function build(){
  if(document.getElementById("nxD")) return;
  SH_IC.folder = SH_IC.folder || '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v7.300a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>';
  const me = homeMe() || "Player", $1 = q => document.querySelector(q);
  document.body.insertAdjacentHTML("beforeend", `<header id="nxT"><button class="nb"><i>!</i><span>osu!<span>review</span></span></button>
    <div class="nm"><button class="np ns">${shI("search")}<span>Search for maps, plays or commands…</span><kbd>Ctrl K</kbd></button><button class="np nc">${shI("folder")}<span>Open replay</span></button></div>
    <button class="nr"><em></em><i></i><span></span></button></header>
    <div id="nxM"><button data-k="profile">${shI("profile")}Profile</button><button data-k="keys">${shI("keys")}Key check<kbd>Ctrl J</kbd></button><button data-k="theme">${shI("moon")}Design</button><button data-k="quit">${shI("power")}Quit</button></div>
    <nav id="nxD"><span class="ind"></span>${NAV.map(([k, l]) => `<button data-k="${k}">${shI(k)}${l}</button>`).join("")}</nav>`);
  $1("#nxT .nr>i").textContent = me[0].toUpperCase(); $1("#nxT .nr>span").textContent = me;
  const menu = $1("#nxM"), go = k => k === "gear" ? $("#btnSettings").click() : showView(k);
  $1("#nxD").onclick = e => { const b = e.target.closest("button"); if(b) go(b.dataset.k); };
  $1("#nxT .nb").onclick = () => showView("home"); $1("#nxT .ns").onclick = openCmd; $1("#nxT .nc").onclick = () => VIEW === "home" ? $("#h2edit").click() : shQuick("open");
  $1("#nxT .nr").onclick = e => { e.stopPropagation(); menu.classList.toggle("open"); }; document.addEventListener("click", () => menu.classList.remove("open"));
  menu.onclick = e => { const k = (e.target.closest("button") || {dataset:{}}).dataset.k; if(k === "profile") showView(k); else if(k === "keys") shQuick(k); else if(k === "theme") openThemer(); else if(k === "quit") $("#btnQuit").click(); };
  const mark = () => { const set = $("#modal").classList.contains("open"), k = set ? "gear" : VIEW === "maphist" ? "scores" : VIEW, ind = $1("#nxD .ind"), c = $1("#nxT .nc");
    document.querySelectorAll("#nxD button").forEach(b => { const on = b.dataset.k === k; b.classList.toggle("on", on); if(on){ ind.style.width = b.offsetWidth + "px"; ind.style.transform = `translateX(${b.offsetLeft}px)`; } });
    const h = VIEW === "home"; c.innerHTML = h ? shI("grid") + "<span>Customize</span>" : shI("folder") + "<span>Open replay</span>"; };
  /* bold last word in plain headings, like "Welcome back, name!" */
  const heads = () => document.querySelectorAll(".pgh,.sp2 .hd h2").forEach(h => { if(h.dataset.nx) return; h.dataset.nx = 1; const t = [...h.childNodes].filter(n => n.nodeType === 3 && n.data.trim()).pop(); if(!t) return; const w = t.data.trim().split(" "), b = document.createElement("b"); b.textContent = w.pop(); t.data = w.length ? w.join(" ") + "\u00a0" : ""; t.after(b); });
  const hb = shHomeBind; window.shHomeBind = function(){ homePre(); hb.apply(this, arguments); homePost(); };
  /* what the sidebar showed: connections and the drop area for replays */
  menu.prepend($("#status")); document.body.append($("#drop"));
  const ls = loadStatus; window.loadStatus = async function(){ const s = await ls.apply(this, arguments); live(s); return s; }; const live = s => { const c = s.cfg, p = s.paths, on = (p.stable && c.watch_stable) || (p.lazer && c.watch_lazer), d = $1("#nxT .nr>em"); d.classList.toggle("off", !on); d.title = on ? "Watching osu!" : "osu! folder not found"; }; window.loadStatus().catch(() => {});
  let goT = 0; const enter = () => { const m = $1("#main"); m.classList.remove("nx-go"); void m.offsetWidth; m.classList.add("nx-go"); clearTimeout(goT); goT = setTimeout(() => m.classList.remove("nx-go"), 1700); };
  const sv = showView; window.showView = function(v){ const m = $1("#main"); if(v !== VIEW) m.scrollTop = 0; enter(); const r = sv.apply(this, arguments); mark(); return r; };
  new MutationObserver(mark).observe($("#nav"), { subtree: true, attributes: true, attributeFilter: ["class"] }); new MutationObserver(mark).observe($("#modal"), { attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", () => { if(VIEW === "home"){ density(); trend(); } });      // also fired after a colour change
  const all = () => { heads(); studio(); overlay(); }; new MutationObserver(all).observe($("#main"), { childList: true, subtree: true }); document.addEventListener("input", () => fills()); all(); mark(); addEventListener("resize", mark);
}
if(window.UI_NOVA){ const s = document.createElement("style"); s.textContent = css; document.head.append(s); }
window.novaBuild = build;
})();
