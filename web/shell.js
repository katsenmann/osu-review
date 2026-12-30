/* osu!review – new shell (v2 design): sidebar, home, scores page, shared glass look.
   Loaded before the main script; the main script calls these helpers at runtime. */
"use strict";

const SH = { page: 1, per: 25, f: { q: "", mods: "any", stars: 0, date: "all", player: "", fc: false, src: "all" }, sort: "date", grid: false };

const SH_IC = {
  home: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z"/>',
  list: '<path d="M7 4h10v3a5 5 0 0 1-10 0z"/><path d="M7 5H4.5v1.2A3.3 3.3 0 0 0 7.6 9.5M17 5h2.5v1.2a3.3 3.3 0 0 1-3.1 3.3"/><path d="M12 12v4M8.5 20h7l-.8-4h-5.4z"/>',
  scores: '<path d="M3 12h3.5l2-5 3.5 10 2.5-7 1.5 2H21"/>',
  studio: '<path d="M7 5.5v13l11-6.5z"/>',
  tablet: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><rect x="7.5" y="8.5" width="9" height="6" rx="1" stroke-dasharray="2 1.6"/>',
  overlay: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/><rect x="13" y="7" width="5.5" height="7" rx="1"/>',
  profile: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20c.8-3.8 3.6-5.6 7.2-5.6s6.4 1.8 7.2 5.6"/>',
  open: '<path d="M7 5.5v13l11-6.5z"/>',
  latest: '<path d="M5 19V11M10 19V6M15 19v-9M20 19v-5"/>',
  suggest: '<path d="M12 3l1.8 4.6L18.5 9.5l-4.7 1.9L12 16l-1.8-4.6L5.5 9.5l4.7-1.9z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  keyboard: '<rect x="2.5" y="6.5" width="19" height="11" rx="2.5"/><path d="M6 10h1.5M9.5 10h1.5M13 10h1.5M16.5 10h1.5M6 13.5h1.5M9.5 13.5h5M16.5 13.5h1.5"/>',
  keys: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M6.5 9.5h1M10 9.5h1M13.5 9.5h1M17 9.5h.5M6.5 12.5h1M10 12.5h4M17 12.5h.5M8 15h8"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M10.3 3.5h3.4l.5 2.4 1.9 1.1 2.3-.8 1.7 2.9-1.8 1.6v2.2l1.8 1.6-1.7 2.9-2.3-.8-1.9 1.1-.5 2.4h-3.4l-.5-2.4-1.9-1.1-2.3.8-1.7-2.9 1.8-1.6v-2.2L3.9 9.1l1.7-2.9 2.3.8 1.9-1.1z"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  power: '<path d="M12 3v8"/><path d="M7 6.3a7.5 7.5 0 1 0 10 0"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  rows: '<path d="M5 6h14M5 12h14M5 18h14"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.7"/><path d="M4 4v4.7h4.7"/>',
  chart: '<path d="M5 19V12M10 19V7M15 19v-9M20 19V4"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20c.8-3.8 3.6-5.6 7.2-5.6s6.4 1.8 7.2 5.6"/>',
  cube: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  session: '<path d="M3.5 17.5l4-6 3.5 3 4.5-8 5 6"/><path d="M3.5 20.5h17"/>',
  progress: '<path d="M3.5 20.5h17"/><path d="M5 16.5 9.5 12l3.5 2.5 6.5-8"/><path d="M15.5 6.5h4v4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pulse: '<path d="M3 12h3.5l2-5 3.5 10 2.5-7 1.5 2H21"/>',
  bolt: '<path d="M13 3 5 13.5h6L10 21l8-11h-6z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  trophy: '<path d="M7 4h10v3a5 5 0 0 1-10 0z"/><path d="M7 5H4.5v1.2A3.3 3.3 0 0 0 7.6 9.5M17 5h2.5v1.2a3.3 3.3 0 0 1-3.1 3.3"/><path d="M12 12v4M8.5 20h7l-.8-4h-5.4z"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>',
  play: '<path d="M7 5.5v13l11-6.5z"/>',
  bulb: '<path d="M9 17h6M10 20.5h4M12 3.5a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3.5z"/>',
};
const shI = (k, cls = "") => `<svg class="si ${cls}" viewBox="0 0 24 24" aria-hidden="true">${SH_IC[k] || ""}</svg>`;

/* grade like osu!stable, from the hit counts we keep per play */
function shGrade(p){
  if(!p) return "?";
  if(p.passed === false) return "F";
  const a = (p.acc || 0) / 100, b = p.n100 || 0, c = p.n50 || 0, m = p.miss || 0;
  let n300 = a >= 1 ? null : (300 * a * (b + c + m) - 100 * b - 50 * c) / (300 - 300 * a);
  if(a >= 1) return (p.mods || []).some(x => x === "HD" || x === "FL") ? "XH" : "X";
  n300 = Math.max(0, Math.round(n300 || 0));
  const N = n300 + b + c + m || 1, r300 = n300 / N, r50 = c / N, hid = (p.mods || []).some(x => x === "HD" || x === "FL");
  if(r300 > .9 && r50 <= .01 && !m) return hid ? "SH" : "S";
  if((r300 > .8 && !m) || r300 > .9) return "A";
  if((r300 > .7 && !m) || r300 > .8) return "B";
  if(r300 > .6) return "C";
  return "D";
}
function shGradeN(r){
  if(!r) return "?"; if(r.passed === false) return "F";
  const a = r.n300 || 0, b = r.n100 || 0, c = r.n50 || 0, m = r.nmiss || 0, N = a + b + c + m || 1, hid = (r.mods_str || []).some(x => x === "HD" || x === "FL");
  if(a === N) return hid ? "XH" : "X";
  if(a / N > .9 && c / N <= .01 && !m) return hid ? "SH" : "S";
  if((a / N > .8 && !m) || a / N > .9) return "A";
  if((a / N > .7 && !m) || a / N > .8) return "B";
  return a / N > .6 ? "C" : "D";
}
/* icon in front of every card title on the analysis page */
const SH_CARDIC = [[/timeline/i, "pulse"], [/^replay/i, "play"], [/miss|slider break/i, "target"], [/tablet/i, "tablet"], [/aim|where you clicked/i, "target"], [/key check/i, "keys"],
  [/learn|takeaway/i, "bulb"], [/stream|jump/i, "bolt"], [/hit error|timing|histogram/i, "chart"], [/insight|stat/i, "chart"], [/consisten/i, "pulse"], [/.*/, "cube"]];
function shDecorate(V){
  V.querySelectorAll(".content > .card > h3, .content > .card .mhead > h3, .content > .card .th-head h3, .content .card > div > h3").forEach(h => {
    if(h.querySelector(".si")) return; const t = h.textContent.trim();
    if(/^\p{Extended_Pictographic}/u.test(t)){ h.classList.add("ich"); return; } const k = (SH_CARDIC.find(([re]) => re.test(t)) || [0, "cube"])[1];
    h.insertAdjacentHTML("afterbegin", shI(k, "ch")); h.classList.add("ich"); });
}
const shGL = g => g === "XH" || g === "X" ? "SS" : g === "SH" ? "S" : g;
const shGC = g => ({ X: "gX", XH: "gX", S: "gS", SH: "gS", A: "gA", B: "gB", C: "gC", D: "gD", F: "gF" })[g] || "";

