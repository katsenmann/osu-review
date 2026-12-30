"use strict";
/* Windows program window without its own title bar (window.py, class Frame): buttons, moving and the top edge. */
(() => {
if(new URLSearchParams(location.search).get("shell") !== "1") return;
const css = `
#wf{position:fixed;right:0;top:0;z-index:95;display:flex}#wf button{width:46px;height:32px;border:0;border-radius:0;background:none;color:var(--ink);display:grid;place-items:center;transition:background .15s;padding:0}#wf button:hover{background:#ffffff24}#wf button:last-child:hover{background:#e5484d;color:#fff}#wf svg{width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:1.1;filter:drop-shadow(0 0 3px #000a)}
body.wf.nx #nxT .nr{margin-right:122px}body.wf #ln .ln-c{top:46px}
/* classic: the page runs up to the top edge too; once it is scrolled the buttons get a backing */
body.wf:not(.nx) .main{scrollbar-gutter:stable}body.wf:not(.nx) .h2>.h2-top{padding-top:18px}
#wf::before{content:"";position:absolute;inset:0 0 0 -8px;border-radius:0 0 0 14px;background:color-mix(in srgb,var(--panel-solid,#1b1b21) 82%,transparent);backdrop-filter:blur(12px);opacity:0;transition:opacity .2s;z-index:-1}body.wf-s:not(.nx) #wf::before{opacity:1}
body.wf .theater:not(:fullscreen) .th-head{padding-right:142px}`;
const S = document.createElement("style"); S.textContent = css; document.head.append(S);
const call = w => window.pywebview && pywebview.api && pywebview.api.win ? pywebview.api.win(w) : Promise.resolve(null);
let box = null, last = 0, lx = 0, ly = 0;
const icon = () => { if(!box) return; const m = outerWidth >= screen.availWidth - 1 && outerHeight >= screen.availHeight - 1; box.children[1].innerHTML = m ? '<svg viewBox="0 0 11 11"><path d="M2.5 2.500V.6h8v8H8.500"/><rect x=".6" y="2.500" width="7.900" height="7.900" rx="1"/></svg>' : '<svg viewBox="0 0 11 11"><rect x=".6" y=".6" width="9.800" height="9.800" rx="1.200"/></svg>'; };
function show(on){
  document.body.classList.toggle("wf", on); try{ localStorage.setItem("osr_frame", on ? "1" : ""); }catch(_){}
  if(!on){ if(box) box.remove(); box = null; return; } if(box) return;
  box = document.createElement("div"); box.id = "wf"; box.innerHTML = '<button aria-label="Minimize"><svg viewBox="0 0 11 11"><path d="M.5 5.500h10"/></svg></button><button aria-label="Maximize"></button><button aria-label="Close"><svg viewBox="0 0 11 11"><path d="M.8.8l9.400 9.400M10.200.8.8 10.200"/></svg></button>';
  ["min", "max", "close"].forEach((k, i) => box.children[i].onclick = () => { call(k); box.children[i].blur(); }); document.body.append(box); icon();
}
/* the free part of the top bar moves the window, a double click maximizes it */
const FREE = "button,input,select,textarea,a,label,kbd,canvas,[role=button],.np,.h2-search,.h2-pill,#nxM,.mpp,.mpv,#vo,#modal .sdlg,.themer,.cmdk .box,.dlg,.pfc";
document.addEventListener("mousedown", e => {
  if(!box || e.button || document.fullscreenElement) return; const bar = document.body.classList.contains("nx") && !document.body.classList.contains("theater-on") ? 88 : 34;
  if(e.clientY > bar || (e.target.closest && e.target.closest(FREE))) return;
  if(e.clientY < 5){ e.preventDefault(); return call("top"); }
  const t = Date.now(); if(t - last < 420 && Math.abs(e.clientX - lx) < 5 && Math.abs(e.clientY - ly) < 5){ last = 0; e.preventDefault(); return call("max"); }
  last = t; lx = e.clientX; ly = e.clientY; e.preventDefault(); call("move");
}, true);
addEventListener("resize", icon);
document.addEventListener("scroll", e => { const m = e.target; if(m.classList && m.classList.contains("main")) document.body.classList.toggle("wf-s", m.scrollTop > 6); }, true);
let was = false; try{ was = localStorage.getItem("osr_frame") === "1"; }catch(_){} if(was) show(true);
const ask = (n = 0) => call("state").then(s => { if(s && s.frame) show(true); else if(n < 6) setTimeout(() => ask(n + 1), 500); else show(false); }).catch(() => show(false));
if(window.pywebview && pywebview.api && pywebview.api.win) ask(); else { addEventListener("pywebviewready", () => ask()); setTimeout(() => { if(!(window.pywebview && pywebview.api && pywebview.api.win)) show(false); }, 6000); }
})();
