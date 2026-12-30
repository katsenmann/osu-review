"use strict";
/* Interface sounds, the music player and the volume – shared by the start screen and every page.
   Sounds are made here; "From my osu! skin" uses the files of the skin picked in the Studio instead. */
(() => {
const css = `
#vo{position:fixed;right:34px;bottom:120px;z-index:96;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0;transform:translateX(30px);pointer-events:none;transition:opacity .25s,transform .35s var(--ease)}#vo.on{opacity:1;transform:none;pointer-events:auto}
#vo div{position:relative;width:124px;height:124px;border-radius:50%;background:color-mix(in srgb,var(--panel-solid,#1b1b21) 86%,transparent);box-shadow:0 14px 34px -12px #000;display:grid;place-items:center;align-content:center;transition:transform .2s var(--ease)}
#vo svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}#vo circle{fill:none;stroke:#ffffff1c;stroke-width:6}#vo circle+circle{stroke:var(--accent);stroke-linecap:round;stroke-dasharray:264;transition:stroke-dashoffset .12s}#vo .on circle+circle{stroke:var(--accent-l)}
#vo b{font-size:26px;font-variant-numeric:tabular-nums;line-height:1.1}#vo small{font-size:11px;color:var(--ink2)}
.mpp{display:flex;align-items:center;gap:4px;height:46px;border-radius:99px;padding:0 7px 0 6px;background:var(--gl,#ffffff10);border:1px solid var(--edge,#ffffff1f);color:var(--ink);min-width:0;box-sizing:border-box}
.mpp button,.mpv button{background:none;border:0;color:inherit;padding:0;font:inherit}.mpp .o{display:flex;align-items:center;gap:10px;min-width:0;text-align:left;margin-right:4px}.mpp .c{width:34px;height:34px;border-radius:50%;background:#ffffff1f center/cover;flex:none}.mpp.play .c{animation:mpSpin 9s linear infinite}@keyframes mpSpin{to{transform:rotate(1turn)}}
.mpp .t{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:108px}.mpp .b,.mpv .b{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;flex:none}.mpp .b:hover,.mpv .b:hover{background:#ffffff1f}.mpp svg,.mpv svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
@media (max-width:1580px){#nxT .mpp .t,#nxT .mpp .p{display:none}}@media (max-width:1180px){#nxT .mpp .o{display:none}#nxT .mpp{padding:0 7px}}@media (max-width:1050px){#nxT .mpp .n{display:none}}
.side .mpp{margin:0 14px 10px;height:44px;position:sticky;bottom:10px;z-index:3;background:color-mix(in srgb,var(--panel-solid,#1b1b21) 90%,var(--accent));box-shadow:0 8px 22px -10px #000}.side .mpp .p{display:none}.side .mpp .t{width:auto;flex:1}.side .mpp .o{flex:1}.app.mini .side .mpp{margin:0 auto 10px;padding:0 6px}
.mpv{position:fixed;z-index:64;width:348px;max-height:calc(100vh - 150px);display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:color-mix(in srgb,var(--panel-solid,#1b1b21) 95%,transparent);border:1px solid var(--edge,#ffffff1f);box-shadow:0 40px 80px -24px #000;opacity:0;transform:translateY(-10px) scale(.98);pointer-events:none;transition:opacity .2s,transform .3s var(--ease);color:var(--ink)}.mpv.on{opacity:1;transform:none;pointer-events:auto}
.mpv .h{position:relative;padding:92px 20px 14px;background:#ffffff0a center/cover;flex:none}.mpv .h::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0b081240,color-mix(in srgb,var(--panel-solid,#1b1b21) 96%,transparent))}.mpv .h>*{position:relative}.mpv .h b{display:block;font-size:18px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mpv .h small{color:var(--ink2);font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mpv .k{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:10px}.mpv .k .p{width:48px;height:48px;background:linear-gradient(135deg,var(--accent),var(--accent-l));color:var(--on,#fff);box-shadow:0 10px 24px -10px var(--accent)}.mpv .k .p svg{width:22px;height:22px}.mpv .sk{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--ink2);font-variant-numeric:tabular-nums;margin-top:10px}
.mpv .v{padding:12px 20px;border-top:1px solid #ffffff14;display:grid;gap:5px;flex:none}.mpv .v label{display:grid;grid-template-columns:62px 1fr 38px;gap:10px;align-items:center;font-size:13px;height:26px}.mpv .v em{font-style:normal;text-align:right;color:var(--ink2);font-size:12.5px;font-variant-numeric:tabular-nums}
.sndr{-webkit-appearance:none;appearance:none;flex:1;min-width:0;width:100%;height:20px;background:none;margin:0;cursor:pointer}.sndr::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--accent),var(--accent-l)) 0/var(--v,50%) 100% no-repeat #ffffff1f}.sndr::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px;margin-top:-4.5px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 35%,transparent)}
.mpv .l{overflow:auto;padding:6px 10px 12px;border-top:1px solid #ffffff14;min-height:60px;scrollbar-width:thin;scrollbar-color:#ffffff2e transparent}.mpv .l button{display:block;width:100%;text-align:left;padding:7px 10px;border-radius:11px;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mpv .l button:hover{background:#ffffff12}.mpv .l button.on{color:var(--accent-l);font-weight:600}.mpv .l small{color:var(--ink3)}
@media (prefers-reduced-motion:reduce){.mpp.play .c{animation:none}}`;
const st = document.createElement("style"); st.textContent = css; document.head.append(st);
const svg = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
const I = { prev: svg('<path d="M18 6v12l-9-6z" fill="currentColor"/><path d="M6 6v12"/>'), next: svg('<path d="M6 6v12l9-6z" fill="currentColor"/><path d="M18 6v12"/>'), play: svg('<path d="M8.500 6v12l9.500-6z" fill="currentColor"/>'), pause: svg('<path d="M9 7v10M15 7v10" stroke-width="3"/>') };
const clamp = v => Math.max(0, Math.min(1, v)), emit = () => document.dispatchEvent(new Event("osr-music"));

/* ---- volume (0..1 on the dials; squared, so the lower half is usable) */
let V = null; try{ V = JSON.parse(localStorage.getItem("osr_snd") || "null"); }catch(_){}
const DEF = { mu: .65, fx: .5, src: "own", auto: false };
let C = null, G = {}, tm = 0;
function ctx(){ if(!C){ C = new AudioContext(); G.m = C.createGain(); G.mu = C.createGain(); G.fx = C.createGain(); G.mu.connect(G.m); G.fx.connect(G.m); G.m.connect(C.destination); level(); } return C; }
function level(){ if(!C) return; const v = V || DEF; [["mu", v.mu], ["fx", v.fx]].forEach(([k, x]) => G[k].gain.setTargetAtTime(x * x, C.currentTime, .015)); }
function setVol(o, quiet){ V = { ...DEF, ...V, ...o }; level(); try{ localStorage.setItem("osr_snd", JSON.stringify(V)); }catch(_){} clearTimeout(tm); if(!quiet) tm = setTimeout(() => api("/api/settings", { method: "POST", body: JSON.stringify({ ui_sound: V }) }).catch(() => {}), 500); paint(); }
function init(cfg){ if(!V && cfg.ui_sound && cfg.ui_sound.mu != null) V = { ...cfg.ui_sound }; if(V && V.m != null){ const { m, ...o } = V; V = null; setVol({ ...o, mu: Math.round(clamp(m * o.mu) * 100) / 100, fx: Math.round(clamp(m * o.fx) * 100) / 100 }); }       // the former master dial is part of both now
  if(!V){ const u = cfg.ui_sound && Object.keys(cfg.ui_sound).length ? cfg.ui_sound : { mu: Math.sqrt((cfg.vol_music ?? .6) * .7), fx: Math.min(.6, Math.sqrt(cfg.vol_hits ?? .7) * .6 + .12) }; setVol(u, true); } }       // first time: as loud as the replay player

/* ---- interface sounds */
const env = (t, a, d) => t < a ? t / a : Math.exp(-(t - a) / d), sin = (f, t) => Math.sin(2 * Math.PI * f * t);
const sweep = (f0, f1, T) => t => { const k = Math.min(1, t / T); return Math.sin(2 * Math.PI * (f0 * t + (f1 - f0) * t * k / 2)); };
let nz = 0; const noise = c => { nz += c * ((Math.random() * 2 - 1) - nz); return nz; };
const SYN = {
  hover: [.05, t => .16 * sin(1650, t) * env(t, .002, .010)],
  click: [.12, t => .55 * sweep(430, 210, .06)(t) * env(t, .001, .024) + .20 * sin(1900, t) * env(t, .001, .008) + .16 * noise(.5) * env(t, .001, .006)],
  back: [.18, t => .45 * sweep(560, 260, .11)(t) * env(t, .002, .045) + .12 * noise(.4) * env(t, .001, .008)],
  open: [.30, t => .22 * sweep(300, 760, .2)(t) * env(t, .03, .07) + .20 * noise(.12) * env(t, .07, .05)],
  close: [.26, t => .22 * sweep(700, 280, .18)(t) * env(t, .01, .06) + .16 * noise(.12) * env(t, .04, .045)],
  on: [.16, t => .30 * sin(880, t) * env(t, .002, .022) + (t > .045 ? .34 * sin(1320, t) * env(t - .045, .002, .030) : 0)],
  off: [.16, t => .30 * sin(990, t) * env(t, .002, .022) + (t > .045 ? .32 * sin(660, t) * env(t - .045, .002, .030) : 0)],
  slide: [.03, t => .16 * sin(1300, t) * env(t, .001, .006)],
  start: [.9, t => .75 * sweep(150, 48, .16)(t) * env(t, .002, .13) + .13 * (sin(523, t) + sin(784, t) + sin(1047, t)) * env(t, .012, .20) + .16 * noise(.6) * env(t, .001, .012)] };
const SKIN = { hover: ["click-short", "menuclick"], click: ["click-short-confirm", "menuclick"], back: ["menuback", "click-close"], open: ["click-short-confirm"], close: ["click-close", "menuback"], on: ["check-on"], off: ["check-off"], slide: ["sliderbar"], start: ["menuhit", "menu-play-click"] };
const own = {}, skin = {}; let skinOf = null, lastAt = {};
function synth(n){ if(own[n]) return own[n]; const [d, f] = SYN[n], c = ctx(), b = c.createBuffer(1, Math.ceil(d * c.sampleRate), c.sampleRate), x = b.getChannelData(0); nz = 0; for(let i = 0; i < x.length; i++) x[i] = f(i / c.sampleRate) * Math.min(1, (x.length - i) / 200); return own[n] = b; }
function fromSkin(n){
  const s = CFG && CFG.skin; if(!s) return null; if(skinOf !== s){ skinOf = s; for(const k in skin) delete skin[k]; }
  if(n in skin) return skin[n]; skin[n] = null;
  (async () => { for(const f of SKIN[n]){ try{ const r = await fetch(`/api/skin/${encodeURIComponent(s)}/snd/${f}`); if(r.status !== 200) continue; const b = await ctx().decodeAudioData(await r.arrayBuffer()); if(skinOf === s) skin[n] = b; return; }catch(_){} } })(); return null;
}
function play(n, rate = 1){
  const v = V || DEF; if(v.src === "off" || !v.fx || document.hidden) return; const t = performance.now(), gap = { hover: 32, slide: 42 }[n] || 25; if(t - (lastAt[n] || 0) < gap) return; lastAt[n] = t;
  if(!C && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return; const c = ctx(); if(c.state === "suspended"){ c.resume(); if(n === "hover") return; }
  const s = c.createBufferSource(); s.buffer = v.src === "skin" && fromSkin(n) || synth(n); s.playbackRate.value = rate; s.connect(G.fx); s.start();
}
const warm = () => { if(V && V.src === "skin") Object.keys(SKIN).forEach(fromSkin); };
const HOT = "button,a[href],[role=button],select,label.srow,.scrow:not(.head),.rs button,.mode,.chk,.thm,.pal,.fx,input[type=range],input[type=checkbox]", AWAY = "#wf,.viewer canvas";
const hot = e => e && e.closest && !e.closest(AWAY) ? e.closest(HOT) : null;
document.addEventListener("pointerover", e => { if(e.pointerType !== "mouse") return; const a = hot(e.target); if(a && !a.disabled && a !== hot(e.relatedTarget)) play("hover"); }, true);
document.addEventListener("click", e => { if(!e.isTrusted) return; const a = hot(e.target); if(!a || a.disabled || a.dataset.snd === "") return; if(a.matches("input,select,label.srow,.chk") || a.querySelector(":scope>input[type=checkbox],:scope>.sw input")) return;
  play(a.dataset.snd || (a.matches(".sx0,.x,.ah-back,[aria-label^=Close],#hlOk,#rwX") ? "back" : "click")); }, true);
document.addEventListener("change", e => { if(!e.isTrusted) return; if(e.target.type === "checkbox") play(e.target.checked ? "on" : "off"); else if(e.target.tagName === "SELECT") play("click"); }, true);
document.addEventListener("input", e => { const i = e.target; if(e.isTrusted && i.type === "range") play("slide", .85 + .5 * ((i.value - i.min) / ((i.max || 100) - i.min) || 0)); }, true);

/* ---- music: the songs of your maps, keeps running on every page */
const M = { list: [], ix: 0, playing: false, an: null, buf: null, err: false, el: null, held: false };
let tok = 0, url = null, misses = 0;
function setList(P){ const cur = M.list[M.ix], seen = new Set(); M.list = P.filter(p => p.title && !seen.has(p.title) && seen.add(p.title)); const i = cur ? M.list.findIndex(p => p.title === cur.title) : 0; M.ix = i < 0 ? 0 : i; emit(); }
function drop(){ if(M.el){ M.el.onended = M.el.onerror = null; M.el.pause(); M.el = null; } if(url){ URL.revokeObjectURL(url); url = null; } M.playing = false; M.held = false; }
async function start(){
  const p = M.list[M.ix]; if(!p) return; const my = ++tok; M.err = false; M.wait = true; emit();
  try{
    const r = await fetch(`/api/audio/${p.id}`); if(!r.ok) throw 0; const b = await r.blob(); if(my !== tok) return; url = URL.createObjectURL(b); const el = new Audio(url), c = ctx(); if(c.state === "suspended") await c.resume(); if(my !== tok) return;
    M.el = el; if(!M.an){ M.an = c.createAnalyser(); M.an.fftSize = 1024; M.an.smoothingTimeConstant = .78; M.buf = new Uint8Array(M.an.frequencyBinCount); } c.createMediaElementSource(el).connect(M.an); M.an.connect(G.mu);
    el.onended = () => go(1, true); el.ontimeupdate = tick; el.onloadedmetadata = tick; await el.play(); if(my !== tok) return; M.playing = true; misses = 0;
  }catch(_){ if(my !== tok) return; M.err = true; M.wait = false; if(++misses < 6 && M.list.length > 1){ emit(); setTimeout(() => my === tok && go(1, true), 500); return; } misses = 0; }
  M.wait = false; emit();
}
function go(d, on){ if(!M.list.length) return; if(d < 0 && M.el && M.el.currentTime > 4){ M.el.currentTime = 0; return; } if(!on) own2(); const was = on ?? (M.playing || M.held || M.wait); tok++; drop(); M.ix = (M.ix + d + M.list.length) % M.list.length; emit(); if(was) start(); }
function toggle(){ own2(); if(C && C.state !== "running") C.resume(); if(M.playing){ M.playing = false; M.el && M.el.pause(); emit(); } else if(M.wait){ tok++; drop(); M.wait = false; emit(); } else if(M.el){ M.held = false; M.playing = true; M.el.play().catch(() => { drop(); start(); }); emit(); } else start(); }
const pick = i => { own2(); tok++; drop(); M.ix = i; start(); };
/* Steps aside when a replay, a preview video or a map in osu! starts. Only the start counts: whoever presses play afterwards wants music now. */
let osuAt = 0; const seen = { map: false, view: false }; const own2 = () => { seen.map = seen.view = true; };
setInterval(async () => {
  if(!M.playing && !M.held) return; const was = { ...seen };
  if(Date.now() - osuAt > 3000){ osuAt = Date.now(); try{ const o = await api("/api/overlay/state"); seen.map = !!o.tosu && o.screen === "play"; }catch(_){ seen.map = false; } }
  seen.view = (typeof VW !== "undefined" && VW.playing) || [...document.querySelectorAll("video")].some(v => !v.paused && !v.muted);
  if(M.playing && ((seen.map && !was.map) || (seen.view && !was.view))){ M.held = true; M.playing = false; M.el && M.el.pause(); emit(); }
  else if(M.held && !seen.map && !seen.view && M.el){ M.held = false; M.playing = true; M.el.play().catch(() => { M.playing = false; emit(); }); emit(); }
}, 400);

/* ---- player in the top bar / sidebar and its panel */
let pill = null, pane = null; const mm = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, "0")}` : "0:00", pic = p => p && p.has_bg ? `url('/api/bg/${p.id}')` : "";
const VOLS = [["mu", "Music"], ["fx", "Interface sounds"]], rows = n => VOLS.slice(0, n).map(([k, l]) => `<label>${l}<input type="range" class="sndr" data-vol="${k}" min="0" max="100"><em></em></label>`).join("");
const fill = i => i.style.setProperty("--v", (i.value - i.min) / (i.max - i.min) * 100 + "%");
function player(){
  if(pill || !M.list.length) return; pill = document.createElement("div"); pill.className = "mpp"; pill.innerHTML = `<button class="o" aria-label="Open the music player"><span class="c"></span><span class="t"></span></button><button class="b p" data-a="-1" aria-label="Previous song">${I.prev}</button><button class="b y" data-a="0" aria-label="Play or pause"></button><button class="b n" data-a="1" aria-label="Next song">${I.next}</button>`;
  pane = document.createElement("div"); pane.className = "mpv"; pane.innerHTML = `<div class="h"><b></b><small></small><div class="sk"><span>0:00</span><input type="range" class="sndr" data-seek min="0" max="1000" value="0"><span>0:00</span></div><div class="k"><button class="b" data-a="-1" aria-label="Previous song">${I.prev}</button><button class="b p" data-a="0" aria-label="Play or pause"></button><button class="b" data-a="1" aria-label="Next song">${I.next}</button></div></div><div class="v">${rows(1)}</div><div class="l"></div>`;
  const nl = document.querySelector("#nxT .nb"), foot = document.querySelector(".side .side-foot"); if(nl){ const w = document.createElement("div"); w.className = "nl"; w.style.cssText = "display:flex;align-items:center;gap:20px;min-width:0;justify-self:start"; nl.before(w); w.append(nl, pill); } else if(foot) foot.before(pill); document.body.append(pane);
  const act = e => { const b = e.target.closest("[data-a]"); if(b){ const a = +b.dataset.a; a ? go(a) : toggle(); } }; pill.addEventListener("click", act); pane.addEventListener("click", act);
  pill.querySelector(".o").onclick = e => { e.stopPropagation(); const on = !pane.classList.contains("on"); if(on){ const r = pill.getBoundingClientRect(), H = Math.min(innerHeight - 150, 620); pane.style.left = Math.max(12, Math.min(innerWidth - 360, r.left)) + "px"; if(r.top > innerHeight / 2){ pane.style.top = "auto"; pane.style.bottom = innerHeight - r.top + 10 + "px"; } else { pane.style.bottom = "auto"; pane.style.top = r.bottom + 10 + "px"; } songs(); pane.querySelector(".l .on")?.scrollIntoView({ block: "center" }); } pane.classList.toggle("on", on); play(on ? "open" : "close"); }; pill.querySelector(".o").dataset.snd = "";
  document.addEventListener("mousedown", e => { if(!pane.contains(e.target) && !pill.contains(e.target)) pane.classList.remove("on"); }); pane.querySelector(".l").onclick = e => { const b = e.target.closest("button"); if(b) pick(+b.dataset.i); };
  addEventListener("keydown", e => { if(e.key === "Escape" && pane.classList.contains("on")){ pane.classList.remove("on"); play("close"); } });
  pane.querySelector("[data-seek]").oninput = e => { if(M.el && M.el.duration) M.el.currentTime = e.target.value / 1000 * M.el.duration; }; bind(pane); ui();
}
function songs(){ pane.querySelector(".l").innerHTML = M.list.map((p, i) => `<button data-i="${i}" class="${i === M.ix ? "on" : ""}">${esc(p.title)}${p.artist ? ` <small>${esc(p.artist)}</small>` : ""}</button>`).join(""); }
function ui(){ const p = M.list[M.ix], on = M.playing || M.wait; if(!pill || !p) return; pill.classList.toggle("play", M.playing); pill.querySelector(".c").style.backgroundImage = pic(p); pill.querySelector(".t").textContent = p.title; pill.title = `${p.title}${p.artist ? " – " + p.artist : ""}`; pill.querySelector(".y").innerHTML = on ? I.pause : I.play; pane.querySelector(".k .p").innerHTML = on ? I.pause : I.play;
  pane.querySelector(".h").style.backgroundImage = pic(p); pane.querySelector(".h b").textContent = p.title; pane.querySelector(".h small").textContent = M.err ? "Song file not found" : M.held ? "Paused while you play" : p.artist || ""; pane.querySelectorAll(".l button").forEach((b, i) => b.classList.toggle("on", i === M.ix)); tick(); }
function tick(){ if(!pane) return; const s = pane.querySelector("[data-seek]"), t = pane.querySelectorAll(".sk span"), e = M.el; if(document.activeElement !== s || !s.matches(":active")) s.value = e && e.duration ? e.currentTime / e.duration * 1000 : 0; fill(s); t[0].textContent = mm(e ? e.currentTime : 0); t[1].textContent = mm(e ? e.duration : 0); }
document.addEventListener("osr-music", ui);
function bind(root){ root.querySelectorAll("[data-vol]").forEach(i => { i.addEventListener("input", () => setVol({ [i.dataset.vol]: i.value / 100 })); }); paint(); }
function paint(){ const v = V || DEF; document.querySelectorAll("[data-vol]").forEach(i => { const n = Math.round(v[i.dataset.vol] * 100); if(+i.value !== n) i.value = n; fill(i); const e = i.parentNode.querySelector("em"); if(e) e.textContent = n + "%"; }); if(vo){ vo.querySelector("b").textContent = Math.round(v.mu * 100); vo.querySelectorAll("circle")[1].style.strokeDashoffset = 264 * (1 - v.mu); } }

/* ---- music volume dial like in osu!: mouse wheel on the start screen, Alt + wheel everywhere */
let vo = null, vt = 0;
function dial(d){
  if(!vo){ vo = document.createElement("div"); vo.id = "vo"; vo.innerHTML = `<div class="on"><svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="42"/><circle cx="46" cy="46" r="42"/></svg><b></b><small>Music</small></div>`; document.body.append(vo); void vo.offsetWidth; }
  const stay = () => { clearTimeout(vt); vt = setTimeout(() => vo.matches(":hover") ? stay() : vo.classList.remove("on"), 1700); };
  if(vo.classList.contains("on")) setVol({ mu: Math.round(clamp((V || DEF).mu + d * .05) * 100) / 100 }); else paint();       // the first notch only shows the dial, as in osu!
  vo.classList.add("on"); stay(); play("slide", .85 + .5 * (V || DEF).mu);
}
addEventListener("wheel", e => { const ln = window.LN && LN.open(); if(e.ctrlKey || !(e.altKey || ln || (vo && vo.classList.contains("on") && vo.contains(e.target)))) return; e.preventDefault(); e.stopPropagation(); dial(e.deltaY < 0 || e.deltaX < 0 ? 1 : -1); }, { passive: false, capture: true });
addEventListener("keydown", e => { if(e.altKey && !e.ctrlKey && (e.key === "ArrowUp" || e.key === "ArrowDown")){ e.preventDefault(); e.stopPropagation(); dial(e.key === "ArrowUp" ? 1 : -1); } }, true);

/* ---- start */
function ready(cfg, P){ init(cfg); setList(P); player(); warm(); if(V.auto && M.list.length && !M.playing){ const f = () => { removeEventListener("pointerdown", f, true); removeEventListener("keydown", f, true); if(!M.playing && !M.held && !M.wait) start(); }; const c = ctx(); if(c.state === "running") start(); else { addEventListener("pointerdown", f, true); addEventListener("keydown", f, true); c.resume().then(() => c.state === "running" && f()).catch(() => {}); } } }
window.SND = { play, ready, bind, rows, setVol, setList, warm, get vol(){ return { ...DEF, ...V }; }, music: Object.assign(M, { toggle, go, pick }), I };
})();
