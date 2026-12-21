/* osu!review – Key check: key chatter (keyboard), extra taps and both keys on one note (you).
   Data: p.keycheck from /api/play/<id> (core/keycheck.py). */
"use strict";

const KC_COL = { chatter: "#ff4d6d", extra: "#ffc23d", both: "#b9a6ff" };
const KC_TXT = { chatter: "key chatter", extra: "extra tap", both: "both keys" };
let KC = null;     // events of the play that is open (for the replay viewer's key overlay)

(function kcCss(){
  const s = document.createElement("style");
  s.textContent = `
.kc-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:6px 0 12px}
.kc-tile{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:11px 13px}
.kc-tile .k{font-size:11px;color:var(--ink3);text-transform:uppercase;letter-spacing:.5px;display:flex;align-items:center;gap:6px}
.kc-tile .k i{width:9px;height:9px;border-radius:3px;display:inline-block}
.kc-tile .n{font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}
.kc-tile .d{font-size:12px;color:var(--ink2)}
.kc-2{display:grid;grid-template-columns:minmax(0,3fr) minmax(260px,2fr);gap:14px;margin-top:12px}
@media (max-width:1000px){.kc-2{grid-template-columns:minmax(0,1fr)}}
.kc-sub{font-size:12px;color:var(--ink2);margin:0 0 6px}
#kcTl{width:100%;height:96px;display:block;cursor:pointer}
#kcHist{width:100%;height:150px;display:block}
.kc-say{padding:10px 12px;border-radius:10px;background:var(--panel2);font-size:13px;margin-top:8px}
.kc-say b{display:block;margin-bottom:2px}
.kc-per{display:grid;grid-template-columns:34px 1fr 1fr 1fr;gap:6px 10px;font-size:12.5px;align-items:center}
.kc-per span{color:var(--ink3);font-size:11px;text-transform:uppercase}
.kc-h{display:grid;grid-template-columns:34px 1fr 150px;gap:8px 12px;align-items:center;font-size:12.5px;margin-top:6px}
.kc-h .hb{display:flex;align-items:flex-end;gap:2px;height:34px}.kc-h .hb i{flex:1;background:var(--accent2);opacity:.75;border-radius:2px 2px 0 0;min-height:1px}
.kc-h small{color:var(--ink2)}
.kc-an{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:8px}
.kc-key{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:12px}
.kc-key .trav{position:relative;height:150px;width:44px;border-radius:8px;background:linear-gradient(180deg,#ffffff10,#ffffff05);border:1px solid var(--line);flex:none}
.kc-key .trav i{position:absolute;left:-4px;right:-4px;height:2px;border-radius:2px}
.kc-key .trav b{position:absolute;left:0;right:0;bottom:0;border-radius:0 0 7px 7px;background:linear-gradient(0deg,color-mix(in srgb,var(--accent) 45%,transparent),transparent)}
.kc-key .lg2{display:flex;flex-direction:column;gap:5px;font-size:12.5px}.kc-key .lg2 span{display:flex;align-items:center;gap:7px}.kc-key .lg2 em{width:12px;height:3px;border-radius:2px;display:inline-block}
.kc-ev{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.kc-ev button{font-size:12px;padding:4px 9px;border-radius:99px;border:1px solid var(--line);background:var(--panel2);color:var(--ink2)}
.kc-ev button i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}
.key.kc-chatter{background:#ff4d6d!important;border-color:#ff4d6d!important;color:#fff!important;box-shadow:0 0 12px #ff4d6d}
.key.kc-extra,.key.kc-both{border-color:#ffc23d!important;box-shadow:0 0 10px #ffc23d88}
`;
  document.head.appendChild(s);
})();