(function shCss(){
  const s = document.createElement("style");
  s.textContent = `
:root{--gl:color-mix(in srgb,var(--panel) 72%,transparent);--gl2:color-mix(in srgb,var(--panel2) 70%,transparent);--edge:color-mix(in srgb,var(--accent) 22%,var(--line))}
.si{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
/* ---------- sidebar */
.app{grid-template-columns:236px 1fr}
.side{background:color-mix(in srgb,var(--side) 82%,transparent);backdrop-filter:blur(18px);border-right:1px solid var(--edge)}
.brand{padding:22px 18px 18px}
.brand .bt{display:flex;flex-direction:column;line-height:1.1}
.brand h1{font-size:21px}.brand small{font-size:11px;color:var(--ink2);margin-top:3px;white-space:nowrap}
.brand .logo{width:42px;height:42px;font-size:19px;flex:none}
.side>.status{display:none}
.side>.cmdbtn{display:none}
#nav{flex-direction:column;background:transparent;border:0;margin:4px 12px 10px;padding:0;gap:6px}
#nav .ind{left:0;right:0;width:auto!important;top:0;bottom:auto;border-radius:12px;background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 30%,transparent),color-mix(in srgb,var(--accent) 10%,transparent));box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--accent) 70%,transparent),0 0 22px color-mix(in srgb,var(--accent) 35%,transparent);transition:transform .32s var(--ease),height .32s var(--ease)}
#nav button{display:flex;align-items:center;gap:13px;flex:none;padding:11px 14px;border-radius:12px;font-size:14.5px;color:var(--ink2);text-align:left;white-space:nowrap}
#nav button:hover{color:var(--ink);background:color-mix(in srgb,var(--accent) 7%,transparent)}
#nav button.on{color:#fff;font-weight:600}
#nav button.on .si{filter:drop-shadow(0 0 6px color-mix(in srgb,var(--accent) 80%,transparent))}
#nav button[data-view=home]{flex:none;font-size:14.5px;padding:11px 14px}
.side .list{border-top:1px solid var(--line);margin-top:4px}
body.nolist .side .list,body.nolist .side .drop{display:none}
.side .sp{flex:1}
.qa{padding:4px 12px 12px}
.qa h5{margin:6px 4px 8px;font-size:12.5px;color:var(--ink2);font-weight:600}
.qa button{display:flex;align-items:center;gap:9px;width:100%;background:var(--gl);border:1px solid var(--line);border-radius:11px;padding:8px 10px;margin-bottom:6px;font-size:12.5px;color:var(--ink);text-align:left;transition:border-color .2s,background .2s,transform .15s}
.qa button:hover{border-color:color-mix(in srgb,var(--accent) 55%,transparent);background:color-mix(in srgb,var(--accent) 10%,var(--gl))}
.qa button:active{transform:scale(.97)}
.qa button .si{width:17px;height:17px;color:var(--accent)}
.qa button span{flex:1}.qa button kbd{font-size:10px;background:transparent;border:0;color:var(--ink3)}
.side-foot{border-top:1px solid var(--line);padding:12px 14px 6px;justify-content:center;gap:8px}
.side-foot .btn{width:38px;height:38px;padding:0;justify-content:center;border-radius:11px;background:transparent;border-color:transparent;font-size:0;color:var(--ink2)}
.side-foot .btn:hover{background:var(--gl);border-color:var(--line);color:var(--ink)}
.side-foot .btn .si{width:21px;height:21px}
.foot{padding:2px 0 12px}
.foot .made{display:none}
/* mini sidebar */
.app.mini{grid-template-columns:72px 1fr}
.app.mini .brand small,.app.mini .qa h5,.app.mini .qa button span,.app.mini .qa button kbd,.app.mini #nav button span{display:none}
.app.mini #nav{margin:4px 0 10px;width:auto;align-items:center}
.app.mini #nav button{width:46px;height:44px;justify-content:center;padding:0}
.app.mini #nav button::before{content:none}
.app.mini #nav .ind{left:13px;right:13px}
.app.mini .qa{padding:4px 0 10px;display:flex;flex-direction:column;align-items:center}
.app.mini .qa button{width:46px;justify-content:center;padding:9px 0}
.app.mini .side-foot #btnSettings::before,.app.mini .side-foot #btnTheme::before,.app.mini .side-foot #btnQuit::before{content:none}
.app.mini .side-foot .btn{width:40px;height:38px}
.app.mini #nav button[data-tip]:hover::after{content:attr(data-tip);position:absolute;left:58px;background:var(--panel-solid,#1b1b21);border:1px solid var(--edge);padding:5px 10px;border-radius:8px;font-size:12.5px;color:var(--ink);white-space:nowrap;z-index:9;pointer-events:none}
/* ---------- shared glass look */
.card,.hw,.ins,.pr-card,.pr-tile,.pr-head,.kc-tile,.stat{background:var(--gl);border-color:var(--edge);backdrop-filter:blur(14px)}
.card{border-radius:18px;box-shadow:0 1px 0 #ffffff08 inset,0 20px 50px -30px #000}
.card h3{font-size:16.5px}
.btn{border-radius:11px}
.btn.primary{background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 70%,var(--accent2)));border:0;box-shadow:0 0 18px color-mix(in srgb,var(--accent) 35%,transparent)}
.btn:hover{border-color:color-mix(in srgb,var(--accent) 50%,transparent);box-shadow:0 0 14px color-mix(in srgb,var(--accent) 18%,transparent)}
.gS,.gSH{color:#ffc93d;text-shadow:0 0 14px #ffb30066}.gX,.gXH{color:#ffe9a8;text-shadow:0 0 14px #ffe08a66}.gA{color:#ff5fae;text-shadow:0 0 12px #ff5fae55}.gB{color:#b77bff}.gC{color:#6aa8ff}.gD,.gF{color:#ff6b7a}
/* ---------- home */
.h2{padding:26px 30px 36px;position:relative}
.h2>.h2-top,.h2>.h2-grid{max-width:1900px}
.h2-hero{position:absolute;right:0;top:0;width:min(70%,1300px);height:340px;background-size:cover;background-position:center 30%;pointer-events:none;
  -webkit-mask-image:radial-gradient(ellipse 100% 100% at 100% 0%,#000 45%,transparent 100%);mask-image:radial-gradient(ellipse 100% 100% at 100% 0%,#000 45%,transparent 100%);opacity:.85;animation:heroIn 1.2s var(--ease) both}
@keyframes heroIn{from{opacity:0;transform:scale(1.04)}}
.h2-top{position:relative;z-index:5;display:flex;align-items:flex-start;gap:20px;flex-wrap:wrap;margin-bottom:22px}
.h2-hi{flex:1 1 320px;min-width:0}
.h2-hi .wb{font-size:30px;color:var(--ink2);font-weight:500;line-height:1.05}
.h2-hi h2{margin:0;font-size:56px;line-height:1.05;font-weight:800;letter-spacing:-.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.h2-hi h2 i{font-style:normal;color:var(--accent);text-shadow:0 0 20px color-mix(in srgb,var(--accent) 70%,transparent)}
.h2-hi .tl{font-size:19px;color:var(--ink);margin-top:6px}
.h2-hi .bar{width:100px;height:3px;border-radius:3px;background:linear-gradient(90deg,var(--accent),transparent);margin-top:10px}
.h2-tools{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.h2-search{display:flex;align-items:center;gap:10px;min-width:280px;background:var(--gl);border:1px solid var(--edge);border-radius:99px;padding:10px 16px;color:var(--ink3);font-size:13.5px;backdrop-filter:blur(14px)}
.h2-search:hover{border-color:color-mix(in srgb,var(--accent) 55%,transparent);color:var(--ink2)}
.h2-search span{flex:1;text-align:left}
.h2-pill{position:relative;display:flex;align-items:center;gap:8px;background:var(--gl);border:1px solid var(--edge);border-radius:99px;padding:9px 15px;font-size:13px;backdrop-filter:blur(14px)}
.h2-pill .pop{position:absolute;right:0;top:calc(100% + 8px);background:var(--panel-solid,#1b1b21);border:1px solid var(--edge);border-radius:14px;padding:12px;display:none;flex-direction:column;gap:7px;z-index:20;min-width:230px;box-shadow:0 20px 50px -20px #000}
.h2-pill:hover .pop,.h2-pill:focus-within .pop{display:flex}
.h2-pill .pop .pill{justify-content:flex-start}
.h2-edit{display:flex;align-items:center;gap:8px;height:40px;padding:0 14px;border-radius:12px;border:1px solid var(--line);background:var(--panel);color:var(--ink2);font:inherit;font-size:13px;cursor:pointer}
.h2-edit .si{width:16px;height:16px}.h2-edit:hover{color:var(--ink);border-color:color-mix(in srgb,var(--accent) 45%,transparent)}
.hl-top{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px dashed color-mix(in srgb,var(--accent) 55%,transparent);background:color-mix(in srgb,var(--accent) 8%,transparent);font-size:13px;color:var(--ink2);max-width:1900px}
.hl-top>span{flex:1;display:flex;align-items:center;gap:8px}.hl-top .si{width:16px;height:16px;color:var(--accent)}
body.hl-edit .h2-grid .h2-row>.hc{outline:1px dashed color-mix(in srgb,var(--accent) 45%,transparent);outline-offset:3px;cursor:grab}
body.hl-edit .h2-grid .hc>*:not(.hl-bar){pointer-events:none}


.h2-grid.hl2{display:flex;flex-direction:column;gap:16px}
.h2-row{display:flex;gap:16px;align-items:stretch;transition:min-height .2s}
.h2-row>.hc{min-width:0;transition:flex-grow .28s var(--ease),flex-basis .28s var(--ease)}
@media (max-width:1250px){.h2-row{flex-wrap:wrap}.h2-row>.hc,.h2-row>.hl-ph{min-width:min(100%,340px)}}
.hl-pool{display:none}
.hc.hl-hold{display:none}
.hl-ph{min-height:120px;border-radius:18px;border:2px dashed var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent);transition:flex-grow .25s var(--ease)}
.h2-row.hl-new{min-height:90px}.h2-row.hl-new>.hl-ph{min-height:90px}
body.hl-dragging,body.hl-dragging *{cursor:grabbing!important;user-select:none}
.hl-ghost{position:fixed;z-index:99999;pointer-events:none;display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:12px;background:rgba(20,14,30,.92);border:1px solid var(--accent);box-shadow:0 12px 30px -10px #000,0 0 18px color-mix(in srgb,var(--accent) 40%,transparent);font-size:13px}
.hl-ghost .si{width:16px;height:16px;color:var(--accent)}
body.hl-edit .h2{padding-right:300px}
#hlPanel{position:fixed;right:16px;top:70px;bottom:16px;width:272px;z-index:60;display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:16px;background:rgba(16,12,24,.88);backdrop-filter:blur(16px);border:1px solid var(--edge);box-shadow:0 20px 50px -20px #000;animation:vtCard .35s var(--ease) both}
.hlp-h{display:flex;align-items:center;gap:8px;font-size:14px}.hlp-h .si{width:18px;height:18px;color:var(--accent)}.hlp-h span{margin-left:auto;font-size:12px;color:var(--ink3)}
.hlp-q{height:32px;border-radius:9px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:inherit;padding:0 10px;font:inherit;font-size:12.5px}
.hlp-l{overflow-y:auto;flex:1;margin:0 -4px;padding:0 4px}
.hlp-g{font-size:10.5px;text-transform:uppercase;letter-spacing:.8px;color:var(--ink3);margin:10px 2px 4px}
.hlp-i{display:flex;align-items:center;gap:9px;padding:7px 8px;border-radius:9px;font-size:13px;cursor:grab;color:var(--ink2)}
.hlp-i:hover{background:rgba(255,255,255,.05)}.hlp-i.on{color:var(--ink)}
.hlp-i .si{width:16px;height:16px;color:var(--ink3)}.hlp-i.on .si{color:var(--accent)}
.hlp-i span{flex:1}
.hlp-sw{width:32px;height:18px;border-radius:9px;border:0;background:rgba(255,255,255,.14);position:relative;cursor:pointer;flex:none;padding:0}
.hlp-sw::after{content:"";position:absolute;top:3px;left:3px;width:12px;height:12px;border-radius:50%;background:#fff;transition:left .18s var(--ease)}
.hlp-i.on .hlp-sw{background:var(--accent)}.hlp-i.on .hlp-sw::after{left:17px}
.hlp-qo{display:flex;flex-wrap:wrap;gap:4px;padding:2px 8px 8px 33px}.hlp-qo small{width:100%;color:var(--ink3);font-size:11px;margin-bottom:2px}
.hlp-qo button{font-size:11px;padding:3px 8px;border-radius:20px;border:1px solid rgba(255,255,255,.14);background:transparent;color:var(--ink2);cursor:pointer}
.hlp-qo button.on{background:color-mix(in srgb,var(--accent) 25%,transparent);border-color:var(--accent);color:var(--ink)}
.hx-kv{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:13px}.hx-kv span{color:var(--ink3)}.hx-kv b{font-weight:600;text-align:right;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hx-sub{font-size:12.5px;color:var(--ink3);line-height:1.5;margin-bottom:6px}
.hx-bar{display:grid;grid-template-columns:92px 1fr 38px;align-items:center;gap:8px;font-size:12px;margin:6px 0}.hx-bar span{color:var(--ink3)}.hx-bar b{text-align:right}
.hx-bar i{height:7px;border-radius:4px;background:rgba(255,255,255,.07);overflow:hidden}.hx-bar em{display:block;height:100%;border-radius:4px;background:var(--accent)}
.hx .btn.small{margin-top:10px}
.hl-bar{cursor:grab;user-select:none;display:flex;align-items:center;gap:8px;margin:-4px 0 10px;padding:6px 8px;border-radius:10px;background:rgba(0,0,0,.35);font-size:12px}
.hl-bar b{flex:1;font-weight:600}.hl-grip{font-size:16px;color:var(--accent-l);cursor:grab}
.hl-sz{display:inline-flex;gap:2px}.hl-bar button{height:24px;min-width:28px;padding:0 7px;border-radius:7px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:var(--ink2);font:inherit;font-size:11.5px;cursor:pointer}
.hl-bar button.on{background:var(--accent);color:#1a0f22;border-color:transparent;font-weight:700}
.h2-grid{position:relative;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:16px}
.g7{grid-column:span 7}.g5{grid-column:span 5}.g4{grid-column:span 4}.g8{grid-column:span 8}
@media (max-width:1250px){.g7,.g5,.g4,.g8{grid-column:span 12}.h2-grid .g4.r3{grid-column:span 6}}
@media (max-width:820px){.h2-grid .g4.r3{grid-column:span 12}}
.hc{background:var(--gl);border:1px solid var(--edge);border-radius:18px;padding:16px 18px;backdrop-filter:blur(14px);min-width:0;position:relative;box-shadow:0 1px 0 #ffffff08 inset,0 20px 50px -30px #000}
.hc h4{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-size:16.5px}
.hc h4 .si{color:var(--accent);width:22px;height:22px;filter:drop-shadow(0 0 6px color-mix(in srgb,var(--accent) 60%,transparent))}
.hc h4 small{font-weight:400;color:var(--ink3);font-size:12.5px}
.hc h4 .lk{margin-left:auto;font-size:13px;font-weight:500;color:var(--accent-l);background:none;border:0;display:flex;align-items:center;gap:4px;padding:0}
.hc h4 .lk:hover{color:var(--accent)}.hc h4 .lk .si{width:16px;height:16px;color:inherit;filter:none}
/* latest performance */
.lp{display:flex;gap:18px;align-items:stretch}
.lp .th{width:150px;aspect-ratio:1/1;border-radius:14px;background:var(--panel2) center/cover;flex:none;box-shadow:0 10px 30px -10px #000,0 0 0 1px #ffffff14}
.lp .in{flex:1;min-width:0;display:flex;flex-direction:column}
.lp .tt{font-size:20px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lp .ar{color:var(--ink2);font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lp .ac{font-size:27px;font-weight:700;margin-top:6px;display:flex;align-items:baseline;gap:10px;font-variant-numeric:tabular-nums}
.lp .ac small{font-size:13px;font-weight:600}
.lp .sub{color:var(--ink2);font-size:13px}
.lp .gr{font-size:60px;font-weight:900;line-height:1;font-style:italic;align-self:flex-start}
.lp .bt{display:flex;align-items:center;gap:12px;margin-top:auto}
.starp{display:inline-flex;align-items:center;gap:5px;background:color-mix(in srgb,var(--accent) 15%,transparent);border:1px solid color-mix(in srgb,var(--accent) 35%,transparent);border-radius:99px;padding:3px 10px;font-size:13px;font-weight:600;white-space:nowrap}
.starp .si{width:14px;height:14px;fill:currentColor;stroke:none}
#lpLine{flex:1;height:46px;min-width:0}
/* profile card */
.ypk{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0}
.ypk div{padding:0 12px;border-left:1px solid var(--line);min-width:0}.ypk div:first-child{border-left:0;padding-left:0}
.ypk span{font-size:12px;color:var(--ink2)}.ypk b{display:block;font-size:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ypk small{font-size:12px}
#ypChart{width:100%;height:92px;display:block;margin-top:10px}
.ypnone{color:var(--ink2);font-size:13px}
/* quick overview */
.qo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.qo div{display:flex;align-items:center;gap:12px;background:var(--gl2);border:1px solid var(--line);border-radius:13px;padding:11px 13px;min-width:0}
.qo .si{width:28px;height:28px;color:var(--accent);flex:none}
.qo b{display:block;font-size:19px;white-space:nowrap}.qo span{font-size:12px;color:var(--ink2)}
/* modules */
.mods6{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:10px}
@media (max-width:1700px){.mods6{grid-template-columns:repeat(5,minmax(0,1fr))}}
.mods6 .mode{padding:14px 10px 12px;border-radius:14px;align-items:center;text-align:center;gap:3px;min-height:0;background:var(--gl2);border-color:var(--line)}
.mods6 .mode::before{opacity:.25}
.mods6 .mode>.ic{position:static;height:34px;opacity:1;margin-bottom:4px;transform:none!important}
.mods6 .mode:hover>.ic{opacity:1}
.mods6 .mode .tt{font-size:14px;margin:0;line-height:1.2}
.mods6 .mode .ds{font-size:11.5px;color:var(--ink2);flex:none}
.mods6 .mode .st{display:none}
.mods6 .mode:hover{transform:translateY(-4px)}
/* recent */
.rs{display:flex;flex-direction:column;gap:4px}
.rs button{display:grid;grid-template-columns:64px minmax(0,1fr) auto 34px auto;gap:12px;align-items:center;background:transparent;border:0;border-radius:11px;padding:6px 6px;text-align:left;color:var(--ink);border-bottom:1px solid var(--line)}
.rs button:last-child{border-bottom:0}
.rs button:hover{background:color-mix(in srgb,var(--accent) 9%,transparent)}
.rs .im{height:40px;border-radius:8px;background:var(--panel2) center/cover}
.rs .t b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rs .t span{font-size:11.5px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.rs .a{text-align:right;font-size:13.5px;font-weight:600;font-variant-numeric:tabular-nums}.rs .a small{display:block;font-weight:400;font-size:11.5px;color:var(--ink2)}
.rs .g{font-size:24px;font-weight:900;font-style:italic;text-align:center}
.h2 .hw{padding:0;background:none;border:0;backdrop-filter:none;box-shadow:none}
.h2 .hw h4{display:none}
.h2 #hwForm{height:180px}
/* ---------- scores page */
.sp2{padding:26px 30px 36px;display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:18px;align-items:start;max-width:1800px}
@media (max-width:1200px){.sp2{grid-template-columns:minmax(0,1fr)}}
.sp2 .hd{grid-column:1/-1}
.sp2 .hd h2{margin:0;font-size:34px}.sp2 .hd p{margin:2px 0 14px;color:var(--ink2)}.sp2 .hd p b{color:var(--accent)}
.sp2 .srch{display:flex;align-items:center;gap:10px;max-width:540px;background:var(--gl);border:1px solid var(--edge);border-radius:99px;padding:9px 16px;backdrop-filter:blur(14px)}
.sp2 .srch input{flex:1;background:transparent;border:0;color:var(--ink);font:inherit;outline:none;min-width:0}
.sp2 .srch kbd{background:transparent;border:0}
.flt{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin-top:14px}
.flt label{display:flex;flex-direction:column;gap:5px;font-size:12.5px;color:var(--ink2)}
.flt select,.flt input[type=text]{background:var(--gl);border:1px solid var(--edge);border-radius:11px;color:var(--ink);padding:8px 11px;font:inherit;min-width:140px}
.flt .fc{flex-direction:row;align-items:center;gap:8px;padding-bottom:9px}
.seg2{display:flex;gap:6px}
.seg2 button{background:var(--gl);border:1px solid var(--edge);border-radius:11px;padding:8px 16px;color:var(--ink2)}
.seg2 button.on{color:#fff;border-color:var(--accent);box-shadow:0 0 14px color-mix(in srgb,var(--accent) 35%,transparent);background:color-mix(in srgb,var(--accent) 16%,transparent)}
.sbar{display:flex;align-items:center;gap:10px;margin:2px 0 10px;color:var(--ink2);font-size:13px}
.sbar .sp{flex:1}
.sbar select{background:var(--gl);border:1px solid var(--edge);border-radius:10px;color:var(--ink);padding:6px 10px;font:inherit}
.vtog{display:flex;border:1px solid var(--edge);border-radius:10px;overflow:hidden}
.vtog button{background:transparent;border:0;padding:6px 9px;color:var(--ink3)}.vtog button.on{background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--ink)}
.vtog .si{width:17px;height:17px}
.stbl{background:var(--gl);border:1px solid var(--edge);border-radius:18px;overflow:hidden;backdrop-filter:blur(14px)}
.scrow{display:grid;grid-template-columns:96px minmax(0,1fr) 64px 82px 60px 80px 70px 92px 22px;gap:12px;align-items:center;padding:8px 14px;border-bottom:1px solid var(--line);width:100%;background:transparent;border-left:0;border-right:0;border-top:0;color:var(--ink);text-align:left;font-variant-numeric:tabular-nums}
.scrow.head{font-size:12.5px;color:var(--ink2);padding:12px 14px;cursor:default}
.scrow:not(.head):hover{background:color-mix(in srgb,var(--accent) 8%,transparent)}
.scrow .im{height:46px;border-radius:9px;background:var(--panel2) center/cover}
.scrow .t b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.scrow .t span{display:block;font-size:12px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.scrow .g{font-size:24px;font-weight:900;font-style:italic;text-align:center}
.scrow .c{text-align:center}.scrow .pp{color:var(--accent-l);font-weight:700;text-align:center}
.scrow .d{font-size:12.5px;color:var(--ink2);text-align:center}
.scrow .si{width:16px;height:16px;color:var(--ink3)}
.scrow .tg{display:flex;gap:4px;margin-top:2px}
@media (max-width:900px){.scrow{grid-template-columns:70px minmax(0,1fr) 50px 70px 70px 22px}.scrow .xs{display:none}}
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;padding:12px}
.scard{position:relative;border:1px solid var(--edge);border-radius:14px;overflow:hidden;background:var(--panel2);text-align:left;color:var(--ink);padding:0;min-height:120px}
.scard .bgi{position:absolute;inset:0;background:center/cover;filter:brightness(.4)}
.scard .in{position:relative;padding:12px}
.scard .g{position:absolute;right:12px;top:8px;font-size:30px;font-weight:900;font-style:italic}
.pg{display:flex;align-items:center;gap:6px;padding:12px 14px}
.pg button{min-width:34px;height:34px;border-radius:9px;border:1px solid var(--line);background:transparent;color:var(--ink2)}
.pg button.on{border-color:var(--accent);color:#fff;background:color-mix(in srgb,var(--accent) 22%,transparent)}
.pg .sp{flex:1}.pg small{color:var(--ink2)}
.sum{display:flex;flex-direction:column;gap:14px}
.sum .k4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.sum .k4 div{background:var(--gl2);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.sum .k4 span{font-size:12px;color:var(--ink2)}.sum .k4 b{display:block;font-size:22px}
.mcb{display:grid;grid-template-columns:1fr auto;gap:3px 10px;font-size:12.5px;align-items:center;margin-bottom:8px}
.mcb i{grid-column:1/-1;height:6px;border-radius:3px;background:var(--panel2);overflow:hidden;display:block}
.mcb i b{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 60%,var(--accent2)));transform-origin:left;animation:barGrow .8s var(--ease) both}
.mcb.top{font-size:14px;font-weight:600}
.dist{display:flex;align-items:center;gap:16px}
.dist canvas{width:130px;height:130px;flex:none}
.dist ul{list-style:none;margin:0;padding:0;flex:1;display:flex;flex-direction:column;gap:7px;font-size:13px}
.dist li{display:grid;grid-template-columns:12px 24px 1fr;gap:6px;align-items:center}.dist li i{width:10px;height:10px;border-radius:50%}.dist li span:last-child{text-align:right;color:var(--ink2)}
/* analysis page */
.ah{padding:12px 30px 18px;border-bottom:0;overflow:visible}
.ah>.ah-bg{position:absolute;z-index:0;height:300px;top:-60px;opacity:.75}
.ah-top{display:flex;gap:20px;align-items:center}
.ah-th{width:118px;height:118px;border-radius:16px;background:var(--panel2) center/cover;flex:none;box-shadow:0 12px 30px -10px #000,0 0 0 1px #ffffff1a,0 0 24px color-mix(in srgb,var(--accent) 25%,transparent)}
.ah-tx{min-width:0}
.ah h2{font-size:31px;margin:0 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ah .sub{font-size:15px;color:var(--ink2)}
.ah-by{margin-top:6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ah-gr{font-size:24px;font-weight:900;font-style:italic;line-height:1}
.ah .big{display:grid;grid-template-columns:repeat(6,minmax(0,auto));gap:14px;margin-top:18px}
@media (max-width:1250px){.ah .big{grid-template-columns:repeat(3,minmax(0,1fr))}}
.ah .stat{background:var(--gl);border:1px solid var(--edge);border-radius:16px;padding:14px 18px;min-width:0;box-shadow:0 1px 0 #ffffff08 inset}
.ah .stat .k{text-transform:none;letter-spacing:0;font-size:13.5px;color:var(--ink2)}
.ah .stat .n{font-size:30px}
.ah .ppst .n{color:var(--accent-l);text-shadow:0 0 18px color-mix(in srgb,var(--accent) 40%,transparent)}
.ah .ppst #ppD{display:inline-block;margin-top:3px;padding:2px 9px;border-radius:99px;background:var(--gl2);border:1px solid var(--line);font-size:11.5px!important}
.ah .actions{margin-top:16px;gap:10px}
.ah .actions .btn{padding:10px 18px;font-size:14.5px;border-radius:12px;background:var(--gl);border-color:var(--edge)}
.ah .actions .btn.primary{background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 65%,var(--accent2)));border:0;color:var(--on,#fff)}
.ah .actions .btn .si{width:18px;height:18px}
.content{padding:6px 30px 40px;gap:18px}
.content .card{padding:18px 20px}
.content .card h3.ich{display:flex;align-items:center;gap:10px;font-size:18px}
.content .card h3 .si.ch{width:26px;height:26px;color:var(--accent);filter:drop-shadow(0 0 7px color-mix(in srgb,var(--accent) 65%,transparent))}
.content .card .hint{font-size:13px}
.miss{background:var(--gl2);border-color:var(--line);border-radius:14px;padding:12px 14px}
.miss:hover{border-color:color-mix(in srgb,var(--accent) 45%,transparent);background:color-mix(in srgb,var(--accent) 7%,var(--gl2))}
.miss .ic{width:36px;height:36px;font-size:15px;background:color-mix(in srgb,#ff4d6d 14%,transparent);box-shadow:0 0 12px #ff4d6d44}
.miss .why{font-size:14.5px}
.chip{background:var(--gl2);border-color:color-mix(in srgb,var(--accent) 25%,var(--line));padding:5px 12px;font-size:12.5px}
.chip b{background:color-mix(in srgb,var(--accent) 25%,transparent);border-radius:99px;padding:0 7px;margin-left:7px}
.pf-wrap{border-radius:14px;border-color:var(--edge)}
.seg{border-radius:9px}.seg.on{box-shadow:0 0 10px color-mix(in srgb,var(--accent) 35%,transparent)}
.ins{border-radius:14px}
/* ---------- page headers */
.pgh{display:flex;align-items:center;gap:14px;margin:0;font-size:34px;font-weight:700}
.pgh .si{width:36px;height:36px;color:var(--accent);filter:drop-shadow(0 0 8px color-mix(in srgb,var(--accent) 60%,transparent))}
.pgsub{color:var(--ink2);font-size:15px;margin-top:4px}
/* ---------- studio */
.studio{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,.8fr) minmax(0,.8fr);gap:16px;padding:22px 30px 36px;align-items:start}
.studio>*{grid-column:1/-1}
.studio .st-step{display:none}
.studio .st-hd{grid-row:1}
.studio .st-q{grid-row:2}
.studio .st-prevwrap{grid-column:1;grid-row:3/span 2;max-width:none;margin:0}
.studio .st-side{display:contents}
.studio .st-side>.st-sec:not(.wide):nth-child(odd){grid-column:2}
.studio .st-side>.st-sec:not(.wide):nth-child(even){grid-column:3}
.studio .st-side>.st-sec:nth-child(1),.studio .st-side>.st-sec:nth-child(2){grid-row:3}
.studio .st-side>.st-sec:nth-child(3),.studio .st-side>.st-sec:nth-child(4){grid-row:4}
.studio .st-bar{grid-column:1;grid-row:5;max-width:none;margin:0}
.studio .st-bar+.st-bar{grid-row:6}
.studio .st-side>.wide{grid-column:1/-1}
@media (max-width:1300px){.studio{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.studio .st-prevwrap,.studio .st-bar{grid-column:1/-1;grid-row:auto}.studio .st-side>.st-sec:not(.wide){grid-row:auto!important}.studio .st-side>.st-sec:not(.wide):nth-child(odd){grid-column:1}.studio .st-side>.st-sec:not(.wide):nth-child(even){grid-column:2}}
.studio .st-side .card{border-radius:16px;padding:14px 16px}
.studio .st-side .card h3{font-size:14px;letter-spacing:.3px;text-transform:none;color:var(--ink);font-weight:700}
.studio .st-go{padding:16px;font-size:18px;border-radius:14px;background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 60%,var(--accent2)));box-shadow:0 0 26px color-mix(in srgb,var(--accent) 35%,transparent)}
.st-hd .meta{margin-top:10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;color:var(--ink2)}
.st-hd .meta b{color:var(--ink)}
.st-q{display:flex;gap:10px;overflow-x:auto;padding-bottom:4px}
.st-q .qi{position:relative;flex:none;width:230px;border:1px solid var(--edge);border-radius:14px;overflow:hidden;background:var(--gl);text-align:left;color:var(--ink);padding:0}
.st-q .qi.on{border-color:var(--accent);box-shadow:0 0 16px color-mix(in srgb,var(--accent) 35%,transparent)}
.st-q .qi .bgi{position:absolute;inset:0;background:center/cover;filter:brightness(.35)}
.st-q .qi .in{position:relative;padding:10px 12px}
.st-q .qi b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-right:20px}.st-q .qi small{color:var(--ink2);font-size:11.5px}
.st-q .qi .x{position:absolute;right:6px;top:6px;z-index:2;width:22px;height:22px;border-radius:50%;border:0;background:#0008;color:var(--ink2);font-size:11px}
.st-q .qi .x:hover{background:#ff4d6d;color:#fff}
.st-q .qadd{flex:none;width:170px;border:1.5px dashed var(--edge);border-radius:14px;background:transparent;color:var(--ink2);font-size:12.5px;padding:10px}
.st-q .qadd:hover{border-color:var(--accent);color:var(--ink)}
/* ---------- tablet / overlay / profile pages */
.tbl-page{padding:22px 30px 40px}
.tbl-page h2.pgh{font-size:34px}
#ovlPage{padding:22px 30px 40px;max-width:1700px}
#ovlPage .ovlhd h2{font-size:34px}
#prPage{max-width:1700px;padding:22px 30px 40px}
/* ---------- settings */
.sdlg{background:color-mix(in srgb,var(--panel-solid,#1b1b21) 88%,transparent);backdrop-filter:blur(22px);border:1px solid color-mix(in srgb,var(--accent) 45%,var(--line));border-radius:22px;box-shadow:0 0 0 1px #ffffff08 inset,0 30px 90px -30px #000,0 0 40px color-mix(in srgb,var(--accent) 18%,transparent)}
.snav{background:transparent;padding:18px 12px;gap:5px}
.snav button{padding:11px 12px;border-radius:12px;font-size:14px}
.snav button.on{background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 28%,transparent),color-mix(in srgb,var(--accent) 8%,transparent));box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--accent) 65%,transparent),0 0 18px color-mix(in srgb,var(--accent) 25%,transparent)}
.stiles{gap:12px}
.stile{background:var(--gl2);border-color:var(--edge);border-radius:14px;padding:14px}
.stile b{font-size:15px}.stile small{font-size:12.5px}
.stile.ok b{color:#86efac}.stile.bad b{color:#ff8fa3}
.modal{backdrop-filter:blur(8px)}
/* ---------- command palette */
.cmdk{background:#05040acc;backdrop-filter:blur(8px)}
.cmdk.open .box{animation:cmdIn .3s var(--ease) both}
@keyframes cmdIn{from{opacity:0;transform:translateY(-24px)}to{opacity:1;transform:none}}
.cmdk .box{width:min(880px,94vw);border-radius:22px;background:color-mix(in srgb,var(--panel-solid,#1b1b21) 92%,transparent);border:1px solid color-mix(in srgb,var(--accent) 50%,var(--line));box-shadow:0 30px 90px -20px #000,0 0 40px color-mix(in srgb,var(--accent) 22%,transparent);padding:4px 0 0}
.cmdh{display:flex;align-items:center;gap:14px;padding:18px 22px 12px}
.cmdh .ci{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;background:var(--gl2);border:1px solid var(--edge)}
.cmdh .ci .si{color:var(--accent);width:24px;height:24px}
.cmdh div{flex:1}.cmdh b{display:block;font-size:22px}.cmdh small{color:var(--ink2);font-size:13px}
.cmdh kbd{font-size:13px;padding:5px 10px;border-radius:9px}
.cmdh .cx{background:none;border:0;color:var(--ink2);font-size:18px;padding:4px 8px}
.cmdk input{margin:0 22px 8px;width:calc(100% - 44px);border:1.5px solid color-mix(in srgb,var(--accent) 70%,transparent);border-radius:14px;padding:14px 18px;font-size:17px;box-shadow:0 0 20px color-mix(in srgb,var(--accent) 25%,transparent);background:#0006}
.cmdk .res{max-height:min(560px,62vh);padding:4px 16px 10px}
.cmdk .grp{display:flex;align-items:center;gap:9px;font-size:15px;text-transform:none;letter-spacing:0;color:var(--ink);font-weight:600;padding:14px 6px 8px;border-top:1px solid var(--line);margin-top:4px}
.cmdk .grp:first-child{border-top:0;margin-top:0}
.cmdk .grp .si{color:var(--accent);width:20px;height:20px}
.cmdk .it{border:1px solid transparent;border-radius:12px;padding:8px 12px;margin-bottom:5px;background:var(--gl2)}
.cmdk .it .ic{width:96px;height:44px;border-radius:8px;font-size:15px}
.cmdk .it .ic .si{color:var(--accent);width:24px;height:24px}
.cmdk .it .ic:has(.si),.cmdk .it .ic[style*=linear]{width:44px;background-color:transparent}
.cmdk .it .tx div{font-size:15px;font-weight:600}.cmdk .it .tx small{font-size:12.5px}
.cmdk .it kbd{font-size:12px;padding:4px 9px;border-radius:8px}
.cmdk .it.on{background:color-mix(in srgb,var(--accent) 20%,transparent);border-color:color-mix(in srgb,var(--accent) 70%,transparent);box-shadow:0 0 16px color-mix(in srgb,var(--accent) 25%,transparent)}
.cmdk .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}
.cmdk .it.tile{margin:0;padding:11px 12px;align-items:center}
.cmdk .it.tile>.si{width:26px;height:26px;color:var(--accent)}
.cmdk .it.tile .tx div{font-size:14.5px}
.cmdk .ft{border-top:1px solid var(--line);padding:10px 22px}
/* ---------- play finished card */
.pfc{position:fixed;right:24px;bottom:24px;z-index:60;width:420px;max-width:calc(100vw - 48px);border-radius:22px;overflow:hidden;background:color-mix(in srgb,var(--panel-solid,#1b1b21) 92%,transparent);border:1px solid color-mix(in srgb,var(--accent) 55%,var(--line));box-shadow:0 30px 80px -20px #000,0 0 40px color-mix(in srgb,var(--accent) 25%,transparent);backdrop-filter:blur(20px);animation:pfcIn .45s var(--ease) both}
.pfc.out{animation:pfcOut .3s var(--ease) both}
@keyframes pfcIn{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}
@keyframes pfcOut{to{opacity:0;transform:translateY(16px)}}
.pfc .top{position:relative;height:118px;background:var(--panel2) center/cover}
.pfc .top::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0003,var(--panel-solid,#1b1b21))}
.pfc .hd{position:absolute;left:16px;right:16px;top:12px;z-index:1;display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--ink2)}
.pfc .hd b{color:var(--ink);font-size:14px}.pfc .hd .sp{flex:1}
.pfc .hd button{background:#0007;border:0;color:var(--ink);width:26px;height:26px;border-radius:50%}
.pfc .mt{position:absolute;left:16px;right:110px;bottom:6px;z-index:1}
.pfc .mt b{display:block;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pfc .mt small{color:var(--ink2)}
.pfc .gr{position:absolute;right:18px;bottom:-14px;z-index:2;font-size:76px;font-weight:900;font-style:italic;line-height:1;animation:pfcGr .7s .25s var(--ease) both}
@keyframes pfcGr{from{opacity:0;transform:scale(1.6) rotate(-8deg);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
.pfc .bd{padding:14px 16px 16px;display:flex;flex-direction:column;gap:12px}
.pfc .k3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.pfc .k3 div{background:var(--gl2);border:1px solid var(--line);border-radius:12px;padding:8px 10px}
.pfc .k3 span{font-size:11.5px;color:var(--ink2)}.pfc .k3 b{display:block;font-size:21px;font-variant-numeric:tabular-nums}.pfc .k3 small{font-size:11.5px}
.pfc .cmp{font-size:12.5px;color:var(--ink2);display:flex;gap:10px;flex-wrap:wrap}
.pfc .gain{display:flex;align-items:center;gap:8px;padding:8px 11px;border-radius:11px;background:#4ade8018;border:1px solid #4ade8044;color:#86efac;font-size:13px}
.pfc .why{display:flex;flex-direction:column;gap:5px}
.pfc .why div{display:grid;grid-template-columns:1fr auto;gap:2px 8px;font-size:12.5px}
.pfc .why i{grid-column:1/-1;height:5px;border-radius:3px;background:var(--panel2);overflow:hidden}.pfc .why i b{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--accent2));animation:barGrow .8s .3s var(--ease) both;transform-origin:left}
.pfc .kc{font-size:12.5px;padding:8px 11px;border-radius:11px;background:#ff4d6d14;border:1px solid #ff4d6d44;color:#ff9aaa}
.pfc .bt{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pfc .bt .btn{justify-content:center;padding:10px}
.pfc .bar{height:3px;background:linear-gradient(90deg,var(--accent),var(--accent2));transform-origin:left;animation:pfcBar 14s linear both}
@keyframes pfcBar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.pfc:hover .bar{animation-play-state:paused}
/* ---------- motion: start, tab switch, hover/click */
#view.vt-in>*{animation-name:vtIn2}
@keyframes vtIn2{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:none}}
#view.vt-in .hc{animation:vtCard .5s var(--ease) both}
#view.vt-in .hc:nth-child(2){animation-delay:.05s}#view.vt-in .hc:nth-child(3){animation-delay:.1s}#view.vt-in .hc:nth-child(4){animation-delay:.15s}#view.vt-in .hc:nth-child(5){animation-delay:.2s}#view.vt-in .hc:nth-child(6){animation-delay:.25s}#view.vt-in .hc:nth-child(7){animation-delay:.3s}
body.boot .side{animation:bootSide .55s .2s var(--ease) both}
@keyframes bootSide{from{opacity:0;transform:translateX(-30px)}to{opacity:1;transform:none}}
.bootlogo{position:fixed;inset:0;z-index:200;display:grid;place-items:center;pointer-events:none;background:radial-gradient(600px 300px at 50% 50%,color-mix(in srgb,var(--accent) 16%,transparent),transparent);animation:bootOut .5s .75s var(--ease) both}
.bootlogo .logo{width:86px;height:86px;font-size:40px;animation:bootLogo .5s var(--ease) both;box-shadow:0 0 60px color-mix(in srgb,var(--accent) 70%,transparent)}
@keyframes bootLogo{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@keyframes bootOut{to{opacity:0;visibility:hidden}}
.hc,.qo>div,.mods6 .mode,.stile,.pr-card,.pr-tile{transition:transform .2s var(--ease),border-color .2s,box-shadow .25s,background .2s}
.qo>div:hover,.stile:hover,.pr-tile:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--accent) 50%,transparent);box-shadow:0 10px 24px -14px color-mix(in srgb,var(--accent) 60%,transparent)}
.btn:hover{transform:translateY(-2px)}
.rip{position:absolute;border-radius:50%;pointer-events:none;background:radial-gradient(circle,color-mix(in srgb,var(--accent) 55%,#fff 20%),transparent 70%);transform:translate(-50%,-50%) scale(0);animation:rip .5s var(--ease) forwards;z-index:3}
@keyframes rip{to{transform:translate(-50%,-50%) scale(1);opacity:0}}
.modal.open .dlg{animation:dlgIn2 .35s var(--ease)}
@keyframes dlgIn2{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
.flyimg{position:fixed;z-index:80;border-radius:10px;background:center/cover;pointer-events:none;box-shadow:0 20px 50px -10px #000,0 0 30px color-mix(in srgb,var(--accent) 40%,transparent);transition:all .5s var(--ease)}
/* hero strip under the greeting (hidden by default, a personal theme can show it) */
.h2-strip{display:none;flex-wrap:wrap;gap:8px;margin-top:16px}
.h2-strip .c{display:flex;align-items:center;gap:8px;padding:7px 13px;border-radius:99px;background:color-mix(in srgb,var(--panel) 55%,transparent);border:1px solid color-mix(in srgb,var(--accent) 30%,transparent);backdrop-filter:blur(10px);font-size:13px;color:var(--ink2);white-space:nowrap}
.h2-strip .c b{color:var(--ink);font-weight:700}
.h2-strip .c .si{width:16px;height:16px;color:var(--accent)}
.h2-strip .c.hot{border-color:color-mix(in srgb,#ffb347 60%,transparent)}.h2-strip .c.hot .si{color:#ffb347}
.h2-date{display:none;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:var(--accent-l);margin-bottom:6px}
/* analysis: back bar */
.abar{display:flex;align-items:center;gap:12px;padding:14px 30px 0;position:relative;z-index:2}
.abar button{width:38px;height:38px;border-radius:50%;border:1px solid var(--edge);background:var(--gl);color:var(--ink);display:grid;place-items:center}
.abar button:hover{border-color:var(--accent)}
.abar span{color:var(--ink2)}
`;
  document.head.appendChild(s);
})();

