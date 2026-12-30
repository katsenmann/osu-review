// Session review + map history (then vs. now)
const SR = { idx: 0 };
const MH = { md5: null, a: null, b: null, flip: 0, det: {} };
const HS_CSS = `<style id="hsCss">
.hsp{padding:26px 32px 40px}
.ph{position:relative;min-height:178px;padding:6px 0 16px;margin-bottom:6px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px}
.ph-bg{position:absolute;right:-32px;top:-26px;width:64%;height:calc(100% + 26px);background:center/cover no-repeat;opacity:.5;pointer-events:none;
  -webkit-mask-image:radial-gradient(ellipse 100% 100% at 100% 0%,#000 30%,transparent 78%);mask-image:radial-gradient(ellipse 100% 100% at 100% 0%,#000 30%,transparent 78%)}
.ph>*:not(.ph-bg){position:relative}
.ph-eb{display:flex;align-items:center;gap:10px;font-size:12.5px;font-weight:700;letter-spacing:2.2px;text-transform:uppercase;color:var(--accent-l)}
.ph-eb .si{width:18px;height:18px;color:var(--accent)}
.ph-eb i{width:3px;height:20px;border-radius:2px;background:linear-gradient(var(--accent),var(--accent2));box-shadow:0 0 10px var(--accent)}
.ph h1{margin:4px 0 0;font-size:44px;font-weight:800;letter-spacing:-.6px;line-height:1.05;text-shadow:0 4px 30px #000a}
.ph h1 em{font-style:normal;background:linear-gradient(90deg,var(--accent-l),var(--accent2-l));-webkit-background-clip:text;background-clip:text;color:transparent}
.ph p{margin:6px 0 0;color:var(--ink2);font-size:15px}
.ph-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;align-items:center}
.ph-chips span{display:flex;align-items:center;gap:7px;height:32px;padding:0 13px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(10,6,18,.45);backdrop-filter:blur(8px);font-size:13px}
.ph-chips span .si{width:15px;height:15px;color:var(--ink2)}
.ph-chips span.g{color:#86efac;border-color:#86efac44;background:#86efac14}
.ph-chips span.a{color:var(--accent-l);border-color:color-mix(in srgb,var(--accent) 45%,transparent);background:color-mix(in srgb,var(--accent) 14%,transparent)}
.ph-right{position:absolute!important;right:0;bottom:16px;display:flex;gap:8px;align-items:center}
.gcard{position:relative;border-radius:var(--r,14px);border:1px solid color-mix(in srgb,var(--accent) 22%,rgba(255,255,255,.07));background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 7%,var(--panel)),var(--panel));box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 10px 30px -18px #000;padding:16px 18px;min-width:0}
.gcard h3{display:flex;align-items:center;gap:10px;margin:0 0 4px;font-size:16.5px}
.gcard h3 .si{width:20px;height:20px;color:var(--accent)}
.gcard h3 small{font-weight:400;font-size:12px;color:var(--ink3)}
.gcard .sub{font-size:12px;color:var(--ink3);margin-top:-2px}
.gcard .hd2{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:6px}
.pill3{display:inline-flex;gap:3px;padding:3px;border-radius:11px;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.08)}
.pill3 button{height:28px;padding:0 13px;border:0;border-radius:8px;background:none;color:var(--ink2);font:inherit;font-size:12.5px;cursor:pointer}
.pill3 button.on{background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 55%,transparent),color-mix(in srgb,var(--accent2) 40%,transparent));color:var(--on,#fff);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent-l) 55%,transparent)}
.stl{display:flex;align-items:center;gap:14px;padding:14px 16px}
.stl .ic{width:46px;height:46px;flex:none;border-radius:13px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);border:1px solid color-mix(in srgb,var(--accent) 30%,transparent)}
.stl .ic .si{width:24px;height:24px;color:var(--accent-l)}
.stl .l{font-size:12px;color:var(--ink2)}.stl .v{font-size:24px;font-weight:800;line-height:1.15}.stl .s{font-size:12px;color:var(--ink3)}
.stl .s.up{color:#86efac}.stl .s.dn{color:#fb7185}
.hs-grid{display:grid;gap:14px}
.hs-tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:14px}
.hs-tile{background:var(--gl2);border:1px solid var(--line);border-radius:13px;padding:12px 14px;min-width:0}
.hs-tile .l{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink2)}
.hs-tile .v{font-size:22px;font-weight:800;margin-top:3px}
.hs-tile .s{font-size:11.5px;color:var(--ink2)}
.hs-card{padding:16px 18px;margin-bottom:14px}
.hs-card h3{margin:0 0 6px}
.hs-hd{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.hs-hd small{font-size:12px;color:var(--ink2)}
.hs-two{display:grid;grid-template-columns:1.3fr 1fr;gap:14px}
.hs-ins{display:flex;gap:12px;align-items:flex-start;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:11px 13px;margin-top:9px}
.hs-ins .ii{width:34px;height:34px;flex:none;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 16%,transparent);color:var(--c)}.hs-ins .ii .si{width:18px;height:18px}
.hs-ins b{font-size:13.5px}.hs-ins div{font-size:12.5px;color:var(--ink2);margin-top:2px}
.hs-pl{display:grid;grid-template-columns:64px minmax(0,1fr) 26px 70px 66px 40px;gap:12px;align-items:center;padding:7px 6px;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer;border-radius:10px}
.hs-th{width:64px;height:38px;border-radius:8px;background:#2a2033 center/cover}
.hs-pl .t b{display:block;overflow:hidden;text-overflow:ellipsis;font-size:13.5px}.hs-pl .t small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hs-pl .pp{font-weight:700;text-align:right}.hs-pl .ac,.hs-pl .mx{font-size:12.5px;color:var(--ink2);text-align:right}
.hs-pl:hover{background:var(--gl2)}
.hs-pl .t{min-width:0;white-space:nowrap}
.hs-pl small{color:var(--ink2)}
.hs-g{font-weight:800}
.hs-svg circle.pt{cursor:pointer}
.hs-svg circle.pt:hover{r:7}
.hs-sel{background:var(--gl2);border:1px solid var(--line);color:var(--ink);border-radius:10px;padding:7px 10px;font:inherit;font-size:13px}
.mh-hero{position:relative;border-radius:18px;overflow:hidden;margin-bottom:14px;padding:22px 24px;border:1px solid var(--edge);background:#1b1622}
.mh-hero .bg{position:absolute;inset:0;background-size:cover;background-position:center;opacity:.35;filter:blur(2px)}
.mh-hero .bg::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0d0b12f0 0%,#0d0b12b0 55%,#0d0b1230 100%)}
.mh-hero>*:not(.bg){position:relative}
.mh-hero .k{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#ffffff99}
.mh-hero .t{font-size:26px;font-weight:800;margin-top:2px}
.mh-hero .t span{font-weight:500;color:#ffffffaa;font-size:18px}
.mh-hero .d{color:#ffffffaa;font-size:13px;margin-top:3px}
.mh-map{display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:18px;align-items:center;padding:12px}
.mh-map .th{height:86px;border-radius:12px;background:#2a2033 center/cover;box-shadow:0 6px 20px -8px #000}
.mh-map .t{font-size:24px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mh-map .a{color:var(--ink2);font-size:13.5px;margin-top:1px}
.mh-map .ch{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}.mh-map .ch span{padding:3px 10px;border-radius:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);font-size:12px}
.mh-map .ch span:first-child{color:var(--accent-l);border-color:color-mix(in srgb,var(--accent) 45%,transparent)}
.mh-map .best{text-align:right;padding:0 10px}.mh-map .best .l{font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--ink3)}.mh-map .best .v{font-size:26px;font-weight:800;color:var(--accent-l)}.mh-map .best .s{font-size:12px;color:var(--ink2)}
.mh-hist{max-height:268px;overflow:auto;margin-top:6px;padding-right:4px}
.mh-hist .r{display:grid;grid-template-columns:40px 24px 64px 70px 48px 60px minmax(0,1fr) 46px;gap:10px;align-items:center;padding:7px 8px;border-radius:10px;font-size:13px;cursor:pointer;border:1px solid transparent}
.mh-hist .r:hover{background:rgba(255,255,255,.04)}.mh-hist .r.a{border-color:#7dd3fc55;background:#7dd3fc0f}.mh-hist .r.b{border-color:color-mix(in srgb,var(--accent) 55%,transparent);background:color-mix(in srgb,var(--accent) 10%,transparent)}
.mh-hist .n{color:var(--ink3)}.mh-hist .x{color:#fb7185}.mh-hist .d{color:var(--ink2);font-size:12px;text-align:right}
.mh-hist em{font-style:normal;font-size:10px;font-weight:800;border-radius:5px;padding:2px 5px;text-align:center}.mh-hist em.ta{background:#7dd3fc;color:#0b1420}.mh-hist em.tb{background:var(--accent);color:#1a0f22}
.mh-watch{display:flex;flex-direction:column;align-items:center;gap:10px}
.mh-big{display:flex;align-items:center;gap:14px;height:56px;padding:0 40px;border-radius:16px;border:1px solid color-mix(in srgb,var(--accent-l) 55%,transparent);cursor:pointer;color:var(--on,#fff);font:inherit;font-size:18px;font-weight:700;
  background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 50%,transparent),color-mix(in srgb,var(--accent2) 35%,transparent));box-shadow:0 0 30px -6px color-mix(in srgb,var(--accent) 60%,transparent),inset 0 1px 0 rgba(255,255,255,.2)}
.mh-big:hover{filter:brightness(1.1)}.mh-big .si{width:22px;height:22px}
.mh-wsub{display:flex;gap:12px;align-items:center;font-size:12px;color:var(--ink2)}
.mh-tb{display:grid;grid-template-columns:1.15fr 1fr 1fr .9fr;padding:8px 0;border-bottom:1px solid var(--line);font-size:13.5px;align-items:center}
.mh-tb.h{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink2);padding:0 0 6px}
.mh-tb>span:first-child{color:var(--ink2)}
.mh-a{color:#7dd3fc}.mh-b{color:var(--accent);font-weight:700}
.mh-secs{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;margin-top:8px}
.mh-secs>div{text-align:center;font-size:11px;color:var(--ink2)}
.mh-secs .bars{height:74px;display:flex;align-items:flex-end;justify-content:center;gap:4px}
.mh-secs .bars i{width:14px;border-radius:4px 4px 0 0;display:block}
.mh-secs b{font-size:11.5px}
.mh-btn{display:inline-flex}
@media (max-width:1250px){.hs-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}.hs-two{grid-template-columns:1fr}}
</style>`;