function keyCheckHTML(p){
  const k = p.keycheck; KC = null;
  if(!k) return "";
  KC = { ev: k.events || [] };
  const tile = (kind, n, d) => `<div class="kc-tile"><div class="k"><i style="background:${KC_COL[kind]}"></i>${({ chatter: "Key chatter (keyboard)", extra: "Extra taps (finger)", both: "Both keys on one note" })[kind]}</div>
    <div class="n" style="color:${n ? KC_COL[kind] : "var(--ink)"}">${n}×</div><div class="d">${d}</div></div>`;
  const hurt = k.hurt || {}, hurtN = (hurt.miss || 0) + (hurt["100"] || 0) + (hurt["50"] || 0);
  const lv = k.live, liveN = lv && lv.events ? lv.events.length : null;
  return `<div class="card full" id="kcCard">
    <h3>Key check</h3>
    <div class="hint">Does a key fire twice? Key chatter is the keyboard (let go and pressed again in under ${Math.round(k.limit || 15)} ms – no finger is that fast). Extra taps and both keys on one note are your fingers.</div>
    <div class="kc-tiles">
      ${tile("chatter", k.chatter, k.chatter ? `on ${k.worst || "?"}${k.per && k.worst ? ` · ${k.per[k.worst].chatter} of ${k.per[k.worst].presses} presses` : ""}` : "none in this replay")}
      ${tile("extra", k.extra, "a press 35–90 ms after a hit, with no note")}
      ${tile("both", k.both || 0, "the other key right with the hit (within 35 ms)")}
      <div class="kc-tile"><div class="k">Cost in this play</div><div class="n" style="color:${hurtN ? "#ff8097" : "var(--ink)"}">${hurtN ? [hurt.miss ? hurt.miss + " miss" : "", hurt["100"] ? hurt["100"] + "× 100" : "", hurt["50"] ? hurt["50"] + "× 50" : ""].filter(Boolean).join(" · ") : "nothing"}</div>
        <div class="d">${hurtN ? "a bounce hit the next note too early" : "no note was hit by a bounce"}</div></div>
    </div>
    <div class="kc-sub">Where it happened – click to watch</div>
    <canvas id="kcTl"></canvas>
    <div class="kc-2">
      <div><div class="kc-sub">Time between letting go and pressing the same key again</div><canvas id="kcHist"></canvas></div>
      <div>
        <div class="kc-per"><b></b><span>presses</span><span>chatter</span><span>extra / both</span>
          ${["K1", "K2"].map(key => { const s = (k.per || {})[key] || {}; return `<b>${key}</b><div>${s.presses || 0}</div><div style="color:${s.chatter ? KC_COL.chatter : "inherit"}">${s.chatter || 0}</div><div>${(s.extra || 0) + " / " + (s.both || 0)}</div>`; }).join("")}</div>
        ${kcSay(k)}
        ${liveN != null ? `<div class="kc-say"><b>Live watcher</b>${lv.events.length ? `saw <b style="display:inline;color:${KC_COL.chatter}">${liveN} bounce${liveN > 1 ? "s" : ""}</b> while you played this (measured to ~1 ms).` : "saw no bounce while you played this (measured to ~1 ms)."}${kcTrend(lv.trend)}</div>` : ""}
      </div>
    </div>
    ${kcHolds(k)}
    ${kcAnalog(lv && lv.analog)}
    ${(k.events || []).length ? `<div class="kc-ev">${k.events.slice(0, 40).map(e => `<button data-t="${e.t}" title="${esc(KC_TXT[e.kind])}"><i style="background:${KC_COL[e.kind]}"></i>${fmtT(e.t)} · ${e.key} · ${e.kind === "chatter" ? e.gap + " ms" : "+" + e.gap + " ms"}${e.res && e.res !== "300" ? ` · ${e.res}` : ""}</button>`).join("")}</div>` : ""}
    ${k.res_ms ? `<div class="hint" style="margin:10px 0 0">The replay stores your keys about every ${k.res_ms} ms plus every key change, so very short bounces can still hide between two frames – the live watcher catches those while you play.</div>` : ""}
  </div>`;
}

