// Progress: every replay you ever played (history), bulk import of old replay folders, charts over the years.
"use strict";

const PG = { rows: null, players: [], st: { phase: "idle" }, met: "acc", per: null, mods: "all", passed: true,
  folders: null, canPick: false, sel: {}, extra: [], who: {}, pp: true, poll: null, edit: false,
  q: "", sort: "new", shown: 30, pat: "hour" };

const PG_MET = {
  acc:    { l: "Accuracy", u: " %", f: v => v.toFixed(2), get: r => r.acc, hi: true },
  ur:     { l: "Unstable rate", u: "", f: v => v.toFixed(0), get: r => r.urr ?? r.ur, hi: false, d: "timing spread in real time – lower is better" },
  miss:   { l: "Misses", u: "", f: v => v.toFixed(1), get: r => r.miss, hi: false, d: "per play – lower is better" },
  pp:     { l: "pp", u: " pp", f: v => v.toFixed(0), get: r => r.pp, hi: true, d: "passed plays, osu!lazer's calculator" },
  stars:  { l: "Stars", u: " ★", f: v => v.toFixed(2), get: r => r.stars, hi: true, d: "difficulty of the maps you played (with mods)" },
  spread: { l: "Aim", u: " r", f: v => v.toFixed(2), get: r => r.spread, hi: false, d: "how far your hits land from the circle centre, in circle radii – lower is better" },
  mean:   { l: "Hit offset", u: " ms", f: v => (v > 0 ? "+" : "") + v.toFixed(1), get: r => r.mean, hi: null, d: "average hit timing – below 0 = early, above 0 = late" },
};
const PG_MODS = { all: "All mods", nm: "No mod", hd: "HD", hr: "HR", dt: "DT / NC", ez: "EZ / HT" };
const PG_REASON_C = { aim: "#fb7185", early: "#7dd3fc", late: "#c4b5fd", notelock: "#fbbf24", sbreak: "#f97316", send: "#fdba74", shead: "#f472b6",
  nopress: "#94a3b8", away: "#64748b", spinner: "#a3e635", skipped: "#e879f9", failed: "#475569", other: "#52525b" };

const PG_CSS = `<style id="pgCss">
.pg-imp .fl{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);margin-top:6px;background:rgba(0,0,0,.15)}
.pg-imp .fl.off{opacity:.45}
.pg-imp .fl code{font-size:11.5px;color:var(--ink3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}
.pg-imp .fl b{font-weight:600;font-size:13px;white-space:nowrap}
.pg-imp .add{display:flex;gap:8px;margin-top:10px}
.pg-imp .add input{flex:1;min-width:0;background:var(--gl2,rgba(0,0,0,.2));border:1px solid var(--line);color:var(--ink);border-radius:10px;padding:8px 10px;font:inherit;font-size:13px}
.pg-imp .acts{display:flex;gap:8px;align-items:center;margin-top:14px;flex-wrap:wrap}
.pg-imp .who{display:grid;grid-template-columns:auto 1fr auto auto;gap:4px 14px;align-items:center;margin-top:8px}
.pg-imp .who label{display:contents;cursor:pointer}
.pg-imp .who .n{color:var(--ink2);font-size:12.5px;text-align:right}.pg-imp .who .d{color:var(--ink3);font-size:12px}
.pg-bar{height:10px;border-radius:6px;background:rgba(255,255,255,.07);overflow:hidden;margin:10px 0 8px}
.pg-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--accent2));border-radius:6px;transition:width .4s}
.pg-kv{display:flex;gap:18px;flex-wrap:wrap;font-size:12.5px;color:var(--ink2)}.pg-kv b{color:var(--ink)}
.pg-chart svg{display:block;width:100%;height:auto;overflow:visible}
.pg-chart .ax{stroke:rgba(255,255,255,.08)}.pg-chart text{fill:var(--ink3);font-size:11px}
.pg-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pg-tbl{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}
.pg-tbl th{font-weight:500;color:var(--ink3);font-size:12px;text-align:right;padding:6px 8px;border-bottom:1px solid var(--line)}
.pg-tbl td{text-align:right;padding:7px 8px;border-bottom:1px solid rgba(255,255,255,.04)}
.pg-tbl th:first-child,.pg-tbl td:first-child{text-align:left}
.pg-tbl td.up{color:#86efac}.pg-tbl td.dn{color:#fb7185}
.pg-rs{display:grid;grid-template-columns:48px 1fr 46px;gap:6px 10px;align-items:center;font-size:12.5px}
.pg-rs .bar{display:flex;height:16px;border-radius:5px;overflow:hidden;background:rgba(255,255,255,.04)}
.pg-rs .bar i{display:block;height:100%;margin:0;border-radius:0;flex:none;box-shadow:none}
.pg-rs .n{color:var(--ink3);text-align:right}
.pg-leg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:12px;font-size:12px;color:var(--ink2)}
.pg-leg span{display:flex;align-items:center;gap:6px}.pg-leg i{width:10px;height:10px;border-radius:3px}
.pg-note{font-size:12px;color:var(--ink3);margin-top:8px}
.pg-foot{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12.5px;color:var(--ink3);margin-top:14px}
.pg-foot a{color:var(--accent-l);cursor:pointer}
.pg-list .tb{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0 10px}
.pg-list .tb input{flex:1;min-width:200px;background:var(--gl2,rgba(0,0,0,.2));border:1px solid var(--line);color:var(--ink);border-radius:10px;padding:8px 11px;font:inherit;font-size:13px}
.pg-pl{display:grid;grid-template-columns:92px minmax(0,1fr) 72px 46px 58px 60px 52px 48px auto;gap:10px;align-items:center;padding:7px 8px;border-radius:9px;font-size:12.5px;font-variant-numeric:tabular-nums}
.pg-pl:nth-child(odd){background:rgba(255,255,255,.025)}
.pg-pl.h{background:none;color:var(--ink3);font-size:11.5px;padding-top:0}
.pg-pl .t{min-width:0}.pg-pl .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
.pg-pl .t small{display:block;color:var(--ink3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pg-pl .d{color:var(--ink3)}.pg-pl .r{text-align:right}.pg-pl .x{color:#fb7185}
.pg-pl .ac{display:flex;gap:6px;justify-content:flex-end}
.pg-pl .ac button{height:26px;padding:0 9px;border-radius:7px;border:1px solid var(--line);background:var(--panel2);color:var(--ink2);font-size:11.5px;cursor:pointer;white-space:nowrap}
.pg-pl .ac button:hover{border-color:var(--accent);color:var(--ink)}
.pg-pl .ac button[disabled]{opacity:.35;cursor:default}
.pg-more{display:flex;justify-content:center;margin-top:10px}
.pg-chart circle[data-k]{cursor:pointer}
.pg-bars{display:flex;align-items:stretch;gap:3px;height:150px;margin-top:10px}
.pg-bars .c{flex:1;display:flex;flex-direction:column;align-items:center;min-width:0}
.pg-bars .up,.pg-bars .dn{flex:1;width:100%;display:flex;justify-content:center}
.pg-bars .up{align-items:flex-end;border-bottom:1px solid rgba(255,255,255,.15)}.pg-bars .dn{align-items:flex-start}
.pg-bars i{display:block;width:72%;max-width:26px;border-radius:4px;min-height:2px}
.pg-bars .l{font-size:10.5px;color:var(--ink3);margin-top:4px;white-space:nowrap}
.pg-bars .c.few i{opacity:.3}
.pg-stop{font-weight:600}
</style>`;


// month when there are enough plays per month for a steady line, else quarter / year
function pgAutoPer(rows){
  const ts = rows.map(r => r.t).filter(Boolean);
  if(ts.length < 2) return "month";
  const months = Math.max(1, (Math.max(...ts) - Math.min(...ts)) / (30.4 * 86400));
  const per = ts.length / months;
  return per >= 8 ? "month" : per >= 3 ? "quarter" : "year";
}
const pgYear = t => new Date(t * 1000).getFullYear();
const pgDate = (t, o) => new Date(t * 1000).toLocaleDateString("en-GB", o || { month: "short", year: "numeric" });
const pgMed = a => { if(!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pgQ = (s, q) => s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))];
const pgAvg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const pgDur = s => s >= 3600 ? Math.floor(s / 3600) + " h " + Math.round(s % 3600 / 60) + " min" : s >= 60 ? Math.round(s / 60) + " min" : Math.max(1, Math.round(s)) + " s";

