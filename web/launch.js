"use strict";
/* Start screen: the logo with a ring that follows the music, a small menu that opens out of it. Same for every interface. */
(() => {
const css = `
#ln{position:fixed;inset:0;z-index:62;overflow:hidden;color:var(--ink);user-select:none;transition:opacity .5s .3s;background:#0d0914}
#ln button{color:inherit;font:inherit;cursor:pointer}
#ln .ln-bg{position:absolute;inset:-60px;background:center/cover;filter:blur(var(--blur,24px)) saturate(1.25) brightness(.6);opacity:0;transition:opacity .9s}#ln .ln-bg.on{opacity:1}
#ln .ln-sh{position:absolute;inset:0;background:linear-gradient(180deg,#0a071466,transparent 26%,transparent 66%,#0a0714a6)}
#ln canvas.ln-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#ln .ln-g{background:color-mix(in srgb,var(--panel-solid,#1b1b21) 56%,transparent);border:1px solid var(--edge,#ffffff1f);backdrop-filter:blur(18px) saturate(1.2);box-shadow:inset 0 1px 0 #ffffff12,0 24px 50px -30px #000}
#ln .si{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
#ln .ln-c{position:absolute;top:26px;height:76px;border-radius:20px;display:flex;align-items:center;gap:14px;padding:0 20px;transition:opacity .4s,transform .7s var(--ease)}
#ln .ln-me{left:28px;padding-right:30px}#ln .ln-mu{right:28px}
#ln .ln-c b{display:block;font-size:16.5px;line-height:1.25}#ln .ln-c small{color:var(--ink2);font-size:13px}#ln .ln-c small i{font-style:normal;color:#ffffff38;margin:0 7px}
#ln .ln-av{display:grid;place-items:center;font-weight:700;font-size:20px;width:48px;height:48px;border-radius:50%;background:color-mix(in srgb,var(--accent) 30%,#1b1b21);border:1.5px solid var(--accent-l)}
#ln .ln-dt{width:10px;height:10px;border-radius:50%;background:#8b8794;flex:none}#ln .ln-dt.on{background:#4ade80;box-shadow:0 0 10px #4ade80}
#ln .ln-cv{width:52px;height:52px;border-radius:12px;background:#ffffff14 center/cover}
#ln .ln-tx{width:176px}#ln .ln-tx b,#ln .ln-tx small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
#ln .ln-mu svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#ln .ln-mu button{background:none;border:0;padding:6px;display:grid;place-items:center;border-radius:50%}#ln .ln-mu button:hover{background:#ffffff1a}#ln .ln-mu .pp{color:var(--on,#fff);width:42px;height:42px;background:linear-gradient(135deg,var(--accent),var(--accent-l));box-shadow:0 6px 20px -5px var(--accent)}#ln .ln-mu .pp:hover{background:linear-gradient(135deg,var(--accent),var(--accent-l));filter:brightness(1.1)}
#ln .ln-o{position:absolute;left:50%;top:43%;width:0;height:0;z-index:4;transition:left .75s var(--ease),top .75s var(--ease),transform .75s var(--ease);animation:lnPop .8s var(--ease) backwards}@keyframes lnPop{from{transform:scale(.55);opacity:0}}
#ln .ln-o canvas{position:absolute;left:-340px;top:-340px;width:680px;height:680px;pointer-events:none}
#ln .ln-o button{position:absolute;left:-206px;top:-206px;width:412px;height:412px;border-radius:50%;background:none;border:0;padding:0;outline-offset:14px}
#ln .ln-h{position:absolute;left:0;right:0;top:calc(43% + 296px);text-align:center;font-size:18px;text-shadow:0 2px 12px #000a;transition:opacity .3s,transform .5s var(--ease)}#ln .ln-h div{font-size:34px;font-weight:700;letter-spacing:-.02em;margin-bottom:6px}#ln .ln-h div span{color:var(--accent-l)}
#ln kbd{font:600 14px var(--font);border:1px solid #ffffff70;border-radius:9px;padding:3px 12px;margin-left:6px;background:#ffffff14;color:#fff}
#ln .ln-m{position:absolute;left:calc(50% - 300px);top:46.5%;transform:translateY(-50%);z-index:3;display:grid;gap:13px;pointer-events:none}
#ln .ln-m button{height:76px;border-radius:0 40px 40px 0;padding:0 32px 0 calc(var(--in) + 40px);display:flex;align-items:center;gap:22px;font-size:22px;font-weight:700;text-align:left;width:var(--w);opacity:0;transform:translateX(-190px);transition:transform .6s var(--ease),opacity .3s,background .2s,border-color .2s,width .3s var(--ease)}
#ln .ln-m button:disabled{color:var(--ink3)}#ln .ln-m .si{width:29px;height:29px}#ln .ln-m .ar{margin-left:auto;width:24px;height:24px;opacity:0;transform:translateX(-10px);transition:.25s var(--ease)}
#ln .ln-m button.on{background:linear-gradient(100deg,var(--accent-d),var(--accent) 60%,color-mix(in srgb,var(--accent) 60%,var(--accent-l)));border-color:var(--accent-l);color:var(--on,#fff);width:calc(var(--w) + 34px)}#ln .ln-m button.on .ar{opacity:1;transform:none}
#ln.menu .ln-m{pointer-events:auto}#ln.menu .ln-m button{opacity:1;transform:none}${[0, 1, 2, 3].map(i => `#ln.menu .ln-m button:nth-child(${i + 1}){transition-delay:${.1 + i * .06}s,${.1 + i * .06}s,0s,0s,0s}`).join("")}
#ln.menu .ln-o{left:calc(50% - 320px);top:46.5%}#ln.menu .ln-h{opacity:0;transform:translateY(14px)}
#ln .ln-b{position:absolute;left:50%;bottom:32px;transform:translateX(-50%);height:54px;border-radius:28px;padding:0 30px;display:flex;align-items:center;gap:18px;font-size:16px;white-space:nowrap;transition:opacity .3s,transform .6s var(--ease)}#ln .ln-b .si{color:var(--accent)}#ln .ln-b i{width:5px;height:5px;border-radius:50%;background:#ffffff70}
#ln .ln-x,#ln .ln-s{position:absolute;bottom:42px;display:flex;align-items:center;gap:11px;font-size:16px;text-shadow:0 1px 8px #000a;transition:opacity .3s;background:none;border:0;padding:4px 8px}#ln .ln-x{left:34px;border-radius:12px}#ln .ln-x:hover{background:#ffffff1a}#ln .ln-s{right:34px}
#ln.back{animation:lnIn .35s var(--ease) backwards}
#ln .ln-in{animation:lnIn .7s var(--ease) backwards}@keyframes lnIn{from{opacity:0}}
#ln.go{opacity:0;pointer-events:none}#ln.go .ln-c{opacity:0;transform:translateY(-30px)}#ln.go .ln-b{opacity:0;transform:translate(-50%,30px)}#ln.go .ln-h,#ln.go .ln-x,#ln.go .ln-s{opacity:0}#ln.go .ln-m button{opacity:0;transform:translateX(-120px);transition-delay:0s!important;transition-duration:.3s}#ln.quick{transition:opacity .2s}
@media (max-width:1180px){#ln .ln-m{left:calc(50% - 270px)}#ln.menu .ln-o{left:calc(50% - 290px)}}
@media (prefers-reduced-motion:reduce){#ln,#ln *{transition-duration:.01s!important;transition-delay:0s!important;animation:none!important}}`;
const TAU = Math.PI * 2, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let el = null, col = {}, z = 1, raf = 0, t0 = 0, tGo = null, shown = null, status = null; const M = SND.music;
const q = s => el.querySelector(s), V = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const svg = (d, c = "") => `<svg class="si ${c}" viewBox="0 0 24 24">${d}</svg>`;
const I = { ...SND.I, arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', "ar") };
const ctx = (c, w, h) => { const d = Math.max(1, devicePixelRatio || 1) * z; if(c._d !== d + "x" + w + "x" + h){ c._d = d + "x" + w + "x" + h; c.width = Math.round(w * d); c.height = Math.round(h * d); } const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return g; };
const colors = () => { col = { a: V("--accent") || "#ff66ab", l: V("--accent-l") || "#ffb3d4", d: V("--accent-d") || "#c2417c", on: V("--on") || "#fff" }; };

/* 0..1 for one direction of the ring: the running song, or a calm breath when nothing plays */
function level(i, n, t){
  if(M.playing && M.an){ const k = i < n / 2 ? i : n - i; const v = (M.buf[2 + Math.floor((k / (n / 2)) ** 1.35 * 150)] || 0) / 255; return Math.min(1, 1.25 * v ** 2.6); }
  return .1 + .07 * Math.sin(t * 1.1 + i * .19) * Math.sin(t * .6 - i * .07);
}
function orb(t){
  const g = ctx(q(".ln-o canvas"), 680, 680), R = 206, N = 128, f = tGo == null ? 1 : Math.max(0, 1 - (t - tGo) / .4);
  if(M.playing && M.an) M.an.getByteFrequencyData(M.buf);
  let bass = 0; if(M.playing && M.an){ for(let i = 1; i < 7; i++) bass += M.buf[i]; bass = (bass / 6 / 255) ** 2; } else bass = .12 + .1 * Math.sin(t * 1.1);
  g.save(); g.translate(340, 340);
  let r = g.createRadialGradient(0, 0, R * .85, 0, 0, R * 1.6); r.addColorStop(0, `color-mix(in srgb,${col.a} ${Math.round(38 + bass * 30 * f)}%,transparent)`); r.addColorStop(1, "transparent"); g.fillStyle = r; g.beginPath(); g.arc(0, 0, R * 1.6, 0, TAU); g.fill();
  if(f > 0){
    g.lineCap = "round"; g.lineWidth = 3.4;
    for(let i = 0; i < N; i++){ const a = i / N * TAU - Math.PI / 2, l = 4 + Math.max(0, level(i, N, t)) * 62; g.strokeStyle = `color-mix(in srgb,${col.l} ${Math.round(28 + l)}%,${col.a})`; g.globalAlpha = Math.min(1, .35 + l / 80) * f; g.beginPath(); g.moveTo(Math.cos(a) * 230, Math.sin(a) * 230); g.lineTo(Math.cos(a) * (230 + l), Math.sin(a) * (230 + l)); g.stroke(); }
    g.lineWidth = 1.4; g.strokeStyle = col.l; [[306, .4, 1.5, .14], [306, 3.5, 1.5, .14], [322, 1.6, 2.2, -.1]].forEach(([rr, o, e, v]) => { g.globalAlpha = .42 * f; g.beginPath(); g.arc(0, 0, rr + bass * 6, o + t * v, o + e + t * v); g.stroke(); });
  }
  g.globalAlpha = 1; const s = 1 + bass * .035 * f; g.scale(s, s);
  r = g.createRadialGradient(-R * .3, -R * .4, 0, -R * .06, -R * .08, R * 1.16); r.addColorStop(0, col.l); r.addColorStop(.52, col.a); r.addColorStop(1, col.d);
  g.shadowColor = `color-mix(in srgb,${col.a} 60%,transparent)`; g.shadowBlur = 40; g.fillStyle = r; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.shadowBlur = 0;
  r = g.createLinearGradient(0, -R, 0, R); r.addColorStop(0, "#ffffffb0"); r.addColorStop(.45, "#ffffff18"); r.addColorStop(1, "#ffffff40"); g.strokeStyle = r; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R - 1.5, 0, TAU); g.stroke();
  const u = R / 21; g.shadowColor = col.on === "#fff" ? "#0005" : "transparent"; g.shadowBlur = 22; g.shadowOffsetY = col.on === "#fff" ? 7 : 0; g.fillStyle = col.on; g.beginPath(); g.roundRect(-2.6 * u, -13 * u, 5.2 * u, 17 * u, 2.6 * u); g.fill(); g.beginPath(); g.arc(0, 10.4 * u, 3.1 * u, 0, TAU); g.fill(); g.restore();
}
const DOTS = Array.from({ length: 26 }, (_, i) => { const r = n => { const x = Math.sin(i * 91.7 + n * 37.1) * 43758.5; return x - Math.floor(x); }; return { x: r(1), y: r(2), s: .8 + r(3) * 2, v: .012 + r(4) * .02, w: r(5) * TAU }; });
function dots(t){ const W = innerWidth / z, H = innerHeight / z, g = ctx(q(".ln-fx"), W, H); g.fillStyle = col.l; DOTS.forEach(p => { g.globalAlpha = .16 + .28 * (.5 + .5 * Math.sin(t * 1.3 + p.w)); g.beginPath(); g.arc((p.x + Math.sin(t * .3 + p.w) * .01) * W, (((p.y - t * p.v) % 1 + 1) % 1) * H, p.s, 0, TAU); g.fill(); }); }
function frame(){ if(!el) return; const t = (performance.now() - t0) / 1000; if(!document.hidden){ if(!(frame.n = (frame.n || 0) + 1 & 63)) colors(); orb(t); dots(t); } if(!still || tGo != null || M.playing) raf = requestAnimationFrame(frame); }
function fit(){ if(!el) return; z = Math.max(.62, Math.min(1, innerWidth / 1360, innerHeight / 860)); el.style.zoom = z; }

/* the card and the background follow the music player (sound.js) */
function song(){
  if(!el || !el.dataset.ready || !q(".ln-mu")) return; const p = M.list[M.ix]; if(!p) return; q(".ln-mu .pp").innerHTML = M.playing || M.wait ? I.pause : I.play; q(".ln-tx small").textContent = M.err ? "Song file not found" : p.artist || ""; if(still) frame();
  if(shown === p.id) return; const first = shown == null; shown = p.id; q(".ln-tx b").textContent = p.title; q(".ln-cv").style.backgroundImage = p.has_bg ? `url('/api/bg/${p.id}')` : "";
  if((typeof TH !== "undefined" && TH.bgsrc === "custom" && _bgCustom) || !p.has_bg) return; const b = q(".ln-bg"), n = b.cloneNode(), im = new Image();
  im.onload = () => { if(!el || shown !== p.id) return; n.classList.remove("on"); n.style.backgroundImage = `url('/api/bg/${p.id}')`; el.querySelectorAll(".ln-bg").forEach(x => setTimeout(() => x.remove(), 900)); q(".ln-sh").before(n); void n.offsetWidth; n.classList.add("on"); }; im.src = `/api/bg/${p.id}`;
}
document.addEventListener("osr-music", song);

function close(target, quick){
  if(!el || tGo != null) return; const e = el; tGo = (performance.now() - t0) / 1000; removeEventListener("keydown", keys, true); removeEventListener("resize", fit); if(still) frame();
  if(target) target();
  const to = [...document.querySelectorAll("#nxT .nb i,#brand .logo")].find(x => x.offsetWidth), r = to && to.getBoundingClientRect(), o = q(".ln-o");
  if(r && !quick && !still){ o.style.left = (r.left + r.width / 2) / z + "px"; o.style.top = (r.top + r.height / 2) / z + "px"; o.style.transform = `scale(${r.width / 412 / z})`; }
  e.classList.add("go"); if(quick) e.classList.add("quick"); setTimeout(() => { cancelAnimationFrame(raf); e.remove(); el = null; tGo = null; shown = null; }, quick ? 250 : 850);
}
const menu = on => { if(el.classList.contains("menu") !== on) SND.play(on ? "start" : "back"); el.classList.toggle("menu", on); }, pick = () => [...el.querySelectorAll(".ln-m button:not(:disabled)")];
const hot = b => { el.querySelectorAll(".ln-m .on").forEach(x => x.classList.remove("on")); if(b) b.classList.add("on"); };
const GO = { home: () => close(() => showView("home")), scores: () => close(() => shQuick("latest")), studio: () => close(() => showView("studio")), gear: () => close(() => { showView("home"); setTimeout(() => $("#btnSettings").click(), still ? 0 : 420); }) };
function keys(e){
  if(/INPUT|TEXTAREA/.test(e.target.tagName || "")) return; if(e.ctrlKey || e.metaKey || e.altKey || !el || !el.dataset.ready) return; const L = pick(), i = L.findIndex(b => b.classList.contains("on")), m = el.classList.contains("menu"); let hit = true;
  if(e.key === "Enter" || e.key === " "){ if(!m) menu(true); else if(L[i]){ SND.play("click"); L[i].click(); } }
  else if(m && (e.key === "ArrowDown" || e.key === "ArrowUp")) { hot(L[(i + (e.key === "ArrowDown" ? 1 : -1) + L.length) % L.length]); SND.play("hover"); }
  else if(e.key === "Escape"){ if(m) menu(false); } else hit = e.key.length === 1;
  if(hit){ e.preventDefault(); e.stopPropagation(); }
}
/* decided before anything is drawn: not after a reload, not when the window opens for a new score */
const on = (() => { try{ const st = JSON.parse(sessionStorage.getItem("osr_state") || "null"); if(st && Date.now() - (st.ts || 0) < 20000) return false; if(sessionStorage.getItem("osr_started")) return false; return localStorage.getItem("osr_start") !== "off" && !location.hash.startsWith("#new="); }catch(_){ return false; } })();
try{ sessionStorage.setItem("osr_started", "1"); }catch(_){}
const st = document.createElement("style"); st.textContent = css; document.head.append(st);
function show(from){
  if(el) return; el = document.createElement("div"); el.id = "ln"; tGo = null; shown = null;
  el.innerHTML = `<div class="ln-bg"></div><div class="ln-sh"></div><canvas class="ln-fx"></canvas><div class="ln-m"></div><div class="ln-o"><canvas></canvas><button aria-label="Open menu" data-snd=""></button></div><div class="ln-h"><div>osu!<span>review</span></div><p style="margin:0;visibility:hidden">Click the logo or press <kbd>Enter</kbd></p></div>`;
  document.body.append(el); fit(); addEventListener("resize", fit); addEventListener("keydown", keys, true); colors(); t0 = performance.now();
  if(from && !still){ const r = from.getBoundingClientRect(), o = q(".ln-o"); el.classList.add("back"); o.style.cssText = `animation:none;transition:none;left:${(r.left + r.width / 2) / z}px;top:${(r.top + r.height / 2) / z}px;transform:scale(${r.width / 412 / z})`; void o.offsetWidth; o.style.transition = ""; requestAnimationFrame(() => { o.style.left = o.style.top = o.style.transform = ""; }); }
  frame();
}
if(on) show();
/* back to the start screen from Home, like leaving song select in osu! */
function back(){ if(el || VIEW !== "home") return; SND.play("back"); show([...document.querySelectorAll("#nxT .nb i,#brand .logo")].find(x => x.offsetWidth)); ready(status); }
/* Esc = one step back everywhere, like in osu!: open panel → tab → Home → start screen. Decided before any other handler closes something with the same key. */
let step = null; const $o = s => document.querySelector(s);
function escStep(e){
  if(el || e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.fullscreenElement || $o("#modal.open,#cmdk.open,.mpv.on,.theater") || [...document.querySelectorAll("#themer.open")].some(x => !x.closest("#modal"))) return null;      // these close themselves
  const t = e.target; if(t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName) || (t.tagName === "INPUT" && !/^(range|checkbox|radio|button|color)$/.test(t.type))) return $o("#rmodal.open") ? shut : () => t.blur();
  if($o("#rmodal.open")) return shut;
  const m = $o("#nxM.open,#bgMenu.open"); if(m) return () => { m.classList.remove("open"); SND.play("close"); };
  if(typeof HL_EDIT !== "undefined" && HL_EDIT) return () => { SND.play("back"); $o("#hlOk")?.click(); };
  return VIEW === "home" ? back : () => { SND.play("back"); showView("home"); };
}
const shut = () => { SND.play("close"); const b = $o("#rmodal #dpX,#rmodal #rX,#rmodal #hOk"); b && b.click(); $o("#rmodal").classList.remove("open"); };
addEventListener("keydown", e => { step = e.key === "Escape" ? escStep(e) : null; }, true);
document.addEventListener("keydown", e => { if(e.key === "Escape" && step && !e.defaultPrevented){ e.preventDefault(); const f = step; step = null; f(); } });
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#nxT .nb,#brand .logo,#brand h1"); if(b && VIEW === "home" && !el){ e.preventDefault(); e.stopPropagation(); back(); } }, true);
async function ready(s0){
  status = s0 || status; if(!el) return false; colors();
  const P = APL(), last = P[0], me = homeMe(), pm = await api("/api/profile/mini").catch(() => null), nw = pm && pm.known && pm.now || {}, nf = x => Math.round(x).toLocaleString("en-US"); if(!el) return false;
  const c = status && status.cfg || {}, ps = status && status.paths || {}, live = (ps.stable && c.watch_stable) || (ps.lazer && c.watch_lazer);
  q(".ln-m").innerHTML = [["home", "Dashboard", 684, 226], ["scores", "Review latest", 648, 234], ["studio", "Studio", 612, 234], ["gear", "Settings", 584, 226]].map(([k, l, w, n]) => `<button class="ln-g ${k === "home" ? "on" : ""}" data-k="${k}" ${k === "scores" && !last ? "disabled" : ""} style="--w:${w}px;--in:${n}px">${shI(k)}${l}${I.arrow}</button>`).join("");
  let h = `<button class="ln-x ln-in">${shI("power")}Exit</button><div class="ln-s ln-in"><span class="ln-dt ${live ? "on" : ""}"></span><span>${live ? "Watching osu!" : "osu! folder not found"}</span></div>`;
  if(me) h += `<div class="ln-c ln-g ln-me ln-in"><div class="ln-av">${esc(me[0].toUpperCase())}</div><div><b>${esc(pm && pm.known && pm.name || me)}</b><small>${nw.rank ? `#${nf(nw.rank)}<i>|</i>${nf(nw.pp || 0)} pp` : `${P.length} scores`}</small></div></div>`;
  if(last){
    const se = [last]; for(const p of P.slice(1)){ if(se[se.length - 1].added - p.added > 5400) break; se.push(p); }
    const best = Math.max(0, ...se.map(p => p.pp || 0)), today = new Date(last.added * 1000).toDateString() === new Date().toDateString();
    h += `<div class="ln-c ln-g ln-mu ln-in"><div class="ln-cv"></div><div class="ln-tx"><b></b><small></small></div><button data-a="-1" aria-label="Previous song">${I.prev}</button><button class="pp" data-a="0" aria-label="Play">${I.play}</button><button data-a="1" aria-label="Next song">${I.next}</button></div>
      <div class="ln-b ln-g ln-in">${shI("pulse")}<b>${today ? "Today" : "Last session"}</b><span>${se.length} play${se.length > 1 ? "s" : ""}</span><i></i><span>${(se.reduce((a, p) => a + p.acc, 0) / se.length).toFixed(2)}% avg acc</span>${best ? `<i></i><span>${Math.round(best)} pp best</span>` : ""}</div>`;
  }
  el.insertAdjacentHTML("beforeend", h); q(".ln-h p").style.visibility = ""; el.dataset.ready = "1";
  if(typeof TH !== "undefined" && TH.bgsrc === "custom" && _bgCustom){ q(".ln-bg").style.backgroundImage = `url('${_bgCustom}')`; q(".ln-bg").classList.add("on"); }
  song();
  q(".ln-o button").onclick = () => el.classList.contains("menu") ? GO.home() : menu(true); q(".ln-x").onclick = () => $("#btnQuit").click();
  el.querySelectorAll(".ln-m button").forEach(b => { b.onmousemove = e => { if((e.movementX || e.movementY) && !b.disabled && !b.classList.contains("on")) hot(b); }; b.onclick = () => GO[b.dataset.k](); });
  const mu = q(".ln-mu"); if(mu) mu.onclick = e => { const b = e.target.closest("button"); if(!b) return; const a = +b.dataset.a; a ? M.go(a) : M.toggle(); };
  return true;
}
window.LN = { on, ready, back, close: () => close(null, true), open: () => !!el && tGo == null };
})();