function kcSay(k){
  const both = k.both || 0;
  if(k.verdict === "keyboard"){
    const w = k.worst, only = w && k.per && Object.values(k.per).filter(s => s.chatter).length === 1;
    return `<div class="kc-say"><b style="color:#ff8097">Looks like your keyboard, not you.</b>${only ? `Only ${w} bounces` : "Keys bounce"} – let go and pressed again faster than a finger can. Clean the switch, try another one, or raise the debounce time in your keyboard's software if it has one. On a Hall effect (magnetic) keyboard with Rapid Trigger this is usually a Rapid Trigger sensitivity that is set too fine – raise it a little.</div>`;
  }
  if(k.verdict === "you"){
    return `<div class="kc-say"><b style="color:#ffc23d">These come from your fingers.</b>${both >= (k.extra || 0) ? "You often hit a single note with both keys at once – that can eat the next note in fast parts." : "A finger taps again right after a hit (often after fast jumps) – it bounces back down."}</div>`;
  }
  if(k.verdict === "few") return `<div class="kc-say"><b>Only a few.</b>Nothing to worry about in this play.</div>`;
  return `<div class="kc-say"><b style="color:#86efac">Clean.</b>No double presses in this replay.</div>`;
}

function kcTrend(tr){
  if(!tr || tr.length < 2) return "";
  const days = tr.slice(-14), rate = key => { const p = days.reduce((a, r) => a + ((r[key] || [0, 0])[0]), 0), c = days.reduce((a, r) => a + ((r[key] || [0, 0])[1]), 0); return p ? c / p * 1000 : 0; };
  const k1 = rate("K1"), k2 = rate("K2");
  if(!k1 && !k2) return `<div style="margin-top:4px;color:var(--ink2)">Last ${days.length} days: no bounces at all.</div>`;
  return `<div style="margin-top:4px;color:var(--ink2)">Last ${days.length} days: K1 ${k1.toFixed(1)} · K2 ${k2.toFixed(1)} bounces per 1000 presses.</div>`;
}

