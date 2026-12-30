/* osu!review – Keyboard page: your two keys over all recent plays, a live tap tester and
   (with the open Analog SDK) live key depth for Hall effect keyboards.
   Data: /api/keyboard (app.py keyboard_report), /api/keys/now (live depth). */
"use strict";

let KB = null;               // last /api/keyboard
const KBT = { keys: {}, presses: [], chatter: 0, best: 0, pair: null, depth: {} };   // tester state
let KB_POLL = null;

(function kbCss(){
  const s = document.createElement("style");
  s.textContent = `
.kb-page{padding:26px 32px 40px;display:grid;gap:18px;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:start}
.kb-page .card{border-color:color-mix(in srgb,var(--accent) 22%,rgba(255,255,255,.07));background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 7%,var(--panel)),var(--panel))}
.kbtabs{grid-column:1/-1;display:flex;gap:6px;padding:5px;border-radius:14px;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.08);width:max-content;max-width:100%;flex-wrap:wrap;margin-top:-6px}
.kbtabs button{display:flex;align-items:center;gap:9px;height:40px;padding:0 18px;border:0;border-radius:10px;background:none;color:var(--ink2);font:inherit;font-size:14px;cursor:pointer}
.kbtabs button .si{width:18px;height:18px}
.kbtabs button.on{color:var(--on,#fff);background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 55%,transparent),color-mix(in srgb,var(--accent2) 40%,transparent));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent-l) 55%,transparent),0 0 16px -4px color-mix(in srgb,var(--accent) 60%,transparent)}
.kbov{width:100%;border-collapse:collapse;font-size:13.5px;margin-top:6px}
.kbov th{font-size:11.5px;font-weight:500;color:var(--ink3);text-align:left;padding:6px 8px;border-bottom:1px solid rgba(255,255,255,.07)}
.kbov td{padding:9px 8px;border-bottom:1px solid rgba(255,255,255,.05)}
.kbov .k{display:inline-grid;place-items:center;min-width:30px;height:30px;padding:0 6px;border-radius:8px;font-weight:800;background:color-mix(in srgb,var(--accent) 30%,#1a1024);border:1px solid color-mix(in srgb,var(--accent) 60%,transparent)}
.kbov .bar{display:flex;align-items:center;gap:8px}.kbov .bar i{flex:1;height:8px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden;min-width:60px}.kbov .bar i b{display:block;height:100%;background:linear-gradient(90deg,var(--accent2),var(--accent))}
.kbov .good{color:#86efac}.kbov .warn{color:#fbbf24}
@media (max-width:1100px){.kb-page{grid-template-columns:1fr}}
.kb-page h2{margin:0;font-size:24px}
.kb-board{width:100%;display:block;margin:4px 0 2px}
.kb-board .k rect{fill:#ffffff0c;stroke:#ffffff26;stroke-width:1;transition:fill .08s,stroke .08s}
.kb-board .k text{fill:#ffffff70;font-size:10px;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.kb-board .k.bind rect{fill:color-mix(in srgb,var(--accent) 22%,transparent);stroke:var(--accent);stroke-width:1.6}
.kb-board .k.bind text{fill:#fff;font-weight:700;font-size:12px}
.kb-board .k.down rect{fill:var(--accent);stroke:#fff}
.kb-board .k.chat rect{fill:#ff4d6d;stroke:#fff}
.kb-board .k .tag{font-size:8.5px;fill:var(--accent);font-weight:700}
.kb-board .case{fill:#ffffff06;stroke:#ffffff1c}
.kb-dev{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12.5px;color:var(--ink2);margin-top:8px}
.kb-dev .pill{padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel2)}
.kb-dev .pill.ok{border-color:#86efac66;color:#86efac}.kb-dev .pill.no{color:var(--ink3)}
.kb-test{outline:none;border:1px dashed var(--line);border-radius:14px;padding:14px;background:var(--panel2);cursor:pointer;transition:border-color .15s}
.kb-test.on{border-color:var(--accent);border-style:solid}
.kb-big{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
@media (max-width:700px){.kb-big{grid-template-columns:repeat(2,minmax(0,1fr))}}
.kb-big .ins .n{font-size:22px}
.kb-strip{position:relative;height:46px;margin-top:12px;border-radius:10px;background:#ffffff08;overflow:hidden}
.kb-strip canvas{width:100%;height:100%;display:block}
.kb-depth{display:flex;gap:18px;margin-top:12px;align-items:flex-end}
.kb-depth .col{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;color:var(--ink2)}
.kb-depth .bar{position:relative;width:40px;height:120px;border-radius:8px;border:1px solid var(--line);background:linear-gradient(180deg,#ffffff10,#ffffff05);overflow:hidden}
.kb-depth .bar b{position:absolute;left:0;right:0;top:0;background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 70%,transparent),color-mix(in srgb,var(--accent) 25%,transparent));transition:height .03s linear}
.kb-depth .bar i{position:absolute;left:0;right:0;height:2px;background:#ffc23d}
.kb-verdict{font-size:20px;font-weight:700;margin:2px 0 4px}
.kb-hh{display:grid;grid-template-columns:34px 1fr 120px;gap:8px 12px;align-items:center;font-size:12.5px}
.kb-hh .hb{display:flex;align-items:flex-end;gap:2px;height:46px}.kb-hh .hb i{flex:1;background:var(--accent2);opacity:.8;border-radius:2px 2px 0 0;min-height:1px}
.kb-hh small{color:var(--ink2)}
.kb-ax{display:flex;justify-content:space-between;font-size:10.5px;color:var(--ink3);margin:2px 0 0 46px;width:calc(100% - 46px - 132px)}
#kbGap{width:100%;height:140px;display:block}
.kb-days{display:flex;align-items:flex-end;gap:3px;height:70px;margin-top:8px}
.kb-days i{flex:1;border-radius:3px 3px 0 0;background:var(--accent2);opacity:.75;min-height:2px;position:relative}
.kb-days i.bad{background:#ff4d6d;opacity:1}
.kb-plays{display:flex;flex-direction:column;gap:4px;max-height:330px;overflow:auto;margin-top:6px}
.kb-plays button{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;text-align:left;padding:7px 10px;border-radius:9px;border:1px solid transparent;background:var(--panel2);color:var(--ink);font-size:12.5px;cursor:pointer}
.kb-plays button:hover{border-color:var(--line)}
.kb-plays small{color:var(--ink3)}
.kb-plays .tg{display:flex;gap:5px}.kb-plays .tg span{font-size:11px;padding:2px 7px;border-radius:99px;background:#ffffff0d;color:var(--ink2)}
.kb-plays .tg span.c{background:#ff4d6d33;color:#ff8097}.kb-plays .tg span.e{background:#ffc23d26;color:#ffc23d}
.kb-devs{display:flex;flex-direction:column;gap:8px}
.kb-dv{padding:10px 12px;border-radius:11px;background:var(--panel2);border:1px solid var(--line)}
.kb-dv.cur{border-color:color-mix(in srgb,var(--accent) 60%,transparent)}
.kb-dv .nm{font-size:13.5px;font-weight:600;display:flex;gap:7px;align-items:center;flex-wrap:wrap}
.kb-dv .he{font-size:10.5px;padding:2px 7px;border-radius:99px;background:#5cc8ff26;color:#7dd3fc;font-weight:600}
.kb-dv .now{font-size:10.5px;padding:2px 7px;border-radius:99px;background:color-mix(in srgb,var(--accent) 25%,transparent);color:#fff;font-weight:600}
.kb-dv .sb{height:5px;border-radius:3px;background:#ffffff10;margin:7px 0 5px;overflow:hidden}.kb-dv .sb b{display:block;height:100%;background:var(--accent)}
.kb-dv .mt{font-size:11.5px;color:var(--ink2)}
.kb-tips{display:flex;flex-direction:column;gap:9px;font-size:12.8px;color:var(--ink2)}
.kb-tips b{color:var(--ink);display:block;margin-bottom:1px}
`;
  document.head.appendChild(s);
})();

/* ---------------------------------------------------------------- key names */
const KB_OSU = { OemSemicolon: "Semicolon", OemQuotes: "Quote", OemComma: "Comma", OemPeriod: "Period", OemQuestion: "Slash",
  OemOpenBrackets: "BracketLeft", OemCloseBrackets: "BracketRight", OemMinus: "Minus", OemPlus: "Equal", OemPipe: "Backslash",
  LeftShift: "ShiftLeft", RightShift: "ShiftRight", LeftControl: "ControlLeft", RightControl: "ControlRight",
  LeftAlt: "AltLeft", RightAlt: "AltRight", Enter: "Enter", Tab: "Tab", Space: "Space", CapsLock: "CapsLock", Capital: "CapsLock" };
function kbId(b){ b = String(b || "").trim(); if(!b) return null; if(b.length === 1) return b.toUpperCase();
  const d = /^D(\d)$/.exec(b); if(d) return d[1]; return KB_OSU[b] || b; }