/* ---------------------------------------------------------------- sidebar */
function shBuildSide(){
  const nav = $("#nav"); if(!nav || nav.dataset.v2) return;
  nav.dataset.v2 = "1";
  const items = [["home", "Home"], ["list", "Scores"], ["session", "Sessions"], ["progress", "Progress"], ["scores", "Replay Analysis"], ["studio", "Studio"], ["tablet", "Tablet"], ["keyboard", "Keyboard"], ["suggest", "Suggestions"], ["overlay", "Overlay"], ["profile", "Profile"]];
  nav.innerHTML = items.map(([v, l]) => `<button data-view="${v}" data-tip="${l}">${shI(v)}<span>${l}</span></button>`).join("");
  nav.addEventListener("click", e => { const b = e.target.closest("button[data-view]"); if(b) showView(b.dataset.view); });
  const br = $("#brand"); const h = br.querySelector("h1");
  if(h && !br.querySelector(".bt")){ const w = document.createElement("div"); w.className = "bt"; h.replaceWith(w); w.appendChild(h); w.insertAdjacentHTML("beforeend", "<small>Analyze. Improve. Enjoy.</small>"); }
  const drop = $("#drop");
  if(!$("#qa")){
    drop.insertAdjacentHTML("afterend", `<div class="sp"></div><div class="qa" id="qa"><h5>Quick Actions</h5>
      <button data-qa="open" title="Open an .osr replay file">${shI("open")}<span>Open Replay</span><kbd>Ctrl + O</kbd></button>
      <button data-qa="latest" title="Open the analysis of your latest play">${shI("latest")}<span>Analyze Latest</span><kbd>Ctrl + L</kbd></button>
      <button data-qa="keys" title="Key check of your latest play">${shI("keys")}<span>Key Check</span><kbd>Ctrl + J</kbd></button></div>
      <input type="file" id="qaFile" accept=".osr" multiple style="display:none">`);
  }
  const ic = { btnSettings: "gear", btnTheme: "moon", btnQuit: "power" };
  Object.entries(ic).forEach(([id, k]) => { const b = $("#" + id); if(b && !b.querySelector(".si")){ b.removeAttribute("data-i18n"); b.title = { gear: "Settings", moon: "Design", power: "Quit" }[k]; b.innerHTML = shI(k); } });
  const f = document.querySelector(".side .foot"); if(f && !f.querySelector(".made")){ f.innerHTML = `<span class="made">Made by Katsenmann x Claude</span><div class="ver" id="ver">${(f.querySelector("#ver") || {}).textContent || ""}</div>`; f.title = "Made by Katsenmann x Claude"; }
  document.querySelectorAll("#qa [data-qa]").forEach(b => b.onclick = () => shQuick(b.dataset.qa));
  $("#qaFile").onchange = async e => { const fs = [...e.target.files]; e.target.value = ""; if(fs.length) shImport(fs); };
}
async function shImport(fs){
  let last = null;
  for(const f of fs.slice(0, 1)){ try{ const r = await api("/api/import", { method: "POST", body: await f.arrayBuffer() }); last = r.id || last; }catch(_){} }
  await loadList(); if(last){ showViewQuiet("scores"); select(last); }
}
async function shQuick(k){
  if(k === "open") return $("#qaFile").click();
  const p = APL()[0]; if(!p){ toast("No plays yet – play a map with osu!review open."); return; }
  showViewQuiet("scores"); await select(p.id);
  if(k === "keys") setTimeout(() => { const c = $("#kcCard"); if(c){ c.scrollIntoView({ behavior: "smooth", block: "start" }); c.classList.add("glow"); setTimeout(() => c.classList.remove("glow"), 1000); } else toast("No key check for this play (relax/autoplay or not analyzed)."); }, 500);
}
document.addEventListener("keydown", e => {
  if(!(e.ctrlKey || e.metaKey) || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if(k === "o"){ e.preventDefault(); shQuick("open"); }
  else if(k === "l"){ e.preventDefault(); shQuick("latest"); }
  else if(k === "j"){ e.preventDefault(); shQuick("keys"); }
});

/* ---------------------------------------------------------------- home */
function shHomeHTML(o){
  const { st, otd, rs, pm } = o, plays = APL(), last = plays[0], n = plays.length, me = homeMe();
  const avg = f => { const v = plays.map(f).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const acc = avg(p => p.acc), ur = avg(p => p.ur), best = Math.max(0, ...plays.map(p => p.pp || 0));
  const job = rs && rs.job && !["done", "error", "cancelled"].includes(rs.job.status) ? rs.job : null;
  const a = otd && otd.area, on = otd && otd.status && otd.status.connected; window.HOME_AREA = a || null;
  const P = st && st.paths || {}, cfg = st && st.cfg || {};
  const stats = [["stable", P.stable && cfg.watch_stable], ["lazer", P.lazer && cfg.watch_lazer], ["tosu", P.tosu], ["Rewind", P.rewind_exe && cfg.rewind_handoff]];
  const onN = stats.filter(s => s[1]).length;
  const name = (pm && pm.known && pm.name) || me || "";
  /* latest performance */
  let lp = `<div class="ypnone">No plays yet – just play osu! with osu!review open.</div>`;
  if(last){
    const g = shGrade(last), prev = plays.find(p => p !== last && p.md5 && p.md5 === last.md5 && p.passed !== false);
    const d = prev ? last.acc - prev.acc : (acc != null ? last.acc - acc : null);
    lp = `<div class="lp"><div class="th" style="${last.has_bg ? `background-image:url('/api/bg/${last.id}')` : ""}"></div>
      <div class="in"><div class="tt">${esc(last.title || "?")}</div><div class="ar">${esc(last.artist || "")}${last.artist ? " · " : ""}[${esc(last.version || "?")}] · ${ago(last.added)}</div>
        <div class="ac">${last.acc.toFixed(2)}%${d != null ? `<small class="${d >= 0 ? "pr-up" : "pr-down"}">${d >= 0 ? "▲" : "▼"} ${Math.abs(d).toFixed(2)}%</small>` : ""}</div>
        <div class="sub">${last.combo || 0}x · ${last.miss}✕${last.pp != null ? ` · <b style="color:var(--accent-l)">${Math.round(last.pp)}pp</b>` : ""}${last.mods.length ? ` · ${esc(last.mods.join(""))}` : ""}</div>
        <div class="bt">${last.stars ? `<span class="starp">${shI("star")}${last.stars.toFixed(2)}</span>` : ""}<canvas id="lpLine"></canvas></div></div>
      <div class="gr ${shGC(g)}">${shGL(g)}</div></div>`;
  }
  /* profile */
  let yp = `<div class="ypnone">Log in to osu! while osu!review runs – it then shows your rank, pp and progress here.</div>`;
  if(pm && pm.known){
    const nw = pm.now || {}, t = pm.today || {};
    const k = (l, v, d, dd) => `<div><span>${l}</span><b>${v}</b><small class="${prCls(d)}">${d ? (d > 0 ? "▲ " : "▼ ") + dd : "± 0"} today</small></div>`;
    yp = `<div class="ypk">${k("Global Rank", "#" + prN(nw.rank), t.rank, prN(Math.abs(t.rank || 0)))}${k("Performance", prN(nw.pp) + " pp", t.pp, prN(Math.abs(t.pp || 0)))}
      ${k("Accuracy", prN(nw.acc, 2) + "%", t.acc, prN(Math.abs(t.acc || 0), 2) + "%")}${k("Play Count", prN(nw.pc), t.pc, prN(Math.abs(t.pc || 0)))}</div><canvas id="ypChart"></canvas>`;
  }
  const qo = (ic, v, l) => `<div>${shI(ic)}<span style="min-width:0"><b>${v}</b><span>${l}</span></span></div>`;
  const O = (CFG && CFG.overlay) || {};
  const mod = (go, ic, t, d, st) => `<button class="mode" data-go="${go}"><div class="ic">${ic}</div><div class="tt">${t}</div><div class="ds">${d}</div><div class="st">${st || ""}</div></button>`;
  const recent = plays.slice(0, 4).map(p => { const g = shGrade(p); return `<button data-id="${p.id}"><span class="im" style="${p.has_bg ? `background-image:url('/api/bg/${p.id}')` : ""}"></span>
      <span class="t"><b>${esc(p.title || "?")}</b><span>[${esc(p.version || "?")}] · ${ago(p.added)}</span></span>
      <span class="a">${p.acc.toFixed(2)}%<small>${p.combo || 0}x · ${p.miss}✕</small></span><span class="g ${shGC(g)}">${shGL(g)}</span>
      ${p.stars ? `<span class="starp">${p.stars.toFixed(2)} ${shI("star")}</span>` : "<span></span>"}</button>`; }).join("");
  return `<section class="h2">${last && last.has_bg ? `<div class="h2-hero" style="background-image:url('/api/bg/${last.id}')"></div>` : ""}
    <div class="h2-top"><div class="h2-hi"><div class="h2-date">${(() => { const h = new Date().getHours(); return (h < 5 ? "Late night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening") + " · " + new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }); })()}</div><div class="wb">Welcome back,</div><h2>${esc(name || "player")}<i>!</i></h2><div class="tl">Analyze. Improve. Perform.</div><div class="bar"></div>${shHeroStrip(plays, me, pm)}</div>
      <div class="h2-tools"><button class="h2-edit" id="h2edit" title="Customize your home: move, resize and hide cards">${shI("grid")}<span>Customize</span></button><button class="h2-search" id="h2s">${shI("search")}<span>Search for maps, plays or commands…</span><kbd>Ctrl + K</kbd></button>
        <div class="h2-pill" tabindex="0"><span class="dot ${onN ? "on" : ""}"></span>${onN}/${stats.length} connected<div class="pop">${stats.map(s => `<span class="pill"><span class="dot ${s[1] ? "on" : ""}"></span>${s[0]}</span>`).join("")}<span class="pill">${st ? idxText(st) : ""}</span></div></div></div></div>
    <div class="h2-grid">
      <div class="hc g7" data-hk="latest"><h4>${shI("chart")}Latest Performance${last ? `<button class="lk" data-open="${last.id}">View analysis ${shI("chev")}</button>` : ""}</h4>${lp}</div>
      <div class="hc g5" data-hk="profile"><h4>${shI("user")}Your Profile<button class="lk" data-goto="profile">View profile ${shI("chev")}</button></h4>${yp}</div>
      <div class="hc g4" data-hk="overview"><h4>${shI("cube")}Quick Overview</h4><div class="qo">${shQuickVals(plays)}</div></div>
      <div class="hc g8" data-hk="modules"><h4>${shI("cube")}Modules</h4><div class="mods6">
        ${mod("scores", OSU_IC.scores, "Live Analysis", "after every score", last ? "" : "")}
        ${mod("studio", OSU_IC.studio, "Studio", job ? `rendering ${Math.round(job.progress || 0)}%` : "render & edit")}
        ${mod("tablet", OSU_IC.tablet, "Tablet & Area", on && a ? `${a.w.toFixed(1)}×${a.h.toFixed(1)} mm` : "OTD · area")}
        ${mod("overlay", OSU_IC.overlay, "Song-select Overlay", O.ingame || O.window ? "on" : "in-game · OBS")}
        ${mod("profile", OSU_IC.profile, "Profile", "stats & progress")}
        ${mod("keyboard", PR_KEYIC, "Keyboard", "keys · travel · stream BPM")}
        ${mod("suggest", PR_SGIC, "Map Suggestions", "maps for your skill")}
        ${mod("session", PR_SRIC, "Session Review", typeof hsHomeStatus === "function" ? hsHomeStatus() : "after every session")}
        ${mod("progress", PR_PGIC, "Progress", "your plays over the years")}
      </div></div>
      <div class="hc g4 r3" data-hk="recent"><h4>${shI("clock")}Recent Scores<button class="lk" data-goto="list">View all ${shI("chev")}</button></h4><div class="rs">${recent || `<div class="ypnone">No scores yet.</div>`}</div></div>
      <div class="hc g4 r3" data-hk="form"><h4>${shI("pulse")}Your Form<small>${me ? "last " + Math.min(30, plays.filter(p => p.player === me && p.passed !== false).length) + " plays" : ""}</small></h4>${(() => { const s = homeSide(); const m = s.match(/<div class="hw"><h4>[\s\S]*?<canvas id="hwForm"><\/canvas><\/div>/); return m ? m[0] : `<div class="ypnone">Play a few maps first.</div>`; })()}</div>
      <div class="hc g4 r3" data-hk="limits"><h4>${shI("bolt")}Your Limits<small>streams & jumps</small></h4>${limitsWidget() || `<div class="ypnone">Needs a few plays with streams or jumps.</div>`}</div>
      ${shExtraCards({ plays, last, me, a, on, job, O, otd })}
    </div></section>`;
}
const PR_PGIC = `<svg class="oic" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 40h36" stroke="#ffffff66" stroke-width="1.6" stroke-linecap="round"/><rect x="9" y="28" width="6" height="10" rx="1.5" fill="#ffffff22"/><rect x="18" y="23" width="6" height="15" rx="1.5" fill="#ffffff33"/><rect x="27" y="17" width="6" height="21" rx="1.5" fill="color-mix(in srgb,var(--accent) 45%,transparent)"/><rect x="36" y="10" width="6" height="28" rx="1.5" fill="var(--accent)"/><path d="M8 22l10-6 9 3 12-11" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 8h5v5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const PR_SRIC = `<svg class="oic" viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="9" width="38" height="30" rx="5" fill="#ffffff10" stroke="#ffffff66" stroke-width="1.6"/><rect x="9" y="13" width="9" height="22" rx="2" fill="#7dd3fc22"/><rect x="18" y="13" width="12" height="22" rx="2" fill="color-mix(in srgb,var(--accent) 25%,transparent)"/><rect x="30" y="13" width="9" height="22" rx="2" fill="#fb718522"/><path d="M10 31l5-6 5 1 5-9 5 3 4 7 4 2" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25" cy="17" r="2.2" fill="#fff"/></svg>`;
const PR_SGIC = `<svg class="oic" viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="15" width="26" height="18" rx="4" fill="#ffffff10" stroke="#ffffff66" stroke-width="1.6"/><rect x="10" y="19" width="7" height="10" rx="2" fill="color-mix(in srgb,var(--accent) 55%,#000)"/><path d="M20 21h8M20 26h5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M36 9l1.8 4.7L42.5 15.5l-4.7 1.8L36 22l-1.8-4.7-4.7-1.8 4.7-1.8z" fill="var(--accent)"/><path d="M40 27l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#fff"/></svg>`;
const PR_KEYIC = `<svg class="oic" viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="12" width="38" height="24" rx="5" fill="#ffffff10" stroke="#ffffff66" stroke-width="1.6"/><rect x="11" y="18" width="10" height="10" rx="2.5" fill="color-mix(in srgb,var(--accent) 70%,#000)" stroke="#fff" stroke-width="1.4"/><rect x="27" y="18" width="10" height="10" rx="2.5" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M14 31h4" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/></svg>`;

/* ---- home dashboard editor (Customize): widgets for every feature, switch on/off, drag anywhere – the other cards in a row resize to make room (saved per PC) */
const HW = {   // every card that can live on Home: name, group, icon, default width weight
  latest:   { n: "Latest Performance", g: "Overview", ic: "latest",   w: 7 },
  profile:  { n: "Your Profile",       g: "Overview", ic: "user",     w: 5 },
  overview: { n: "Quick Overview",     g: "Overview", ic: "cube",     w: 4 },
  modules:  { n: "Modules",            g: "Overview", ic: "grid",     w: 8 },
  recent:   { n: "Recent Scores",      g: "Overview", ic: "clock",    w: 4 },
  live:     { n: "Live Analysis",      g: "Analysis", ic: "play",     w: 4 },
  misses:   { n: "Why you miss",       g: "Analysis", ic: "target",   w: 4 },
  form:     { n: "Your Form",          g: "Analysis", ic: "pulse",    w: 4 },
  limits:   { n: "Your Limits",        g: "Analysis", ic: "bolt",     w: 4 },
  session:  { n: "Session Review",     g: "History",  ic: "session",  w: 4 },
  progress: { n: "Progress",           g: "History",  ic: "progress", w: 4 },
  maphist:  { n: "Map History",        g: "History",  ic: "chart",    w: 4 },
  tablet:   { n: "Tablet & Area",      g: "Input",    ic: "tablet",   w: 4 },
  keyboard: { n: "Keyboard",           g: "Input",    ic: "keyboard", w: 4 },
  suggest:  { n: "Map Suggestions",    g: "Tools",    ic: "suggest",  w: 4 },
  studio:   { n: "Studio",             g: "Tools",    ic: "studio",   w: 4 },
  overlay:  { n: "Song-select Overlay",g: "Tools",    ic: "overlay",  w: 4 }
};
const HL_NAMES = Object.fromEntries(Object.entries(HW).map(([k, v]) => [k, v.n]));
const HL_DEF_ROWS = window.UI_NOVA ? [["latest", "recent"], ["overview", "profile"], ["form", "limits"]] : [["latest", "profile"], ["overview", "modules"], ["recent", "form", "limits"]];
const HL_KEY = window.UI_NOVA ? "osr_home_nx" : "osr_home";   // each interface keeps its own Home layout
if(window.UI_NOVA) HW.recent.w = 5;
const HL_SIZES = [[3, "S"], [5, "M"], [7, "L"], [10, "XL"]];
// values Quick Overview can show (4 at a time)
const QO_OPTS = { n: "Scores analyzed", acc: "Avg. accuracy", best: "Best pp", ur: "Avg. unstable rate", fc: "Full combos", stars: "Avg. stars", miss: "Misses per play", pass: "Pass rate", combo: "Best combo" };
const QO_DEF = ["n", "acc", "best", "ur"];
let HL = (() => { try{ return JSON.parse(localStorage.getItem(HL_KEY) || "null") || {}; }catch(_){ return {}; } })();
let HL_EDIT = false;
function hlSave(){ try{ localStorage.setItem(HL_KEY, JSON.stringify(HL)); }catch(_){} api("/api/settings", { method: "POST", body: JSON.stringify({ [window.UI_NOVA ? "ui_home_nx" : "ui_home"]: HL }) }).catch(() => {}); }
const hlW = (k, w) => Math.max(1, Math.min(12, +w || (HW[k] || {}).w || 4));
// rows of { k, w }; built from the old order/hidden settings the first time
function hlRows(){
  if(!Array.isArray(HL.rows)){
    const hid = new Set(HL.hidden || []), sz = HL.size || {};
    let rows = HL_DEF_ROWS.map(r => r.slice());
    if(Array.isArray(HL.order) && HL.order.length){   // old editor: a flat order -> rows of about 12 columns
      rows = []; let cur = [], sum = 0;
      HL.order.forEach(k => { if(!HW[k]) return; const w = sz[k] || HW[k].w; if(sum + w > 12 && cur.length){ rows.push(cur); cur = []; sum = 0; } cur.push(k); sum += w; });
      if(cur.length) rows.push(cur);
      HL_DEF_ROWS.flat().forEach(k => { if(!HL.order.includes(k)) rows.push([k]); });
    }
    HL.rows = rows.map(r => r.filter(k => !hid.has(k)).map(k => ({ k, w: hlW(k, sz[k]) }))).filter(r => r.length);
  }
  const seen = new Set();
  return HL.rows.map(r => r.filter(c => c && HW[c.k] && !seen.has(c.k) && seen.add(c.k))).filter(r => r.length);
}
function hlOn(k){ return hlRows().some(r => r.some(c => c.k === k)); }
function hlSetRows(rows){ HL.rows = rows.filter(r => r.length); delete HL.order; delete HL.hidden; delete HL.size; hlSave(); }

/* the extra feature cards (built with the rest of Home; only the switched-on ones are shown) */
function shExtraCards(o){
  const { plays, last, me, a, on, job, O, otd } = o;
  const go = (v, t) => `<button class="lk" data-goto="${v}">${t || "Open"} ${shI("chev")}</button>`;
  const kv = (l, v) => `<div class="hx-kv"><span>${l}</span><b>${v}</b></div>`;
  const mine = plays.filter(p => !me || p.player === me);
  const RN = { aim: "Aim", notelock: "Notelock", shead: "Slider head", sbreak: "Slider break", send: "Slider end", early: "Too early", late: "Too late", nopress: "No press", away: "Cursor away", skipped: "Skipped", failed: "After fail" };
  const reasonsOf = L => { const r = {}; L.forEach(p => Object.entries(p.reasons || {}).forEach(([k, n]) => { if(k !== "skipped" && k !== "failed") r[k] = (r[k] || 0) + (+n || 0); })); return Object.entries(r).sort((x, y) => y[1] - x[1]); };
  const bars = E => { const t = E.reduce((s, x) => s + x[1], 0) || 1; return E.slice(0, 4).map(([k, n]) => `<div class="hx-bar"><span>${RN[k] || k}</span><i><em style="width:${Math.round(100 * n / t)}%"></em></i><b>${Math.round(100 * n / t)}%</b></div>`).join(""); };
  const C = {};
  C.live = last ? `${kv("Last score", esc(last.title || "?"))}${kv("Result", `${last.acc.toFixed(2)}% · ${last.miss}✕`)}${bars(reasonsOf([last])) || `<div class="ypnone">No misses – clean run.</div>`}` : `<div class="ypnone">Play a map with osu!review open.</div>`;
  const m30 = mine.slice(0, 30), ER = reasonsOf(m30);
  C.misses = ER.length ? `<div class="hx-sub">last ${m30.length} plays · ${ER.reduce((s, x) => s + x[1], 0)} misses</div>${bars(ER)}` : `<div class="ypnone">No misses to look at yet.</div>`;
  C.session = (() => { try{ const s = typeof hsSessions === "function" && hsSessions()[0]; if(!s) return `<div class="ypnone">Your first session shows up after a few plays.</div>`;
    const P = s.plays || [], bp = Math.max(0, ...P.map(p => p.pp || 0)), aa = P.length ? P.reduce((x, p) => x + (p.acc || 0), 0) / P.length : 0;
    return `${kv("When", typeof hsHomeStatus === "function" ? hsHomeStatus() : "")}${kv("Plays", P.length)}${kv("Best", Math.round(bp) + "pp")}${kv("Avg. accuracy", aa.toFixed(2) + "%")}`; }catch(_){ return `<div class="ypnone">–</div>`; } })();
  C.progress = (() => { const L = mine.filter(p => p.passed !== false).slice().sort((x, y) => (x.played || x.added) - (y.played || y.added)); if(L.length < 6) return `<div class="ypnone">Needs a few more plays.</div>`;
    const k = Math.min(20, Math.floor(L.length / 2)), av = A => A.reduce((s, p) => s + p.acc, 0) / A.length, d = av(L.slice(-k)) - av(L.slice(0, k));
    const first = new Date((L[0].played || L[0].added) * 1000).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
    return `${kv("Plays", L.length)}${kv("Since", first)}${kv("Accuracy, first vs. last " + k, `<span class="${d >= 0 ? "pr-up" : "pr-down"}">${d >= 0 ? "▲" : "▼"} ${Math.abs(d).toFixed(2)}%</span>`)}`; })();
  C.maphist = (() => { if(!last || typeof mhCount !== "function") return `<div class="ypnone">–</div>`; const n = mhCount(last.id);
    return `${kv("Map", esc(last.title || "?"))}${kv("Your scores on it", n)}${n >= 2 ? `<button class="btn small" data-mhh="${last.id}">Compare then vs. now</button>` : `<div class="hx-sub">Play it again to compare.</div>`}`; })();
  C.tablet = on && a ? `${kv("Area", `${a.w.toFixed(1)} × ${a.h.toFixed(1)} mm`)}${kv("Tablet", esc(((otd && otd.status && otd.status.tablets) || []).join(", ") || "connected"))}${otd && otd.hz && otd.hz.avg ? kv("Report rate", Math.round(otd.hz.avg) + " Hz") : ""}` : `<div class="ypnone">OpenTabletDriver isn't running.</div>`;
  C.keyboard = (() => { const an = typeof KB !== "undefined" && KB && KB.live && KB.live.analog; const dv = an && (an.devices || []).join(", ");
    return dv ? `${kv("Keyboard", esc(dv))}${["K1", "K2"].map(k => { const x = an.keys && an.keys[k]; return x ? kv(k, `${(x.act * 4).toFixed(2)} mm act${x.rt ? " · RT" : ""}`) : ""; }).join("")}` : `<div class="hx-sub">Key presses, chatter and stream BPM of your keys.</div>`; })();
  C.suggest = `<div class="hx-sub">Maps in your skill range for the mods you pick, with pp and a direct download.</div>`;
  C.studio = job ? `${kv("Rendering", Math.round(job.progress || 0) + "%")}<div class="hx-bar"><span></span><i><em style="width:${Math.round(job.progress || 0)}%"></em></i><b></b></div>` : `<div class="hx-sub">Render your best replays as video with HUD and key overlay.</div>`;
  C.overlay = `${kv("In game", O.ingame ? "on" : "off")}${kv("Own window / OBS", O.window || O.obs ? "on" : "off")}`;
  const GO = { live: ["list", "All scores"], misses: last ? null : null, session: ["session"], progress: ["progress"], tablet: ["tablet"], keyboard: ["keyboard"], suggest: ["suggest"], studio: ["studio"], overlay: ["overlay"] };
  return Object.keys(C).map(k => `<div class="hc hx" data-hk="${k}"><h4>${shI(HW[k].ic)}${HW[k].n}${GO[k] ? go(GO[k][0], GO[k][1]) : k === "live" || k === "misses" ? (last ? `<button class="lk" data-open="${last.id}">View analysis ${shI("chev")}</button>` : "") : ""}</h4>${C[k]}</div>`).join("");
}
// Quick Overview: the 4 values the user picked
function shQuickVals(plays){
  const P = plays, pass = P.filter(p => p.passed !== false), avg = (L, f) => { const v = L.map(f).filter(x => x != null && isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const V = {
    n: ["trophy", P.length],
    acc: ["star", (x => x != null ? x.toFixed(2) + "%" : "–")(avg(P, p => p.acc))],
    best: ["chart", (x => x ? Math.round(x) + "pp" : "–")(Math.max(0, ...P.map(p => p.pp || 0)))],
    ur: ["pulse", (x => x != null ? x.toFixed(1) : "–")(avg(P, p => p.ur))],
    fc: ["target", pass.filter(p => !p.miss).length],
    stars: ["star", (x => x != null ? x.toFixed(2) + "★" : "–")(avg(P, p => p.stars))],
    miss: ["X", (x => x != null ? x.toFixed(1) : "–")(avg(pass, p => p.miss))],
    pass: ["bolt", P.length ? Math.round(100 * pass.length / P.length) + "%" : "–"],
    combo: ["latest", Math.max(0, ...P.map(p => p.combo || 0)) + "x"]
  };
  const pick = (Array.isArray(HL.qo) && HL.qo.length ? HL.qo : QO_DEF).filter(k => V[k]).slice(0, 4);
  return pick.map(k => `<div>${shI(V[k][0])}<span style="min-width:0"><b>${V[k][1]}</b><span>${QO_OPTS[k]}</span></span></div>`).join("");
}

function homeLayout(){
  const G = document.querySelector(".h2-grid"); if(!G) return;
  G.classList.add("hl2");
  const cards = [...G.querySelectorAll(".hc[data-hk]")], by = Object.fromEntries(cards.map(c => [c.dataset.hk, c]));
  let pool = G.querySelector(":scope > .hl-pool"); if(!pool){ pool = document.createElement("div"); pool.className = "hl-pool"; }
  cards.forEach(c => { c.querySelector(".hl-bar")?.remove(); c.classList.remove("hl-hold"); pool.appendChild(c); });
  [...G.children].forEach(ch => { if(ch !== pool) ch.remove(); });
  hlRows().forEach((r, ri) => {
    const row = document.createElement("div"); row.className = "h2-row";
    r.forEach(cell => { const c = by[cell.k]; if(!c) return; c.style.flex = `${cell.w} 1 0`; row.appendChild(c);
      if(HL_EDIT) c.insertAdjacentHTML("afterbegin", `<div class="hl-bar"><span class="hl-grip" title="Drag to move">⠿</span><b>${HW[cell.k].n}</b><span class="hl-sz">${HL_SIZES.map(([v, l]) => `<button data-hs="${v}" class="${cell.w === v ? "on" : ""}" title="Width">${l}</button>`).join("")}</span><button class="hl-eye" title="Remove from Home">✕</button></div>`); });
    if(row.children.length) G.appendChild(row);
  });
  G.appendChild(pool);
  document.body.classList.toggle("hl-edit", HL_EDIT);
  hlPanel();
  let bar = document.getElementById("hlDone");
  if(HL_EDIT && !bar){ G.insertAdjacentHTML("beforebegin", `<div class="hl-top" id="hlDone"><span>${shI("grid")} Drag a card by its bar anywhere – cards in the same row make room. Switch widgets on and off on the right.</span><button class="btn small" id="hlReset">Reset layout</button><button class="btn small primary" id="hlOk">Done</button></div>`);
    $("#hlOk").onclick = () => { HL_EDIT = false; homeLayout(); hlResize(); };
    $("#hlReset").onclick = () => { HL = {}; hlSave(); HL_EDIT = false; if(typeof renderHome === "function") renderHome(); else showView("home"); }; }
  if(!HL_EDIT && bar) bar.remove();
  if(HL_EDIT){
    G.querySelectorAll(".h2-row > .hc").forEach(c => { const k = c.dataset.hk, b = c.querySelector(".hl-bar");
      b.querySelectorAll("[data-hs]").forEach(x => x.onclick = e => { e.stopPropagation(); hlSetRows(hlRows().map(r => r.map(cl => cl.k === k ? { k, w: +x.dataset.hs } : cl))); homeLayout(); hlResize(); });
      b.querySelector(".hl-eye").onclick = e => { e.stopPropagation(); hlToggle(k, false); };
      b.onpointerdown = e => { if(e.button !== 0 || e.target.closest("button")) return; hlDrag(e, k); }; });
  }
}
const hlResize = () => setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
function hlToggle(k, on){
  let rows = hlRows().map(r => r.filter(c => c.k !== k));
  if(on){ const lastR = rows[rows.length - 1]; if(lastR && lastR.length < 3) lastR.push({ k, w: hlW(k) }); else rows.push([{ k, w: hlW(k) }]); }
  hlSetRows(rows); homeLayout(); hlResize();
}
// the widget list in the Customize window
function hlPanel(){
  let P = document.getElementById("hlPanel");
  if(!HL_EDIT){ P && P.remove(); return; }
  if(!P){ P = document.createElement("aside"); P.id = "hlPanel"; document.body.appendChild(P); }
  const groups = [...new Set(Object.values(HW).map(v => v.g))], q = (P.dataset.q || "").toLowerCase();
  const qo = Array.isArray(HL.qo) && HL.qo.length ? HL.qo : QO_DEF;
  P.innerHTML = `<div class="hlp-h">${shI("grid")}<b>Home widgets</b><span>${Object.keys(HW).filter(hlOn).length} / ${Object.keys(HW).length}</span></div>
    <input class="hlp-q" placeholder="Search widgets" value="${esc(P.dataset.q || "")}">
    <div class="hlp-l">${groups.map(g => { const L = Object.entries(HW).filter(([k, v]) => v.g === g && (!q || v.n.toLowerCase().includes(q))); if(!L.length) return "";
      return `<div class="hlp-g">${g}</div>` + L.map(([k, v]) => `<div class="hlp-i ${hlOn(k) ? "on" : ""}" data-wk="${k}" title="Drag onto Home, or use the switch">${shI(v.ic)}<span>${v.n}</span><button class="hlp-sw" data-sw="${k}" aria-label="${v.n} on/off"></button></div>`
        + (k === "overview" && hlOn(k) ? `<div class="hlp-qo"><small>Show these 4 values:</small>${Object.entries(QO_OPTS).map(([qk, ql]) => `<button class="${qo.includes(qk) ? "on" : ""}" data-qo="${qk}">${ql}</button>`).join("")}</div>` : "")).join(""); }).join("")}</div>`;
  const inp = P.querySelector(".hlp-q"); inp.oninput = () => { P.dataset.q = inp.value; hlPanel(); const i = document.querySelector("#hlPanel .hlp-q"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
  P.querySelectorAll("[data-sw]").forEach(b => b.onclick = e => { e.stopPropagation(); const k = b.dataset.sw; hlToggle(k, !hlOn(k)); });
  P.querySelectorAll("[data-qo]").forEach(b => b.onclick = () => { let s = (Array.isArray(HL.qo) && HL.qo.length ? HL.qo : QO_DEF).slice(); const k = b.dataset.qo;
    if(s.includes(k)){ if(s.length > 1) s = s.filter(x => x !== k); } else { s.push(k); if(s.length > 4) s.shift(); }
    HL.qo = s; hlSave(); if(typeof renderHome === "function") renderHome(); });
  P.querySelectorAll(".hlp-i").forEach(it => it.onpointerdown = e => { if(e.button !== 0 || e.target.closest("button")) return; hlDrag(e, it.dataset.wk); });
}
// drag a card (or a widget from the list) – a placeholder takes its place live, the cards around it shrink and grow
function hlDrag(e, k){
  e.preventDefault();
  const G = document.querySelector(".h2-grid"); if(!G) return;
  const src = G.querySelector(`.h2-row > .hc[data-hk="${k}"]`), w = (hlRows().flat().find(c => c.k === k) || {}).w || hlW(k);
  const sx = e.clientX, sy = e.clientY; let started = false, ghost = null, ph = null, lastKey = "";
  const begin = () => { started = true; document.body.classList.add("hl-dragging");
    ghost = document.createElement("div"); ghost.className = "hl-ghost"; ghost.innerHTML = `${shI(HW[k].ic)}<b>${HW[k].n}</b>`; document.body.appendChild(ghost);
    ph = document.createElement("div"); ph.className = "hl-ph"; ph.style.flex = `${w} 1 0`;
    if(src){ src.classList.add("hl-hold"); src.parentElement.insertBefore(ph, src); } };
  const cleanRows = () => G.querySelectorAll(".h2-row.hl-new").forEach(r => { if(!r.querySelector(".hl-ph")) r.remove(); });
  const place = (row, before, key) => { if(key === lastKey) return; lastKey = key; if(row) row.insertBefore(ph, before || null); cleanRows(); hlResize(); };
  const mv = ev => {
    if(!started){ if(Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return; begin(); }
    ghost.style.left = ev.clientX + 12 + "px"; ghost.style.top = ev.clientY + 10 + "px";
    const rows = [...G.querySelectorAll(":scope > .h2-row")].filter(r => [...r.children].some(c => c !== ph && !c.classList.contains("hl-hold")) || r.classList.contains("hl-new"));
    const gr = G.getBoundingClientRect(), y = ev.clientY, x = ev.clientX;
    if(x < gr.left - 60 || x > gr.right + 40 || y < gr.top - 60 || y > gr.bottom + 80){ if(lastKey !== "out"){ lastKey = "out"; ph.remove(); cleanRows(); } return; }
    // between two rows (or above / below all) -> a new row
    for(let i = 0; i <= rows.length; i++){
      const above = rows[i - 1], below = rows[i];
      const top = above ? above.getBoundingClientRect().bottom - 14 : -1e9, bot = below ? below.getBoundingClientRect().top + 14 : 1e9;
      if(y > top && y < bot && !(below && below.classList.contains("hl-new")) && !(above && above.classList.contains("hl-new"))){
        const key = "nr" + i; if(key === lastKey) return;
        const nr = document.createElement("div"); nr.className = "h2-row hl-new"; G.insertBefore(nr, below || G.querySelector(":scope > .hl-pool")); nr.appendChild(ph);
        lastKey = key; cleanRows(); hlResize(); return; }
    }
    // inside a row -> before / after the card under the pointer
    const row = rows.find(r => { const b = r.getBoundingClientRect(); return y >= b.top && y <= b.bottom; }); if(!row) return;
    const cs = [...row.children].filter(c => c !== ph && !c.classList.contains("hl-hold"));
    let before = null, idx = cs.length; for(let i = 0; i < cs.length; i++){ const b = cs[i].getBoundingClientRect(); if(x < b.left + b.width / 2){ before = cs[i]; idx = i; break; } }
    place(row, before, "r" + rows.indexOf(row) + ":" + idx);
  };
  const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); document.body.classList.remove("hl-dragging");
    if(!started) return;
    ghost.remove();
    if(ph.isConnected){   // read the new layout straight from the screen
      const old = Object.fromEntries(hlRows().flat().map(c => [c.k, c.w]));
      const rows = [...G.querySelectorAll(":scope > .h2-row")].map(r => [...r.children].map(c => c === ph ? { k, w } : (c.classList.contains("hl-hold") || !c.dataset.hk ? null : { k: c.dataset.hk, w: old[c.dataset.hk] || hlW(c.dataset.hk) })).filter(Boolean));
      hlSetRows(rows);
    }
    ph.remove(); homeLayout(); hlResize(); };
  addEventListener("pointermove", mv); addEventListener("pointerup", up);
}

function shHomeBind(){
  const V = $("#view");
  $("#h2edit") && ($("#h2edit").onclick = () => { HL_EDIT = !HL_EDIT; homeLayout(); });
  homeLayout();
  $("#h2s") && ($("#h2s").onclick = openCmd);
  V.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { showViewQuiet("scores"); select(b.dataset.open); });
  V.querySelectorAll("[data-goto]").forEach(b => b.onclick = () => { const m = document.querySelector(`.mode[data-go="${b.dataset.goto}"]`); m ? sceneChange(m, b.dataset.goto) : showView(b.dataset.goto); });
  V.querySelectorAll(".rs [data-id]").forEach(b => b.onclick = () => shOpenFromRow(b, b.dataset.id));
  V.querySelectorAll("[data-qk]").forEach(b => b.onclick = () => shQuick("keys"));
  V.querySelectorAll("[data-mhh]").forEach(b => b.onclick = () => typeof openMapHistory === "function" && openMapHistory(b.dataset.mhh));
  shLpLine(); shYpChart();
}
function shLpLine(){
  const cv = $("#lpLine"); if(!cv) return; autoSize(cv, shLpLine);
  const P = APL().filter(p => p.passed !== false).slice(0, 25).reverse(); if(P.length < 2) return;
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext("2d"); g.scale(dpr, dpr);
  const v = P.map(p => p.acc), lo = Math.min(...v), hi = Math.max(...v) || lo + 1, X = i => 4 + i * (W - 10) / (P.length - 1), Y = x => H - 4 - (x - lo) / Math.max(.01, hi - lo) * (H - 10);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, UI.ac + "55"); gr.addColorStop(1, UI.ac + "00");
  g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(i), Y(p.acc)) : g.moveTo(X(i), Y(p.acc))); g.lineTo(X(P.length - 1), H); g.lineTo(X(0), H); g.fillStyle = gr; g.fill();
  g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(i), Y(p.acc)) : g.moveTo(X(i), Y(p.acc))); g.strokeStyle = UI.ac; g.lineWidth = 2; g.lineJoin = "round"; g.shadowColor = UI.ac; g.shadowBlur = 8; g.stroke();
  g.shadowBlur = 0; g.fillStyle = "#fff"; g.beginPath(); g.arc(X(P.length - 1), Y(P[P.length - 1].acc), 3.5, 0, 7); g.fill();
}
function shYpChart(){
  const cv = $("#ypChart"); if(!cv) return; autoSize(cv, shYpChart);
  const sp = ((PR.mini || {}).spark || []).filter(p => p.rank);
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext("2d"); g.scale(dpr, dpr);
  g.font = "11px " + getComputedStyle(document.body).fontFamily;
  if(sp.length < 2){ g.fillStyle = "rgba(255,255,255,.45)"; g.fillText("Your rank curve fills up as you play with osu!review open.", 0, H / 2); return; }
  const rk = sp.map(p => p.rank), lo = Math.min(...rk), hi = Math.max(...rk), L = 58, pad = Math.max(1, (hi - lo) * .1);
  const X = i => L + i * (W - L - 8) / (sp.length - 1), Y = r => 6 + (r - (lo - pad)) / ((hi + pad) - (lo - pad)) * (H - 26);
  g.fillStyle = "rgba(255,255,255,.5)"; g.textAlign = "right"; [lo, hi].forEach(r => g.fillText("#" + prN(r), L - 8, Y(r) + 4));
  g.textAlign = "left"; g.fillText(`${sp.length} days ago`, L, H - 3); g.textAlign = "right"; g.fillText("today", W - 4, H - 3);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, UI.ac + "50"); gr.addColorStop(1, UI.ac + "00");
  g.beginPath(); sp.forEach((p, i) => i ? g.lineTo(X(i), Y(p.rank)) : g.moveTo(X(i), Y(p.rank))); g.lineTo(X(sp.length - 1), H - 18); g.lineTo(X(0), H - 18); g.fillStyle = gr; g.fill();
  g.beginPath(); sp.forEach((p, i) => i ? g.lineTo(X(i), Y(p.rank)) : g.moveTo(X(i), Y(p.rank))); g.strokeStyle = UI.ac; g.lineWidth = 2; g.shadowColor = UI.ac; g.shadowBlur = 8; g.stroke(); g.shadowBlur = 0;
  g.fillStyle = "#fff"; g.beginPath(); g.arc(X(sp.length - 1), Y(sp[sp.length - 1].rank), 3.5, 0, 7); g.fill();
}