function setupKeyCheck(p){
  const k = p.keycheck; if(!k || !$("#kcCard")) return;
  document.querySelectorAll("#kcCard .kc-ev button").forEach(b => b.onclick = () => seekWatch(+b.dataset.t));
  const fam = getComputedStyle(document.body).fontFamily;
  // timeline: K1 / K2 lanes over the whole map
  const tl = $("#kcTl");
  const drawTl = () => {
    const dpr = devicePixelRatio || 1, W = tl.clientWidth, H = tl.clientHeight; tl.width = W * dpr; tl.height = H * dpr;
    const g = tl.getContext("2d"); g.scale(dpr, dpr);
    const len = playLen(p) || 1, L = 30, X = t => L + Math.max(0, Math.min(1, t / len)) * (W - L - 6);
    g.font = "11px " + fam; g.fillStyle = "rgba(255,255,255,.55)"; g.textAlign = "left";
    [["K1", 22], ["K2", 62]].forEach(([key, y]) => {
      g.fillText(key, 2, y + 5); g.fillStyle = "rgba(255,255,255,.06)"; g.beginPath(); g.roundRect ? g.roundRect(L, y - 11, W - L - 6, 22, 6) : g.rect(L, y - 11, W - L - 6, 22); g.fill(); g.fillStyle = "rgba(255,255,255,.55)";
      (k.events || []).filter(e => e.key === key).forEach(e => { g.fillStyle = KC_COL[e.kind]; const x = X(e.t); g.fillRect(x - 1.5, y - 10, 3, 20);
        if(e.res && e.res !== "300"){ g.beginPath(); g.arc(x, y - 14, 3, 0, 7); g.fill(); } });
      g.fillStyle = "rgba(255,255,255,.55)"; });
    g.fillStyle = "rgba(255,255,255,.45)"; g.textAlign = "right"; g.fillText(fmtT(len), W - 6, H - 2); g.textAlign = "left"; g.fillText("0:00", L, H - 2);
    tl.onclick = ev => { const r = tl.getBoundingClientRect(), t = (ev.clientX - r.left - L) / (W - L - 6) * len;
      const near = (k.events || []).reduce((b, e) => Math.abs(e.t - t) < Math.abs((b ? b.t : 1e12) - t) ? e : b, null);
      seekWatch(near && Math.abs(near.t - t) < len * .02 ? near.t : t); };
    tl.onmousemove = ev => { const r = tl.getBoundingClientRect(), t = (ev.clientX - r.left - L) / (W - L - 6) * len, tip = $("#tip");
      const near = (k.events || []).reduce((b, e) => Math.abs(e.t - t) < Math.abs((b ? b.t : 1e12) - t) ? e : b, null);
      if(near && Math.abs(near.t - t) < len * .01){ tip.innerHTML = `<b>${near.key} · ${KC_TXT[near.kind]}</b><br>${fmtT(near.t)} · ${near.kind === "chatter" ? `pressed again after ${near.gap} ms` : `${near.gap} ms after the hit`}${near.res ? ` · hit a note (${near.res})` : ""}`;
        tip.style.display = "block"; tip.style.left = (ev.clientX + 14) + "px"; tip.style.top = (ev.clientY + 14) + "px"; } else tip.style.display = "none"; };
    tl.onmouseleave = () => $("#tip").style.display = "none";
  };
  autoSize(tl, drawTl); drawTl();
  // histogram of release -> re-press gaps (both keys)
  const hc = $("#kcHist");
  const drawH = () => {
    const dpr = devicePixelRatio || 1, W = hc.clientWidth, H = hc.clientHeight; hc.width = W * dpr; hc.height = H * dpr;
    const g = hc.getContext("2d"); g.scale(dpr, dpr); g.font = "11px " + fam;
    const h1 = (k.hist || {}).K1 || [], h2 = (k.hist || {}).K2 || [], n = Math.max(h1.length, h2.length), B = k.bucket || 10;
    const v = [...Array(n)].map((_, i) => (h1[i] || 0) + (h2[i] || 0)), mx = Math.max(1, ...v), bw = (W - 10) / n;
    v.forEach((c, i) => { const h = c ? Math.max(2, Math.sqrt(c / mx) * (H - 34)) : 0, lo = i * B;
      g.fillStyle = lo < (k.limit || 15) ? KC_COL.chatter : UI.ac2; g.globalAlpha = lo < (k.limit || 15) ? 1 : .75;
      g.fillRect(5 + i * bw + 1, H - 18 - h, Math.max(1, bw - 2), h); });
    g.globalAlpha = 1; const lx = 5 + (k.limit || 15) / B * bw;
    g.strokeStyle = "rgba(255,255,255,.7)"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(lx, 6); g.lineTo(lx, H - 18); g.stroke(); g.setLineDash([]);
    g.fillStyle = "rgba(255,255,255,.6)"; g.textAlign = "left"; g.fillText(`${Math.round(k.limit || 15)} ms`, lx + 4, 14);
    g.fillStyle = "rgba(255,255,255,.45)"; [0, 100, 200, 300].forEach(ms => { const x = 5 + ms / B * bw; if(x < W - 20){ g.textAlign = ms ? "center" : "left"; g.fillText(ms + " ms", x, H - 4); } });
  };
  autoSize(hc, drawH); drawH();
}

/* replay viewer: light the key up when it bounces at this moment */
function kcFlash(t){
  if(!KC || !KC.ev.length) return;
  ["K1", "K2"].forEach(key => { const el = document.getElementById("k" + key); if(!el) return;
    const e = KC.ev.find(e => e.key === key && t >= e.t && t - e.t < 250);
    el.classList.toggle("kc-chatter", !!(e && e.kind === "chatter")); el.classList.toggle("kc-extra", !!(e && e.kind !== "chatter")); });
}

/* how long you hold each key – every keyboard */
function kcHolds(k){
  const H = k.holds || {}; if(!H.K1 && !H.K2) return "";
  const row = key => { const h = H[key]; if(!h) return ""; const mx = Math.max(1, ...h.hist);
    return `<b>${key}</b><span class="hb" title="0–200 ms">${h.hist.map(v => `<i style="height:${v / mx * 100}%"></i>`).join("")}</span>
      <span>median <b>${Math.round(h.med)} ms</b><br><small>most between ${Math.round(h.p10)}–${Math.round(h.p90)} ms</small></span>`; };
  const m = [H.K1, H.K2].filter(Boolean).map(h => h.med), avg = m.reduce((a, b) => a + b, 0) / m.length;
  const tip = avg > 110 ? "You hold your keys quite long. Letting go earlier (or Rapid Trigger on a Hall effect keyboard) makes fast streams and jumps easier."
    : avg < 35 ? "Very short taps – typical for Rapid Trigger. If you see key chatter, raise the Rapid Trigger sensitivity a bit." : "Normal tap length.";
  return `<div style="margin-top:14px"><div class="kc-sub">How long you hold each key (0–200 ms)</div><div class="kc-h">${row("K1")}${row("K2")}</div><div class="hint" style="margin:6px 0 0">${tip}</div></div>`;
}