function kbCode(e){ const c = e.code || ""; if(/^Key[A-Z]$/.test(c)) return c[3]; if(/^Digit\d$/.test(c)) return c[5]; return c || (e.key && e.key.length === 1 ? e.key.toUpperCase() : e.key); }
const KB_LBL = { ShiftLeft: "Shift", ShiftRight: "Shift", ControlLeft: "Ctrl", ControlRight: "Ctrl", AltLeft: "Alt", AltRight: "Alt",
  Space: "", CapsLock: "Caps", Tab: "Tab", Enter: "Enter", Backspace: "⌫", Escape: "Esc", MetaLeft: "Win", MetaRight: "Win", ContextMenu: "☰",
  Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", BracketLeft: "[", BracketRight: "]", Minus: "-", Equal: "=", Backslash: "\\", Backquote: "`" };
// 60% layout: [id, width in key units]
const KB_ROWS = [
  [["Escape", 1], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1], ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["Minus", 1], ["Equal", 1], ["Backspace", 2]],
  [["Tab", 1.5], ..."QWERTYUIOP".split("").map(c => [c, 1]), ["BracketLeft", 1], ["BracketRight", 1], ["Backslash", 1.5]],
  [["CapsLock", 1.75], ..."ASDFGHJKL".split("").map(c => [c, 1]), ["Semicolon", 1], ["Quote", 1], ["Enter", 2.25]],
  [["ShiftLeft", 2.25], ..."ZXCVBNM".split("").map(c => [c, 1]), ["Comma", 1], ["Period", 1], ["Slash", 1], ["ShiftRight", 2.75]],
  [["ControlLeft", 1.25], ["MetaLeft", 1.25], ["AltLeft", 1.25], ["Space", 6.25], ["AltRight", 1.25], ["MetaRight", 1.25], ["ContextMenu", 1.25], ["ControlRight", 1.25]]];

function kbPair(){ const b = (KB && KB.binds) || {}; const k1 = kbId(b.k1), k2 = kbId(b.k2);
  if(k1 && k2 && KB.binds_src !== "default") return { K1: k1, K2: k2, src: "osu" };
  return KBT.pair || { K1: k1 || null, K2: k2 || null, src: "test" }; }

function kbBoardSVG(){
  const U = 40, G = 4, P = 10, W = 15 * U + P * 2, H = 5 * U + P * 2, pr = kbPair();
  let out = `<svg class="kb-board" id="kbBoard" viewBox="0 0 ${W} ${H}"><rect class="case" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14"/>`;
  KB_ROWS.forEach((row, r) => { let x = P;
    row.forEach(([id, w]) => { const bind = id === pr.K1 ? "K1" : id === pr.K2 ? "K2" : null;
      out += `<g class="k${bind ? " bind" : ""}" data-k="${esc(id)}"><rect x="${x + G / 2}" y="${P + r * U + G / 2}" width="${w * U - G}" height="${U - G}" rx="6"/>
        <text x="${x + w * U / 2}" y="${P + r * U + U / 2 - (bind ? 3 : 0)}">${esc(KB_LBL[id] != null ? KB_LBL[id] : id)}</text>
        ${bind ? `<text class="tag" x="${x + w * U / 2}" y="${P + r * U + U / 2 + 10}">${bind}</text>` : ""}</g>`;
      x += w * U; }); });
  return out + `</svg>`;
}

const KB_SRC = { learned: "learned while you played", tosu: "live from osu! via tosu", saved: "remembered from your last session", "stable-cfg": "from osu! stable's config", default: "osu! default (Z / X) – start osu! once to read yours" };
const KB_SRC_T = { learned: "osu!lazer doesn't hand its keybinds to tosu, so osu!review takes the two keys you press by far the most while a map runs. The left one is K1.", saved: "tosu isn't running right now – these are the keys it reported last time (kept separately for stable and lazer).",
  default: "Neither tosu nor a stable config told us your keys yet. As soon as osu! (stable or lazer) runs with tosu, your real keys are remembered." };

/* which physical keyboard: from Windows Raw Input (core/kbdetect.py) */
function kbDevicesCard(kb){
  if(!kb) return "";
  const devs = (kb.devices || []).filter(d => d.osu_presses || d.id === kb.current), tot = devs.reduce((a, d) => a + d.osu_presses, 0);
  const ago = t => { if(!t) return "never"; const s = Date.now() / 1000 - t; return s < 60 ? "just now" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " d ago"; };
  const cur = devs.find(d => d.id === kb.current);
  const body = !kb.ok && !devs.length ? `<div class="hint" style="margin:0">${esc(kb.error || "Starting…")}</div>`
    : !devs.length ? `<div class="hint" style="margin:0">Press your osu! keys once (here in the tap test or in osu!) and osu!review sees which keyboard they come from.</div>`
    : `<div class="kb-devs">${devs.map(d => { const p = tot ? Math.round(d.osu_presses / tot * 100) : 0;
        return `<div class="kb-dv ${d.id === kb.current ? "cur" : ""}" data-dev="${esc(d.id)}"><div class="nm">${esc(d.name)} ${d.he ? `<span class="he">Hall effect</span>` : ""}${d.id === kb.current ? `<span class="now">in use</span>` : ""}</div>
          <div class="sb"><b style="width:${p}%"></b></div><div class="mt">${p}% of your osu! taps · K1 ${d.K1.toLocaleString()} · K2 ${d.K2.toLocaleString()} · last tap ${ago(d.osu)}${kbDevChat(d.id)}</div></div>`; }).join("")}</div>`;
  return `<div class="card" id="kbDevCard"><h3>Your keyboards <span class="conf mid">auto</span></h3>${body}
    <div class="hint" style="margin:8px 0 0">Detected automatically from which device sends your osu! keys – works for stable and lazer and with several keyboards plugged in: the one your keys last came from counts as in use, and bounces are counted per keyboard. Only presses of your two osu! keys are counted, nothing else you type.${cur ? ` Right now: <b>${esc(cur.name)}</b>${cur.he ? " (Hall effect)" : ""}.` : ""}</div></div>`;
}

function kbDevChat(id){ const pd = ((KB && KB.live && KB.live.per_dev) || {})[id]; if(!pd || !pd.presses) return "";
  const r = pd.chatter / pd.presses * 1000; return ` · <span style="color:${pd.chatter ? "#ff8097" : "#86efac"}">${pd.chatter ? `${pd.chatter} bounces (${r.toFixed(1)}/1000) while playing` : "no bounces while playing"}</span>`; }

/* ---------------------------------------------------------------- page */
const KBTAB = { tab: (() => { try{ return localStorage.getItem("osr_kbtab") || "overview"; }catch(_){ return "overview"; } })() };
function kbOverviewCard(k, an, pr){
  const K = (an && an.keys) || {}, P = k.keys || {}, tot = (P.K1 && P.K1.presses || 0) + (P.K2 && P.K2.presses || 0);
  const TR = typeof ktTravel === "function" ? ktTravel().mm : 4, mm = v => v == null ? "–" : (v * TR).toFixed(2) + " mm";
  const name = x => esc(KB_LBL[pr[x]] || pr[x] || x);
  const rows = ["K1", "K2"].filter(x => P[x] || K[x]).map(x => { const a = K[x] || {}, p = P[x] || {}, sh = tot ? (p.presses || 0) / tot : 0;
    return `<tr><td><span class="k">${name(x)}</span></td>${an && an.ok ? `<td>${mm(a.act_static != null ? a.act_static : a.act)}</td><td>${a.rt_press ? mm(a.rt_press) + " / " + mm(a.rt_release) : a.rt ? "on" : "off"}</td><td class="${a.bottom > .7 ? "warn" : ""}">${a.bottom != null ? Math.round(a.bottom * 100) + " %" : "–"}</td>` : ""}
      <td>${p.hold_med != null ? p.hold_med + " ms" : "–"}</td><td class="${(p.chatter || 0) > 20 ? "warn" : "good"}">${p.chatter || 0}</td><td><div class="bar"><i><b style="width:${(sh * 100).toFixed(1)}%"></b></i>${(sh * 100).toFixed(1)} %</div></td></tr>`; }).join("");
  return `<div class="card"><h3>Key overview <span class="conf mid">${tot.toLocaleString()} presses</span></h3><div class="kc-sub">Per key over your latest plays${an && an.ok ? " · actuation and rapid trigger measured from your taps" : ""}</div>
    <table class="kbov"><tr><th>Key</th>${an && an.ok ? "<th>Actuation</th><th>RT press / release</th><th>Bottom out</th>" : ""}<th>Hold</th><th>Bounces</th><th>Usage</th></tr>${rows || `<tr><td colspan="7" class="hint">Play a map first.</td></tr>`}</table></div>`;
}