function pgModOk(r){
  const m = r.mods || [], has = x => m.includes(x);
  switch(PG.mods){
    case "nm": return !m.some(x => ["HD", "HR", "DT", "NC", "EZ", "HT", "FL"].includes(x));
    case "hd": return has("HD"); case "hr": return has("HR");
    case "dt": return has("DT") || has("NC"); case "ez": return has("EZ") || has("HT");
  }
  return true;
}
function pgRows(){
  return (PG.rows || []).filter(r => r.t && !r.relax && !(r.mods || []).some(x => x === "RX" || x === "AP" || x === "AT")
    && pgModOk(r) && (!PG.passed || r.passed !== false));
}
function pgKey(t){
  const d = new Date(t * 1000), y = d.getFullYear(), m = d.getMonth();
  if(PG.per === "year") return [y, new Date(y, 0, 1) / 1000, new Date(y + 1, 0, 1) / 1000, String(y)];
  if(PG.per === "quarter"){ const q = m / 3 | 0; return [y * 4 + q, new Date(y, q * 3, 1) / 1000, new Date(y, q * 3 + 3, 1) / 1000, `Q${q + 1} ${y}`]; }
  return [y * 12 + m, new Date(y, m, 1) / 1000, new Date(y, m + 1, 1) / 1000, d.toLocaleDateString("en-GB", { month: "short", year: "numeric" })];
}

let _pgRowsP = null;
// history rows for the other pages (Map History): loaded once in the background, refreshed after an import
function pgEnsureRows(force){
  if(!_pgRowsP || force) _pgRowsP = api("/api/history").then(d => { PG.rows = d.rows || []; PG.players = d.players || []; if(!["scanning", "importing"].includes(PG.st.phase)) PG.st = d.status || PG.st; return PG.rows; }).catch(() => PG.rows || []);
  return _pgRowsP;
}
// a history row in the shape of a score-list entry (what Map History works with)
function pgAsPlay(r){
  return { id: r.k, md5: r.md5, title: r.title, artist: r.artist, version: r.version, player: r.player, mods: r.mods || [],
    acc: r.acc || 0, miss: r.miss || 0, combo: r.combo || 0, n100: r.n100, n50: r.n50, pp: r.pp, stars: r.stars,
    ur: r.ur, mean: r.mean, passed: r.passed, played: r.t, added: r.t, has_bg: false, hist: true, full: r.full };
}
function pgRow(k){ return (PG.rows || []).find(r => r.k === k); }
const PG_OPEN_ERR = { nomap: "The map of this play isn't installed – download it (Missing maps) and try again.",
  nofile: "The replay file wasn't found – scan your replay folders again (Import more replays).", failed: "This replay couldn't be analysed." };
// analyses an old play on the PC (if needed) and returns its id, or null
async function pgPrepare(k){
  let r;
  try{ r = await api("/api/history/open/" + k, { method: "POST", body: "{}" }); }catch(_){ r = { ok: false, error: "failed" }; }
  if(!r.ok){ toast(PG_OPEN_ERR[r.error] || PG_OPEN_ERR.failed); return null; }
  return r.id;
}
async function pgOpen(k){
  if(!(typeof plays !== "undefined" && plays.find(p => p.id === k))) toast("Opening your play…");
  const id = await pgPrepare(k); if(!id) return;
  showViewQuiet("scores"); select(id);
}
function pgMapHistory(k){
  const r = pgRow(k); if(!r || !r.md5) return;
  const L = mhPlays(r.md5); if(L.length < 2) return;
  MH.md5 = r.md5; MH.a = L[0].id; MH.b = L[L.length - 1].id; MH.flip = 0; MH.det = {};
  showView("maphist");
}
setTimeout(() => pgEnsureRows(), 2500);

async function pgLoad(){
  try{
    const d = await api("/api/history");
    PG.rows = d.rows || []; PG.players = d.players || []; PG.st = d.status || { phase: "idle" };
    _pgRowsP = Promise.resolve(PG.rows);
  }catch(_){ PG.rows = PG.rows || []; }
  try{ PG.miss = await api("/api/history/missing"); }catch(_){ PG.miss = null; }
  try{ PG.fetch = await api("/api/history/fetch-status"); }catch(_){ PG.fetch = null; }
  if(!PG.folders){
    try{ const f = await api("/api/history/folders"); PG.folders = f.folders || []; PG.canPick = !!f.can_pick;
      PG.folders.forEach(x => { if(PG.sel[x[1]] === undefined) PG.sel[x[1]] = !!x[2]; }); }catch(_){ PG.folders = []; }
  }
}

async function renderProgress(){
  if(typeof SH_IC !== "undefined" && !SH_IC.folder) SH_IC.folder = '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>';
  if(!document.getElementById("pgCss")) document.head.insertAdjacentHTML("beforeend", PG_CSS);
  hsCss();
  const V = $("#view"); $("#empty") && ($("#empty").style.display = "none"); V.style.display = "block";
  if(PG.rows === null) V.innerHTML = `<div class="page hsp"><div class="hint">Loading your history…</div></div>`;
  await pgLoad();
  if(VIEW !== "progress") return;
  pgDraw();
  if(["scanning", "importing"].includes(PG.st.phase)) pgPoll();
  if(PG.fetch && ["lookup", "download"].includes(PG.fetch.phase)) pgFetchPoll();
}

function pgDraw(){
  const V = $("#view"), all = PG.rows || [];
  if(!PG.perSet) PG.per = pgAutoPer(all);
  const R = pgRows();
  const ts = all.map(r => r.t).filter(Boolean), first = ts.length ? Math.min(...ts) : null, last = ts.length ? Math.max(...ts) : null;
  const full = all.filter(r => r.full).length;
  const hero = pgHero({ icon: "chart", eyebrow: "Progress", title: "Your Progress",
    sub: "Every replay you ever played – how your accuracy, timing and aim changed over the months and years.",
    chips: all.length ? [["play", all.length.toLocaleString("en-GB") + " plays"], ["clock", pgDate(first) + " – " + pgDate(last)], ["pulse", full.toLocaleString("en-GB") + " analysed"]] : [],
    right: all.length && !PG.edit && !["scanning", "importing", "scanned"].includes(PG.st.phase) ? `<button class="btn" id="pgImpBtn">${shI("folder")}Import replays</button>` : "" });
  const showImp = !all.length || PG.edit || ["scanning", "importing", "scanned"].includes(PG.st.phase) || (PG.st.phase === "done" && PG.justDone);
  V.innerHTML = `<div class="page hsp">${hero}
    ${showImp ? `<div class="gcard pg-imp" id="pgImp" style="margin-bottom:14px">${pgImportHtml()}</div>` : ""}
    ${all.length ? pgBody(R) : ""}</div>`;
  pgBind();
}