/* analog (Hall effect) keyboards: where each key triggers, how deep you press, where it lets go */
function kcAnalog(a){
  if(!a) return "";
  const K = a.keys || {}, has = Object.keys(K).length;
  if(!a.ok && !has) return "";
  const TR = typeof ktTravel === "function" ? ktTravel().mm : 4, mm = v => (v * TR).toFixed(1) + " mm";
  const key = k => { const s = K[k]; if(!s) return "";
    const y = v => (v * 100).toFixed(1) + "%";
    const tips = [];
    if(s.bottom > .7) tips.push(`You bottom out on ${Math.round(s.bottom * 100)}% of taps – you press far deeper than needed${s.rt_press ? "; with rapid trigger the key only has to come up " + mm(s.rt_release || .1) + " to let go, so the rest of the travel is extra time" : ". A shallower actuation point plus Rapid Trigger saves travel on streams"}.`);
    if(s.shallow > .15) tips.push(`${Math.round(s.shallow * 100)}% of taps barely go past the trigger point – those are the ones that can misfire or bounce. A slightly deeper actuation point (≈ ${mm(Math.min(.9, s.act + .08))}) makes them clean.`);
    if(!s.rt && s.rel < s.act - .02) tips.push("The key only lets go near the top – Rapid Trigger seems off. Turning it on lets you re-press without lifting all the way.");
    if(s.rt) tips.push("Rapid Trigger is on – keys let go as soon as you lift a little.");
    return `<div class="kc-key"><div style="display:flex;gap:16px;align-items:center">
      <div class="trav" title="key travel, top = up"><b style="height:${y(s.peak)}"></b>
        <i style="top:${y(s.act)};background:#ffc23d"></i><i style="top:${y(s.rel)};background:#5cc8ff"></i><i style="top:${y(s.peak)};background:var(--accent)"></i></div>
      <div class="lg2"><b style="font-size:15px">${k} <small style="color:var(--ink3);font-weight:400">${s.n} taps</small></b>
        <span><em style="background:#ffc23d"></em>triggers at ${mm(s.act_static != null ? s.act_static : s.act)}${s.act_static != null ? " (from the top)" : ""}</span>
        ${s.rt_press || s.rt_release ? `<span><em style="background:#5cc8ff"></em>rapid trigger ↓ ${s.rt_press ? mm(s.rt_press) : "–"} · ↑ ${s.rt_release ? mm(s.rt_release) : "–"}</span>` : ""}
        <span><em style="background:var(--accent)"></em>pressed to ${mm(s.peak)}</span>
        <span><em style="background:#5cc8ff"></em>lets go at ${mm(s.rel)}</span>
        <span style="color:var(--ink2)">held ${Math.round(s.hold)} ms · bottom-out ${Math.round(s.bottom * 100)}%</span></div></div>
      ${tips.length ? `<div class="hint" style="margin:10px 0 0">${tips.map(esc).join("<br>")}</div>` : ""}</div>`; };
  return `<div style="margin-top:14px"><div class="kc-sub">Analog keyboard${a.devices && a.devices.length ? " · " + esc(a.devices.join(", ")) : ""} – measured while you played</div>
    ${has ? `<div class="kc-an">${key("K1")}${key("K2")}</div><div class="hint" style="margin:6px 0 0">Depths in mm use the key travel set in the Key travel card (4.0 mm on Wooting / most Hall effect switches). Read through the open Analog SDK – works with Wooting and, via the Universal Analog Plugin, many other Hall effect keyboards.</div>`
      : `<div class="hint">Connected – play a map and the depth of every tap shows up here.</div>`}</div>`;
}