async function renderKeyboard(){
  $("#empty").style.display = "none"; const V = $("#view"); V.style.display = "block";
  if(!KB) V.innerHTML = `<section class="kb-page"><div style="grid-column:1/-1"><h2 class="pgh">${shI("keys")}Keyboard</h2><div class="pgsub">Loading your plays…</div></div></section>`;
  try{ KB = await api("/api/keyboard"); }catch(_){ KB = KB || { plays: [], keys: {}, live: {} }; }
  if(VIEW !== "keyboard") return;
  const k = KB, pr = kbPair(), an = (k.live || {}).analog || {};
  const devs = an.devices || [];
  const tab = KBTAB.tab || "overview";
  const keysCard = `<div class="card"><h3>Your keys</h3>${kbBoardSVG()}
        <div class="kb-dev">
          <span class="pill">${pr.K1 && pr.K2 ? `K1 <b>${esc(KB_LBL[pr.K1] || pr.K1)}</b> · K2 <b>${esc(KB_LBL[pr.K2] || pr.K2)}</b>` : "keys unknown"}</span>
          <span class="pill ${k.binds_src === "tosu" ? "ok" : "no"}" title="${esc(KB_SRC_T[k.binds_src] || "")}">${KB_SRC[k.binds_src] || "tester: first two keys you press"}</span>
          ${an.ok ? `<span class="pill ok">Analog: ${esc(devs.join(", ") || "connected")}</span>` : ""}
          <span class="pill ${k.live && k.live.watching ? "ok" : "no"}">${k.key_check ? (k.live && k.live.watching ? "live watcher: recording" : "live watcher: waiting for a map") : "live watcher off (Settings)"}</span>
        </div></div>`;
  const liveCard = !an.ok ? "" : `<div class="card" id="ktLive"><h3>Live key travel</h3><div class="hint" id="ktLiveHint">Your two keys right now – also while you play (keep this tab open on a second screen).</div>
        ${ktHTML("ktl", { K1: kbLbl(pr.K1 && (k.binds || {}).k1) || pr.K1 || "K1", K2: kbLbl(pr.K2 && (k.binds || {}).k2) || pr.K2 || "K2" })}${ktFootHTML("ktl", "analog")}</div>`;
  const gapCard = `<div class="card"><h3>Time until the same key is pressed again</h3>
        <div class="kc-sub">All your latest plays · red = faster than 15 ms (no finger is that fast → keyboard)</div><canvas id="kbGap"></canvas></div>`;
  const TABS = [["overview", "Overview", "chart"], ["travel", "Key travel", "keys"], ["tester", "Tap tester", "target"], ["stats", "Stats & tips", "bulb"]].filter(t => t[0] !== "travel" || an.ok);
  const cols = {
    overview: [[keysCard, kbOverviewCard(k, an, pr), liveCard, kbDevicesCard(k.kbd)], [kbVerdictCard(k), kbStreamCard(k, an), kbAnalogCard(an)]],
    travel: [[liveCard, kbOverviewCard(k, an, pr)], [kbAnalogCard(an), kbStreamCard(k, an)]],
    tester: [[kbTesterHTML(an), gapCard], [kbHoldsCard(k), kbStreamCard(k, an)]],
    stats: [[kbVerdictCard(k), kbDaysCard(k.live || {}), kbHoldsCard(k)], [kbPlaysCard(k), kbTipsCard(k, an), kbDevicesCard(k.kbd)]]
  }[TABS.some(t => t[0] === tab) ? tab : "overview"];
  V.innerHTML = `<section class="kb-page">
    <div style="grid-column:1/-1">${pgHero({ icon: "keys", eyebrow: "Input analysis", title: "Keyboard", sub: `Your two tap keys over your latest ${k.plays.length || ""} plays – bouncing keys, double taps, how long you hold${an.ok ? ", key travel" : ""} – plus a live tester.`,
      chips: [["keys", pr.K1 && pr.K2 ? `${esc(KB_LBL[pr.K1] || pr.K1)} / ${esc(KB_LBL[pr.K2] || pr.K2)}` : "keys unknown"], ...(an.ok ? [["bolt", "Analog · " + esc(devs[0] || "connected"), "a"]] : []), ...((v => v ? [["pulse", "≈ " + Math.round(v) + " BPM streams"]] : [])(k.stream && (k.stream.sustained && (k.stream.sustained.bpm || +k.stream.sustained) || k.stream.typical && (k.stream.typical.bpm || +k.stream.typical)))), [k.live && k.live.watching ? "play" : "clock", k.live && k.live.watching ? "recording" : "watcher ready", k.live && k.live.watching ? "g" : ""]] })}</div>
    <div class="kbtabs">${TABS.map(([v, l, ic]) => `<button data-kbt="${v}" class="${tab === v ? "on" : ""}">${shI(ic)}${l}</button>`).join("")}</div>
    <div class="tcol">${cols[0].join("")}</div>
    <div class="tcol">${cols[1].join("")}</div></section>`;
  V.querySelectorAll("[data-kbt]").forEach(b => b.onclick = () => { KBTAB.tab = b.dataset.kbt; try{ localStorage.setItem("osr_kbtab", KBTAB.tab); }catch(_){} renderKeyboard(); });
  const r = $("#kbRetry"); if(r) r.onclick = async () => { r.disabled = true; r.textContent = "Searching…"; try{ await api("/api/keys/analog/retry", { method: "POST", body: "{}" }); }catch(_){} renderKeyboard(); };
  document.querySelectorAll("#kbStream [data-id]").forEach(b => b.onclick = async () => { showViewQuiet("scores"); await select(b.dataset.id); setTimeout(() => seekWatch(+b.dataset.t), 400); });
  document.querySelectorAll(".kb-plays [data-id]").forEach(b => b.onclick = () => { if(typeof shOpenFromRow === "function") shOpenFromRow(b, b.dataset.id); else { showView("scores"); select(b.dataset.id); } });
  const gc = $("#kbGap"); if(gc){ autoSize(gc, () => kbDrawGap(gc)); kbDrawGap(gc); }
  KT_MEAS.ktl = Object.fromEntries(["K1", "K2"].filter(x => (an.keys || {})[x]).map(x => [x, an.keys[x].act_static != null ? an.keys[x].act_static : an.keys[x].act]));
  KT_RT.ktl = Object.fromEntries(["K1", "K2"].filter(x => (an.keys || {})[x] && (an.keys[x].rt_press || an.keys[x].rt_release)).map(x => [x, { press: an.keys[x].rt_press, release: an.keys[x].rt_release }]));
  if($("#kbTest")) kbSetupTester(an); if(an.ok && $("#ktLive")) ktBindFoot("ktl"); if(KT.ktl && KT.ktl.refreshFoot) KT.ktl.refreshFoot();
}

function kbVerdictCard(k){
  const K1 = k.keys.K1 || {}, K2 = k.keys.K2 || {}, P = (K1.presses || 0) + (K2.presses || 0);
  if(!k.plays.length) return `<div class="card"><h3>Overall</h3><div class="hint">No analyzed plays of yours yet – play a few maps and this fills up.</div></div>`;
  const ch = (K1.chatter || 0) + (K2.chatter || 0), ex = (K1.extra || 0) + (K2.extra || 0), both = (K1.both || 0) + (K2.both || 0);
  const per = v => P ? v / P * 1000 : 0;
  const bad = k.plays.filter(p => p.verdict === "keyboard").length, hurt = k.plays.reduce((a, p) => a + ((p.hurt || {}).miss || 0), 0);
  let col = "#86efac", t = "Your keys look clean", d = "No real bouncing over your latest plays.";
  if(per(ch) >= 1 || bad >= 3){ col = "#ff8097"; const w = (K1.chatter || 0) >= (K2.chatter || 0) ? "K1" : "K2";
    t = "Your keyboard bounces"; d = `Mostly ${w} (${per(ch).toFixed(1)} per 1000 presses, ${bad} plays flagged${hurt ? `, ${hurt} misses from it` : ""}).`; }
  else if(per(ex + both) >= 20){ col = "#ffc23d"; t = "Extra taps from your fingers"; d = both >= ex ? "You often hit one note with both keys." : "A finger often taps again right after a hit."; }
  else if(ch || ex || both){ t = "Mostly clean"; d = "A few odd presses – nothing to worry about."; }
  const bal = P ? Math.round((K1.presses || 0) / P * 100) : 50;
  const tile = (key, n, v) => `<div class="ins"><div class="k">${key}</div><div class="n">${n}</div><div class="d">${v}</div></div>`;
  return `<div class="card"><h3>Overall <span class="conf ${k.plays.length >= 10 ? "high" : "mid"}">${k.plays.length} plays</span></h3>
    <div class="kb-verdict" style="color:${col}">${t}</div><div class="hint" style="margin:0 0 10px">${d}</div>
    <div class="insights">
      ${tile("Key chatter", ch, `${per(ch).toFixed(2)} / 1000 presses · K1 ${K1.chatter || 0} · K2 ${K2.chatter || 0}`)}
      ${tile("Extra taps", ex, `${per(ex).toFixed(1)} / 1000 · finger bounces after a hit`)}
      ${tile("Both keys on one note", both, `${per(both).toFixed(1)} / 1000`)}
      ${tile("K1 / K2 balance", `${bal} / ${100 - bal}`, `${P.toLocaleString()} presses in total${Math.abs(bal - 50) > 15 ? " · quite one-sided" : " · alternating well"}`)}
    </div></div>`;
}