/* ---------------------------------------------------------------- scores page */
function shFiltered(){
  const f = SH.f, q = f.q.trim().toLowerCase(), now = Date.now() / 1000;
  const dmax = { today: (Date.now() - new Date().setHours(0, 0, 0, 0)) / 1000, "7": 7 * 86400, "30": 30 * 86400 }[f.date];
  let L = APL().filter(p => {
    if(q && !`${p.title} ${p.artist} ${p.version} ${p.player}`.toLowerCase().includes(q)) return false;
    if(f.player && !String(p.player || "").toLowerCase().includes(f.player.toLowerCase())) return false;
    if(f.stars && !(p.stars >= f.stars)) return false;
    if(dmax && now - p.added > dmax) return false;
    if(f.fc && (p.miss || p.passed === false)) return false;
    if(f.src === "stable" && p.lazer) return false;
    if(f.src === "lazer" && !p.lazer) return false;
    if(f.mods !== "any"){ const m = (p.mods || []).filter(x => !["NF", "SO", "SD", "PF", "TD", "CL"].includes(x)).join("").replace("NC", "DT"); if(f.mods === "NM" ? m !== "" : m !== f.mods) return false; }
    return true; });
  const key = { date: p => -p.added, pp: p => -(p.pp || 0), acc: p => -p.acc, stars: p => -(p.stars || 0), miss: p => p.miss, title: p => String(p.title || "").toLowerCase() }[SH.sort];
  L = L.slice().sort((a, b) => { const x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0; });
  return L;
}
function renderScoresPage(){
  $("#empty").style.display = "none"; const V = $("#view"); V.style.display = "block";
  const f = SH.f, L = shFiltered(), pages = Math.max(1, Math.ceil(L.length / SH.per)); SH.page = Math.min(SH.page, pages);
  const rows = L.slice((SH.page - 1) * SH.per, SH.page * SH.per);
  const sel = (id, opts, v) => `<select id="${id}">${opts.map(([k, l]) => `<option value="${k}" ${String(v) === String(k) ? "selected" : ""}>${l}</option>`).join("")}</select>`;
  const all = APL();
  const avg = f2 => { const v = L.map(f2).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const R = {}; let rn = 0; L.forEach(p => { for(const k in (p.reasons || {})){ if(k === "failed") continue; R[k] = (R[k] || 0) + p.reasons[k]; rn += p.reasons[k]; } });
  const rs = Object.entries(R).sort((a, b) => b[1] - a[1]), top4 = rs.slice(0, 4), other = rs.slice(4).reduce((a, x) => a + x[1], 0);
  const rl = k => REASON[k] ? REASON[k]({ off_px: 0, dir: 0, cursor_dist: 9, err: 0 })[0] : k;
  const G = {}; L.forEach(p => { const g = shGL(shGrade(p)); G[g] = (G[g] || 0) + 1; });
  const pgBtns = []; for(let i = 1; i <= pages; i++){ if(i <= 2 || i > pages - 2 || Math.abs(i - SH.page) <= 1) pgBtns.push(i); else if(pgBtns[pgBtns.length - 1] !== "…") pgBtns.push("…"); }
  const row = p => { const g = shGrade(p); return `<button class="scrow" data-id="${p.id}"><span class="im" style="${p.has_bg ? `background-image:url('/api/bg/${p.id}')` : ""}"></span>
      <span class="t"><b>${esc(p.title || "?")}</b><span>${esc(p.artist || "")}${p.artist ? " · " : ""}[${esc(p.version || "?")}] · ${esc(p.player || "")}</span>
        <span class="tg">${p.mods.length ? `<span class="tag">${esc(p.mods.join(""))}</span>` : ""}${p.passed === false ? '<span class="tag fail">FAIL</span>' : ""}${p.lazer ? '<span class="tag lazer">lazer</span>' : ""}${p.offlineTag ? '<span class="tag">offline</span>' : ""}</span></span>
      <span class="g ${shGC(g)}">${shGL(g)}</span><span class="c">${p.acc.toFixed(2)}%</span><span class="c xs" style="color:${p.miss ? "#ff8097" : "inherit"}">${p.miss}</span>
      <span class="pp">${p.pp != null ? Math.round(p.pp) + " pp" : "–"}</span><span class="c xs">${p.stars ? p.stars.toFixed(2) + "★" : "–"}</span>
      <span class="d xs">${new Date(p.added * 1000).toLocaleDateString(T("locale"))}</span>${shI("chev")}</button>`; };
  V.innerHTML = `<section class="sp2">
    <div class="hd"><h2>Scores</h2><p>All analyzed plays in <b>osu!review</b>. Search, filter and review your performance.</p>
      <label class="srch">${shI("search")}<input id="sq" placeholder="Search for maps, difficulties, players…" value="${esc(f.q)}" autocomplete="off"></label>
      <div class="flt">
        <label>Mods${sel("fMods", [["any", "Any"], ["NM", "No mod"], ["HD", "HD"], ["HR", "HR"], ["DT", "DT"], ["HDHR", "HDHR"], ["HDDT", "HDDT"], ["EZ", "EZ"]], f.mods)}</label>
        <label>Star rating${sel("fStars", [[0, "≥ 0.00 ★"], [4, "≥ 4 ★"], [5, "≥ 5 ★"], [6, "≥ 6 ★"], [7, "≥ 7 ★"]], f.stars)}</label>
        <label>Date${sel("fDate", [["all", "All time"], ["today", "Today"], ["7", "Last 7 days"], ["30", "Last 30 days"]], f.date)}</label>
        <label>Player<input type="text" id="fPlayer" value="${esc(f.player)}" placeholder="any"></label>
        <label class="fc"><input type="checkbox" id="fFc" ${f.fc ? "checked" : ""}>Only FCs</label>
        <label>Mode<span class="seg2">${["all", "stable", "lazer"].map(s => `<button data-src="${s}" class="${f.src === s ? "on" : ""}">${s}</button>`).join("")}</span></label>
        <button class="btn" id="fReset" style="margin-bottom:1px">${shI("reset")}Reset</button>
      </div></div>
    <div><div class="sbar"><span>${L.length} score${L.length === 1 ? "" : "s"} found</span><span class="sp"></span>Sort by
        ${sel("fSort", [["date", "Date (newest)"], ["pp", "pp"], ["acc", "Accuracy"], ["stars", "Stars"], ["miss", "Fewest misses"], ["title", "Title"]], SH.sort)}
        <span class="vtog"><button data-g="0" class="${SH.grid ? "" : "on"}" title="List">${shI("rows")}</button><button data-g="1" class="${SH.grid ? "on" : ""}" title="Grid">${shI("grid")}</button></span></div>
      <div class="stbl">${SH.grid ? `<div class="sgrid">${rows.map(p => { const g = shGrade(p); return `<button class="scard" data-id="${p.id}">${p.has_bg ? `<div class="bgi" style="background-image:url('/api/bg/${p.id}')"></div>` : ""}<span class="g ${shGC(g)}">${shGL(g)}</span>
          <div class="in"><b style="display:block;margin-right:40px">${esc(p.title || "?")}</b><small style="color:var(--ink2)">[${esc(p.version || "?")}]</small>
          <div style="margin-top:12px;display:flex;gap:10px;font-size:13px"><b>${p.acc.toFixed(2)}%</b><span style="color:var(--accent-l)">${p.pp != null ? Math.round(p.pp) + "pp" : ""}</span><span>${p.miss}✕</span><span>${p.stars ? p.stars.toFixed(2) + "★" : ""}</span></div></div></button>`; }).join("")}</div>`
        : `<div class="scrow head"><span>Map</span><span>(Difficulty)</span><span class="c">Grade</span><span class="c">Accuracy</span><span class="c xs">Misses</span><span class="c">pp</span><span class="c xs">Stars</span><span class="c xs">Date</span><span></span></div>${rows.map(row).join("") || `<div class="ypnone" style="padding:22px">${all.length ? "No score matches these filters." : "No scores yet – play a map with osu!review open, or drop an .osr file here."}</div>`}`}
        <div class="pg"><button data-pg="${SH.page - 1}" ${SH.page <= 1 ? "disabled" : ""}>‹</button>${pgBtns.map(i => i === "…" ? "<span>…</span>" : `<button data-pg="${i}" class="${i === SH.page ? "on" : ""}">${i}</button>`).join("")}<button data-pg="${SH.page + 1}" ${SH.page >= pages ? "disabled" : ""}>›</button>
          <span class="sp"></span><small>${L.length} total · page ${SH.page} of ${pages}</small></div></div></div>
    <aside class="sum">
      <div class="hc"><h4>${shI("chart")}Summary</h4><div class="k4"><div><span>Avg. Accuracy</span><b>${avg(p => p.acc) != null ? avg(p => p.acc).toFixed(2) + "%" : "–"}</b></div>
        <div><span>Best pp</span><b>${L.length ? Math.round(Math.max(0, ...L.map(p => p.pp || 0))) + " pp" : "–"}</b></div><div><span>Total plays</span><b>${L.length}</b></div><div><span>Avg. Star Rating</span><b>${avg(p => p.stars) != null ? avg(p => p.stars).toFixed(2) + " ★" : "–"}</b></div></div></div>
      <div class="hc"><h4>${shI("target")}Most Common Miss Cause</h4>${rn ? top4.map(([k, v], i) => `<div class="mcb ${i ? "" : "top"}"><span>${esc(rl(k))}</span><span>${(v / rn * 100).toFixed(1)}%</span><i><b style="width:${v / rn * 100}%"></b></i></div>`).join("") + (other ? `<div class="mcb"><span>Other</span><span>${(other / rn * 100).toFixed(1)}%</span><i><b style="width:${other / rn * 100}%"></b></i></div>` : "") : `<div class="ypnone">No misses in these plays.</div>`}</div>
      <div class="hc"><h4>${shI("target")}Play Distribution (Grade)</h4><div class="dist"><canvas id="gDist"></canvas><ul>${["SS", "S", "A", "B", "C", "D", "F"].filter(g => G[g]).map(g => `<li><i style="background:${shGradeCol(g)}"></i><b>${g}</b><span>${(G[g] / Math.max(1, L.length) * 100).toFixed(1)}% (${G[g]})</span></li>`).join("")}</ul></div></div>
    </aside></section>`;
  const re = () => { SH.page = 1; renderScoresPage(); };
  const q = $("#sq"); q.oninput = () => { f.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { re(); const n = $("#sq"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 220); };
  $("#fMods").onchange = e => { f.mods = e.target.value; re(); };
  $("#fStars").onchange = e => { f.stars = +e.target.value; re(); };
  $("#fDate").onchange = e => { f.date = e.target.value; re(); };
  $("#fPlayer").onchange = e => { f.player = e.target.value.trim(); re(); };
  $("#fFc").onchange = e => { f.fc = e.target.checked; re(); };
  $("#fSort").onchange = e => { SH.sort = e.target.value; re(); };
  $("#fReset").onclick = () => { SH.f = { q: "", mods: "any", stars: 0, date: "all", player: "", fc: false, src: "all" }; SH.sort = "date"; re(); };
  V.querySelectorAll("[data-src]").forEach(b => b.onclick = () => { f.src = b.dataset.src; re(); });
  V.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { SH.grid = b.dataset.g === "1"; renderScoresPage(); });
  V.querySelectorAll("[data-pg]").forEach(b => b.onclick = () => { SH.page = +b.dataset.pg; renderScoresPage(); $("#main").scrollTop = 0; });
  V.querySelectorAll(".scrow[data-id],.scard[data-id]").forEach(b => b.onclick = () => shOpenFromRow(b, b.dataset.id));
  shDist(G, L.length);
}
function shGradeCol(g){ return { SS: "#ffe9a8", S: "#ffc93d", A: "#ff5fae", B: "#b77bff", C: "#6aa8ff", D: "#ff6b7a", F: "#7c7c8a" }[g]; }
function shDist(G, n){
  const cv = $("#gDist"); if(!cv) return; const dpr = devicePixelRatio || 1, W = 130; cv.width = W * dpr; cv.height = W * dpr; const g = cv.getContext("2d"); g.scale(dpr, dpr);
  let a0 = -Math.PI / 2; const tot = Math.max(1, n);
  ["SS", "S", "A", "B", "C", "D", "F"].forEach(k => { if(!G[k]) return; const a1 = a0 + G[k] / tot * Math.PI * 2;
    g.beginPath(); g.arc(W / 2, W / 2, 52, a0 + .03, a1 - .03); g.strokeStyle = shGradeCol(k); g.lineWidth = 14; g.lineCap = "round"; g.shadowColor = shGradeCol(k); g.shadowBlur = 8; g.stroke(); a0 = a1; });
  g.shadowBlur = 0; g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 24px " + getComputedStyle(document.body).fontFamily; g.fillText(n, W / 2, W / 2 + 4);
  g.font = "12px " + getComputedStyle(document.body).fontFamily; g.fillStyle = "rgba(255,255,255,.6)"; g.fillText("plays", W / 2, W / 2 + 22);
}

/* ---------------------------------------------------------------- studio queue (was the list in the sidebar) */
function shStudioQueue(){
  const Q = $("#stQ"); if(!Q) return; const R = RPL();
  Q.innerHTML = R.map(p => `<button class="qi ${cur && cur.id === p.id ? "on" : ""}" data-id="${p.id}">${p.has_bg ? `<div class="bgi" style="background-image:url('/api/bg/${p.id}')"></div>` : ""}
      <span class="x" data-x="${p.id}" title="Remove from the render folder">✕</span><div class="in"><b>${esc(p.title || "?")}</b><small>[${esc(p.version || "?")}] · ${p.acc.toFixed(2)}%${p.mods.length ? " · " + esc(p.mods.join("")) : ""}</small></div></button>`).join("")
    + `<button class="qadd" id="stQAdd">＋ Add a replay<br><small>drop .osr files anywhere</small></button>`;
  Q.querySelectorAll(".qi").forEach(b => b.onclick = e => { if(e.target.closest(".x")) return; select(b.dataset.id); });
  Q.querySelectorAll(".x").forEach(x => x.onclick = async e => { e.stopPropagation(); const id = x.dataset.x;
    await api(`/api/folder/${id}`, { method: "POST", body: JSON.stringify({ render: false }) }); const q = plays.find(p => p.id === id); if(q) q.render = false;
    if(cur && cur.id === id){ const n = RPL()[0]; if(n) select(n.id); else { cur = null; studioEmpty(); } } await loadList(); shStudioQueue(); });
  const add = $("#stQAdd"); if(add) add.onclick = () => openCmd();
}

/* ---------------------------------------------------------------- tablet drawing */
/* outer shape of common tablets, as margins around the active area (mm) + where the keys sit */
function shTabletBody(name, tw, th){
  const n = String(name || "").toUpperCase();
  let m = { l: tw * .13, r: tw * .13, t: th * .17, b: th * .17, keys: null };
  if(/CTL-?(4100|6100)/.test(n)) m = { l: tw * .16, r: tw * .16, t: th * .5, b: th * .18, keys: { side: "top", n: 4 } };
  else if(/CTL-?(472|672|480|490|680|690)/.test(n)) m = { l: tw * .14, r: tw * .14, t: th * .2, b: th * .2, keys: /480|490|680|690/.test(n) ? { side: "left", n: 4 } : null };
  else if(/PTH|INTUOS PRO/.test(n)) m = { l: tw * .32, r: tw * .1, t: th * .16, b: th * .16, keys: { side: "left", n: 8 } };
  else if(/DECO|STAR|XP-?PEN/.test(n)) m = { l: tw * .26, r: tw * .1, t: th * .14, b: th * .14, keys: { side: "left", n: /MINI|01|02|03/.test(n) ? 6 : 4 } };
  else if(/HUION|H6|H4|HS6|HS1|INSPIROY/.test(n)) m = { l: tw * .24, r: tw * .1, t: th * .14, b: th * .14, keys: { side: "left", n: 4 } };
  m.w = tw + m.l + m.r; m.h = th + m.t + m.b; return m;
}
function shDrawTabletBody(g, B, bx, by, sc, tw, th){
  const ac = (typeof UI !== "undefined" && UI.ac) || "#ff66ab", W = B.w * sc, H = B.h * sc, R = Math.min(W, H) * .07;
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  g.save(); g.shadowColor = ac + "55"; g.shadowBlur = 28;
  const gr = g.createLinearGradient(bx, by, bx, by + H); gr.addColorStop(0, "#2a2733"); gr.addColorStop(1, "#16151c");
  rr(bx, by, W, H, R); g.fillStyle = gr; g.fill(); g.restore();
  rr(bx + .5, by + .5, W - 1, H - 1, R); g.strokeStyle = ac + "88"; g.lineWidth = 1.5; g.stroke();
  rr(bx + 5, by + 5, W - 10, H - 10, R * .8); g.strokeStyle = "#ffffff14"; g.lineWidth = 1; g.stroke();
  // active surface
  const ax = bx + B.l * sc, ay = by + B.t * sc; rr(ax - 4, ay - 4, tw * sc + 8, th * sc + 8, 8); g.fillStyle = "#0f0e14"; g.fill(); g.strokeStyle = "#ffffff1c"; g.stroke();
  // corner marks of the active area
  g.strokeStyle = "#ffffff30"; g.lineWidth = 1.5; const c = 10;
  [[ax, ay, 1, 1], [ax + tw * sc, ay, -1, 1], [ax, ay + th * sc, 1, -1], [ax + tw * sc, ay + th * sc, -1, -1]].forEach(([x, y, dx, dy]) => { g.beginPath(); g.moveTo(x + dx * c, y); g.lineTo(x, y); g.lineTo(x, y + dy * c); g.stroke(); });
  // express keys
  const K = B.keys; if(K){
    g.fillStyle = "#24222c"; g.strokeStyle = "#ffffff22";
    if(K.side === "top"){ const kw = tw * sc / (K.n + 1.2), kh = Math.min(B.t * sc * .32, 22), gap = (tw * sc - kw * K.n) / (K.n + 1), ky = by + B.t * sc * .42 - kh / 2;
      for(let i = 0; i < K.n; i++){ const kx = ax + gap * (i + 1) + kw * i + (i >= K.n / 2 ? gap * .6 : -gap * .2); rr(kx, ky, kw, kh, kh / 2.5); g.fill(); g.stroke(); } }
    else { const kh = th * sc / (K.n * 1.6), kw = Math.min(B.l * sc * .45, 34), kx = bx + B.l * sc * .5 - kw / 2;
      for(let i = 0; i < K.n; i++){ const ky = ay + (th * sc - (kh * K.n + kh * .5 * (K.n - 1))) / 2 + i * kh * 1.5; rr(kx, ky, kw, kh, 5); g.fill(); g.stroke(); } }
  }
  // status light
  g.fillStyle = ac; g.shadowColor = ac; g.shadowBlur = 8; g.beginPath(); g.arc(bx + W - Math.max(14, B.r * sc * .45), by + Math.max(12, B.t * sc * .3), 2.6, 0, 7); g.fill(); g.shadowBlur = 0;
}
/* heat map of pen positions: soft glowing dots, hot where many overlap */
function shHeat(g, pts, r){
  if(!pts.length) return;
  g.save(); g.globalCompositeOperation = "lighter";
  const a = Math.max(.012, Math.min(.12, 22 / pts.length));
  pts.forEach(([x, y], i) => { g.fillStyle = i % 3 ? `rgba(200,60,255,${a})` : `rgba(255,90,170,${a})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  g.fillStyle = `rgba(255,210,120,${a * .5})`; pts.forEach(([x, y], i) => { if(i % 2) return; g.beginPath(); g.arc(x, y, r * .55, 0, 7); g.fill(); });
  g.restore();
}

/* ---------------------------------------------------------------- "play finished" card after a new score */
function shCount(el, to, dec, suf){ if(!el) return; const t0 = performance.now(), D = 700;
  const f = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec) + (suf || ""); if(k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
async function shPlayCard(id){
  try{ if(CFG && CFG.play_card === false) return; }catch(_){}
  const p = plays.find(x => x.id === id); if(!p) return;
  document.querySelectorAll(".pfc").forEach(x => x.remove());
  const g = shGrade(p), prev = plays.find(x => x !== p && x.md5 && x.md5 === p.md5 && x.passed !== false);
  let gain = null; try{ const m = await api("/api/profile/mini"); PR.mini = m; const gs = (await api("/api/profile")).gains_today || []; const lg = gs[gs.length - 1]; if(lg && Date.now() / 1000 - lg.t < 300) gain = lg; }catch(_){}
  const R = Object.entries(p.reasons || {}).filter(([k]) => REASON[k] && k !== "failed").sort((a, b) => b[1] - a[1]).slice(0, 3), rn = R.reduce((a, x) => a + x[1], 0);
  const kc = cur && cur.id === id && cur.keycheck && cur.keycheck.chatter ? cur.keycheck : null;
  const d = document.createElement("div"); d.className = "pfc";
  d.innerHTML = `<div class="top" style="${p.has_bg ? `background-image:url('/api/bg/${p.id}')` : ""}"><div class="hd"><b>osu!<span style="color:var(--accent)">review</span></b>· Play finished<span class="sp"></span><button class="x" aria-label="Close">✕</button></div>
      <div class="mt"><b>${esc(p.title || "?")}</b><small>[${esc(p.version || "?")}]${p.mods.length ? " · " + esc(p.mods.join("")) : ""}${p.stars ? ` · ${p.stars.toFixed(2)}★` : ""}</small></div><div class="gr ${shGC(g)}">${shGL(g)}</div></div>
    <div class="bd"><div class="k3"><div><span>Accuracy</span><b data-c="${p.acc}" data-d="2" data-s="%">0</b></div><div><span>Performance</span><b data-c="${p.pp || 0}" data-d="0" data-s=" pp" style="color:var(--accent-l)">0</b></div><div><span>Misses</span><b data-c="${p.miss}" data-d="0" style="color:${p.miss ? "#ff8097" : "#86efac"}">0</b></div></div>
      ${prev ? `<div class="cmp"><span>vs. your last try:</span><span class="${p.acc >= prev.acc ? "pr-up" : "pr-down"}">${p.acc >= prev.acc ? "▲" : "▼"} ${Math.abs(p.acc - prev.acc).toFixed(2)}% acc</span><span class="${p.miss <= prev.miss ? "pr-up" : "pr-down"}">${p.miss === prev.miss ? "same misses" : `${Math.abs(p.miss - prev.miss)} ${p.miss < prev.miss ? "fewer" : "more"} misses`}</span></div>` : ""}
      ${gain ? `<div class="gain">${shI("chart")}<span>+${gain.pp} pp${gain.rank ? ` · ▲ ${prN(gain.rank)} ranks` : ""} – a new top play!</span></div>` : ""}
      ${R.length ? `<div class="why">${R.map(([k, v]) => `<div><span>${esc(REASON[k]({ off_px: 0, dir: 0, cursor_dist: 9, err: 0 })[0])}</span><span style="color:var(--ink2)">${v}</span><i><b style="width:${v / rn * 100}%"></b></i></div>`).join("")}</div>` : `<div class="cmp">${p.passed === false ? "Failed – the analysis shows where it went wrong." : "No misses – clean play!"}</div>`}
      ${kc ? `<div class="kc">⌨ Your keyboard double-fired ${kc.chatter}× on ${kc.worst} in this play.</div>` : ""}
      <div class="bt"><button class="btn" data-a="an">${shI("chart")}Open analysis</button><button class="btn primary" data-a="re">${shI("studio")}Render</button></div></div><div class="bar"></div>`;
  document.body.appendChild(d);
  d.querySelectorAll("[data-c]").forEach(b => shCount(b, +b.dataset.c, +b.dataset.d, b.dataset.s));
  const close = () => { d.classList.add("out"); setTimeout(() => d.remove(), 320); };
  d.querySelector(".x").onclick = close;
  d.querySelector('[data-a="an"]').onclick = () => { close(); showViewQuiet("scores"); select(id); $("#main").scrollTop = 0; };
  d.querySelector('[data-a="re"]').onclick = () => { close(); showViewQuiet("studio"); select(id); };
  let tm = setTimeout(close, 14000); d.onmouseenter = () => clearTimeout(tm); d.onmouseleave = () => { tm = setTimeout(close, 5000); };
}

/* ---------------------------------------------------------------- motion helpers */
(function shBoot(){
  if(window.UI_NOVA || (typeof localStorage !== "undefined" && localStorage.getItem("osr_start") !== "off")) return;      // the start screen (launch.js) does this
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try{ const st = JSON.parse(sessionStorage.getItem("osr_state") || "null"); if(st && Date.now() - (st.ts || 0) < 20000) return; }catch(_){}
  document.body.classList.add("boot"); const d = document.createElement("div"); d.className = "bootlogo"; d.innerHTML = '<div class="logo">!</div>'; document.body.appendChild(d);
  setTimeout(() => { d.remove(); document.body.classList.remove("boot"); }, 1400);
})();
/* click ripple on buttons and cards */
document.addEventListener("pointerdown", e => {
  const b = e.target.closest(".btn,.qa button,#nav button,.scrow:not(.head),.rs button,.mods6 .mode,.cmdk .it,.st-q .qi,.pfc .btn"); if(!b || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, i = document.createElement("span");
  if(getComputedStyle(b).position === "static") b.style.position = "relative"; if(getComputedStyle(b).overflow !== "hidden") b.style.overflow = "hidden";
  i.className = "rip"; i.style.width = i.style.height = s + "px"; i.style.left = (e.clientX - r.left) + "px"; i.style.top = (e.clientY - r.top) + "px"; b.appendChild(i); setTimeout(() => i.remove(), 520);
}, true);
/* scores row -> analysis: the map picture flies into the header */
async function shOpenFromRow(row, id){
  const im = row.querySelector(".im,.bgi"), r = im && im.getBoundingClientRect(), url = im && im.style.backgroundImage;
  let f = null;
  if(r && url && url !== "none" && !matchMedia("(prefers-reduced-motion: reduce)").matches){ f = document.createElement("div"); f.className = "flyimg"; f.style.cssText += `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background-image:${url}`; document.body.appendChild(f);
    row.style.transition = "transform .12s"; row.style.transform = "scale(1.02)"; }
  showViewQuiet("scores"); await select(id); $("#main").scrollTop = 0;
  if(f){ const t = document.querySelector(".ah-th"); if(t){ t.style.opacity = "0"; const q = t.getBoundingClientRect(); requestAnimationFrame(() => { f.style.left = q.left + "px"; f.style.top = q.top + "px"; f.style.width = q.width + "px"; f.style.height = q.height + "px"; f.style.borderRadius = "16px"; });
      setTimeout(() => { t.style.transition = "opacity .2s"; t.style.opacity = "1"; f.remove(); }, 520); } else f.remove(); }
}

function shHeroStrip(plays, me, pm){
  const mine = plays.filter(p => !me || p.player === me), d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const today = mine.filter(p => p.added * 1000 >= d0.getTime());
  const days = new Set(mine.map(p => new Date(p.added * 1000).toDateString()));
  let streak = 0; const d = new Date(); if(!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  while(days.has(d.toDateString())){ streak++; d.setDate(d.getDate() - 1); }
  const avg = today.length ? today.reduce((a, p) => a + p.acc, 0) / today.length : null;
  const fc = today.filter(p => !p.miss && p.passed !== false).length, last = mine[0];
  const t = (pm && pm.today) || {};
  const c = (ic, html, cls = "") => `<span class="c ${cls}">${shI(ic)}${html}</span>`;
  return `<div class="h2-strip">${streak ? c("bolt", `<b>${streak}</b>-day streak`, streak >= 3 ? "hot" : "") : ""}
    ${c("trophy", `<b>${today.length}</b> plays today`)}${avg != null ? c("target", `Ø <b>${avg.toFixed(2)}%</b> today`) : ""}${fc ? c("star", `<b>${fc}</b> FC${fc > 1 ? "s" : ""}`) : ""}
    ${t.pp ? c("chart", `<b>${t.pp > 0 ? "+" : ""}${t.pp.toFixed(1)}</b> pp today`) : ""}${last ? c("clock", `last play <b>${ago(last.added)}</b>`) : ""}</div>`;
}
