"use strict";
/* The mouse pointer of an osu! skin inside the client. A real system cursor (no lag), drawn once from cursor.png + cursormiddle.png.
   src: "win" = normal Windows pointer, "studio" = the skin picked in the Studio, "skin:<name>" = one certain skin */
(() => {
const DEF = { src: "win", size: 1 }, MAX = 128; let C = null, last = "", run = 0; const st = document.createElement("style"); document.head.append(st);
try{ C = JSON.parse(localStorage.getItem("osr_cur") || "null"); last = localStorage.getItem("osr_cur_css") || ""; }catch(_){}
const set = css => { last = css; st.textContent = css; try{ css ? localStorage.setItem("osr_cur_css", css) : localStorage.removeItem("osr_cur_css"); }catch(_){} };
if(C && C.src !== "win") st.textContent = last;                     // right away on the start screen, refreshed below
const name = () => { const s = (C || DEF).src; return s === "studio" ? (typeof SKIN !== "undefined" && SKIN.name) || (CFG && CFG.skin) || "" : s.startsWith("skin:") ? s.slice(5) : ""; };
async function pic(skin, el){
  const r = await fetch(`/api/skin/${encodeURIComponent(skin)}/el/${el}`); if(r.status !== 200) return null;
  try{ const im = await createImageBitmap(await r.blob()); return im.width > 1 && im.height > 1 ? { im, k: +(r.headers.get("X-Skin-Scale") || 1) } : null; }catch(_){ return null; }
}
/* px = CSS size of one skin pixel. Cuts the empty border off and keeps the hot spot. Browsers allow 128 px at most:
   a glow that reaches further fades out softly (never cut off square), a cursor that is really bigger is scaled down. */
let capped = false;
function draw(parts, centre, px){
  const dpr = Math.max(1, Math.min(3, devicePixelRatio || 1)), lim = Math.floor(MAX * dpr), big = Math.max(...parts.map(p => Math.max(p.im.width, p.im.height) / p.k)), S = Math.min(1600, Math.ceil(big * px * dpr) + 4), o = centre ? S / 2 : 0;
  const paint = k => { const c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; for(const p of parts){ const w = p.im.width / p.k * px * dpr * k, h = p.im.height / p.k * px * dpr * k; g.drawImage(p.im, centre ? o - w / 2 : 0, centre ? o - h / 2 : 0, w, h); } return c; };
  const reach = (c, min) => { const d = c.getContext("2d").getImageData(0, 0, S, S).data; let l = 0, t = 0, r = 0, b = 0, n = 0; for(let y = 0; y < S; y++) for(let x = 0; x < S; x++) if(d[(y * S + x) * 4 + 3] > min){ n++; l = Math.max(l, o - x); r = Math.max(r, x + 1 - o); t = Math.max(t, o - y); b = Math.max(b, y + 1 - o); } return { l: Math.ceil(l), t: Math.ceil(t), r: Math.ceil(r), b: Math.ceil(b), n }; };
  let c = paint(1), a = reach(c, 1), fade = false; const core = reach(c, 60); if(core.n < 12 && reach(c, 20).n < 12) return null; capped = false;
  if(a.l + a.r > lim || a.t + a.b > lim){
    const all = Math.min(lim / (a.l + a.r), lim / (a.t + a.b)) * .98, mid = centre ? Math.min(1, .62 * lim / 2 / Math.max(core.l, core.r, core.t, core.b, 1)) : 0, k = Math.max(all, mid); fade = mid > all; capped = k < .97;
    c = paint(k); a = reach(c, 1); if(fade){ const h = Math.floor(lim / 2); a = { l: Math.min(a.l, h), r: Math.min(a.r, h), t: Math.min(a.t, h), b: Math.min(a.b, h) }; }
  }
  const x0 = Math.max(0, Math.floor(o - a.l)), y0 = Math.max(0, Math.floor(o - a.t)), w = Math.min(lim, Math.ceil(a.l + a.r)), h = Math.min(lim, Math.ceil(a.t + a.b)), t = document.createElement("canvas"); t.width = w; t.height = h; const g = t.getContext("2d"); g.drawImage(c, -x0, -y0);
  if(fade){ const m = g.createRadialGradient(o - x0, o - y0, 0, o - x0, o - y0, lim / 2); for(let i = 0; i <= 10; i++){ const q = i / 10; m.addColorStop(.6 + .4 * q, `rgba(0,0,0,${1 - q * q * (3 - 2 * q)})`); } g.globalCompositeOperation = "destination-in"; g.fillStyle = m; g.fillRect(0, 0, w, h); }
  return `image-set(url(${t.toDataURL()}) ${dpr}x) ${Math.min(w / dpr - 1, Math.round((o - x0) / dpr))} ${Math.min(h / dpr - 1, Math.round((o - y0) / dpr))},auto`;
}
/* Browsers swap a big cursor for the arrow as soon as it would stick out of the window, so close to the edge the picture is drawn by the page. */
let E = null, box = null;
function shape(css){
  const m = css && css.match(/url\((data:[^)]*)\) ([\d.]+)x\) (\d+) (\d+)/); if(E) E.style.display = "none"; document.documentElement.classList.remove("skc-e"); box = null; if(!m) return;
  if(!E){ E = new Image(); E.alt = ""; E.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;display:none;max-width:none;will-change:transform"; document.documentElement.append(E); }
  E.onload = () => { box = { x: +m[3], y: +m[4], w: E.naturalWidth / m[2], h: E.naturalHeight / m[2] }; E.style.width = box.w + "px"; }; E.src = m[1];
}
const edge = e => { if(!box || e.pointerType === "touch") return; const x = e.clientX, y = e.clientY, on = e.type !== "pointerout" && Math.max(box.w, box.h) > 32 && (x < box.x + 2 || y < box.y + 2 || x + box.w - box.x > innerWidth - 2 || y + box.h - box.y > innerHeight - 2);
  if(on) E.style.transform = `translate(${x - box.x}px,${y - box.y}px)`; const d = on ? "block" : "none"; if(E.style.display !== d){ E.style.display = d; document.documentElement.classList.toggle("skc-e", on); } };
addEventListener("pointermove", edge, { passive: true, capture: true }); addEventListener("pointerout", e => { if(!e.relatedTarget) edge(e); }, true);
async function apply(){
  const my = ++run, s = name(); if(!s){ shape(""); set(""); return ""; }
  let ini = {}, a = null, m = null; try{ [ini, a, m] = await Promise.all([api(`/api/skin/${encodeURIComponent(s)}/ini`), pic(s, "cursor"), pic(s, "cursormiddle")]); }catch(_){} if(my !== run) return;
  const parts = [a, m].filter(Boolean), px = Math.max(.6, innerHeight / 768) * (C || DEF).size, mid = ini.cursor_centre !== false, up = parts.length && draw(parts, mid, px), cap = capped, dn = up && draw(parts, mid, px * (ini.cursor_expand !== false ? 1.18 : 1));
  shape(up);
  if(!up){ set(""); return "This skin has no cursor picture"; }
  set(`html body,html body *{cursor:${up}!important}html body:active,html body *:active{cursor:${dn}!important}html.skc-e body,html.skc-e body *,html.skc-e body *:active{cursor:none!important}`); return cap ? "This is as big as the cursor of this skin can get" : "";
}
let tm = 0; const save = o => { C = { ...DEF, ...C, ...o }; try{ localStorage.setItem("osr_cur", JSON.stringify(C)); }catch(_){} clearTimeout(tm); tm = setTimeout(() => api("/api/settings", { method: "POST", body: JSON.stringify({ ui_cursor: C }) }).catch(() => {}), 400); return apply(); };
function ready(cfg){
  const u = cfg.ui_cursor; if(u && u.src) C = { ...DEF, ...u }; else if(!C) C = { ...DEF }; apply();
  const ls = loadSkin; loadSkin = async n => { const r = ls(n); if(C.src === "studio") apply(); return r; };            // a new skin in the Studio changes the pointer too
  let h = innerHeight, d = devicePixelRatio, rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if(Math.abs(innerHeight - h) > 60 || devicePixelRatio !== d){ h = innerHeight; d = devicePixelRatio; apply(); } }, 400); });
}
window.CUR = { ready, save, get cfg(){ return { ...DEF, ...C }; } };
})();