/* how fast you can stream: fastest 16 / 32 presses in a row in your plays (+ the tap test),
   and with an analog keyboard: how much faster shallower actuation + rapid trigger could make you */
function kbStreamCard(k, an){
  const S = k.stream || {}; if(!S.sustained && !S.burst && !KBT.best) return "";
  const sus = S.sustained, bur = S.burst, base = sus ? sus.bpm : bur ? bur.bpm : KBT.best;
  let pot = "";
  const K = (an && an.keys) || {}, sv = ["K1", "K2"].map(x => K[x]).filter(s => s && s.speed);
  if(sv.length && base){
    const save = sv.map(s => Math.max(0, (s.peak - s.act - .05) + (s.rt ? 0 : Math.max(0, s.peak - s.rel - .1))) / s.speed).reduce((a, b) => a + b, 0) / sv.length;
    const I = 15000 / base, I2 = I - save / 2, b2 = 15000 / Math.max(20, I2);
    pot = save > 2 ? `<div class="ins"><div class="k">With your analog keys tuned</div><div class="n">≈ ${Math.round(b2)} <small style="font-size:13px">BPM</small></div>
      <div class="d">You spend ~${Math.round(save)} ms per tap travelling past the trigger point${sv.some(s => !s.rt) ? " and waiting for the key to reset" : ""}. A shallower actuation point${sv.some(s => !s.rt) ? " + Rapid Trigger" : ""} saves that – an estimate from your measured key speed.</div></div>`
      : `<div class="ins"><div class="k">Analog keys</div><div class="n" style="font-size:16px">already tight</div><div class="d">Hardly any wasted travel per tap – speed now comes from your fingers.</div></div>`;
  }
  const row = (lbl, v, d, id, t) => `<div class="ins"${id ? ` data-id="${esc(id)}" data-t="${t}" style="cursor:pointer" title="Open this play"` : ""}><div class="k">${lbl}</div><div class="n">${v ? Math.round(v) : "–"} <small style="font-size:13px">BPM</small></div><div class="d">${d}</div></div>`;
  return `<div class="card" id="kbStream"><h3>Stream speed <span class="conf mid">1/4 notes</span></h3>
    <div class="kb-verdict">${base ? `≈ ${Math.round(base)} BPM` : "–"}</div><div class="hint" style="margin:0 0 10px">The fastest you've kept up for 32 taps in a row${sus ? ` (${esc(sus.title || "")} [${esc(sus.version || "")}])` : ""}. Both keys together, from your replays.</div>
    <div class="insights">
      ${row("Burst · 16 taps", bur && bur.bpm, bur ? esc(bur.title || "") : "", bur && bur.id, bur && bur.t)}
      ${row("Sustained · 32 taps", sus && sus.bpm, sus ? esc(sus.title || "") : "", sus && sus.id, sus && sus.t)}
      ${row("In most plays", S.typical, "what you reach in 4 of 5 plays")}
      ${row("Tap test", KBT.best, KBT.best ? "best in the tester (10+ taps)" : "try the tap test")}
      ${pot}
    </div></div>`;
}

function kbHoldsCard(k){
  const row = key => { const s = k.keys[key]; if(!s || !s.hold_n) return ""; const h = s.hold_hist, mx = Math.max(1, ...h);
    return `<b>${key}</b><span class="hb" title="0–200 ms">${h.map((v, i) => `<i style="height:${v / mx * 100}%" title="${i * 10}–${i * 10 + 10} ms: ${v}"></i>`).join("")}</span><span>median <b>≈ ${s.hold_med} ms</b><br><small>${s.hold_n.toLocaleString()} taps</small></span>`; };
  const m = ["K1", "K2"].map(x => (k.keys[x] || {}).hold_med).filter(v => v != null);
  if(!m.length) return "";
  const avg = m.reduce((a, b) => a + b, 0) / m.length;
  const tip = avg > 110 ? "You hold your keys quite long. Letting go earlier – or Rapid Trigger on a Hall effect keyboard – makes fast streams easier."
    : avg < 35 ? "Very short taps – typical for Rapid Trigger. If you see key chatter, raise the Rapid Trigger sensitivity a bit." : "Normal tap length.";
  return `<div class="card"><h3>How long you hold each key</h3><div class="kb-hh">${row("K1")}${row("K2")}</div>
    <div class="kb-ax"><span>0</span><span>50</span><span>100</span><span>150</span><span>200 ms</span></div><div class="hint" style="margin:8px 0 0">${tip}</div></div>`;
}

function kbDrawGap(c){
  const k = KB; if(!k) return; const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight; c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext("2d"); g.scale(dpr, dpr); g.font = "11px " + getComputedStyle(document.body).fontFamily;
  const v = k.gap_hist || [], B = k.bucket || 10, n = v.length; if(!n) return;
  const mx = Math.max(1, ...v), bw = (W - 10) / n;
  v.forEach((c2, i) => { const h = c2 ? Math.max(2, Math.sqrt(c2 / mx) * (H - 30)) : 0, lo = i * B;
    g.fillStyle = lo < 15 ? "#ff4d6d" : UI.ac2; g.globalAlpha = lo < 15 ? 1 : .75; g.fillRect(5 + i * bw + 1, H - 18 - h, Math.max(1, bw - 2), h); });
  g.globalAlpha = 1; g.fillStyle = "rgba(255,255,255,.45)";
  [0, 100, 200, 300].forEach(ms => { const x = 5 + ms / B * bw; if(x < W - 20){ g.textAlign = ms ? "center" : "left"; g.fillText(ms + " ms", x, H - 4); } });
}

function kbAnalogCard(an){
  const lt = (KB && KB.live && KB.live.light) || {};
  const lh = lt.n ? `<div class="kt-sum"><b style="color:#ff8097">${lt.n} light press${lt.n > 1 ? "es" : ""} didn't trigger</b>K1 ${lt.K1} · K2 ${lt.K2} – the key went down to about ${((lt.depth || 0) * ktTravel().mm).toFixed(1)} mm but not past its actuation point, so osu! never saw them. The replay's Key travel card shows where they were.</div>`
    : an.ok ? `<div class="hint" style="margin-top:10px">No light presses that failed to trigger in the last 14 days.</div>` : "";
  if(an.ok) return `<div class="card"><h3>Hall effect · last 14 days</h3>${kcAnalog(an) || ""}${lh}</div>`;
  return "";      // normal keyboards: nothing analog is shown at all
  return `<div class="card"><h3>Hall effect keyboard?</h3><div class="hint" style="margin:0">
    With an analog (magnetic) keyboard osu!review can show how deep you press every tap, where your keys trigger and let go, and whether Rapid Trigger is on.
    It reads this through the open <b>Wooting Analog SDK</b> – Wootility installs it for Wooting boards; other brands (Razer, NuPhy, DrunkDeer, Keychron HE …) work with the free <b>Universal Analog Plugin</b>.
    Nothing found on this PC yet${an.error ? ` (${esc(an.error)})` : ""}.</div></div>`;
}

function kbDaysCard(lv){
  const tr = (lv.trend || []).slice(-30); if(!tr.length) return "";
  const rows = tr.map(r => { const p = (r.K1 || [0, 0])[0] + (r.K2 || [0, 0])[0], c = (r.K1 || [0, 0])[1] + (r.K2 || [0, 0])[1]; return { d: r.d, p, c }; });
  const mx = Math.max(1, ...rows.map(r => r.p));
  return `<div class="card"><h3>Live watcher · per day</h3><div class="kc-sub">Presses while you played (measured ~1000× per second) · red = days with bounces</div>
    <div class="kb-days">${rows.map(r => `<i class="${r.c ? "bad" : ""}" style="height:${Math.max(3, r.p / mx * 100)}%" title="${r.d}: ${r.p.toLocaleString()} presses · ${r.c} bounces"></i>`).join("")}</div>
    ${kcTrend(tr)}</div>`;
}

function kbPlaysCard(k){
  if(!k.plays.length) return "";
  const when = t => { const d = new Date((t || 0) * 1000); return d.toLocaleDateString(undefined, { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }); };
  return `<div class="card"><h3>Latest plays</h3><div class="kb-plays">${k.plays.slice(0, 30).map(p => `<button data-id="${esc(p.id)}">
      <span>${esc(p.title || "?")} <small>[${esc(p.version || "")}]${p.mods ? " +" + esc(p.mods) : ""} · ${when(p.added)}</small></span>
      <span class="tg">${p.chatter ? `<span class="c">${p.chatter} chatter</span>` : ""}${p.extra + p.both ? `<span class="e">${p.extra + p.both} extra</span>` : ""}${!p.chatter && !(p.extra + p.both) ? "<span>clean</span>" : ""}</span></button>`).join("")}</div></div>`;
}

function kbTipsCard(k, an){
  const t = [["Key chatter", "Pressed again within 15 ms – no finger is that fast. Clean or swap the switch, raise the debounce time in the keyboard software, or on Rapid Trigger raise the sensitivity a little."],
    ["Extra taps", "A second press 40–90 ms after a hit with no note there – your finger bounces. Common after big jumps; relaxing the hand helps."],
    ["Alternate", "Around 50 / 50 between K1 and K2 means you alternate. Singletapping fast parts with one key tires faster."]];
  if(an.ok) t.push(["Rapid Trigger", "The key lets go as soon as you lift a bit, not at a fixed point – shorter taps and faster streams. Too sensitive = it can bounce."]);
  return `<div class="card"><h3>What this means</h3><div class="kb-tips">${t.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join("")}</div></div>`;
}

