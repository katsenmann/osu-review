"use strict";
/* Settings: a panel that slides in from the left with everything in one list. Changes are saved right away. */
(() => {
const css = `
#modal.modal{backdrop-filter:none!important;display:block;visibility:hidden;background:none;place-items:initial;transition:visibility 0s .45s;z-index:63}#modal.open{visibility:visible;transition:none}
#modal::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#08050fcc,#08050f59 60%,#08050f33);opacity:0;transition:opacity .35s}#modal.open::before{opacity:1}
#modal .sdlg,#modal.open .sdlg{position:absolute;left:0;top:0;bottom:0;width:min(660px,100vw);height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;border-right:1px solid var(--edge,var(--line));border-radius:0 30px 30px 0;display:grid;grid-template-columns:96px minmax(0,1fr);overflow:hidden;animation:none;
  background:color-mix(in srgb,var(--panel-solid) 90%,transparent);backdrop-filter:blur(26px) saturate(1.25);box-shadow:40px 0 90px -30px #000,inset 0 1px 0 #ffffff12;transform:translateX(calc(-100% - 60px));transition:transform .5s var(--ease)}
#modal.open .sdlg{transform:none}
#modal .snav{background:#0000003d;border-right:1px solid #ffffff12;padding:18px 9px;gap:5px;overflow:auto;scrollbar-width:none}
#modal .snav .sx0{width:44px;height:44px;margin:0 auto 14px;border-radius:50%;justify-content:center;padding:0;color:var(--ink2);flex:none}#modal .snav .sx0:hover{background:#ffffff17;color:var(--ink)}
#modal .snav button[data-sec]{flex-direction:column;justify-content:center;gap:6px;height:66px;flex:none;padding:0 2px;border-radius:17px;font-size:11.5px;text-align:center;color:var(--ink2);background:none;box-shadow:none;line-height:1.1}#modal .snav button[data-sec]:hover{background:#ffffff10;color:var(--ink)}
#modal .snav button[data-sec].on{background:linear-gradient(150deg,var(--accent-l),var(--accent) 50%,var(--accent-d));color:var(--on,#fff);font-weight:600;box-shadow:0 10px 26px -12px var(--accent),inset 0 0 0 1px #ffffff40}
#modal .snav .si{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#modal .snav em{position:absolute;right:15px;top:10px;margin:0;width:8px;height:8px}#modal .snav em.off,#modal .snav em.ok{display:none}
#modal .sbody{display:flex;flex-direction:column;min-width:0;min-height:0}
#modal .sd-h{padding:26px 30px 16px;flex:none}#modal .sd-h h2{margin:0;font-size:32px;font-weight:700;letter-spacing:-.4px;line-height:1.15}#modal .sd-h p{margin:3px 0 16px;color:var(--ink2);font-size:14px}
#modal .sd-q{display:flex;align-items:center;gap:11px;height:44px;border-radius:99px;padding:0 17px;background:#ffffff0d;border:1px solid #ffffff1a;color:var(--ink2);transition:border-color .2s}#modal .sd-q:focus-within{border-color:var(--accent)}#modal .sd-q .si{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}#modal .sd-q input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--ink);font:inherit;font-size:14px}
#modal .sd-l{flex:1;min-height:0;overflow:auto;padding:0 30px 40px;scrollbar-width:thin;scrollbar-color:#ffffff2e transparent;-webkit-mask-image:linear-gradient(180deg,transparent,#000 14px);mask-image:linear-gradient(180deg,transparent,#000 14px)}
#modal .ssec{display:block;flex:none;overflow:visible;padding:26px 0 24px;border-top:1px solid #ffffff14;animation:none}#modal .sd-l>.ssec:first-child{border-top:0;padding-top:10px}
#modal .ssec>.sh{margin:0 0 10px}#modal .ssec>.sh h3{margin:0;font-size:20px;font-weight:700;display:flex;align-items:center;gap:10px}#modal .ssec>.sh p{margin:3px 0 0;font-size:13px;color:var(--ink2);line-height:1.45}
#modal .srow,#modal .sbox{background:none;border:0;border-radius:0;box-shadow:none;margin:0;padding:12px 0;gap:16px}#modal .srow+.srow,#modal .srow+.sbox,#modal .sbox+.srow{border-top:1px solid #ffffff0d}
#modal .srow .sl b,#modal .sbox .sl b{font-size:14px;font-weight:600}#modal .srow .sl small,#modal .sbox .sl small{font-size:12.5px;color:var(--ink2);line-height:1.45}
#modal .srow select,#modal .srow input[type=text],#modal .srow.col input[type=text],#modal .s2 input{height:40px;border-radius:13px;background:#ffffff0d;border:1px solid #ffffff1a;padding:0 13px;color:var(--ink);box-sizing:border-box}#modal .srow select option{background:#1b1b21}#modal .srow input:focus,#modal .s2 input:focus{border-color:var(--accent);outline:0}#modal .srow input.num{width:78px;text-align:center}
#modal .btn{border-radius:99px;height:40px;padding:0 18px;background:#ffffff0f;border:1px solid #ffffff1f}#modal .btn:hover{background:#ffffff1c}
#modal .stiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}#modal .stile{display:grid;grid-template-columns:10px 1fr;gap:0 11px;align-items:center;padding:11px 14px;border-radius:15px;background:#ffffff0a;border:1px solid transparent}#modal .stile:hover{transform:none;border-color:#ffffff26}#modal .stile .d{grid-row:1/3;margin:0}#modal .stile b{color:var(--ink);font-size:13.5px}#modal .stile small{font-size:12px;color:var(--ink2)}
#modal .sinfo{display:flex;flex-direction:column;gap:0;margin-top:14px}#modal .sinfo>div{display:flex;align-items:baseline;gap:14px;background:none;border:0;border-radius:0;padding:7px 0;font-size:13px;grid-column:auto}#modal .sinfo span{width:92px;flex:none;color:var(--ink2);text-transform:none;letter-spacing:0;font-size:13px}#modal .sinfo b{font-size:13px;font-weight:600;min-width:0;overflow-wrap:anywhere}
#modal .sd-ui{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0 8px}#modal .sd-ui button{padding:0 0 13px;border-radius:18px;border:1.5px solid #ffffff1f;background:#ffffff08;color:var(--ink);text-align:left;overflow:hidden;transition:border-color .2s,transform .3s var(--ease)}#modal .sd-ui button:hover{transform:translateY(-2px);border-color:#ffffff45}#modal .sd-ui button.on{border-color:var(--accent);box-shadow:0 0 26px -10px var(--accent)}
#modal .sd-ui svg{display:block;width:100%;height:auto;background:linear-gradient(150deg,color-mix(in srgb,var(--accent) 26%,#15111d),#15111d)}#modal .sd-ui b{display:flex;align-items:center;gap:8px;margin:12px 15px 2px;font-size:15px}#modal .sd-ui b i{margin-left:auto;font:600 11px var(--font);padding:2px 9px;border-radius:99px;background:var(--accent);color:var(--on,#fff)}#modal .sd-ui small{display:block;margin:0 15px;font-size:12.5px;color:var(--ink2);line-height:1.4}
#modal .sd-vol{display:grid;gap:4px;margin:12px 0 8px}#modal .sd-vol label{display:grid;grid-template-columns:130px 1fr 44px;gap:14px;align-items:center;height:36px;font-size:14px;font-weight:600}#modal .sd-vol em{font-style:normal;text-align:right;color:var(--ink2);font-weight:400;font-size:13px}#modal .sd-go{display:grid;gap:0}#modal .sd-go button{display:flex;align-items:center;gap:14px;padding:12px 0;background:none;border:0;border-top:1px solid #ffffff0d;color:var(--ink);text-align:left;font-size:14px}#modal .sd-go button:first-child{border-top:0}#modal .sd-go .si{width:21px;height:21px;color:var(--accent-l);fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}#modal .sd-go .si:last-child{margin-left:auto;width:17px;height:17px;color:var(--ink3);transition:transform .2s}#modal .sd-go button:hover .si:last-child{transform:translateX(4px)}#modal .sd-go small{display:block;color:var(--ink2);font-size:12.5px;margin-top:1px}
#modal .sfoot{display:flex;padding:13px 30px;border-top:1px solid #ffffff14;font-size:12.5px;color:var(--ink3);flex:none}#modal .sfoot #btnClose,#modal .sfoot #btnSave{display:none}#modal .sfoot #sDirty{color:var(--ink2);margin:0 0 0 auto;transition:opacity .4s}#modal .sver{padding:0;margin:0}
#modal .sd-none{display:none;padding:40px 0;text-align:center;color:var(--ink2)}#modal .sd-hide{display:none!important}
/* the design editor lives in the list */
#modal #themer,#modal #themer.open{position:static;transform:none;opacity:1;pointer-events:auto;width:auto;max-height:none;background:none;border:0;border-radius:0;box-shadow:none;backdrop-filter:none;overflow:visible;transition:none;display:block}
#modal #themer .hd,#modal #themer .thpv,#modal #themer #thDone,#modal #themer .sec small{display:none}#modal #themer .bd{overflow:visible;padding:0}#modal #themer .cols{display:block}
#modal #themer .sec{margin:22px 0 10px;text-transform:none;letter-spacing:0;font-size:15px;font-weight:600;color:var(--ink);flex-wrap:wrap}#modal #themer .sec>svg{color:var(--accent-l)}#modal #themer .cols>div:first-child>.sec:first-of-type,#modal #themer .thpv+.sec{margin-top:4px}
#modal #themer .box{background:none;border:0;padding:0}#modal #themer .ft{padding:14px 0 0;border:0}#modal #themer .tpre{grid-template-columns:repeat(4,minmax(0,1fr))}
body.nx #modal #themer .trow:has([data-seg=side]){display:none}
@media (max-width:620px){#modal .sdlg,#modal.open .sdlg{grid-template-columns:70px minmax(0,1fr);border-radius:0}#modal .snav button[data-sec]{font-size:0;height:52px}}
@media (prefers-reduced-motion:reduce){#modal .sdlg,#modal.open .sdlg{transition:none}}`;
const st = document.createElement("style"); st.textContent = css; document.head.append(st);
const M = document.getElementById("modal"), body = M.querySelector(".sbody"), nav = M.querySelector(".snav");
const X = '<path d="M6 6l12 12M18 6L6 18"/>', FOLDER = '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2v7.300a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>';
const svg = d => `<svg class="si" viewBox="0 0 24 24">${d}</svg>`;
const SECS = [["ov", "Overview", SH_IC.pulse], ["ui", "Interface", SH_IC.grid], ["look", "Design", SH_IC.moon], ["snd", "Sound", '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'], ["gen", "General", SH_IC.gear], ["osu", "Folders", FOLDER], ["pp", "pp & data", SH_IC.star], ["tab", "Tablet", SH_IC.tablet], ["rw", "Rewind", SH_IC.reset], ["more", "More", SH_IC.chev]];
const mini = nova => nova
  ? '<svg viewBox="0 0 240 118"><circle cx="16" cy="13" r="5" fill="var(--accent)"/><rect x="82" y="8" width="76" height="10" rx="5" fill="#ffffff26"/><rect x="14" y="28" width="60" height="7" rx="3.5" fill="#ffffffb0"/><rect x="14" y="43" width="34" height="34" rx="6" fill="var(--accent)" opacity=".75"/><rect x="55" y="45" width="66" height="6" rx="3" fill="#ffffff8c"/><rect x="55" y="57" width="50" height="5" rx="2.500" fill="#ffffff40"/><rect x="55" y="69" width="40" height="8" rx="4" fill="var(--accent)"/><rect x="138" y="28" width="88" height="54" rx="8" fill="#ffffff17"/><rect x="146" y="37" width="60" height="5" rx="2.500" fill="#ffffff50"/><rect x="146" y="49" width="72" height="5" rx="2.500" fill="#ffffff30"/><rect x="146" y="61" width="66" height="5" rx="2.500" fill="#ffffff30"/><rect x="46" y="92" width="148" height="18" rx="9" fill="#ffffff20"/><rect x="51" y="95" width="16" height="12" rx="5" fill="var(--accent)"/><g fill="#ffffff66"><circle cx="82" cy="101" r="3"/><circle cx="100" cy="101" r="3"/><circle cx="118" cy="101" r="3"/><circle cx="136" cy="101" r="3"/><circle cx="154" cy="101" r="3"/><circle cx="172" cy="101" r="3"/></g></svg>'
  : '<svg viewBox="0 0 240 118"><rect width="52" height="118" fill="#0000004d"/><circle cx="13" cy="13" r="5" fill="var(--accent)"/><rect x="23" y="10" width="22" height="6" rx="3" fill="#ffffff80"/><rect x="7" y="27" width="38" height="11" rx="4" fill="var(--accent)" opacity=".8"/><g fill="#ffffff30"><rect x="10" y="45" width="30" height="5" rx="2.500"/><rect x="10" y="57" width="26" height="5" rx="2.500"/><rect x="10" y="69" width="32" height="5" rx="2.500"/><rect x="10" y="81" width="24" height="5" rx="2.500"/></g><rect x="64" y="11" width="70" height="7" rx="3.5" fill="#ffffffb0"/><rect x="64" y="28" width="94" height="38" rx="7" fill="#ffffff1c"/><rect x="166" y="28" width="62" height="38" rx="7" fill="#ffffff1c"/><rect x="64" y="74" width="48" height="34" rx="7" fill="#ffffff1c"/><rect x="120" y="74" width="108" height="34" rx="7" fill="#ffffff1c"/></svg>';

/* build: the existing sections and fields are moved, so ids and handlers stay the same */
const sec = (k, t, d, h) => `<section class="ssec" data-sec="${k}"><div class="sh"><h3>${t}</h3><p>${d}</p></div>${h}</section>`;
const list = document.createElement("div"); list.className = "sd-l"; list.id = "sdList";
const old = Object.fromEntries([...body.querySelectorAll(":scope>.ssec")].map(s => [s.dataset.sec, s])), foot = body.querySelector(".sfoot");
const add = h => { const t = document.createElement("template"); t.innerHTML = h; return t.content.firstChild; };
const news = {
  ui: add(sec("ui", "Interface", "How osu!review is laid out. Your scores, colours and settings stay the same.", `<div class="sd-ui"><button data-ui="nova">${mini(true)}<b>New</b><small>Dock at the bottom, more room for your plays</small></button><button data-ui="classic">${mini(false)}<b>Classic</b><small>Sidebar on the left, the look up to v1.0</small></button></div>
    <div class="srow"><div class="sl"><b>Mouse cursor</b><small id="sdCurN">The cursor of your osu! skin instead of the Windows pointer.</small></div><select id="sdCur"></select></div>
    <div class="srow" id="sdCurR"><div class="sl"><b>Cursor size</b></div><input type="range" class="sndr" id="sdCurS" min="40" max="200" step="5" style="max-width:190px"><em id="sdCurV" style="font-style:normal;width:46px;text-align:right;color:var(--ink2);font-size:13px"></em></div>
    <label class="srow"><div class="sl"><b>Start screen</b><small>The logo and menu when osu!review opens. Skipped when it opens for a new score.</small></div><span class="sw"><input type="checkbox" id="sdStart"><i></i></span></label>
    <label class="srow" id="sdFrameR"><div class="sl"><b>Blend in the title bar</b><small>Your background runs up to the top edge instead of a grey Windows bar. Takes effect the next time you open the window.</small></div><span class="sw"><input type="checkbox" id="sdFrame"><i></i></span></label>`)),
  look: add(sec("look", "Design", "Colours, background, shape and motion. You see every change live behind this panel.", "")),
  snd: add(sec("snd", "Sound", "Mouse wheel on the start screen or Alt + wheel anywhere changes the music volume, like in osu!. Hit sounds and the song in a replay have their own sliders in the replay player.", `<div class="sd-vol">${SND.rows()}</div>
    <div class="srow"><div class="sl"><b>Sound set</b><small id="sdSkin"></small></div><select id="sdSnd"><option value="own">osu!review</option><option value="skin">From my osu! skin</option><option value="off">Off</option></select></div>
    <label class="srow"><div class="sl"><b>Start with music</b><small>Plays the song of your latest map when osu!review opens. It pauses by itself while you play a map or watch a replay.</small></div><span class="sw"><input type="checkbox" id="sdAuto"><i></i></span></label>`)),
  more: add(sec("more", "More", "Settings that live on their own page, right next to their preview.", `<div class="sd-go">${[["overlay", "overlay", "Song-select overlay", "Design, blocks and where it shows"], ["studio", "studio", "Video & HUD", "Quality, skin, sound and HUD of your renders"], ["home", "grid", "Customize Home", "Choose, move and resize the cards"], ["keyboard", "keyboard", "Keyboard", "Key travel and actuation"]].map(([k, i, t, d]) => `<button data-go="${k}">${svg(SH_IC[i])}<span>${t}<small>${d}</small></span>${svg(SH_IC.chev)}</button>`).join("")}</div>`)) };
news.look.append(document.getElementById("themer"));
SECS.forEach(([k]) => { const s = old[k] || news[k]; if(s) list.append(s); }); if(old.ovl) list.append(old.ovl);       // the overlay section moves to its own page (ovlBuild)
list.insertAdjacentHTML("beforeend", '<div class="sd-none">Nothing found</div>');
body.insertAdjacentHTML("afterbegin", `<div class="sd-h"><h2>Settings</h2><p>Everything in one place, saved as you change it.</p><label class="sd-q">${svg(SH_IC.search)}<input id="sdQ" placeholder="Search settings…" autocomplete="off" spellcheck="false"></label></div>`);
foot.before(list); foot.prepend(document.getElementById("sver"));
const dots = Object.fromEntries([...nav.querySelectorAll("[data-dot]")].map(e => [e.dataset.dot, e])), ovl = nav.querySelector('[data-sec="ovl"]');
nav.innerHTML = `<button class="sx0" aria-label="Close settings" title="Close (Esc)">${svg(X)}</button>` + SECS.map(([k, l, i]) => `<button data-sec="${k}">${svg(i)}<span>${l}</span></button>`).join("");
Object.entries(dots).forEach(([k, e]) => nav.querySelector(`[data-sec="${k}"]`)?.append(e)); if(ovl){ ovl.style.display = "none"; nav.append(ovl); }

/* moving through the list */
let hold = 0;
const mark = k => nav.querySelectorAll("button[data-sec]").forEach(b => b.classList.toggle("on", b.dataset.sec === k));
function jump(k, smooth){ const s = list.querySelector(`.ssec[data-sec="${k}"]`); if(!s) return; mark(k); hold = Date.now() + (smooth ? 700 : 80); list.scrollTo({ top: k === "ov" ? 0 : s.offsetTop - list.offsetTop - 6, behavior: smooth ? "smooth" : "auto" }); }
list.addEventListener("scroll", () => { if(Date.now() < hold) return; const y = list.scrollTop + 120, S = [...list.querySelectorAll(".ssec:not(.sd-hide)")].filter(s => s.offsetHeight); let k = S[0]; S.forEach(s => { if(s.offsetTop - list.offsetTop <= y) k = s; }); if(list.scrollTop + list.clientHeight >= list.scrollHeight - 4) k = S[S.length - 1]; if(k) mark(k.dataset.sec); });
const Q = document.getElementById("sdQ");
function filter(){ const w = Q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let any = false;
  list.querySelectorAll(".ssec").forEach(s => { const head = (s.querySelector(".sh") || s).textContent.toLowerCase(), hit = t => w.every(x => t.includes(x)), whole = hit(head); let n = 0;
    s.querySelectorAll(".srow,.sbox,.sd-vol label,.stile,.sd-go button,.sd-ui,.sinfo>div").forEach(r => { const o = whole || hit((r.textContent + " " + [...r.querySelectorAll("input")].map(i => i.id.replace(/_/g, " ")).join(" ")).toLowerCase()); r.classList.toggle("sd-hide", !o); if(o) n++; });
    const ok = !w.length || whole || n > 0 || (s.dataset.sec === "look" && hit((s.textContent + " color theme font").toLowerCase())); s.classList.toggle("sd-hide", !ok); if(ok) any = true; });
  list.querySelector(".sd-none").style.display = any ? "none" : "block"; list.scrollTop = 0; }
Q.oninput = e => { e.stopPropagation(); filter(); };
nav.onclick = e => { const b = e.target.closest("button"); if(!b) return; if(b.classList.contains("sx0")) return close(); if(Q.value){ Q.value = ""; filter(); } jump(b.dataset.sec, true); };
const close = () => { if(M.classList.contains("open")) SND.play("close"); M.classList.remove("open"); const a = document.activeElement; if(a && M.contains(a)) a.blur(); };

/* saving: one change at a time, in order */
let queue = Promise.resolve(), tm = 0; const note = (t, keep) => { const d = $("#sDirty"); d.textContent = t; d.style.opacity = 1; clearTimeout(tm); tm = setTimeout(() => { d.style.opacity = 0; }, keep ? 6000 : 1800); };
const PATHS = ["stable_path", "songs_path", "lazer_path", "skins_path", "watch_stable", "watch_lazer"];
function save(o){ note("Saving…", true); queue = queue.then(async () => {
    try{ await api("/api/settings", { method: "POST", body: JSON.stringify(o) }); const s = await loadStatus(); fillSettings(s, true);
      let bad = false; Object.keys(o).forEach(k => { const el = document.getElementById("s_" + k); if(!el || el.type === "checkbox" || el.type === "password" || document.activeElement === el) return; const v = String(s.cfg[k] ?? ""); if(o[k] && v !== String(o[k]) && v.replace(/\/$/, "") !== String(o[k]).replace(/\/$/, "")) bad = true; el.value = v; });
      note(bad ? "That value isn't valid – kept the old one" : "Saved ✓", bad);
      if(Object.keys(o).some(k => PATHS.includes(k))){ SKIN.list = []; await loadList(); }
    }catch(_){ note("Couldn't save – is osu!review still running?", true); } }); return queue; }
M.addEventListener("change", e => { const el = e.target, k = (el.id || "").replace(/^s_/, ""); if(!/^s_/.test(el.id || "") || !FIELDS.includes(k)) return; save({ [k]: el.type === "checkbox" ? el.checked : el.value.trim() }); });
const frm = document.getElementById("sdFrame"); frm.onchange = () => save({ win_frame: frm.checked }); if(!/Windows/.test(navigator.userAgent)) document.getElementById("sdFrameR").remove();
const start = document.getElementById("sdStart"); start.onchange = () => { try{ localStorage.setItem("osr_start", start.checked ? "on" : "off"); }catch(_){} save({ ui_start: start.checked }); };

/* interface: the page is loaded again in the other layout and comes back to where you were */
const now = window.UI_NOVA ? "nova" : "classic";
list.querySelectorAll("[data-ui]").forEach(b => { if(b.dataset.ui === now){ b.classList.add("on"); b.querySelector("b").insertAdjacentHTML("beforeend", "<i>Active</i>"); }
  b.onclick = async () => { if(b.dataset.ui === now) return; try{ localStorage.setItem("osr_ui", b.dataset.ui); }catch(_){} await save({ ui_mode: b.dataset.ui }); try{ sessionStorage.setItem("osr_set", "ui"); }catch(_){} saveState(); location.reload(); }; });
list.querySelectorAll("[data-go]").forEach(b => { if(!b.closest(".sd-go")) return; b.onclick = () => { close(); const v = b.dataset.go; showView(v); if(v === "home") setTimeout(() => { if(!HL_EDIT) $("#h2edit")?.click(); }, 500); }; });

const snd = document.getElementById("sdSnd"), auto = document.getElementById("sdAuto"); SND.bind(list); snd.onchange = () => { SND.setVol({ src: snd.value }); SND.warm(); setTimeout(() => SND.play("click"), 250); note("Saved ✓"); }; auto.onchange = () => { SND.setVol({ auto: auto.checked }); note("Saved ✓"); };
const cur = document.getElementById("sdCur"), curS = document.getElementById("sdCurS"), curN = document.getElementById("sdCurN"), curTip = curN.textContent;
const curUi = () => { const c = CUR.cfg; document.getElementById("sdCurR").style.display = c.src === "win" ? "none" : ""; curS.value = Math.round(c.size * 100); curS.style.setProperty("--v", (curS.value - 40) / 160 * 100 + "%"); document.getElementById("sdCurV").textContent = curS.value + "%"; };
const curSave = async o => { const e = CUR.save(o); curUi(); curN.textContent = await e || curTip; note("Saved ✓"); };
async function curFill(s){
  let L = SKIN.list; if(!L.length) try{ L = SKIN.list = (await api("/api/skins")).skins; }catch(_){}
  cur.innerHTML = `<option value="win">Windows pointer</option><option value="studio">${s.cfg.skin ? "Same skin as in Studio" : "Skin from Studio (none picked)"}</option>${L.length ? `<optgroup label="Your skins">${L.map(n => `<option value="${esc("skin:" + n)}">${esc(n.replace(/^[-\s_.]+/, "") || n)}</option>`).join("")}</optgroup>` : ""}`; cur.value = CUR.cfg.src; if(cur.selectedIndex < 0) cur.value = "win"; curUi();
}
cur.onchange = () => curSave({ src: cur.value }); curS.oninput = () => curSave({ size: curS.value / 100 });
window.setSec = k => jump(k, M.classList.contains("open"));
window.openSettings = async k => { const s = await loadStatus(); FIELDS.forEach(f => { const el = $("#s_" + f); if(el.type === "checkbox") el.checked = !!s.cfg[f]; else el.value = s.cfg[f] ?? ""; });
  try{ start.checked = localStorage.getItem("osr_start") !== "off"; }catch(_){ start.checked = true; }
  curFill(s); snd.value = SND.vol.src; auto.checked = SND.vol.auto; document.getElementById("sdSkin").textContent = s.cfg.skin ? `Skin: ${s.cfg.skin}` : "To use your skin, pick one in Studio → Look."; snd.options[1].disabled = !s.cfg.skin; if(!M.classList.contains("open")) SND.play("open");
  frm.checked = s.cfg.win_frame !== false; Q.value = ""; renderThemer(); $("#themer").classList.add("open"); filter(); fillSettings(s); $("#sDirty").textContent = ""; M.classList.add("open"); jump(k || "ov"); closeCmd(); };
window.closeSettings = close;
})();