// ---------------------------------------------------------------- import card
function pgImportHtml(){
  const s = PG.st;
  if(s.phase === "scanning") return `<h3>${shI("search")}Looking for replays…</h3><div class="sub">${(s.files || 0).toLocaleString("en-GB")} files checked · ${(s.found || 0).toLocaleString("en-GB")} replays found</div>
    <div class="pg-bar"><i style="width:100%;opacity:.35"></i></div><div class="acts"><button class="btn pg-stop" id="pgCancel">■ Stop</button></div>`;
  if(s.phase === "importing"){
    const pct = s.total ? 100 * s.done / s.total : 0, c = s.current;
    return `<h3>${shI("pulse")}${s.reason === "maps" ? "Analysing the replays of your downloaded maps" : "Analysing your replays"} <small>${s.done.toLocaleString("en-GB")} / ${s.total.toLocaleString("en-GB")}</small></h3>
      <div class="sub">Runs in the background – you can use the rest of osu!review meanwhile.</div>
      <div class="pg-bar"><i style="width:${pct.toFixed(1)}%"></i></div>
      <div class="pg-kv"><span><b>${pct.toFixed(0)} %</b></span>${s.eta != null ? `<span>about <b>${pgDur(s.eta)}</b> left</span>` : ""}<span><b>${s.full}</b> analysed</span>
        ${s.header_only ? `<span><b>${s.header_only}</b> map not installed</span>` : ""}${s.with_pp ? `<span><b>${s.pp}</b> with pp</span>` : ""}${s.errors ? `<span><b>${s.errors}</b> unreadable</span>` : ""}
        ${c && c.t ? `<span>now at <b>${pgDate(c.t, { day: "numeric", month: "short", year: "numeric" })}</b></span>` : ""}</div>
      <div class="acts"><button class="btn pg-stop" id="pgCancel">■ Stop</button><span class="pg-note" style="margin:0">Stopping keeps everything analysed so far – a new import continues where it left off.</span></div>`;
  }
  if(s.phase === "scanned"){
    const P = s.players || [];
    if(!Object.keys(PG.who).length){
      const mine = new Set(PG.players.map(x => x.toLowerCase()));
      P.forEach((p, i) => PG.who[p.name] = mine.size ? mine.has(p.name.toLowerCase()) : i === 0);
    }
    const n = P.filter(p => PG.who[p.name]).reduce((a, p) => a + p.new, 0);
    return `<h3>${shI("user")}Which of these are you?</h3>
      <div class="sub">Found ${(s.found || 0).toLocaleString("en-GB")} replays in ${s.secs}s${s.other_modes ? ` (${s.other_modes} from taiko / catch / mania are skipped)` : ""}. Replay folders also keep replays of other players you watched – tick only your own names (old usernames too).</div>
      ${P.length ? `<div class="who">${P.map(p => `<label><input type="checkbox" data-who="${esc(p.name)}" ${PG.who[p.name] ? "checked" : ""}><b>${esc(p.name)}</b>
        <span class="n">${p.n.toLocaleString("en-GB")} replays${p.new < p.n ? ` · ${p.new} new` : ""}</span><span class="d">${p.first ? pgDate(p.first) + " – " + pgDate(p.last) : ""}</span></label>`).join("")}</div>`
        : `<div class="hint">No osu!standard replays in these folders.</div>`}
      ${s.pp_ready ? `<label class="chk"><input type="checkbox" id="pgPP" ${PG.pp ? "checked" : ""}> Also calculate pp &amp; star rating <span class="pg-note" style="margin:0">(about twice as slow)</span></label>` : `<div class="pg-note">pp &amp; stars: the pp calculator is still being set up – they'll be missing for this import.</div>`}
      <div class="acts"><button class="btn primary" id="pgGo" ${n ? "" : "disabled"}>Import ${n.toLocaleString("en-GB")} replay${n === 1 ? "" : "s"}</button><button class="btn small" id="pgBack">Back</button>
        ${n === 0 && P.some(p => PG.who[p.name]) ? `<span class="pg-note" style="margin:0">All of them are already in your history.</span>` : ""}</div>`;
  }
  if(["done", "cancelled"].includes(s.phase) && PG.justDone && !PG.edit) return `<div class="hs-ins" style="--c:#86efac;margin:0"><span class="ii">${shI("star")}</span><div>
    <b>${s.phase === "cancelled" ? "Stopped – " : ""}${(s.done || 0).toLocaleString("en-GB")} replays imported in ${pgDur(s.secs || 0)}</b>
    <div>${s.full || 0} fully analysed${s.header_only ? ` · ${s.header_only} without their map (deleted or updated since – their accuracy and misses still count, the rest needs the map)` : ""}${s.errors ? ` · ${s.errors} unreadable files skipped` : ""}.</div></div></div>
    <div class="acts"><button class="btn small" id="pgImp3">Import more</button><button class="btn small" id="pgClose">Close</button></div>`;
  const fl = (PG.folders || []).map(f => `<label class="fl ${f[2] ? "" : "off"}"><input type="checkbox" data-fl="${esc(f[1])}" ${PG.sel[f[1]] ? "checked" : ""} ${f[2] ? "" : "disabled"}><b>${esc(f[0])}</b><code title="${esc(f[1])}">${f[2] ? esc(f[1]) : "not found"}</code></label>`).join("")
    + PG.extra.map(p => `<label class="fl"><input type="checkbox" data-fl="${esc(p)}" ${PG.sel[p] ? "checked" : ""}><b>Your folder</b><code title="${esc(p)}">${esc(p)}</code></label>`).join("");
  const nSel = Object.values(PG.sel).filter(Boolean).length;
  return `<h3>${shI("folder")}Import your old replays</h3>
    <div class="sub">Pick where your replays are. osu!review scans the folders, asks which player names are yours and then analyses every replay in the background – it can take a while for thousands of replays. Nothing is copied or changed.</div>
    ${fl || `<div class="hint">osu! wasn't found automatically – add your replay folder below.</div>`}
    <div class="add"><input id="pgPath" placeholder="Another folder with .osr files, e.g. D:\\osu! backup\\Replays" spellcheck="false">${PG.canPick ? `<button class="btn small" id="pgPick">Browse…</button>` : ""}<button class="btn small" id="pgAdd">Add</button></div>
    <div class="acts"><button class="btn primary" id="pgScan" ${nSel ? "" : "disabled"}>Scan ${nSel} folder${nSel === 1 ? "" : "s"}</button>${(PG.rows || []).length ? `<button class="btn small" id="pgClose">Close</button>` : ""}
      ${s.phase === "error" ? `<span class="pg-note" style="margin:0;color:#fb7185">Scan failed: ${esc(s.error || "")}</span>` : ""}</div>`;
}

// ---------------------------------------------------------------- charts and tables
function pgBody(R){
  const M = PG_MET[PG.met];
  const pills = (id, o, v) => `<div class="pill3" id="${id}">${Object.entries(o).map(([k, l]) => `<button data-v="${k}" class="${v === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
  const metPills = pills("pgMet", Object.fromEntries(Object.entries(PG_MET).map(([k, v]) => [k, v.l])), PG.met);
  const tools = `<div class="pg-tools">${pills("pgPer", { month: "Month", quarter: "Quarter", year: "Year" }, PG.per)}
    <select class="hs-sel" id="pgMods">${Object.entries(PG_MODS).map(([k, l]) => `<option value="${k}" ${PG.mods === k ? "selected" : ""}>${l}</option>`).join("")}</select>
    <label class="chk" style="margin:0;font-size:12.5px"><input type="checkbox" id="pgPassed" ${PG.passed ? "checked" : ""}> passed only</label></div>`;
  const yrs = pgYears(R);
  const y0 = yrs[0], y1 = yrs[yrs.length - 1];
  const tiles = [];
  if(y0 && y1 && y0.y !== y1.y){
    const d = (a, b, hi, f, u) => { if(a == null || b == null) return ["–", ""]; const x = b - a, good = hi ? x >= 0 : x <= 0; return [`${x >= 0 ? "+" : "−"}${f(Math.abs(x))}${u}`, good ? "up" : "dn"]; };
    const [da, ca] = d(y0.acc, y1.acc, true, v => v.toFixed(2), " %"), [du, cu] = d(y0.ur, y1.ur, false, v => v.toFixed(0), "");
    tiles.push(stile("target", `Accuracy ${y1.y}`, y1.acc != null ? y1.acc.toFixed(2) + " %" : "–", `${da} since ${y0.y}`, ca));
    tiles.push(stile("pulse", `Unstable rate ${y1.y}`, y1.ur != null ? y1.ur.toFixed(0) : "–", `${du} since ${y0.y}`, cu));
  }
  const best = R.filter(r => r.pp).sort((a, b) => b.pp - a.pp)[0];
  tiles.push(stile("trophy", "Best pp", best ? Math.round(best.pp) + " pp" : "–", best ? `${esc(best.title || "?")} · ${pgDate(best.t, { day: "numeric", month: "short", year: "numeric" })}` : "needs pp & stars from an import"));
  const secs = R.reduce((a, r) => a + (r.len || 0), 0);
  tiles.push(stile("clock", "Play time in replays", secs ? pgDur(secs) : "–", `${R.length.toLocaleString("en-GB")} plays shown`));
  return `<div class="hs-grid" style="grid-template-columns:repeat(${tiles.length},minmax(0,1fr));margin-bottom:14px">${tiles.join("")}</div>
    <div class="gcard pg-chart" style="margin-bottom:14px"><div class="hd2"><h3>${shI("chart")}${M.l} over time <small>${M.d || "median per " + PG.per}</small></h3>${tools}</div>
      <div style="margin:4px 0 8px">${metPills}</div>${pgChart(R)}
      <div class="pg-note">Line = median of each ${PG.per}, band = middle half of your plays, dots = single plays. Harder maps lower accuracy too, so look at the trend together with stars.</div></div>
    <div class="hs-grid" style="grid-template-columns:minmax(0,1.6fr) minmax(300px,1fr)">
      <div class="gcard"><h3>${shI("trophy")}Year by year</h3><div class="sub">Medians of your plays per year (with the filters above).</div>${pgTable(yrs)}</div>
      <div class="gcard"><h3>${shI("bulb")}Why you missed</h3><div class="sub">Share of misses and slider breaks by reason – how your mistakes changed.</div>${pgReasons(R)}</div>
    </div>
    ${pgPatternsHtml(R)}
    ${pgListHtml(R)}
    ${pgMissingHtml()}
    ${pgScoresHtml()}
    <div class="pg-foot">${PG.players.length ? `<span>Your names: <b style="color:var(--ink2)">${PG.players.map(esc).join(", ")}</b></span>` : ""}
      <a id="pgImp2">Import more replays</a>${(PG.rows || []).some(r => r.src === "history") ? `<a id="pgClear">Remove imported replays</a>` : ""}</div>`;
}

function pgChart(R){
  const M = PG_MET[PG.met];
  const pts = R.map(r => [r.t, M.get(r), r]).filter(p => p[1] != null && isFinite(p[1]) && (PG.met !== "pp" || p[1] > 0));
  if(pts.length < 2) return `<div class="hint" style="margin:30px 0">${PG.met === "pp" || PG.met === "stars" ? "No pp / star values yet – import with “Also calculate pp & star rating” ticked." : "Not enough plays for this filter."}</div>`;
  const W = 1000, H = 300, L = 52, Rr = 14, T = 12, B = 30;
  const buckets = new Map();
  pts.forEach(p => { const k = pgKey(p[0]); let b = buckets.get(k[0]); if(!b) buckets.set(k[0], b = { a: k[1], z: k[2], lab: k[3], v: [] }); b.v.push(p[1]); });
  const bs = [...buckets.values()].sort((a, b) => a.a - b.a).map(b => { const s = [...b.v].sort((x, y) => x - y); return Object.assign(b, { m: pgMed(s), q1: pgQ(s, .25), q3: pgQ(s, .75), n: s.length, x: (b.a + b.z) / 2 }); });
  const t0 = Math.min(pts[0][0], ...pts.map(p => p[0])), t1 = Math.max(...pts.map(p => p[0]));
  const vs = pts.map(p => p[1]).sort((a, b) => a - b);
  let lo = pgQ(vs, .01), hi = pgQ(vs, .99);
  if(PG.met === "acc") hi = Math.min(100, hi); if(PG.met === "miss") lo = 0;
  if(hi - lo < 1e-6){ hi += 1; lo -= 1; }
  const pad = (hi - lo) * .08; lo -= pad; hi += pad; if(PG.met === "miss" || PG.met === "pp" || PG.met === "spread") lo = Math.max(0, lo); if(PG.met === "acc") hi = Math.min(100.5, hi);
  const X = t => L + (W - L - Rr) * (t1 > t0 ? (t - t0) / (t1 - t0) : .5), Y = v => T + (H - T - B) * (1 - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo));
  const step = (hi - lo) / 5, mag = Math.pow(10, Math.floor(Math.log10(step))), nice = [1, 2, 2.5, 5, 10].map(m => m * mag).find(m => m >= step) || step;
  let grid = "";
  for(let v = Math.ceil(lo / nice) * nice; v <= hi; v += nice) grid += `<line class="ax" x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${+v.toFixed(2)}</text>`;
  const y0 = new Date(t0 * 1000).getFullYear(), y1 = new Date(t1 * 1000).getFullYear(), every = Math.max(1, Math.ceil((y1 - y0 + 1) / 10));
  for(let y = y0; y <= y1 + 1; y++){ const t = new Date(y, 0, 1) / 1000; if(t < t0 || t > t1 || (y - y0) % every) continue; grid += `<line class="ax" x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${H - B}"/><text x="${X(t)}" y="${H - 10}" text-anchor="middle">${y}</text>`; }
  if(y0 === y1 || (t1 - t0) < 200 * 86400){ for(let i = 0; i <= 4; i++){ const t = t0 + (t1 - t0) * i / 4; grid += `<text x="${X(t)}" y="${H - 10}" text-anchor="middle">${pgDate(t)}</text>`; } }
  const stride = Math.max(1, Math.ceil(pts.length / 2500));
  const dots = pts.filter((_, i) => i % stride === 0).map(p => `<circle data-k="${p[2].k}" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="2.6" fill="var(--ink2)" opacity=".25"><title>${esc(p[2].title || "?")} [${esc(p[2].version || "?")}]${(p[2].mods || []).length ? " +" + p[2].mods.join("") : ""}
${pgDate(p[0], { day: "numeric", month: "short", year: "numeric" })} · ${M.f(p[1])}${M.u}${p[2].full ? " · click to open" : ""}</title></circle>`).join("");
  const band = bs.length > 1 ? `<path d="M${bs.map(b => `${X(b.x).toFixed(1)},${Y(b.q3).toFixed(1)}`).join("L")}L${[...bs].reverse().map(b => `${X(b.x).toFixed(1)},${Y(b.q1).toFixed(1)}`).join("L")}Z" fill="var(--accent)" opacity=".16"/>` : "";
  const line = `<path d="M${bs.map(b => `${X(b.x).toFixed(1)},${Y(b.m).toFixed(1)}`).join("L")}" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
  const marks = bs.map(b => `<circle cx="${X(b.x).toFixed(1)}" cy="${Y(b.m).toFixed(1)}" r="${b.n >= 5 ? 4 : 3}" fill="var(--accent-l,#fff)" stroke="var(--panel,#111)" stroke-width="1.5"><title>${esc(b.lab)}: ${M.f(b.m)}${M.u} (median of ${b.n} play${b.n > 1 ? "s" : ""}; middle half ${M.f(b.q1)}–${M.f(b.q3)})</title></circle>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="aspect-ratio:${W}/${H}">${grid}${dots}${band}${line}${marks}</svg>`;
}

function pgYears(R){
  const by = new Map();
  R.forEach(r => { const y = pgYear(r.t); if(!by.has(y)) by.set(y, []); by.get(y).push(r); });
  return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([y, L]) => {
    const num = f => L.map(f).filter(v => v != null && isFinite(v));
    const pp = num(r => r.pp), mods = {};
    L.forEach(r => { const k = (r.mods || []).filter(m => ["HD", "HR", "DT", "NC", "EZ", "HT", "FL"].includes(m)).join("").replace("NC", "DT") || "NM"; mods[k] = (mods[k] || 0) + 1; });
    const passed = L.filter(r => r.passed !== false);
    return { y, n: L.length, acc: pgMed(num(r => r.acc)), ur: pgMed(num(r => r.urr ?? r.ur)), miss: pgAvg(num(r => r.miss)),
      pp: pp.length ? Math.max(...pp) : null, stars: pgMed(num(r => r.stars)), spread: pgMed(num(r => r.spread)),
      fc: passed.length ? 100 * passed.filter(r => r.miss === 0 && !r.sb).length / passed.length : null,
      mod: Object.entries(mods).sort((a, b) => b[1] - a[1])[0][0] };
  });
}

function pgTable(yrs){
  if(!yrs.length) return `<div class="hint">No plays for this filter.</div>`;
  const f = (v, d) => v == null ? "–" : v.toFixed(d);
  const cmp = (i, k, hi) => { if(!i) return ""; const a = yrs[i - 1][k], b = yrs[i][k]; if(a == null || b == null || a === b) return ""; return (b > a) === hi ? "up" : "dn"; };
  return `<table class="pg-tbl"><tr><th>Year</th><th>Plays</th><th>Accuracy</th><th>UR</th><th>Misses</th><th>FC rate</th><th>Stars</th><th>Best pp</th><th>Top mods</th></tr>
    ${yrs.map((y, i) => `<tr><td><b>${y.y}</b></td><td>${y.n}</td><td class="${cmp(i, "acc", true)}">${f(y.acc, 2)} %</td><td class="${cmp(i, "ur", false)}">${f(y.ur, 0)}</td>
      <td class="${cmp(i, "miss", false)}">${f(y.miss, 1)}</td><td class="${cmp(i, "fc", true)}">${y.fc == null ? "–" : y.fc.toFixed(0) + " %"}</td><td class="${cmp(i, "stars", true)}">${f(y.stars, 2)}</td>
      <td class="${cmp(i, "pp", true)}">${y.pp == null ? "–" : Math.round(y.pp)}</td><td>${y.mod}</td></tr>`).join("")}</table>`;
}

function pgReasons(R){
  const by = new Map(), tot = {};
  R.forEach(r => { if(!r.rs) return; const y = pgYear(r.t); if(!by.has(y)) by.set(y, {}); const o = by.get(y);
    Object.entries(r.rs).forEach(([k, v]) => { if(k === "failed") return; o[k] = (o[k] || 0) + v; tot[k] = (tot[k] || 0) + v; }); });
  const keys = Object.keys(tot).sort((a, b) => tot[b] - tot[a]);
  if(!keys.length) return `<div class="hint">No analysed misses yet.</div>`;
  const col = k => PG_REASON_C[k] || "#a1a1aa";
  const rows = [...by.entries()].sort((a, b) => a[0] - b[0]).map(([y, o]) => {
    const n = Object.values(o).reduce((a, b) => a + b, 0), plays = R.filter(r => r.rs && pgYear(r.t) === y).length;
    return `<b>${y}</b><div class="bar">${keys.filter(k => o[k]).map(k => `<i style="width:${(100 * o[k] / n).toFixed(2)}%;background:${col(k)}" title="${esc(hsReason(k))}: ${o[k]} (${(100 * o[k] / n).toFixed(0)} %)"></i>`).join("")}</div><span class="n" title="misses + slider breaks per play">${plays ? (n / plays).toFixed(1) : "–"}/play</span>`;
  }).join("");
  return `<div class="pg-rs" style="margin-top:10px">${rows}</div>
    <div class="pg-leg">${keys.slice(0, 9).map(k => `<span><i style="background:${col(k)}"></i>${esc(hsReason(k))}</span>`).join("")}</div>`;
}

// ---------------------------------------------------------------- all plays (search, sort, open)
const PG_SORT = { new: ["Newest", (a, b) => b.t - a.t], old: ["Oldest", (a, b) => a.t - b.t], pp: ["Best pp", (a, b) => (b.pp || 0) - (a.pp || 0)],
  acc: ["Best accuracy", (a, b) => (b.acc || 0) - (a.acc || 0)], stars: ["Hardest (stars)", (a, b) => (b.stars || 0) - (a.stars || 0)],
  ur: ["Lowest UR", (a, b) => ((a.urr ?? a.ur) ?? 1e9) - ((b.urr ?? b.ur) ?? 1e9)], combo: ["Highest combo", (a, b) => (b.combo || 0) - (a.combo || 0)] };
function pgListRows(R){
  const q = PG.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let L = q.length ? R.filter(r => { const h = `${r.title || ""} ${r.artist || ""} ${r.version || ""} ${(r.mods || []).join("")}`.toLowerCase(); return q.every(w => h.includes(w)); }) : [...R];
  return L.sort(PG_SORT[PG.sort][1]);
}
function pgListHtml(R){
  const L = pgListRows(R), cnt = {};
  (PG.rows || []).forEach(r => { if(r.md5) cnt[r.md5] = (cnt[r.md5] || 0) + 1; });
  const live = typeof plays !== "undefined" ? plays : [];
  live.forEach(p => { if(p.md5 && !(PG.rows || []).some(r => r.k === p.id)) cnt[p.md5] = (cnt[p.md5] || 0) + 1; });
  const f = (v, d) => v == null ? "–" : (+v).toFixed(d);
  const rows = L.slice(0, PG.shown).map(r => `<div class="pg-pl"><span class="d">${pgDate(r.t, { day: "2-digit", month: "short", year: "numeric" })}</span>
    <span class="t"><b>${esc(r.title || "Map not installed")}</b><small>${r.title ? `${esc(r.artist || "")} [${esc(r.version || "?")}]` : `<code style="font-size:11px">${esc((r.md5 || "").slice(0, 12))}…</code>`}${(r.mods || []).length ? " +" + r.mods.join("") : ""}${r.passed === false ? " · failed" : ""}</small></span>
    <span class="r"><b>${f(r.acc, 2)} %</b></span><span class="r x">${r.miss ?? "–"}✕</span><span class="r">${r.combo ?? "–"}x</span><span class="r">${r.pp ? Math.round(r.pp) + " pp" : "–"}</span>
    <span class="r">${r.stars ? r.stars.toFixed(2) + "★" : "–"}</span><span class="r">${f(r.urr ?? r.ur, 0)}</span>
    <span class="ac"><button data-open="${r.k}" ${r.full ? "" : `disabled title="The map isn't installed"`}>Open</button>${(cnt[r.md5] || 0) >= 2 ? `<button data-mhk="${r.k}" title="All your scores on this map">Map history (${cnt[r.md5]})</button>` : ""}</span></div>`).join("");
  return `<div class="gcard pg-list" style="margin-top:14px"><div class="hd2"><h3>${shI("rows")}All your plays <small>${L.length.toLocaleString("en-GB")} plays · uses the filters above</small></h3></div>
    <div class="tb"><input id="pgQ" placeholder="Search map, artist, difficulty or mods…" value="${esc(PG.q)}" spellcheck="false">
      <select class="hs-sel" id="pgSort">${Object.entries(PG_SORT).map(([k, v]) => `<option value="${k}" ${PG.sort === k ? "selected" : ""}>${v[0]}</option>`).join("")}</select></div>
    ${L.length ? `<div class="pg-pl h"><span>Date</span><span>Map</span><span class="r">Accuracy</span><span class="r">Misses</span><span class="r">Combo</span><span class="r">pp</span><span class="r">Stars</span><span class="r">UR</span><span></span></div>${rows}` : `<div class="hint">No plays match.</div>`}
    ${L.length > PG.shown ? `<div class="pg-more"><button class="btn small" id="pgMore">Show more (${(L.length - PG.shown).toLocaleString("en-GB")} left)</button></div>` : ""}
    <div class="pg-note">Open analyses that replay on your PC (a few seconds) and shows it like any score – old plays you open don't show up in your recent scores.</div></div>`;
}

// ---------------------------------------------------------------- when you play best (all sessions)
const PG_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function pgPatterns(R){
  // accuracy compared with your usual accuracy on the same map with the same mods - so map difficulty cancels out
  const mk = r => r.md5 + "|" + (r.mods || []).filter(m => ["HR", "DT", "NC", "EZ", "HT", "FL", "HD"].includes(m)).sort().join("").replace("NC", "DT");
  const by = new Map();
  R.forEach(r => { if(r.passed !== false && r.acc != null && r.md5){ const k = mk(r); if(!by.has(k)) by.set(k, []); by.get(k).push(r.acc); } });
  const med = new Map(); by.forEach((v, k) => { if(v.length >= 3) med.set(k, pgMed(v)); });
  const rel = new Map(); R.forEach(r => { const m = r.passed !== false && r.md5 ? med.get(mk(r)) : null; if(m != null) rel.set(r.k, r.acc - m); });
  if(rel.size < 40) return null;
  const agg = (keys, keyOf) => { const o = keys.map(l => ({ l, v: [], })); R.forEach(r => { const d = rel.get(r.k); if(d == null) return; const i = keyOf(r); if(i != null && o[i]) o[i].v.push(d); });
    return o.map(x => ({ l: x.l, n: x.v.length, v: x.v.length ? pgAvg(x.v) : null })); };
  const hourL = [...Array(8)].map((_, i) => `${String(i * 3).padStart(2, "0")}–${String(i * 3 + 3).padStart(2, "0")}`);
  const hour = agg(hourL, r => Math.floor(new Date(r.t * 1000).getHours() / 3));
  const day = agg(PG_DAYS, r => (new Date(r.t * 1000).getDay() + 6) % 7);
  // sessions: less than 30 min between plays (like the Sessions page)
  const S = [...R].filter(r => r.t).sort((a, b) => a.t - b.t);
  const posL = ["0–10", "10–20", "20–40", "40–60", "60–90", "90–120", "2–3 h", "3 h+"], edges = [10, 20, 40, 60, 90, 120, 180, 1e9];
  const nthL = ["1st", "2nd", "3rd", "4–5", "6–10", "11+"], nthE = [1, 2, 3, 5, 10, 1e9];
  const pos = posL.map(l => ({ l, v: [] })), nth = nthL.map(l => ({ l, v: [] }));
  let start = 0, last = -1e12, idx = 0, sessions = 0, lens = [];
  S.forEach(r => { if(r.t - last > 1800){ if(sessions) lens.push((last - start) / 60); start = r.t; idx = 0; sessions++; } idx++; last = r.t;
    const d = rel.get(r.k); if(d == null) return;
    const m = (r.t - start) / 60; pos[edges.findIndex(e => m < e)].v.push(d); nth[nthE.findIndex(e => idx <= e)].v.push(d); });
  if(sessions) lens.push((last - start) / 60);
  const fin = a => a.map(x => ({ l: x.l, n: x.v.length, v: x.v.length ? pgAvg(x.v) : null }));
  return { hour, day, pos: fin(pos), nth: fin(nth), n: rel.size, sessions, len: pgMed(lens) };
}
function pgBars(items, min){
  const ok = items.filter(x => x.v != null && x.n >= min), mx = Math.max(0.3, ...ok.map(x => Math.abs(x.v)));
  return `<div class="pg-bars">${items.map(x => { const few = x.v == null || x.n < min, h = few ? 0 : Math.abs(x.v) / mx * 100, up = !few && x.v >= 0;
    return `<div class="c ${few ? "few" : ""}" title="${esc(x.l)}: ${x.v == null ? "no plays" : (x.v >= 0 ? "+" : "") + x.v.toFixed(2) + " % vs. your usual"} (${x.n} plays)${few && x.n ? " – too few plays to tell" : ""}">
      <div class="up">${up ? `<i style="height:${h}%;background:#86efac"></i>` : ""}</div><div class="dn">${!up && !few ? `<i style="height:${h}%;background:#fb7185"></i>` : ""}</div><div class="l">${esc(x.l)}</div></div>`; }).join("")}</div>`;
}
function pgPatternsHtml(R){
  const P = pgPatterns(R);
  if(!P) return "";
  const min = Math.max(8, Math.round(P.n / 200));
  const best = a => a.filter(x => x.v != null && x.n >= min).sort((x, y) => y.v - x.v);
  const ins = [];
  const hb = best(P.hour); if(hb.length >= 3 && hb[0].v - hb[hb.length - 1].v > 0.6){ const b = hb[0], w = hb[hb.length - 1];
    ins.push(["#86efac", `You play best ${b.l} h`, `+${b.v.toFixed(2)} % accuracy compared with your usual on the same maps (${b.n} plays).`]);
    if(w.v < -0.3) ins.push(["#fb7185", `Weakest ${w.l} h`, `${w.v.toFixed(2)} % – ${w.n} plays.`]); }
  const n = P.nth.filter(x => x.v != null && x.n >= min);
  if(n.length >= 3){ const first = n[0], rest = n.slice(2); const ra = pgAvg(rest.map(x => x.v));
    if(ra - first.v > 0.3) ins.push(["#7dd3fc", "You need a warm-up", `Your first map of a session is ${(ra - first.v).toFixed(2)} % worse than later ones – a warm-up map first saves your good attempts.`]);
    else ins.push(["#c4b5fd", "No warm-up needed", "Your first map of a session is about as good as the rest."]); }
  const ps = P.pos.filter(x => x.v != null && x.n >= min);
  if(ps.length >= 4){ let pk = 0; ps.forEach((x, i) => { if(x.v > ps[pk].v) pk = i; });
    const drop = ps.slice(pk + 1).find(x => ps[pk].v - x.v > 0.6);
    const at = drop ? [0, 10, 20, 40, 60, 90, 120, 180][P.pos.indexOf(drop)] : 0;
    ins.push(drop ? ["#fbbf24", `Tired after about ${at >= 120 ? at / 60 + " hours" : at + " minutes"}`, `You're at your best ${ps[pk].l.includes("h") ? ps[pk].l : ps[pk].l + " min"} into a session and ${(ps[pk].v - drop.v).toFixed(2)} % worse from ${at >= 120 ? at / 60 + " h" : at + " min"} on – a good moment for a break.`]
      : ["#86efac", "Long sessions are fine", "Your accuracy holds up even late in a session."]); }
  const db = best(P.day); if(db.length >= 4 && db[0].v - db[db.length - 1].v > 0.6) ins.push(["#c4b5fd", `Best day: ${db[0].l}`, `+${db[0].v.toFixed(2)} % (${db[0].n} plays) · weakest: ${db[db.length - 1].l} (${db[db.length - 1].v.toFixed(2)} %)`]);
  const tabs = { hour: ["Time of day", P.hour], day: ["Weekday", P.day], pos: ["Minutes into a session", P.pos], nth: ["Map # in a session", P.nth] };
  return `<div class="hs-grid" style="grid-template-columns:minmax(0,1.5fr) minmax(300px,1fr);margin-top:14px">
    <div class="gcard"><div class="hd2"><h3>${shI("clock")}When you play best <small>${P.sessions.toLocaleString("en-GB")} sessions${P.len >= 1 ? ` · typical length ${Math.round(P.len)} min` : ""}</small></h3>
      <div class="pill3" id="pgPat">${Object.entries(tabs).map(([k, v]) => `<button data-v="${k}" class="${PG.pat === k ? "on" : ""}">${v[0]}</button>`).join("")}</div></div>
      ${pgBars(tabs[PG.pat][1], min)}
      <div class="pg-note">Accuracy compared with your usual accuracy on the same map with the same mods, so easy and hard maps don't skew it. Faded bars: fewer than ${min} plays.</div></div>
    <div class="gcard"><h3>${shI("bulb")}What it says</h3>${ins.map(x => `<div class="hs-ins" style="--c:${x[0]}"><span class="ii">${shI("bulb")}</span><div><b>${x[1]}</b><div>${x[2]}</div></div></div>`).join("") || `<div class="hint">Not enough repeated maps yet.</div>`}</div></div>`;
}

const pgMB = b => b >= 1 << 30 ? (b / (1 << 30)).toFixed(2) + " GB" : Math.round(b / (1 << 20)) + " MB";
function pgFetchHtml(f){
  if(!f || !f.phase || f.phase === "idle") return "";
  if(f.phase === "lookup") return `<div class="pg-bar"><i style="width:${(100 * f.looked / Math.max(1, f.maps)).toFixed(1)}%"></i></div>
    <div class="pg-kv"><span>Finding your maps online: <b>${f.looked} / ${f.maps}</b></span><span><b>${f.found}</b> found</span>${f.notfound ? `<span><b>${f.notfound}</b> not online anymore</span>` : ""}${f.eta ? `<span>about <b>${pgDur(f.eta)}</b> left</span>` : ""}</div>
    <div class="acts"><button class="btn pg-stop" id="pgFetchStop">■ Stop</button></div>`;
  if(f.phase === "download") return `<div class="pg-bar"><i style="width:${(100 * f.sets_done / Math.max(1, f.sets)).toFixed(1)}%"></i></div>
    <div class="pg-kv"><span>Downloading map sets: <b>${f.sets_done} / ${f.sets}</b></span><span><b>${pgMB(f.bytes || 0)}</b></span>${f.skipped ? `<span><b>${f.skipped}</b> already there</span>` : ""}${f.failed ? `<span><b>${f.failed}</b> failed</span>` : ""}${f.eta != null ? `<span>about <b>${pgDur(f.eta)}</b> left</span>` : ""}</div>
    <div class="acts"><button class="btn pg-stop" id="pgFetchStop">■ Stop</button><span class="pg-note" style="margin:0">One map at a time, without video. Stopping keeps what's downloaded – start again later and it continues.</span></div>`;
  const where = f.target === "songs" ? "into your osu! Songs folder – osu! adds them on its next start (or press F5 in song select)" : `as .osz files – open the folder and drag them onto osu!lazer to import`;
  return `<div class="hs-ins" style="--c:${f.phase === "done" ? "#86efac" : "#fbbf24"};margin:12px 0 0"><span class="ii">${shI("star")}</span><div>
    <b>${f.phase === "cancelled" ? "Stopped – " : f.phase === "error" ? "Stopped by an error – " : ""}${f.downloaded} map set${f.downloaded === 1 ? "" : "s"} downloaded (${pgMB(f.bytes || 0)})</b>
    <div>Saved ${where}.${f.skipped ? ` ${f.skipped} were already there.` : ""}${f.notfound ? ` ${f.notfound} map${f.notfound === 1 ? " isn't" : "s aren't"} online anymore (deleted, or updated after you played ${f.notfound === 1 ? "it" : "them"}).` : ""}${f.failed ? ` ${f.failed} couldn't be downloaded right now – try again later.` : ""}${f.lookup_failed ? ` ${f.lookup_failed} couldn't be looked up right now.` : ""}
    ${f.downloaded + f.skipped ? " The replays of these maps are being analysed again." : ""}</div></div></div>
    ${f.target === "folder" ? `<div class="acts"><button class="btn small" id="pgFetchOpen">Open folder</button></div>` : ""}`;
}
// ---------------------------------------------------------------- osu!stable local scores (scores.db)
function pgScoresHtml(){
  if(!(PG.fetch && PG.fetch.songs)) return "";
  const c = PG.sc || {}, n = v => (v || 0).toLocaleString("en-GB");
  let body = "";
  if(c.busy) body = `<div class="pg-bar"><i style="width:100%;opacity:.35"></i></div><div class="pg-kv"><span>${c.busy}</span></div>`;
  else if(c.done) body = `<div class="hs-ins" style="--c:#86efac;margin:12px 0 0"><span class="ii">${shI("star")}</span><div><b>${n(c.done.added)} scores added to your local leaderboards</b>
      <div>Start osu! – they show under <b>Local</b> on each map${c.done.copied ? ` (${n(c.done.copied)} replay files were put where osu! looks for them, so you can watch them too)` : ""}.
      A backup of your old scores.db is next to it: <code style="font-size:11.5px">${esc(c.done.backup.split(/[\\/]/).pop())}</code> – to undo, close osu!, delete scores.db and rename the backup to scores.db.</div></div></div>`;
  else if(c.r && c.r.ok){
    const r = c.r;
    body = `<div class="pg-kv" style="margin-top:10px"><span>Now in osu!: <b>${n(r.now)}</b> scores</span><span>Your replays checked: <b>${n(r.replays)}</b></span>${r.old_db ? `<span>scores_old.db: <b>${n(r.old_db)}</b> scores</span>` : ""}</div>
      <div class="hs-ins" style="--c:${r.add ? "#86efac" : "#c4b5fd"};margin:12px 0 0"><span class="ii">${shI(r.add ? "star" : "bulb")}</span><div>
        <b>${r.add ? `${n(r.add)} of your scores can be added back` : "Nothing to add – every score whose map you have is already there"}</b>
        <div>${r.add ? `${n(r.from_replays)} from your replays, ${n(r.from_old)} from scores_old.db. ` : ""}${n(r.already)} are already in osu!.${r.no_map ? ` <b>${n(r.no_map)}</b> are on ${n(r.no_map_maps)} map${r.no_map_maps === 1 ? "" : "s"} that aren't installed in the version you played – mostly maps updated since, which osu! can't show them on.` : ""}${r.other_player ? ` ${n(r.other_player)} replays of other players are left out.` : ""}${r.add && !r.names_style ? " The replays of added scores may not be watchable in osu! (couldn't tell how osu! names its replay files here)." : ""}</div></div></div>
      ${r.running ? `<div class="hs-ins" style="--c:#fbbf24;margin:10px 0 0"><span class="ii">${shI("bulb")}</span><div><b>Close osu! first</b><div>osu! saves its scores when it exits and would undo the restore. Close it, then check again.</div></div></div>` : ""}
      <div class="acts">${r.add && !r.running ? `<button class="btn primary" id="pgScGo">Restore ${n(r.add)} scores</button>` : ""}<button class="btn small" id="pgScCheck">Check again</button></div>`;
  } else if(c.r && !c.r.ok) body = `<div class="pg-note" style="color:#fb7185">${esc({ "no stable": "osu!stable wasn't found – set its folder in Settings → osu!.", "no scores.db": "There's no scores.db in your osu! folder." }[c.r.error] || c.r.error || "Couldn't check.")}</div><div class="acts"><button class="btn small" id="pgScCheck">Check again</button></div>`;
  else body = `<div class="acts"><button class="btn primary" id="pgScCheck">Check my local scores</button></div>`;
  return `<div class="gcard" id="pgSc" style="margin-top:14px"><h3>${shI("trophy")}osu! local scores</h3>
    <div class="sub" style="margin-top:0">osu!'s <b>Local</b> leaderboard comes from scores.db, not from your replays – after a reinstall or re-downloading maps, scores can be missing there.
      This adds your missing scores back from your replays (and scores_old.db), only for maps installed in the exact version you played. scores.db is backed up first, and osu! has to be closed.</div>
    ${body}</div>`;
}

function pgMissingHtml(){
  const m = PG.miss, f = PG.fetch || {};
  const running = ["lookup", "download"].includes(f.phase);
  if((!m || !m.maps) && !(f.phase && f.phase !== "idle")) return "";
  const n = m ? m.maps : 0;
  return `<div class="gcard" id="pgMiss" style="margin-top:14px"><div class="hd2"><h3>${shI("folder")}Missing maps <small>${n ? `${n.toLocaleString("en-GB")} map${n === 1 ? "" : "s"} · ${(m ? m.plays : 0).toLocaleString("en-GB")} replay${m && m.plays === 1 ? "" : "s"}` : "all maps you can get are installed"}</small></h3>
      ${n && !running ? `<div class="pg-tools"><button class="btn small" id="pgMissExp" title="Save them as a collection.db (for osu!Collector or Collection Manager)">Export collection.db</button><button class="btn primary" id="pgFetchGo">Download missing maps</button></div>` : ""}</div>
    <div class="sub" style="margin-top:0">You have replays of these maps but they aren't installed, so those plays only count with accuracy and misses.
      ${f.songs ? "Download puts them straight into your osu! Songs folder" : "Download saves them as .osz files for osu!lazer"}, one at a time without video (usually 3–10 MB each), from public beatmap mirrors – then the replays get analysed fully by themselves.
      ${f.api ? "" : "Maps are found through a public map index; with an osu! API key (Settings → pp &amp; data) the official one is used."}</div>
    <div id="pgFetchBox">${pgFetchHtml(f)}</div>
    ${PG.missOut ? `<div class="pg-note">collection.db saved: <code>${esc(PG.missOut.path)}</code></div>` : ""}</div>`;
}

// ---------------------------------------------------------------- events
function pgBind(){
  const V = $("#view"), on = (id, fn) => { const e = V.querySelector("#" + id); if(e) e.onclick = fn; };
  V.querySelectorAll("#pgMet [data-v]").forEach(b => b.onclick = () => { PG.met = b.dataset.v; pgDraw(); });
  V.querySelectorAll("#pgPer [data-v]").forEach(b => b.onclick = () => { PG.per = b.dataset.v; PG.perSet = true; pgDraw(); });
  const mods = V.querySelector("#pgMods"); if(mods) mods.onchange = e => { PG.mods = e.target.value; pgDraw(); };
  const pas = V.querySelector("#pgPassed"); if(pas) pas.onchange = e => { PG.passed = e.target.checked; pgDraw(); };
  on("pgImpBtn", () => { PG.edit = true; PG.justDone = false; PG.st = { phase: "idle" }; pgDraw(); });
  on("pgImp2", () => { PG.edit = true; PG.justDone = false; PG.st = { phase: "idle" }; pgDraw(); window.scrollTo && $("#pgImp") && $("#pgImp").scrollIntoView({ behavior: "smooth" }); });
  on("pgImp3", () => { PG.edit = true; PG.justDone = false; PG.st = { phase: "idle" }; pgDraw(); });
  on("pgClose", () => { PG.edit = false; PG.justDone = false; pgDraw(); });
  on("pgClear", async () => {
    if(!confirm("Remove all replays added by the import from your history? Plays osu!review analysed live stay. Your replay files are not touched.")) return;
    await api("/api/history/clear", { method: "POST", body: JSON.stringify({ imported_only: true }) }); await pgLoad(); pgDraw();
  });
  V.querySelectorAll("[data-fl]").forEach(c => c.onchange = () => { PG.sel[c.dataset.fl] = c.checked; pgDraw(); });
  const addPath = p => { p = (p || "").trim().replace(/^"|"$/g, ""); if(!p) return; if(!PG.extra.includes(p) && !(PG.folders || []).some(f => f[1] === p)) PG.extra.push(p); PG.sel[p] = true; pgDraw(); };
  on("pgAdd", () => addPath(V.querySelector("#pgPath").value));
  const pin = V.querySelector("#pgPath"); if(pin) pin.onkeydown = e => { if(e.key === "Enter") addPath(pin.value); };
  on("pgPick", async () => { const r = await api("/api/history/pick", { method: "POST", body: "{}" }); if(r.path) addPath(r.path); });
  on("pgScan", async () => {
    const fs = Object.entries(PG.sel).filter(([, v]) => v).map(([k]) => k);
    PG.who = {};
    const r = await fetch("/api/history/scan", { method: "POST", body: JSON.stringify({ folders: fs }) }).then(x => x.json()).catch(() => ({}));
    if(!r.ok){ toast(r.missing && r.missing.length ? "Folder not found: " + r.missing[0] : "Couldn't start the scan."); return; }
    if(r.missing && r.missing.length) toast("Skipped (not found): " + r.missing.join(", "));
    PG.st = { phase: "scanning", files: 0, found: 0 }; pgDraw(); pgPoll();
  });
  V.querySelectorAll("[data-who]").forEach(c => c.onchange = () => { PG.who[c.dataset.who] = c.checked; pgDraw(); });
  const pp = V.querySelector("#pgPP"); if(pp) pp.onchange = e => { PG.pp = e.target.checked; };
  on("pgBack", () => { PG.st = { phase: "idle" }; pgDraw(); });
  on("pgGo", async () => {
    const players = Object.entries(PG.who).filter(([, v]) => v).map(([k]) => k);
    const r = await api("/api/history/import", { method: "POST", body: JSON.stringify({ players, pp: PG.pp }) });
    if(!r.ok){ toast("Couldn't start the import – scan again."); return; }
    PG.st = { phase: "importing", done: 0, total: 0, full: 0 }; pgDraw(); pgPoll();
  });
  V.querySelectorAll("[data-open]").forEach(b => b.onclick = () => pgOpen(b.dataset.open));
  V.querySelectorAll("[data-mhk]").forEach(b => b.onclick = () => pgMapHistory(b.dataset.mhk));
  V.querySelectorAll(".pg-chart circle[data-k]").forEach(c => c.onclick = () => { const r = pgRow(c.dataset.k); if(r && r.full) pgOpen(r.k); else toast(PG_OPEN_ERR.nomap); });
  V.querySelectorAll("#pgPat [data-v]").forEach(b => b.onclick = () => { PG.pat = b.dataset.v; pgDraw(); });
  const q = V.querySelector("#pgQ"); if(q) q.oninput = () => { PG.q = q.value; PG.shown = 30; clearTimeout(PG.qt); PG.qt = setTimeout(() => { const pos = q.selectionStart; pgDraw(); const n = $("#pgQ"); if(n){ n.focus(); n.setSelectionRange(pos, pos); } }, 250); };
  const so = V.querySelector("#pgSort"); if(so) so.onchange = e => { PG.sort = e.target.value; PG.shown = 30; pgDraw(); };
  on("pgMore", () => { PG.shown += 50; pgDraw(); });
  on("pgScCheck", async () => {
    PG.sc = { busy: "Reading scores.db and your replays – this can take a minute…" }; pgDraw();
    let r; try{ r = await api("/api/history/scores-check", { method: "POST", body: "{}" }); }catch(_){ r = { ok: false }; }
    PG.sc = { r }; pgDraw(); const e = $("#pgSc"); e && e.scrollIntoView({ block: "nearest" });
  });
  on("pgScGo", async () => {
    const r0 = PG.sc.r;
    if(!confirm(`Add ${r0.add.toLocaleString("en-GB")} scores to osu!'s local leaderboards? Your current scores.db is backed up first.`)) return;
    PG.sc = { busy: "Restoring…", r: r0 }; pgDraw();
    let r; try{ r = await api("/api/history/scores-restore", { method: "POST", body: "{}" }); }catch(_){ r = { ok: false, error: "failed" }; }
    if(r.ok){ PG.sc = { done: r }; pgDraw(); return; }
    toast({ running: "osu! is running – close it first.", changed: "osu! changed its scores since the check – checking again.", nothing: "Nothing to add." }[r.error] || "Restore failed: " + (r.error || "?"));
    PG.sc = { r: r0 }; pgDraw();
    if(["changed", "running"].includes(r.error)) $("#pgScCheck") && $("#pgScCheck").click();
  });
  on("pgFetchGo", async () => {
    const n = PG.miss ? PG.miss.maps : 0;
    if(n > 50 && !confirm(`Download about ${n.toLocaleString("en-GB")} maps? That can be a few GB and take a while – you can stop any time and continue later.`)) return;
    const r = await api("/api/history/fetch-maps", { method: "POST", body: JSON.stringify({ target: "songs" }) });
    if(!r.ok){ toast(r.error === "no missing maps" ? "No missing maps." : "A download is already running."); return; }
    PG.fetch = Object.assign(PG.fetch || {}, { phase: "lookup", looked: 0, maps: n, found: 0 }); pgDraw(); pgFetchPoll();
  });
  on("pgFetchStop", () => api("/api/history/fetch-cancel", { method: "POST", body: "{}" }));
  on("pgFetchOpen", () => api("/api/history/fetch-open", { method: "POST", body: "{}" }));
  on("pgMissExp", async () => {
    const r = await api("/api/history/export-missing", { method: "POST", body: "{}" });
    if(!r.ok){ toast("Nothing to export."); return; }
    PG.missOut = r; pgDraw(); toast("Saved to your Downloads folder");
  });
  on("pgCancel", () => api("/api/history/cancel", { method: "POST", body: "{}" }));
}

function pgFetchPoll(){
  if(PG.fpoll) return;
  PG.fpoll = setInterval(async () => {
    let f; try{ f = await api("/api/history/fetch-status"); }catch(_){ return; }
    const was = (PG.fetch || {}).phase; PG.fetch = f;
    const running = ["lookup", "download"].includes(f.phase);
    if(!running){ clearInterval(PG.fpoll); PG.fpoll = null; }
    if(VIEW !== "progress") return;
    if(!running && ["lookup", "download"].includes(was)){
      // the replays of the downloaded maps get analysed now - show that import's progress
      setTimeout(async () => { await pgLoad(); pgDraw(); if(["scanning", "importing"].includes(PG.st.phase)) pgPoll(); }, 2500);
      pgDraw(); return;
    }
    const box = $("#pgFetchBox"); if(box){ box.innerHTML = pgFetchHtml(f); pgBind(); } else pgDraw();
  }, 1000);
}

function pgPoll(){
  if(PG.poll) return;
  let lastFull = -1;
  PG.poll = setInterval(async () => {
    let s;
    try{ s = await api("/api/history/status"); }catch(_){ return; }
    const was = PG.st.phase; PG.st = s;
    const running = ["scanning", "importing"].includes(s.phase);
    if(!running){ clearInterval(PG.poll); PG.poll = null; }
    if(VIEW !== "progress") return;
    if(was === "importing" && !running){ PG.justDone = true; PG.edit = false; await pgLoad(); PG.st = s; pgDraw(); return; }
    // while importing, refresh the charts now and then so they fill up live
    if(s.phase === "importing" && s.done - lastFull >= 150){ lastFull = s.done; await pgLoad(); PG.st = s; pgDraw(); return; }
    const box = $("#pgImp");
    if(box){ box.innerHTML = pgImportHtml(); pgBind(); } else pgDraw();
  }, 1000);
}