/* ---------------------------------------------------------------- live tester */
function kbTesterHTML(an){
  return `<div class="card"><h3>Tap test</h3>
    <div class="kb-test" id="kbTest" tabindex="0"><div class="kc-sub" id="kbTestHint">Click here, then tap your two keys like a stream. Measured in this window (≈1 ms) – works with any keyboard.</div>
      <div class="kb-big">
        <div class="ins"><div class="k">Speed</div><div class="n" id="kbBpm">–</div><div class="d" id="kbBpmD">BPM (1/4 stream)</div></div>
        <div class="ins"><div class="k">Steadiness</div><div class="n" id="kbUr">–</div><div class="d">tap UR · lower = steadier</div></div>
        <div class="ins"><div class="k">Hold</div><div class="n" id="kbHold">–</div><div class="d" id="kbHoldD">median per tap</div></div>
        <div class="ins"><div class="k">Chatter</div><div class="n" id="kbCh">0</div><div class="d" id="kbChD">re-press &lt; 15 ms</div></div>
      </div>
      <div class="kb-strip"><canvas id="kbStrip"></canvas></div>

      <div style="display:flex;gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap"><button class="btn small" id="kbReset">Reset</button><span class="hint" style="margin:0" id="kbCount"></span><span class="hint" style="margin:0 0 0 auto" id="kbOn"></span></div>
    </div></div>`;
}

function kbSetupTester(an){
  const box = $("#kbTest"); if(!box) return;
  box.onclick = () => box.focus();
  box.onfocus = () => box.classList.add("on"); box.onblur = () => box.classList.remove("on");
  $("#kbReset").onclick = e => { e.stopPropagation(); Object.assign(KBT, { keys: {}, presses: [], chatter: 0, best: 0 }); KBT.pair = null; kbUpdate(); box.focus(); };
  const sc = $("#kbStrip"); autoSize(sc, kbDrawStrip);
  kbUpdate();
  clearInterval(KB_POLL); KB_POLL = null;
  let busy = false, n = 0;
  KB_POLL = setInterval(async () => { if(VIEW !== "keyboard" || !$("#kbTest")){ clearInterval(KB_POLL); KB_POLL = null; return; }
    n++; if(busy || document.hidden) return; busy = true;
    try{ const r = await api("/api/keys/now"); KBT.depth = r.depth || {};
      if($("#ktLive")) ktSet("ktl", { d: r.ok ? r.depth : null, on: r.down || {}, analog: !!r.ok, travel: ktTravel().mm, light: r.light || {} });
      const o = $("#kbOn"); if(o) o.innerHTML = r.kbd ? `${r.kbd.live ? "tapping on" : "last used"}: <b>${esc(r.kbd.name)}</b>${r.kbd.he ? " · Hall effect" : ""}` : "";
      if(r.kbd && r.kbd.live && KB && KB.kbd && KB.kbd.current !== r.kbd.id){ KB.kbd.current = r.kbd.id; const c = $("#kbDevCard"); if(c) c.outerHTML = kbDevicesCard(KB.kbd); }
    }catch(_){} busy = false; }, 33);
}