const hsMe = () => (typeof homeMe === "function" ? homeMe() : null);
const hsWhen = p => p.played || p.added || 0;
const hsMine = () => { const me = hsMe(); return plays.filter(p => p.player === me && hsWhen(p)); };
const hsMean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const hsMed = a => { if(!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const hsDate = (t, o) => new Date(t * 1000).toLocaleDateString("en-GB", o || { day: "2-digit", month: "short" });
const hsTime = t => new Date(t * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const hsGrade = p => { try{ return shGrade(p); }catch(_){ return null; } };
const hsGradeHTML = p => { const g = hsGrade(p); return g ? `<span class="hs-g ${shGC(g)}">${shGL(g)}</span>` : "<span></span>"; };
const hsReason = k => { try{ const v = REASON[k] && REASON[k]({ off_px: 0, dir: 0, cursor_dist: 9, err: 0 }); if(v && v[0]) return v[0].toLowerCase(); }catch(_){ } return { aim: "aim", shead: "early/late hits", early: "early hits", late: "late hits", notelock: "notelock", nopress: "missed presses", spinner: "spinners", other: "other" }[k] || k; };
function pgHero(o){
  hsCss();
  let bg = o.bg; if(bg === undefined){ try{ if(typeof _bgId !== "undefined" && _bgId && _bgId !== "custom") bg = `/api/bg/${_bgId}`; else { const p = plays.find(x => x.has_bg); bg = p ? `/api/bg/${p.id}` : null; } }catch(_){ bg = null; } }
  const t = String(o.title).split(" "), last = t.pop();
  return `<div class="ph">${bg ? `<div class="ph-bg" style="background-image:url('${bg}')"></div>` : ""}
    <div class="ph-eb"><i></i>${o.icon ? shI(o.icon) : ""}${esc(o.eyebrow || o.title)}</div>
    <h1>${t.length ? esc(t.join(" ")) + " " : ""}<em>${esc(last)}</em></h1>${o.sub ? `<p>${o.sub}</p>` : ""}
    ${o.chips && o.chips.length ? `<div class="ph-chips">${o.chips.map(c => `<span class="${c[2] || ""}">${c[0] ? shI(c[0]) : ""}${c[1]}</span>`).join("")}</div>` : ""}
    ${o.right ? `<div class="ph-right">${o.right}</div>` : ""}</div>`;
}
const stile = (ic, l, v, sub, cls) => `<div class="gcard stl"><div class="ic">${shI(ic)}</div><div style="min-width:0"><div class="l">${l}</div><div class="v">${v}</div><div class="s ${cls || ""}">${sub || ""}</div></div></div>`;
function hsCss(){ if(!document.getElementById("hsCss")) document.head.insertAdjacentHTML("beforeend", HS_CSS); }
function hsOpen(id){
  if(typeof plays !== "undefined" && !plays.find(p => p.id === id) && typeof pgOpen === "function" && typeof pgRow === "function" && pgRow(id)) return pgOpen(id);
  if(typeof showViewQuiet === "function"){ showViewQuiet("scores"); select(id); } else showView("scores");
}

// ---------------------------------------------------------------- sessions
function hsSessions(){
  const P = hsMine().sort((a, b) => hsWhen(a) - hsWhen(b)), S = [];
  let cur = null;
  P.forEach(p => { const t = hsWhen(p); if(!cur || t - cur.end > 1800){ cur = { plays: [], start: t, end: t }; S.push(cur); } cur.plays.push(p); cur.end = t; });
  return S.filter(s => s.plays.length >= 3).reverse();
}

function hsAnalyse(s){
  const P = s.plays, n = P.length, acc = P.map(p => p.acc), ur = P.map(p => p.ur);
  const roll = acc.map((_, i) => hsMean(acc.slice(Math.max(0, i - 1), i + 2)));
  const med = hsMed(acc);
  let w = n >= 6 ? roll.findIndex(v => v >= med) : 0; if(w < 0) w = 0;
  const L = Math.max(3, Math.round(n / 3)); let ps = 0, best = -1;
  for(let i = 0; i + L <= n; i++){ const m = hsMean(acc.slice(i, i + L)); if(m > best){ best = m; ps = i; } }
  const pe = Math.min(n - 1, ps + L - 1);
  if(w > ps) w = ps;
  if(w > 5) w = 0;
  let k = -1;
  if(n >= 8 && s.end - s.start >= 40 * 60)
    for(let i = pe + 1; i < n - 1; i++){ if(roll[i] < med && hsMean(acc.slice(i)) < best - 1){ k = i; break; } }
  const ok = a => a.filter(v => v != null);
  const ph = (a, b) => ({ acc: hsMean(acc.slice(a, b)), ur: hsMean(ok(ur.slice(a, b))), miss: hsMean(P.slice(a, b).map(p => p.miss)) });
  const res = { w, ps, pe, k, med, peak: ph(ps, pe + 1) };
  if(w > 0){ res.warm = ph(0, w); res.after = ph(w, n); if(res.after.acc - res.warm.acc < .8){ delete res.warm; res.w = 0; } }
  if(n >= 9){ const t3 = Math.floor(n / 3), a1 = hsMean(acc.slice(0, t3)), a3 = hsMean(acc.slice(n - t3)); if(a3 - a1 >= 1.5) res.climb = a3 - a1; }
  if(k > 0){ res.tired = ph(k, n); res.sweet = Math.round((hsWhen(P[k]) - s.start) / 60);
    const rs = {}; P.slice(k).forEach(p => Object.entries(p.reasons || {}).forEach(([r, c]) => rs[r] = (rs[r] || 0) + c));
    const top = Object.entries(rs).sort((a, b) => b[1] - a[1])[0]; res.tiredWhy = top && hsReason(top[0]); }
  // new top plays: better than your 100th best pp before this session
  const before = hsMine().filter(p => hsWhen(p) < s.start && p.pp > 0).map(p => p.pp).sort((a, b) => b - a);
  let rec = before.length >= 5 ? before[0] : Infinity;
  res.tops = P.filter(p => { if(p.pp > 0 && p.pp > rec){ rec = p.pp; return true; } return false; });
  res.best = Math.max(0, ...P.map(p => p.pp || 0));
  const others = hsMine().filter(p => hsWhen(p) < s.start || hsWhen(p) > s.end).map(p => p.acc);
  res.avgOther = others.length >= 5 ? hsMean(others) : null;
  return res;
}

// smooth path through points (monotone-ish Catmull-Rom)
function hsPath(pts){ if(pts.length < 2) return ""; let d = `M${pts[0][0]},${pts[0][1]}`;
  for(let i = 0; i < pts.length - 1; i++){ const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; }
  return d; }
const HS_MET = { acc: ["Accuracy", p => p.acc, v => v.toFixed(1) + "%"], pp: ["PP", p => p.pp || 0, v => Math.round(v)], combo: ["Combo", p => p.combo || 0, v => Math.round(v) + "x"], miss: ["Misses", p => p.miss, v => Math.round(v)] };
function hsChart(s, A, met){
  const P = s.plays, n = P.length, W = 900, H = 250, M = HS_MET[met || "acc"];
  const val = P.map(M[1]); let lo = Math.min(...val), hi = Math.max(...val); const pad = Math.max((hi - lo) * .12, met === "acc" ? .5 : 1); lo -= pad; hi += pad; if(met === "acc") hi = Math.min(100.2, hi);
  const px = i => 52 + (n === 1 ? 0 : i * (W - 72) / (n - 1)), py = v => H - 32 - (v - lo) / Math.max(1e-6, hi - lo) * (H - 76);
  const zones = [];
  if(A.w > 0) zones.push([-.5, A.w - .5, "#7dd3fc", "Warm-up", `Plays 1 – ${A.w}`]);
  if(n >= 6) zones.push([A.ps - .5, A.pe + .5, "#c084fc", "Peak", `Plays ${A.ps + 1} – ${A.pe + 1}`]);
  if(A.k > 0) zones.push([A.k - .5, n - .5, "#fb7185", "Getting tired", `Plays ${A.k + 1} – ${n}`]);
  const zx = v => Math.max(52, Math.min(W - 20, px(v)));
  const step = Math.max(1, Math.round(n / 12)), grid = [...Array(5)].map((_, i) => lo + (hi - lo) * (i + .5) / 5);
  const pts = P.map((p, i) => [px(i), py(val[i])]), line = hsPath(pts);
  return `<svg class="hs-svg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">
    <defs><linearGradient id="hsA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".45"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient>
      <filter id="hsG"><feGaussianBlur stdDeviation="4"/></filter></defs>
    ${zones.map(z => `<rect x="${zx(z[0])}" y="12" width="${zx(z[1]) - zx(z[0])}" height="${H - 44}" rx="8" fill="${z[2]}" opacity=".09"/>
      <text x="${(zx(z[0]) + zx(z[1])) / 2}" y="32" fill="${z[2]}" font-size="14" font-weight="700" text-anchor="middle">${z[3]}</text>
      <text x="${(zx(z[0]) + zx(z[1])) / 2}" y="48" fill="#ffffff80" font-size="11" text-anchor="middle">${z[4]}</text>`).join("")}
    ${zones.slice(1).map(z => `<line x1="${zx(z[0])}" x2="${zx(z[0])}" y1="12" y2="${H - 32}" stroke="#ffffff30" stroke-dasharray="4 4"/>`).join("")}
    ${grid.map(v => `<line x1="52" x2="${W - 20}" y1="${py(v)}" y2="${py(v)}" stroke="#ffffff10"/><text x="44" y="${py(v) + 4}" fill="#ffffff66" font-size="11" text-anchor="end">${M[2](v)}</text>`).join("")}
    <path d="${line} L${pts[n - 1][0]},${H - 32} L${pts[0][0]},${H - 32} Z" fill="url(#hsA)"/>
    <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="6" opacity=".35" filter="url(#hsG)"/>
    <path d="${line}" fill="none" stroke="var(--accent-l)" stroke-width="2.6"/>
    ${A.k > 0 && met === "acc" ? `<text x="${px(A.k - .5) + 6}" y="${H - 40}" fill="#fb7185" font-size="11.5">after ~${A.sweet} min</text>` : ""}
    ${P.map((p, i) => `<circle class="pt" data-id="${p.id}" cx="${pts[i][0]}" cy="${pts[i][1]}" r="5" fill="${p.passed === false ? "#1a1620" : "#fff"}" stroke="var(--accent)" stroke-width="2.5"><title>${esc(p.title || "?")} [${esc(p.version || "?")}]${(p.mods || []).length ? " +" + p.mods.join("") : ""}\n${p.acc.toFixed(2)} % · ${p.miss}✕ · ${p.combo}x${p.ur != null ? " · UR " + p.ur.toFixed(0) : ""}${p.pp ? " · " + Math.round(p.pp) + "pp" : ""}\n${hsTime(hsWhen(p))}${p.passed === false ? " · failed" : ""}</title></circle>`).join("")}
    ${P.map((_, i) => i % step === 0 || i === n - 1 ? `<text x="${px(i)}" y="${H - 10}" fill="#ffffff66" font-size="11.5" text-anchor="middle">${i + 1}</text>` : "").join("")}
  </svg>`;
}

function renderSession(){
  hsCss();
  const S = hsSessions(), V = $("#view"); $("#empty") && ($("#empty").style.display = "none"); V.style.display = "block";
  const head = `<div style="margin-bottom:16px"><h2 class="pgh">${shI("clock")}Session review</h2><div class="pgsub">How your last sessions went – warm-up, peak and when you start getting tired. A session = plays with less than 30 min in between.</div></div>`;
  if(!S.length){ V.innerHTML = `<div class="page hsp">${head}<div class="card hs-card"><div class="hint" style="margin:0">Play at least 3 maps in a row and your first session review shows up here.</div></div></div>`; return; }
  if(SR.idx >= S.length) SR.idx = 0;
  const s = S[SR.idx], A = hsAnalyse(s), P = s.plays, n = P.length, pass = P.filter(p => p.passed !== false).length;
  const avg = hsMean(P.map(p => p.acc)), dur = Math.max(1, Math.round((s.end - s.start) / 60));
  const today = new Date().toDateString() === new Date(s.start * 1000).toDateString();
  const tile = (l, v, sub, c) => `<div class="hs-tile"><div class="l">${l}</div><div class="v"${c ? ` style="color:${c}"` : ""}>${v}</div><div class="s">${sub || ""}</div></div>`;
  const dAcc = A.avgOther != null ? avg - A.avgOther : null;
  const ins = [];
  if(A.warm) ins.push(["#7dd3fc", `Warm-up took ${A.w} play${A.w > 1 ? "s" : ""}`, `Your first plays were ${(A.after.acc - A.warm.acc).toFixed(1)} % worse than the rest. A short warm-up map before the maps you care about saves retries.`]);
  if(n >= 6) ins.push(["#86efac", `Peak: plays ${A.ps + 1}–${A.pe + 1}`, `${A.peak.acc.toFixed(2)} % on average${A.peak.ur ? `, UR ${A.peak.ur.toFixed(0)}` : ""}${(n => n ? ` · ${n} new pp record${n > 1 ? "s" : ""} here` : "")(A.tops.filter(p => { const i = P.indexOf(p); return i >= A.ps && i <= A.pe; }).length)}. That's your best stretch of this session.`]);
  if(A.tired) ins.push(["#fb7185", `Getting tired after ~${A.sweet} minutes`, `Accuracy dropped ${(A.peak.acc - A.tired.acc).toFixed(1)} %${A.tired.ur && A.peak.ur ? `, UR went ${A.tired.ur >= A.peak.ur ? "up" : "down"} by ${Math.abs(A.tired.ur - A.peak.ur).toFixed(0)}` : ""}${A.tiredWhy ? `, most misses from ${A.tiredWhy}` : ""}. Good moment for a break next time.`]);
  else if(A.climb) ins.push(["#86efac", "You got better the whole session", `Your last plays were ${A.climb.toFixed(1)} % more accurate than the first ones – no sign of getting tired.`]);
  else if(n >= 8) ins.push(["#c4b5fd", "No drop-off", "You stayed about as good until the end of the session."]);
  if(n < 6) ins.push(["#c4b5fd", "Short session", `With ${n} plays there's no clear warm-up or peak yet – that shows up from about 6 plays on. Keep in mind: harder maps lower your accuracy too, so look at the trend, not single dots.`]);
  const byAcc = [...P].sort((a, b) => (b.pp || 0) - (a.pp || 0) || b.acc - a.acc);
  const pick = [...new Set([...byAcc.slice(0, 3), ...[...P].sort((a, b) => a.acc - b.acc).slice(0, 2)])];
  SR.met = SR.met || "acc";
  const bestPP = A.best ? Math.round(A.best) + " pp best" : null;
  const durTxt = dur >= 60 ? Math.floor(dur / 60) + " h " + dur % 60 + " min" : dur + " min";
  const sel = `<select class="hs-sel" id="hsPick">${S.slice(0, 40).map((x, i) => `<option value="${i}"${i === SR.idx ? " selected" : ""}>${hsDate(x.start, { weekday: "short", day: "2-digit", month: "short" })} · ${hsTime(x.start)}–${hsTime(x.end)} · ${x.plays.length} plays</option>`).join("")}</select>`;
  const worst = [...P].sort((a, b) => a.acc - b.acc).slice(0, 3), best = byAcc.slice(0, 3);
  const plRow = p => `<div class="hs-pl" data-id="${p.id}"><div class="hs-th" style="${p.has_bg ? `background-image:url('/api/bg/${p.id}')` : ""}"></div><div class="t"><b>${esc(p.title || "?")}</b><small>${esc(p.artist || "")} · [${esc(p.version || "?")}]${(p.mods || []).length ? " +" + p.mods.join("") : ""}</small></div>${hsGradeHTML(p)}<span class="pp">${p.pp ? Math.round(p.pp) + " pp" : "–"}</span><span class="ac">${p.acc.toFixed(2)} %</span><span class="mx">${p.miss}✕</span></div>`;
  const insIc = { "#7dd3fc": "clock", "#86efac": "star", "#c084fc": "star", "#fb7185": "pulse" };
  V.innerHTML = `<div class="page hsp">
    ${pgHero({ icon: "session", eyebrow: "Session review", title: "Session Review", sub: "A detailed look at your play session – warm-up, peak and when you start getting tired.",
      chips: [["clock", today ? "Today" : hsDate(s.start, { day: "numeric", month: "short", year: "numeric" })], ["clock", `${hsTime(s.start)}–${hsTime(s.end)} · ${durTxt}`], ["play", n + " plays"], ...(bestPP ? [["star", bestPP, "a"]] : []), ...(dAcc != null ? [["target", `${dAcc >= 0 ? "+" : ""}${dAcc.toFixed(2)} % acc`, dAcc >= 0 ? "g" : ""]] : [])],
      right: sel })}
    <div class="hs-grid" style="grid-template-columns:minmax(0,2.1fr) minmax(280px,1fr);margin-bottom:14px">
      <div class="gcard"><div class="hd2"><h3>${shI("pulse")}Session performance <small>${HS_MET[SR.met][0]} per play · click a dot to open it</small></h3>
        <div class="pill3" id="hsMet">${Object.entries(HS_MET).map(([k, v]) => `<button data-m="${k}" class="${SR.met === k ? "on" : ""}">${v[0]}</button>`).join("")}</div></div>
        ${hsChart(s, A, SR.met)}${n < 6 ? `<div class="hint" style="margin:6px 0 0">Short session – warm-up and tiredness get clearer with more plays.</div>` : ""}</div>
      <div class="gcard"><h3>${shI("bulb")}What stood out</h3>${ins.map(x => `<div class="hs-ins" style="--c:${x[0]}"><span class="ii">${shI(insIc[x[0]] || "bulb")}</span><div><b>${x[1]}</b><div>${x[2]}</div></div></div>`).join("")}</div>
    </div>
    <div class="hs-grid" style="grid-template-columns:repeat(5,minmax(0,1fr));margin-bottom:14px">
      ${stile("star", "Best pp", A.best ? Math.round(A.best) + " pp" : "–", A.tops.length ? `▲ ${A.tops.length} new pp record${A.tops.length > 1 ? "s" : ""}` : "no new pp record", A.tops.length ? "up" : "")}
      ${stile("target", "Avg. accuracy", avg.toFixed(2) + " %", dAcc != null ? `${dAcc >= 0 ? "▲" : "▼"} ${Math.abs(dAcc).toFixed(2)} % vs. other plays` : "", dAcc != null ? (dAcc >= 0 ? "up" : "dn") : "")}
      ${stile("trophy", "Misses / play", hsMean(P.map(p => p.miss)).toFixed(1), n >= 6 ? `peak: ${A.peak.miss.toFixed(1)}` : "")}
      ${stile("play", "Plays", n, `${pass} passed`)}
      ${stile("clock", "Sweet spot", A.sweet ? A.sweet + " min" : n >= 8 ? "all session" : "–", A.sweet ? "then it drops" : n >= 8 ? "no drop-off" : "needs 8+ plays", A.sweet ? "dn" : "")}
    </div>
    <div class="hs-grid" style="grid-template-columns:1fr 1fr">
      <div class="gcard"><h3>${shI("trophy")}Best plays</h3><div class="sub">Your top plays from this session.</div>${best.map(plRow).join("")}</div>
      <div class="gcard"><h3>${shI("pulse")}Worst plays</h3><div class="sub">The lowest accuracy plays of this session.</div>${worst.map(plRow).join("")}</div>
    </div></div>`;
  V.querySelectorAll("#hsMet [data-m]").forEach(b => b.onclick = () => { SR.met = b.dataset.m; renderSession(); });
  $("#hsPick").onchange = e => { SR.idx = +e.target.value; renderSession(); };
  V.querySelectorAll(".hs-pl[data-id], circle.pt[data-id]").forEach(b => b.onclick = () => hsOpen(b.dataset.id));
}

function hsHomeStatus(){
  try{ const s = hsSessions()[0]; if(!s) return "after every session";
    return (new Date().toDateString() === new Date(s.start * 1000).toDateString() ? "today" : hsDate(s.start)) + ` · ${s.plays.length} plays`; }catch(_){ return "after every session"; }
}

// ---------------------------------------------------------------- map history
// your recent plays plus every older play from the history (Progress page), each play once
function mhPlays(md5){
  const L = hsMine().filter(p => p.md5 === md5), have = new Set(L.map(p => p.id));
  if(typeof PG !== "undefined" && PG.rows) PG.rows.forEach(r => { if(r.md5 === md5 && !have.has(r.k)){ have.add(r.k); L.push(pgAsPlay(r)); } });
  return L.sort((a, b) => hsWhen(a) - hsWhen(b));
}
const mhFind = id => plays.find(x => x.id === id) || (typeof PG !== "undefined" && PG.rows && (r => r ? pgAsPlay(r) : null)(PG.rows.find(r => r.k === id)));
function mhCount(id){ const p = mhFind(id); return p && p.md5 ? mhPlays(p.md5).length : 0; }
function mhBtn(id){ const n = mhCount(id); return n >= 2 ? `<button class="btn small mh-btn" data-mh="${id}" title="All your scores on this map, then vs. now">${shI("chart")} Map history (${n})</button>` : ""; }

function openMapHistory(id){
  const p = mhFind(id); if(!p || !p.md5) return;
  const L = mhPlays(p.md5);
  if(L.length < 2) return;
  MH.md5 = p.md5; MH.a = L[0].id; MH.b = (L[L.length - 1].id === L[0].id ? L[1] : L[L.length - 1]).id; MH.flip = 0;
  showView("maphist");
}

async function mhDetail(id){
  if(MH.det[id]) return MH.det[id];
  let d = null;
  try{ d = await api("/api/play/" + id); }catch(_){ d = null; }
  if((!d || !d.replay) && typeof pgRow === "function" && pgRow(id) && pgRow(id).full){
    // an old play from the history: analyse it on the PC first
    try{ const r = await api("/api/history/open/" + id, { method: "POST", body: "{}" }); if(r.ok) d = await api("/api/play/" + id); }catch(_){ d = null; }
  }
  MH.det[id] = d && d.replay ? d : null;
  return MH.det[id];
}

function mhChart(L, met){
  const W = 900, H = 270, n = L.length, M = HS_MET[met || "acc"], val = L.map(M[1]);
  let lo = Math.min(...val), hi = Math.max(...val); const pad = Math.max((hi - lo) * .14, met === "acc" ? .5 : 1); lo -= pad; hi += pad; if(met === "acc") hi = Math.min(100.2, hi); if(met === "miss") lo = Math.max(-.5, lo);
  const px = i => 56 + (n === 1 ? 0 : i * (W - 96) / (n - 1)), py = v => H - 34 - (v - lo) / Math.max(1e-6, hi - lo) * (H - 74);
  const grid = [...Array(5)].map((_, i) => lo + (hi - lo) * (i + .5) / 5), step = Math.max(1, Math.round(n / 9));
  const pts = L.map((p, i) => [px(i), py(val[i])]), line = hsPath(pts), li = n - 1;
  return `<svg class="hs-svg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">
    <defs><linearGradient id="mhA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".45"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient><filter id="mhG"><feGaussianBlur stdDeviation="4"/></filter></defs>
    ${grid.map(v => `<line x1="56" x2="${W - 40}" y1="${py(v)}" y2="${py(v)}" stroke="#ffffff10"/><text x="48" y="${py(v) + 4}" fill="#ffffff66" font-size="11" text-anchor="end">${M[2](v)}</text>`).join("")}
    <path d="${line} L${pts[li][0]},${H - 34} L${pts[0][0]},${H - 34} Z" fill="url(#mhA)"/>
    <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="6" opacity=".35" filter="url(#mhG)"/><path d="${line}" fill="none" stroke="var(--accent-l)" stroke-width="2.6"/>
    ${L.map((p, i) => { const A = p.id === MH.a, B = p.id === MH.b;
      return `<circle class="pt" data-pick="${p.id}" cx="${pts[i][0]}" cy="${pts[i][1]}" r="${A || B ? 7.5 : 5}" fill="${A ? "#7dd3fc" : B ? "var(--accent)" : "#fff"}" stroke="${A || B ? "#fff" : "var(--accent)"}" stroke-width="2.5"><title>${hsDate(hsWhen(p), { day: "2-digit", month: "short", year: "numeric" })} ${hsTime(hsWhen(p))}${(p.mods || []).length ? " · +" + p.mods.join("") : ""}\n${p.acc.toFixed(2)} % · ${p.miss}✕ · ${p.combo}x${p.pp ? " · " + Math.round(p.pp) + "pp" : ""}${p.passed === false ? " · failed" : ""}</title></circle>
      ${A || B ? `<g transform="translate(${pts[i][0]},${pts[i][1] - 20})"><rect x="-24" y="-13" width="48" height="20" rx="6" fill="${A ? "#7dd3fc" : "var(--accent)"}"/><text y="2" fill="#140d1e" font-size="11" font-weight="800" text-anchor="middle">${A ? "THEN" : "NOW"}</text></g>` : ""}`; }).join("")}
    ${L.map((p, i) => i % step === 0 || i === n - 1 ? `<text x="${px(i)}" y="${H - 12}" fill="#ffffff66" font-size="11" text-anchor="middle">${hsDate(hsWhen(p))}</text>` : "").join("")}
  </svg>`;
}

function mhSections(da, db){
  const oa = da && da.analysis && da.analysis.objects, ob = db && db.analysis && db.analysis.objects;
  if(!oa || !ob || !oa.length || !ob.length) return null;
  const t0 = Math.min(oa[0].t, ob[0].t), t1 = Math.max(oa[oa.length - 1].t, ob[ob.length - 1].t), N = 8, w = Math.max(1, (t1 - t0) / N);
  const cnt = (O, fail) => { const c = Array(N).fill(0); O.forEach(o => { if(o.res === "miss") c[Math.min(N - 1, Math.floor((o.t - t0) / w))]++; }); return c; };
  const fa = da.replay && da.replay.passed === false ? da.replay.fail_time : null, fb = db.replay && db.replay.passed === false ? db.replay.fail_time : null;
  const mm = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  return { a: cnt(oa), b: cnt(ob), lab: [...Array(N)].map((_, i) => mm(t0 + i * w)), fa, fb, end: [...Array(N)].map((_, i) => t0 + (i + 1) * w) };
}

async function renderMapHistory(){
  hsCss();
  const V = $("#view"); $("#empty") && ($("#empty").style.display = "none"); V.style.display = "block";
  if(!MH.md5){ V.innerHTML = `<div class="page hsp"><h2 class="pgh">Map history</h2><div class="card hs-card"><div class="hint" style="margin:0">Open a play in Replay Analysis and click "Map history" to see all your scores on that map.</div></div></div>`; return; }
  const L = mhPlays(MH.md5);
  if(L.length < 2){ V.innerHTML = `<div class="page hsp"><h2 class="pgh">Map history</h2><div class="card hs-card"><div class="hint" style="margin:0">You only have one score on this map so far – play it again and you can compare.</div></div></div>`; return; }
  if(!L.find(p => p.id === MH.a)) MH.a = L[0].id;
  if(!L.find(p => p.id === MH.b) || MH.b === MH.a) MH.b = L[L.length - 1].id === MH.a ? L[0].id : L[L.length - 1].id;
  let A = L.find(p => p.id === MH.a), B = L.find(p => p.id === MH.b);
  if(hsWhen(A) > hsWhen(B)){ [A, B] = [B, A]; [MH.a, MH.b] = [A.id, B.id]; }
  const last = L[L.length - 1], first = L[0], dAll = last.acc - first.acc;
  const fmtD = p => hsDate(hsWhen(p), { day: "2-digit", month: "short", year: "2-digit" }) + (hsDate(hsWhen(A)) === hsDate(hsWhen(B)) ? " " + hsTime(hsWhen(p)) : "");
  const row = (l, a, b, d, good) => `<div class="mh-tb"><span>${l}</span><span class="mh-a">${a}</span><span class="mh-b">${b}</span><span style="font-weight:700;color:${good == null ? "var(--ink2)" : good ? "#86efac" : "#fb7185"}">${d}</span></div>`;
  const sgn = (v, dg = 0, u = "") => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v).toFixed(dg) + u;
  const he = v => v == null ? "–" : Math.abs(v) < .5 ? "on time" : `${v > 0 ? "+" : "−"}${Math.abs(v).toFixed(1)} ms ${v > 0 ? "late" : "early"}`;
  const modsA = (A.mods || []).join(""), modsB = (B.mods || []).join("");
  MH.met = MH.met || "acc";
  const grade = p => { const g = hsGrade(p); return g ? `<span class="hs-g ${shGC(g)}">${shGL(g)}</span>` : "–"; };
  const stars = (last.stars && last.stars > 1) ? last.stars : null;
  V.innerHTML = `<div class="page hsp">
    ${pgHero({ icon: "clock", eyebrow: "Map history", title: "Map History", sub: "Track your progress on a single map over time.", bg: last.has_bg ? `/api/bg/${last.id}` : null,
      chips: [["play", L.length + " scores"], ["clock", "since " + hsDate(hsWhen(first), { day: "numeric", month: "short", year: "numeric" })], [dAll >= 0 ? "star" : "pulse", `${sgn(dAll, 2, " %")} accuracy`, dAll >= 0 ? "g" : ""]] })}
    <div class="gcard mh-map"><div class="th" style="${last.has_bg ? `background-image:url('/api/bg/${last.id}')` : ""}"></div>
      <div style="min-width:0"><div class="t">${esc(last.title || "?")}</div><div class="a">${esc(last.artist || "")} // [${esc(last.version || "?")}]</div>
        <div class="ch" id="mhMapChips">${stars ? `<span title="star rating of your latest score, with its mods">★ ${stars.toFixed(2)}${(last.mods || []).length ? " · " + last.mods.join("") : " · NM"}</span>` : ""}</div></div>
      <div class="best"><div class="l">Best on this map</div><div class="v">${Math.max(...L.map(p => p.acc)).toFixed(2)} %</div><div class="s">${Math.round(Math.max(0, ...L.map(p => p.pp || 0)))} pp max</div></div></div>
    <div class="hs-grid" style="grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);margin:14px 0">
      <div class="gcard"><div class="hd2"><h3>${shI("chart")}Score progression <small>click two dots to compare</small></h3>
        <div class="pill3" id="mhMet">${["pp", "acc", "miss", "combo"].map(k => `<button data-m="${k}" class="${MH.met === k ? "on" : ""}">${HS_MET[k][0]}</button>`).join("")}</div></div>${mhChart(L, MH.met)}</div>
      <div class="gcard"><div class="hd2"><h3>${shI("reset")}Then vs. now</h3><small style="color:var(--ink3);font-size:12px">${modsA !== modsB ? `different mods (${modsA || "NM"} vs. ${modsB || "NM"})` : "your improvement on this map"}</small></div>
        <div class="mh-tb h"><span></span><span>Then<br><small>${fmtD(A)}${modsA ? " +" + modsA : ""}</small></span><span>Now<br><small>${fmtD(B)}${modsB ? " +" + modsB : ""}</small></span><span>Change</span></div>
        ${row("pp", A.pp ? Math.round(A.pp) + " pp" : "–", B.pp ? Math.round(B.pp) + " pp" : "–", A.pp && B.pp ? sgn(B.pp - A.pp) : "–", A.pp && B.pp ? B.pp >= A.pp : null)}
        ${row("Accuracy", A.acc.toFixed(2) + " %", B.acc.toFixed(2) + " %", sgn(B.acc - A.acc, 2, " %"), B.acc >= A.acc)}
        ${row("Misses", A.miss, B.miss, sgn(B.miss - A.miss), B.miss <= A.miss)}
        ${row("Max combo", A.combo + "x", B.combo + "x", sgn(B.combo - A.combo), B.combo >= A.combo)}
        ${row("Unstable Rate", A.ur != null ? A.ur.toFixed(0) : "–", B.ur != null ? B.ur.toFixed(0) : "–", A.ur != null && B.ur != null ? sgn(B.ur - A.ur) : "–", A.ur != null && B.ur != null ? B.ur <= A.ur : null)}
        ${row("Hit timing", he(A.mean), he(B.mean), A.mean != null && B.mean != null ? (Math.abs(B.mean) <= Math.abs(A.mean) ? (Math.abs(A.mean) - Math.abs(B.mean)).toFixed(1) + " ms closer" : (Math.abs(B.mean) - Math.abs(A.mean)).toFixed(1) + " ms off") : "–", A.mean != null && B.mean != null ? Math.abs(B.mean) <= Math.abs(A.mean) : null)}
        ${row("Rank", grade(A), grade(B), "", null)}</div>
    </div>
    <div class="hs-grid" style="grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);margin-bottom:16px">
      <div class="gcard"><h3>${shI("list")}Score history <small>newest first · click to compare</small></h3>
        <div class="mh-hist">${[...L].reverse().map((p, i) => `<div class="r ${p.id === MH.a ? "a" : p.id === MH.b ? "b" : ""}" data-pick="${p.id}"><span class="n">#${L.length - i}</span>${grade(p)}<b>${p.pp ? Math.round(p.pp) + " pp" : "–"}</b><span>${p.acc.toFixed(2)} %</span><span class="x">${p.miss} ✕</span><span>${p.combo}x</span><span class="d">${hsDate(hsWhen(p), { day: "2-digit", month: "short", year: "numeric" })}, ${hsTime(hsWhen(p))}</span>${p.id === MH.a ? `<em class="ta">THEN</em>` : p.id === MH.b ? `<em class="tb">NOW</em>` : "<em></em>"}</div>`).join("")}</div></div>
      <div class="gcard" id="mhSec"><h3>${shI("target")}Where you got better</h3><div style="font-size:12.5px;color:var(--ink2)">Loading both plays…</div></div>
    </div>
    <div id="mhWatch" class="mh-watch"><div style="font-size:12px;color:var(--ink2)">Checking replays…</div></div>
  </div>`;
  V.querySelectorAll("#mhMet [data-m]").forEach(b => b.onclick = () => { MH.met = b.dataset.m; renderMapHistory(); });
  V.querySelectorAll("[data-pick]").forEach(c => c.onclick = () => {
    const id = c.dataset.pick; if(id === MH.a || id === MH.b) return;
    const p = L.find(x => x.id === id), a = L.find(x => x.id === MH.a), b = L.find(x => x.id === MH.b);
    if(hsWhen(p) < hsWhen(a)) MH.a = id; else if(hsWhen(p) > hsWhen(b)) MH.b = id; else { if(MH.flip) MH.b = id; else MH.a = id; MH.flip ^= 1; }
    renderMapHistory();
  });
  const key = MH.a + MH.b, [da, db] = await Promise.all([mhDetail(A.id), mhDetail(B.id)]);
  if(VIEW !== "maphist" || key !== MH.a + MH.b) return;
  const hasF = d => d && d.frames && d.frames.length > 10;
  const W2 = $("#mhWatch");
  if(W2) W2.innerHTML = hasF(da) && hasF(db)
    ? `<button class="mh-big" id="mhGhost">${shI("play")}Watch both replays on top of each other</button>
       <div class="mh-wsub"><button class="btn small" data-open-a>Open then</button><span>Plays the newer replay with your old cursor as a blue ghost on top.</span><button class="btn small" data-open-b>Open now</button></div>`
    : `<div style="display:flex;gap:8px">${da ? `<button class="btn" data-open-a>Open then</button>` : ""}${db ? `<button class="btn" data-open-b>Open now</button>` : ""}</div><div style="font-size:11.5px;color:var(--ink2);margin-top:8px">One of the replays isn't saved, so only the numbers can be compared.</div>`;
  W2?.querySelector("[data-open-a]")?.addEventListener("click", () => hsOpen(A.id));
  W2?.querySelector("[data-open-b]")?.addEventListener("click", () => hsOpen(B.id));
  const g = $("#mhGhost");
  if(g) g.onclick = async () => {
    const hr = d => ((d.replay && d.replay.mods_str) || []).includes("HR");
    hsOpen(B.id);
    const wait = Date.now(); while(!(typeof cur !== "undefined" && cur && cur.id === B.id) && Date.now() - wait < 8000) await new Promise(r => setTimeout(r, 100));
    VW.ghost = { F: da.frames.filter(f => f[0] >= 0), label: fmtD(A), flip: hr(da) !== hr(db) };
    toast && toast(`Blue ghost cursor = your play from ${fmtD(A)}`);
  };
  const bm = (db || da || {}).beatmap; const mc = $("#mhMapChips");
  if(mc && bm) mc.innerHTML += ["ar", "cs", "od", "hp"].filter(k => bm[k] != null).map(k => `<span>${k.toUpperCase()} ${(+bm[k]).toFixed(1).replace(/\.0$/, "")}</span>`).join("") + (bm.creator ? `<span>mapped by ${esc(bm.creator)}</span>` : "");
  const S = mhSections(da, db), box = $("#mhSec");
  if(!box) return;
  if(!S){ box.innerHTML = `<h3>${shI("target")}Where you got better</h3><div class="hint" style="margin:6px 0 0">Needs the analysis of both plays – one of them has no replay saved.</div>`; return; }
  const mx = Math.max(1, ...S.a, ...S.b), bh = v => 4 + v / mx * 62;
  let bi = -1, bd = 0; S.a.forEach((v, i) => { if(v - S.b[i] > bd){ bd = v - S.b[i]; bi = i; } });
  let wi = -1, wd = 0; S.a.forEach((v, i) => { if(S.b[i] - v > wd){ wd = S.b[i] - v; wi = i; } });
  const failed = (f, i) => f != null && f < S.end[i] - (S.end[1] - S.end[0]);
  box.innerHTML = `<h3>${shI("target")}Where you got better</h3><div style="font-size:12.5px;color:var(--ink2)">Misses per part of the map (time in the song) – <span style="color:#7dd3fc">then</span> vs. <span style="color:var(--accent)">now</span></div>
    <div class="mh-secs">${S.lab.map((l, i) => `<div><div class="bars"><i style="height:${bh(S.a[i])}px;background:#7dd3fc;opacity:${failed(S.fa, i) ? .2 : .75}"></i><i style="height:${bh(S.b[i])}px;background:var(--accent);opacity:${failed(S.fb, i) ? .25 : 1}"></i></div><div style="margin-top:5px">${l}</div><b><span style="color:#7dd3fc">${failed(S.fa, i) ? "–" : S.a[i]}</span> → <span style="color:var(--accent)">${failed(S.fb, i) ? "–" : S.b[i]}</span></b></div>`).join("")}</div>
    ${bi >= 0 ? `<div class="hs-ins" style="--c:#86efac"><span class="ii">${shI("star")}</span><div><b>Biggest step: around ${S.lab[bi]}</b><div>${S.a[bi]} miss${S.a[bi] === 1 ? "" : "es"} then, ${S.b[bi]} now.</div></div></div>` : ""}
    ${wi >= 0 ? `<div class="hs-ins" style="--c:#fb7185"><span class="ii">${shI("pulse")}</span><div><b>Still tricky: around ${S.lab[wi]}</b><div>${S.a[wi]} then, ${S.b[wi]} now – worth a look in the replay.</div></div></div>` : ""}
    ${bi < 0 && wi < 0 ? `<div class="hs-ins" style="--c:#c4b5fd"><span class="ii">${shI("bulb")}</span><div><b>Same misses in every part</b><div>The difference is in the 100s and timing, not in misses.</div></div></div>` : ""}`;
}

// "Map history" button in the analysis header (delegated, the header gets re-rendered a lot)
document.addEventListener("click", e => { const b = e.target.closest("[data-mh]"); if(b){ e.preventDefault(); openMapHistory(b.dataset.mh); } });