function kbKey(e, down){
  if(VIEW !== "keyboard" || !$("#kbTest")) return;
  if(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if(e.ctrlKey || e.altKey || e.metaKey) return;
  if(document.activeElement !== $("#kbTest")) return;
  if(e.key === "Escape" || e.key === "Tab") return;
  e.stopPropagation();                       // the replay viewer's shortcuts (T, F, Space…) stay quiet while testing
  const id = kbCode(e); let pr = kbPair();
  if(pr.src === "test"){ if(!KBT.pair) KBT.pair = { K1: null, K2: null, src: "test" };
    if(down && !KBT.pair.K1) KBT.pair.K1 = id; else if(down && !KBT.pair.K2 && id !== KBT.pair.K1) KBT.pair.K2 = id;
    pr = KBT.pair; if(down) kbMarkBinds(pr); }
  const key = id === pr.K1 ? "K1" : id === pr.K2 ? "K2" : null;
  const g = document.querySelector(`#kbBoard .k[data-k="${CSS.escape(id)}"]`);
  if(g) g.classList.toggle("down", down);
  if(!key) return;
  e.preventDefault();
  if(e.repeat) return;
  const t = e.timeStamp || performance.now(), s = KBT.keys[key] || (KBT.keys[key] = {});
  if(down){ if(s.down) return; s.down = true;
    const gap = s.up != null ? t - s.up : null;
    const ch = gap != null && gap <= 15;
    if(ch){ KBT.chatter++; if(g){ g.classList.add("chat"); setTimeout(() => g.classList.remove("chat"), 400); } }
    s.t0 = t; KBT.presses.push({ t, key, hold: null, ch });
    if(KBT.presses.length > 400) KBT.presses.splice(0, KBT.presses.length - 400);
  } else { if(!s.down) return; s.down = false; s.up = t;
    for(let i = KBT.presses.length - 1; i >= 0; i--){ const p = KBT.presses[i]; if(p.key === key && p.hold == null){ p.hold = t - p.t; break; } } }
  kbUpdate();
}
function kbMarkBinds(pr){ document.querySelectorAll("#kbBoard .k").forEach(g => { const b = g.dataset.k === pr.K1 ? "K1" : g.dataset.k === pr.K2 ? "K2" : null; g.classList.toggle("bind", !!b); }); }
document.addEventListener("keydown", e => kbKey(e, true), true);
document.addEventListener("keyup", e => kbKey(e, false), true);

function kbStats(){
  const P = KBT.presses, now = performance.now();
  // current burst: presses where each follows the previous within 300 ms
  let i = P.length - 1; while(i > 0 && P[i].t - P[i - 1].t < 300) i--;
  const burst = P.slice(i), iv = burst.slice(1).map((p, j) => p.t - burst[j].t);
  const live = P.length && now - P[P.length - 1].t < 1500;
  let bpm = null, ur = null;
  if(iv.length >= 6){ const last = iv.slice(-24), m = last.reduce((a, b) => a + b, 0) / last.length;
    bpm = 60000 / (m * 4); const sd = Math.sqrt(last.reduce((a, b) => a + (b - m) ** 2, 0) / last.length); ur = sd * 10;
    if(last.length >= 10) KBT.best = Math.max(KBT.best, bpm); }
  const hs = P.filter(p => p.hold != null).slice(-60).map(p => p.hold).sort((a, b) => a - b);
  const k1 = P.filter(p => p.key === "K1").length;
  return { bpm, ur, live, hold: hs.length ? hs[hs.length >> 1] : null, n: P.length, k1 };
}

function kbUpdate(){
  if(!$("#kbBpm")) return; const s = kbStats(), pr = kbPair();
  $("#kbBpm").textContent = s.bpm ? Math.round(s.bpm) : "–";
  $("#kbBpmD").textContent = KBT.best ? `BPM (1/4) · best ${Math.round(KBT.best)}` : "BPM (1/4 stream)";
  $("#kbUr").textContent = s.ur != null ? Math.round(s.ur) : "–";
  $("#kbHold").textContent = s.hold != null ? Math.round(s.hold) + " ms" : "–";
  $("#kbCh").textContent = KBT.chatter; $("#kbCh").style.color = KBT.chatter ? "#ff8097" : "";
  $("#kbChD").textContent = KBT.chatter ? "bounce caught – that's the switch" : "re-press < 15 ms";
  $("#kbCount").textContent = s.n ? `${s.n} taps · K1 ${s.k1} / K2 ${s.n - s.k1}` : "";
  $("#kbTestHint").textContent = pr.K1 && pr.K2 ? `Click here, then tap ${KB_LBL[pr.K1] || pr.K1} and ${KB_LBL[pr.K2] || pr.K2} like a stream. Measured in this window (≈1 ms) – works with any keyboard.`
    : "Click here, then tap your two keys like a stream – the first two keys you press count as K1 and K2.";
  kbDrawStrip();
}

function kbDrawStrip(){
  const c = $("#kbStrip"); if(!c) return; const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight; if(!W) return;
  c.width = W * dpr; c.height = H * dpr; const g = c.getContext("2d"); g.scale(dpr, dpr);
  const P = KBT.presses; if(!P.length){ g.fillStyle = "rgba(255,255,255,.3)"; g.font = "11px " + getComputedStyle(document.body).fontFamily; g.fillText("your taps show up here", 10, H / 2 + 4); return; }
  const end = Math.max(P[P.length - 1].t + (P[P.length - 1].hold || 0) + 60, P[0].t + 300), span = Math.min(3000, end - P[0].t), t0 = end - span;
  const X = t => (t - t0) / span * W;
  [["K1", 6], ["K2", H / 2 + 2]].forEach(([k, y]) => {
    P.filter(p => p.key === k && p.t + (p.hold || 0) >= t0).forEach(p => {
      const x = X(p.t), w = Math.max(2, (p.hold != null ? p.hold : performance.now() - p.t) / span * W);
      g.fillStyle = p.ch ? "#ff4d6d" : k === "K1" ? UI.ac : UI.ac2; g.globalAlpha = .85; g.fillRect(x, y, Math.min(w, W - x), H / 2 - 8); }); });
  g.globalAlpha = 1;
}

/* ================================================================ key travel (Wootility-style)
   Live on the Keyboard page (/api/keys/now) and synced with the replay viewer (p.keytrace).
   Depth needs an analog keyboard + the open Analog SDK; otherwise keys are shown on / off. */
(function ktCss(){
  const s = document.createElement("style");
  s.textContent = `
#ktCard{align-self:start}
.kt{display:grid;grid-template-columns:auto auto minmax(0,1fr);gap:22px;align-items:stretch}
@media (max-width:760px){.kt{grid-template-columns:auto auto}.kt .kt-strip{grid-column:1/-1}}
.kt-k{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:86px}
.kt-k .nm{font-size:12px;color:var(--ink2);display:flex;gap:6px;align-items:baseline}.kt-k .nm b{font-size:15px;color:var(--ink)}
.kt-k .row{display:flex;gap:10px;align-items:stretch}
.kt-trk{position:relative;width:28px;height:170px;border-radius:14px;background:#0d0d12;border:1px solid #ffffff14;overflow:hidden;box-shadow:inset 0 2px 8px #0008}
.kt-trk b{position:absolute;left:0;right:0;top:0;height:0;border-radius:0 0 14px 14px;background:linear-gradient(180deg,#ffffff22,color-mix(in srgb,var(--accent) 55%,transparent));transition:height .04s linear}
.kt-trk.on b{background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 50%,transparent),var(--accent));box-shadow:0 0 14px color-mix(in srgb,var(--accent) 60%,transparent)}
.kt-trk.dig b{transition:height .03s}
.kt-trk i{position:absolute;left:0;right:0;height:0;border-top:2px solid #ffc23d;box-shadow:0 0 6px #ffc23d88}
.kt-sl{position:relative;width:16px;height:170px}
.kt-sl:before{content:"";position:absolute;left:7px;top:0;bottom:0;width:2px;border-radius:2px;background:#ffffff22}
.kt-sl i{position:absolute;left:0;width:16px;height:16px;margin-top:-8px;border-radius:50%;background:#e9e9ee;border:2px solid #2a2a33;box-shadow:0 1px 4px #0009}
.kt-mm{display:flex;flex-direction:column;justify-content:space-between;font-size:11px;color:var(--ink3);height:170px}
.kt-k .val{font-size:13px;font-variant-numeric:tabular-nums}.kt-k .val b{font-size:17px}
.kt-sw{width:34px;height:34px}
.kt-strip{display:flex;flex-direction:column;gap:6px;min-width:0}
.kt-strip canvas{width:100%;height:170px;display:block;border-radius:10px;background:#ffffff06}
.kt-foot{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--ink2);margin-top:10px}
.kt-trk u{position:absolute;left:-2px;right:-2px;height:0;border-top:2px solid #5cc8ff;box-shadow:0 0 6px #5cc8ffaa;display:none;transition:top .03s linear}
.kt-rt{font-size:11px;color:var(--ink2);text-align:center;line-height:1.35}.kt-rt b{color:#7dd3fc;font-weight:600}
.kt-actl{font-size:10.5px;color:var(--ink3);text-transform:uppercase;letter-spacing:.5px;margin-top:2px}
.kt-k .kt-tag{margin-top:-2px}
.kt-st{display:inline-flex;align-items:center;gap:5px}.kt-st b{font-size:11.5px;color:var(--ink2);font-weight:600}
.kt-st .btn.small{padding:2px 8px;min-width:24px;line-height:1.2}
.kt-v{min-width:38px;text-align:center;font-variant-numeric:tabular-nums;color:var(--ink);background:var(--panel2);border:1px solid var(--line);border-radius:7px;padding:2px 6px}
.kt-tag{font-style:normal;font-size:10.5px;padding:1px 7px;border-radius:99px;background:#ffffff0d;color:var(--ink3)}
.kt-tag.measured{background:#86efac22;color:#86efac}.kt-tag.set{background:#ffc23d22;color:#ffc23d;cursor:pointer}
.kt-src{font-size:11px;padding:2px 8px;border-radius:99px;background:#ffffff0d;color:var(--ink2)}
.kt-src.an{background:#5cc8ff22;color:#7dd3fc}
.kt-trk.light{border-color:#ff4d6d;box-shadow:0 0 12px #ff4d6d88}
.kt-trk.light b{background:linear-gradient(180deg,#ff4d6d33,#ff4d6d)}
.kt-ev{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.kt-ev button{font-size:12px;padding:4px 10px;border-radius:99px;border:1px solid var(--line);background:var(--panel2);color:var(--ink2);cursor:pointer}
.kt-ev button.miss{border-color:#ff4d6d88;color:#ff8097}
.kt-ev button i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.kt-sum{font-size:13px;margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--panel2)}
.kt-sum b{display:block;margin-bottom:2px}
`;
  document.head.appendChild(s);
})();

const KT = {};      // per widget: {act, travel, hist:[[t,d1,d2]], src}
const KT_SW = `<svg class="kt-sw" viewBox="0 0 40 40"><rect x="13" y="3" width="14" height="9" rx="2" fill="#d8b04a"/><rect x="18" y="5" width="4" height="7" fill="#9b7a22"/>
  <path d="M5 13h30l-3 15H8z" fill="#ffffff22" stroke="#ffffff55" stroke-width="1.2"/><rect x="8" y="27" width="24" height="6" rx="1.5" fill="#ffffff18" stroke="#ffffff44"/><path d="M15 33v4M25 33v4" stroke="#c9a24a" stroke-width="1.6"/></svg>`;

function ktHTML(id, names){
  const col = k => `<div class="kt-k"><div class="nm"><b id="${id}n${k}">${esc(names && names[k] || k)}</b>${k}</div>${KT_SW}
    <div class="row"><div class="kt-trk" id="${id}t${k}"><b></b><i></i><u></u></div><div class="kt-sl"><i id="${id}s${k}"></i></div></div>
    <div class="val" id="${id}v${k}">–</div><div class="kt-actl">actuation</div>${ktActRow(id, k)}<div class="kt-rt" id="${id}rt${k}"></div></div>`;
  return `<div class="kt">${col("K1")}${col("K2")}<div class="kt-strip"><canvas id="${id}c"></canvas>
    <div class="hint" style="margin:0;font-size:11px">Last 1.5 s · dashed = actuation point</div></div></div>`;
}

/* st: {d:{K1,K2} 0..1|null, on:{K1,K2}, act mm, travel mm, analog bool, t (ms, for the strip)} */
/* actuation point of one key in mm: set by hand > measured (depth where Windows saw the press) > old single setting */
const KT_MEAS = {};       // widget id -> {K1: fraction, K2: fraction}   (actuation from the top)
const KT_RT = {};         // widget id -> {K1: {press, release}}           (rapid trigger, share of the travel)
/* full key travel in mm: set by hand > known from the keyboard (Wooting Lekker = 4.0 mm) > 4.0 assumed */
function ktTravel(){
  const man = +(CFG.kb_travel_set || 0); if(man > 0) return { mm: man, src: "set" };
  const devs = ((typeof KB !== "undefined" && KB && KB.live && KB.live.analog && KB.live.analog.devices) || []).join(" ");
  return /wooting/i.test(devs) ? { mm: 4.0, src: "Wooting" } : { mm: 4.0, src: "assumed" };
}
function ktAct(id, k){
  const tr = ktTravel().mm, man = (CFG.kb_act || {})[k];
  if(man != null && man !== "") return { mm: +man, src: "set" };
  const m = (KT_MEAS[id] || {})[k]; if(m) return { mm: m * tr, src: "measured" };
  return { mm: +(CFG.kb_actuation || 1.5), src: "default" };
}
function ktSet(id, st){
  const K = KT[id] || (KT[id] = { hist: [] }), tr = st.travel || 4;
  const ACT = { K1: ktAct(id, "K1").mm, K2: ktAct(id, "K2").mm };
  K.act = ACT; K.travel = tr; K.analog = st.analog;
  ["K1", "K2"].forEach(k => { const el = $("#" + id + "t" + k); if(!el) return; const act = ACT[k];
    const on = !!(st.on && st.on[k]), d = st.d && st.d[k] != null ? st.d[k] : (on ? 1 : 0);
    el.classList.toggle("on", st.analog ? d * tr >= act : on); el.classList.toggle("dig", !st.analog);
    const lg = st.light && st.light[k] != null; el.classList.toggle("light", lg);
    el.querySelector("b").style.height = (d * 100) + "%";
    el.querySelector("i").style.top = (act / tr * 100) + "%";
    // rapid trigger: where the key lets go (while down) / triggers again (after letting go mid-travel)
    const u = el.querySelector("u"), rt = (KT_RT[id] || {})[k], S = K.st || (K.st = {}), q = S[k] || (S[k] = { on: false, ext: 0 });
    const down = st.dyn && st.dyn[k] ? st.dyn[k].on : (st.on && st.on[k] != null ? !!st.on[k] : d * tr >= act);
    if(st.dyn && st.dyn[k]){ q.on = down; q.ext = st.dyn[k].ext; }
    else { if(down !== q.on){ q.on = down; q.ext = d; } else q.ext = down ? Math.max(q.ext, d) : Math.min(q.ext, d); }
    let mk = null;
    if(st.analog && rt){ if(down && rt.release) mk = q.ext - rt.release; else if(!down && rt.press && q.ext > 0.04) mk = q.ext + rt.press; }
    if(u){ u.style.display = mk != null && mk > 0 && mk < 1 ? "block" : "none"; if(mk != null) u.style.top = (mk * 100) + "%"; }
    const s = $("#" + id + "s" + k); if(s) s.style.top = (act / tr * 100) + "%";
    const v = $("#" + id + "v" + k); if(v) v.innerHTML = lg ? `<span style="color:#ff8097">too light · ${(st.light[k] * tr).toFixed(1)} mm</span>` : st.analog ? `<b>${(d * tr).toFixed(2)}</b> mm` : on ? "<b>down</b>" : "up"; });
  const t = st.t != null ? st.t : performance.now();
  K.hist.push([t, st.d && st.d.K1 != null ? st.d.K1 : (st.on && st.on.K1 ? 1 : 0), st.d && st.d.K2 != null ? st.d.K2 : (st.on && st.on.K2 ? 1 : 0)]);
  while(K.hist.length && K.hist[0][0] < t - 1500) K.hist.shift();
  if(!st.series) ktDraw(id, t, K.hist);
}

/* hist: [[t, d1, d2]] ; draws t-1500 .. t */
function ktDraw(id, now, hist, evs){
  const c = $("#" + id + "c"); if(!c) return; const K = KT[id] || {};
  const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight; if(!W) return;
  if(c.width !== Math.round(W * dpr)){ c.width = W * dpr; c.height = H * dpr; }
  const g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const pad = 8, Y = d => pad + d * (H - pad * 2), X = t => (1 - (now - t) / 1500) * W;
  g.strokeStyle = "rgba(255,255,255,.06)"; g.lineWidth = 1; [0, .25, .5, .75, 1].forEach(f => { g.beginPath(); g.moveTo(0, Y(f)); g.lineTo(W, Y(f)); g.stroke(); });
  const A = K.act && typeof K.act === "object" ? K.act : { K1: K.act || 1.5, K2: K.act || 1.5 };
  [["K1", UI.ac], ["K2", UI.ac2]].forEach(([k, col]) => { const ay = Y(A[k] / (K.travel || 4)); g.strokeStyle = col; g.globalAlpha = .9; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(0, ay); g.lineTo(W, ay); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; });
  [[1, UI.ac], [2, UI.ac2]].forEach(([j, col]) => { if(hist.length < 2) return;
    g.beginPath(); hist.forEach((h, i) => { const x = X(h[0]), y = Y(h[j]); if(i) { if(!K.analog) g.lineTo(x, Y(hist[i - 1][j])); g.lineTo(x, y); } else g.moveTo(x, y); });
    g.strokeStyle = col; g.lineWidth = 2; g.stroke();
    g.lineTo(X(hist[hist.length - 1][0]), Y(0)); g.lineTo(X(hist[0][0]), Y(0)); g.closePath(); g.globalAlpha = .12; g.fillStyle = col; g.fill(); g.globalAlpha = 1; });
  (evs || []).forEach(e => { if(e.t < now - 1500 || e.t > now) return; const x = X(e.t), y = Y(e.peak || .3);
    g.fillStyle = e.kind === "light" ? "#ff4d6d" : "#ffc23d"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.strokeStyle = "#000"; g.lineWidth = 1.5; g.stroke(); });
  g.fillStyle = "rgba(255,255,255,.4)"; g.font = "10px " + getComputedStyle(document.body).fontFamily; g.textAlign = "left";
  g.fillText("up", 4, Y(0) + 10); g.fillText(K.analog ? (K.travel || 4).toFixed(1) + " mm" : "down", 4, Y(1) - 3);
}

function ktActRow(id, k){ const a = ktAct(id, k);
    return `<span class="kt-st"><button class="btn small" data-kt="${id}" data-k="${k}" data-d="-0.05">−</button><span class="kt-v" id="${id}a${k}">${a.mm.toFixed(2)}</span><button class="btn small" data-kt="${id}" data-k="${k}" data-d="0.05">+</button>mm
      </span><em class="kt-tag ${a.src}" id="${id}as${k}" ${a.src === "set" ? `title="Click to go back to the measured value" data-kt="${id}" data-k="${k}" data-d="auto"` : ""}>${a.src === "set" ? "set · auto" : a.src}</em>`; }
function ktFootHTML(id, src){
  return `<div class="kt-foot"><span class="kt-src ${src === "analog" ? "an" : ""}" id="${id}src">${src === "analog" ? "measured depth · analog keyboard" : "on / off only"}</span>
    <span class="kt-st" style="margin-left:auto"><b>Key travel</b><button class="btn small" data-kt="${id}" data-k="travel" data-d="-0.1">−</button><span class="kt-v" id="${id}trv">${ktTravel().mm.toFixed(1)}</span><button class="btn small" data-kt="${id}" data-k="travel" data-d="0.1">+</button>mm
      <em class="kt-tag ${ktTravel().src === "set" ? "set" : "measured"}" id="${id}trs" data-kt="${id}" data-k="travel" ${ktTravel().src === "set" ? 'data-d="auto" title="Click to go back to automatic"' : ""}>${ktTravel().src === "set" ? "set · auto" : ktTravel().src}</em></span></div>`;
}
function ktBindFoot(id, redraw){
  const foot = $("#" + id + "src"); if(!foot) return; const box = foot.closest(".card") || foot.parentElement;
  let tm = null;
  const save = () => { clearTimeout(tm); tm = setTimeout(() => api("/api/settings", { method: "POST", body: JSON.stringify({ kb_act: CFG.kb_act || {}, kb_travel_set: CFG.kb_travel_set }) }), 400); };
  const refresh = () => { ["K1", "K2"].forEach(k => { const a = ktAct(id, k), v = $("#" + id + "a" + k), s = $("#" + id + "as" + k);
      const rr = $("#" + id + "rt" + k), rt = (KT_RT[id] || {})[k], T = ktTravel().mm;
      if(rr) rr.innerHTML = rt && (rt.press || rt.release) ? `rapid trigger<br><b>↓ ${rt.press ? (rt.press * T).toFixed(2) : "–"}</b> · <b>↑ ${rt.release ? (rt.release * T).toFixed(2) : "–"}</b> mm` : "";
      if(v) v.textContent = a.mm.toFixed(2);
      if(s){ s.className = "kt-tag " + a.src; s.textContent = a.src === "set" ? "set · auto" : a.src; if(a.src === "set"){ s.dataset.kt = id; s.dataset.k = k; s.dataset.d = "auto"; s.title = "Click to go back to the measured value"; } else { delete s.dataset.d; s.title = ""; } } });
    const t = $("#" + id + "trv"); if(t) t.textContent = ktTravel().mm.toFixed(1);
    const ts = $("#" + id + "trs"), tv = ktTravel(); if(ts){ ts.className = "kt-tag " + (tv.src === "set" ? "set" : "measured"); ts.textContent = tv.src === "set" ? "set · auto" : tv.src;
      if(tv.src === "set"){ ts.dataset.d = "auto"; ts.title = "Click to go back to automatic"; } else { delete ts.dataset.d; ts.title = ""; } }
    if(redraw) redraw(); };
  box.onclick = e => { const b = e.target.closest("[data-kt][data-d]"); if(!b) return; const k = b.dataset.k, d = b.dataset.d;
    if(k === "travel"){ CFG.kb_travel_set = d === "auto" ? 0 : Math.round(Math.max(1, Math.min(6, ktTravel().mm + (+d))) * 10) / 10; }
    else { const act = CFG.kb_act = Object.assign({}, CFG.kb_act || {});
      if(d === "auto") delete act[k];
      else act[k] = Math.round(Math.max(.1, Math.min(ktTravel().mm, ktAct(id, k).mm + (+d))) * 100) / 100; }
    refresh(); save(); };
  KT[id] = KT[id] || { hist: [] }; KT[id].refreshFoot = refresh;
}

/* measured actuation per key from a recorded key travel: depth at the moments Windows saw the press */
function ktMeasTrace(tr){
  const out = {}; if(!tr || !tr.on) return out;
  [[1, "K1"], [2, "K2"]].forEach(([b, k]) => { const d = tr[k] || [], v = [];
    for(let i = 1; i < tr.on.length && i < d.length; i++) if(tr.on[i] & b && !(tr.on[i - 1] & b)) v.push((d[i - 1] + d[i]) / 2 / 250);      // it crossed between these two samples
    if(v.length >= 10){ v.sort((x, y) => x - y); out[k] = v[v.length >> 1]; } });
  return out;
}

/* ---- replay viewer: card + per-frame hook */
function ktReplayCardHTML(p){
  if(!(p.keytrace && p.keytrace.K1)) return "";        // only plays recorded with an analog keyboard
  const b = (KB && KB.binds) || {}, an = !!(p.keytrace && p.keytrace.K1);
  return `<div class="card" id="ktCard"><h3>Key travel ${an ? `<span class="conf high">analog</span>` : ""}</h3>
    <div class="hint">${an ? "How deep you pressed each key at this moment of the replay – recorded live while you played." : "Your keys at this moment of the replay. Real depth needs an analog (Hall effect) keyboard with the Analog SDK while you play."}</div>
    ${ktHTML("ktr", { K1: kbLbl(b.k1) || "K1", K2: kbLbl(b.k2) || "K2" })}${ktFootHTML("ktr", an ? "analog" : "digital")}
    <div id="ktEv">${ktEventsHTML(p)}</div></div>`;
}
function kbLbl(b){ const id = kbId(b); return id ? (KB_LBL[id] != null && KB_LBL[id] !== "" ? KB_LBL[id] : id) : ""; }
let KT_RP = null;      // {p, fr:[times], st:[bits]}
function ktReplaySetup(p){
  if(!$("#ktCard")) return;
  const F = (p.frames || []).slice().sort((a, b) => a[0] - b[0]);
  KT_RP = { id: p.id, tr: p.keytrace && p.keytrace.K1 ? p.keytrace : null, ft: F.map(f => f[0]), fk: F.map(f => f[3]) };
  KT_MEAS.ktr = Object.assign(ktMeasTrace(KT_RP.tr), (KT_RP.tr && KT_RP.tr.act) || {});
  KT_RT.ktr = (KT_RP.tr && KT_RP.tr.rt) || {};
  ktBindFoot("ktr", () => { ktFrame(VW.t || 0); const e = $("#ktEv"); if(e){ e.innerHTML = ktEventsHTML(p); ktBindEv(); } });
  const ktBindEv = () => document.querySelectorAll("#ktEv [data-t]").forEach(b => b.onclick = () => seekWatch(+b.dataset.t));
  ktBindEv();
  if(KT.ktr && KT.ktr.refreshFoot) KT.ktr.refreshFoot();
  // tag misses where the key went down but never triggered
  if(KT_RP.tr && KT_RP.tr.events){ ktEventsHTML(p); const trv = ktTravel().mm;
    KT_RP.tr.events.filter(e => e.miss != null).forEach(e => { const o = ((p.analysis || {}).objects || []).find(x => x.i === e.miss); if(!o) return;
      const el = document.querySelector(`#misses .miss[data-t="${o.t}"]`); if(!el || el.querySelector(".kt-tag")) return;
      const tg = document.createElement("div"); tg.className = "kt-tag"; tg.style.cssText = "font-size:11.5px;color:#ff8097;margin-top:3px";
      tg.textContent = e.kind === "light" ? `⌨ Key pressed only ${(e.peak * trv).toFixed(1)} mm – didn't trigger` : `⌨ Rapid trigger didn't let go – tap lost`;
      (el.querySelector(".mtx,.txt,div:nth-child(2)") || el).appendChild(tg); }); }
  if(!KB) api("/api/keyboard").then(r => { KB = r; const b = r.binds || {}; ["K1", "K2"].forEach(k => { const n = $("#ktrn" + k); if(n) n.textContent = kbLbl(b[k.toLowerCase()]) || k; }); if(KT.ktr && KT.ktr.refreshFoot) KT.ktr.refreshFoot(); }).catch(() => {});
  ktFrame(VW.t || 0);
}
function ktAt(t){
  const R = KT_RP; if(!R) return null;
  if(R.tr){ const i = Math.round((t - R.tr.t0) / R.tr.dt); const g = a => i >= 0 && i < a.length ? a[i] / 250 : 0; return { d: { K1: g(R.tr.K1), K2: g(R.tr.K2) }, analog: true }; }
  let lo = 0, hi = R.ft.length - 1; if(hi < 0) return null;
  while(lo < hi){ const m = (lo + hi + 1) >> 1; if(R.ft[m] <= t) lo = m; else hi = m - 1; }
  const kk = R.fk[lo] || 0; return { on: { K1: !!(kk & 5), K2: !!(kk & 10) }, analog: false };      // lazer saves keys as M1/M2
}
function ktDyn(t){
  const R = KT_RP && KT_RP.tr; if(!R || !R.on) return null; const i = Math.round((t - R.t0) / R.dt); if(i < 0 || i >= R.on.length) return null;
  const out = {};
  [[1, "K1"], [2, "K2"]].forEach(([b, k]) => { const on = !!(R.on[i] & b), d = R[k]; let j = i, ext = d[i];
    while(j > 0 && i - j < 400 && !!(R.on[j - 1] & b) === on){ j--; ext = on ? Math.max(ext, d[j]) : Math.min(ext, d[j]); }
    out[k] = { on, ext: ext / 250 }; });
  return out;
}
function ktFrame(t){
  if(!KT_RP || !$("#ktCard") || !cur || cur.id !== KT_RP.id) return;
  const s = ktAt(t); if(!s) return; const dy = ktDyn(t); if(dy) s.dyn = dy;
  ktSet("ktr", Object.assign(s, { travel: ktTravel().mm, t, series: true }));
  // strip straight from the data: 1.5 s up to now
  const H = []; for(let x = t - 1500; x <= t; x += (KT_RP.tr ? 8 : 4)){ const q = ktAt(x); H.push([x, q.d ? q.d.K1 : q.on.K1 ? 1 : 0, q.d ? q.d.K2 : q.on.K2 ? 1 : 0]); }
  ktDraw("ktr", t, H, KT_RP.tr && KT_RP.tr.events);
}

/* presses the keyboard didn't count (needs the measured key travel) + which of them sit at a miss */
function ktEventsHTML(p){
  const tr = p.keytrace; if(!tr || !tr.K1) return "";
  const RTm = tr.rt || {}, trv = ktTravel().mm;
  // a dip only counts as a lost tap when it was a real lift (at least ~60 % of the key's rapid-trigger release distance)
  const ev = (tr.events || []).filter(e => e.kind !== "rt" || !(RTm[e.key] && RTm[e.key].release) || e.dip >= .6 * RTm[e.key].release);
  const miss = ((p.analysis || {}).objects || []).filter(o => o.res === "miss" || o.sb);
  ev.forEach(e => { const m = miss.find(o => e.t >= o.t - 160 && e.t <= o.t + 80); e.miss = m ? m.i : null; });
  const L = ev.filter(e => e.kind === "light"), R = ev.filter(e => e.kind === "rt"), LM = L.filter(e => e.miss != null), RM = R.filter(e => e.miss != null);
  const b = (KB && KB.binds) || {}, nm = k => kbLbl(b[k.toLowerCase()]) || k;
  if(!ev.length) return `<div class="kt-sum"><b style="color:#86efac">Every press counted.</b>No light presses that stayed above the actuation point and no lost rapid-trigger taps in this play.</div>`;
  let say = "";
  if(L.length) say += `<b style="color:${LM.length ? "#ff8097" : "#ffc23d"}">${L.length} press${L.length > 1 ? "es" : ""} too light${LM.length ? ` – ${LM.length} right at a miss` : ""}.</b>You pushed the key down (to about ${(L.map(e => e.peak).sort((a, c) => a - c)[L.length >> 1] * trv).toFixed(1)} mm) but not past the point where it triggers, so osu! never got a press.${LM.length ? " Those misses aren't aim – the tap simply didn't register. A shallower actuation point helps, or press a little more firmly." : " None of them cost you a note – most likely a finger resting on the key between notes."}`;
  if(R.length) say += `${L.length ? "<br><br>" : ""}<b style="color:#ffc23d">${R.length} tap${R.length > 1 ? "s" : ""} lost to rapid trigger${RM.length ? ` – ${RM.length} at a miss` : ""}.</b>You lifted a little and pressed again, but not far enough for the key to let go – two taps became one long press. A finer rapid-trigger sensitivity catches these (too fine can cause key chatter).`;
  const chip = e => `<button class="${e.miss != null ? "miss" : ""}" data-t="${e.t}"><i style="background:${e.kind === "light" ? "#ff4d6d" : "#ffc23d"}"></i>${fmtT(e.t)} · ${esc(nm(e.key))} ${e.kind === "light" ? `only ${(e.peak * trv).toFixed(1)} mm` : `lifted ${(e.dip * trv).toFixed(1)} mm`}${e.miss != null ? " · miss" : ""}</button>`;
  const show = [...ev.filter(e => e.miss != null), ...ev.filter(e => e.miss == null)].slice(0, 40);
  return `<div class="kt-sum">${say}</div><div class="kt-ev">${show.map(chip).join("")}</div>`;
}
