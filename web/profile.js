/* osu!review – Profile tab, the profile card / widget on the home screen.
   Data: /api/profile (full) and /api/profile/mini (small). Everything stays on this PC. */
"use strict";

const PR = { data: null, key: "", timer: 0, range: 90, mini: null };

(function prCss(){
  const s = document.createElement("style");
  s.textContent = `
#prPage{padding:24px 28px 40px;max-width:1240px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.pr-head{position:relative;border-radius:var(--r);overflow:hidden;border:1px solid var(--line);background:var(--panel)}
.pr-cover{height:110px;background:linear-gradient(120deg,color-mix(in srgb,var(--accent) 30%,#000),color-mix(in srgb,var(--accent2) 30%,#000));background-size:cover;background-position:center}
.pr-cover::after{content:"";position:absolute;inset:0 0 auto 0;height:110px;background:linear-gradient(180deg,transparent 30%,var(--panel))}
.pr-row{position:relative;display:flex;flex-wrap:wrap;align-items:flex-end;gap:18px;padding:0 22px 18px;margin-top:-46px}
.pr-av{width:96px;height:96px;border-radius:22px;border:3px solid var(--panel);background:var(--panel2) center/cover;flex:none;box-shadow:0 8px 24px #0006}
.pr-who{flex:1 1 260px;min-width:0}
.pr-who h2{margin:0;font-size:26px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.pr-who .cc{font-size:12px;font-weight:700;padding:2px 8px;border-radius:6px;background:var(--panel2);color:var(--ink2)}
.pr-who .meta{color:var(--ink2);font-size:13px;margin-top:2px}
.pr-live{font-size:12px;padding:2px 9px;border-radius:99px;background:#4ade8022;color:#86efac;font-weight:400}
.pr-live.off{background:var(--panel2);color:var(--ink2)}
.pr-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
.pr-tile{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:13px 15px;min-width:0}
.pr-tile .k{font-size:11px;color:var(--ink2);text-transform:uppercase;letter-spacing:.5px}
.pr-tile .n{font-size:23px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pr-tile .d{font-size:12px;color:var(--ink2)}
.pr-up{color:#86efac!important}.pr-down{color:#ff8097!important}
.pr-2{display:grid;grid-template-columns:minmax(0,2fr) minmax(280px,1fr);gap:16px;align-items:start}
@media (max-width:1100px){.pr-2{grid-template-columns:minmax(0,1fr)}}
.pr-card{background:var(--panel);border:1px solid var(--line);border-radius:var(--r);padding:15px 17px;min-width:0}
.pr-card h3{margin:0;font-size:15px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.pr-card h3 small{font-weight:400;color:var(--ink3);font-size:12px}
.pr-card h3 .sp{flex:1}
.pr-card .sub{color:var(--ink2);font-size:12.5px;margin-top:4px}
.pr-rng{display:flex;gap:4px}
.pr-rng button{padding:3px 10px;border-radius:99px;border:1px solid var(--line);background:transparent;color:var(--ink2);font-size:12px}
.pr-rng button.on{border-color:color-mix(in srgb,var(--accent) 60%,transparent);background:var(--panel2);color:var(--ink)}
#prChart{width:100%;height:220px;display:block;margin-top:10px}
.pr-gain{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:var(--panel2);margin-top:6px}
.pr-gain .t{flex:1;min-width:0}.pr-gain .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
.pr-gain .t span{font-size:12px;color:var(--ink2)}
.pr-gain .v{font-weight:700;color:#86efac;white-space:nowrap;text-align:right}
.pr-gain .v small{display:block;font-weight:400;font-size:11px;color:var(--ink2)}
.pr-big{display:flex;gap:14px;flex-wrap:wrap;margin-top:10px}
.pr-big div{flex:1;min-width:90px}.pr-big b{display:block;font-size:22px}.pr-big span{font-size:12px;color:var(--ink2)}
.pr-an{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:16px}
.pr-an .pr-card{display:flex;flex-direction:column;gap:8px}
.pr-lbl{font-size:11.5px;color:var(--accent2-l);font-weight:700;text-transform:uppercase;letter-spacing:.5px}
.pr-msg{font-size:15px}
.pr-note{font-size:12.5px;color:var(--ink2)}
.pr-opt{display:grid;grid-template-columns:auto 1fr auto;gap:4px 12px;font-size:13px;align-items:center}
.pr-opt span{color:var(--ink2)}.pr-opt b{text-align:right;color:#86efac}
.pr-bars{display:grid;grid-template-columns:44px 1fr 40px;gap:6px 8px;align-items:center;font-size:12px}
.pr-bars .tr{height:8px;border-radius:4px;background:var(--panel2);overflow:hidden}
.pr-bars i{display:block;height:8px;border-radius:4px;background:linear-gradient(90deg,var(--accent),var(--accent2));transform-origin:left;animation:barGrow .8s var(--ease) both}
.pr-bars span:last-child{color:var(--ink2);text-align:right}
.pr-prog{height:10px;border-radius:5px;background:var(--panel2);overflow:hidden}
.pr-prog i{display:block;height:100%;border-radius:5px;background:var(--accent2);transform-origin:left;animation:barGrow 1s var(--ease) both}
.pr-goal{display:flex;gap:6px;align-items:center;font-size:12px;color:var(--ink2)}
.pr-goal input{width:90px;background:var(--panel2);border:1px solid var(--line);border-radius:8px;color:var(--ink);padding:4px 8px;font:inherit}
.pr-top{display:flex;flex-direction:column;gap:6px;margin-top:10px}
.pr-trow{display:grid;grid-template-columns:30px minmax(0,1fr) 80px 56px 104px 78px;gap:10px;align-items:center;padding:8px 12px;border-radius:10px;background:var(--panel2);font-size:13px;border:0;color:var(--ink);text-align:left;width:100%}
button.pr-trow:hover{outline:1px solid color-mix(in srgb,var(--accent) 50%,transparent)}
.pr-trow .g{font-weight:800}.pr-trow .t{min-width:0}.pr-trow .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
.pr-trow .t span{font-size:11.5px;color:var(--ink2)}.pr-trow .m{color:var(--ink2);font-size:12px;white-space:nowrap}
.pr-trow .pp{text-align:right;font-weight:700;color:var(--accent-l)}.pr-trow .pp small{display:block;font-weight:400;font-size:11px;color:var(--ink3)}
@media (max-width:760px){.pr-trow{grid-template-columns:26px minmax(0,1fr) 70px}.pr-trow .m,.pr-trow .x{display:none}}
.pr-empty{padding:40px 30px;text-align:center;color:var(--ink2);background:var(--panel);border:1px dashed var(--line);border-radius:var(--r)}
.pr-empty h2{color:var(--ink);margin:0 0 6px}
.gS,.gSH{color:#ffc23d}.gX,.gXH{color:#ffe28a}.gA{color:#8fdc4a}.gB{color:#5cc8ff}.gC{color:#b9a6ff}.gD,.gF{color:#ff8097}
/* home: profile widget */
.hw.prw{border-color:color-mix(in srgb,var(--accent) 45%,var(--line));cursor:pointer;text-align:left;color:var(--ink);font:inherit;width:100%}
.hw.prw:hover{border-color:color-mix(in srgb,var(--accent) 75%,transparent)}
.prw .top{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.prw .av{width:40px;height:40px;border-radius:10px;background:var(--panel2) center/cover;flex:none}
.prw .nm{font-weight:700}.prw .st{font-size:12px;color:#86efac}.prw .st.off{color:var(--ink3)}
.prw .kv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.prw .kv div{background:var(--panel2);border-radius:calc(var(--r) - 4px);padding:7px 9px;min-width:0}
.prw .kv span{display:block;font-size:10.5px;color:var(--ink3);text-transform:uppercase;letter-spacing:.4px}
.prw .kv b{font-size:15px;white-space:nowrap}.prw .kv small{display:block;font-size:11px}
.prw svg{width:100%;height:42px;display:block;margin-top:8px}
.prw .goal{font-size:12px;color:var(--ink2);margin-top:6px}
.oic .prl{stroke-dasharray:60;stroke-dashoffset:0;transition:stroke-dashoffset .8s var(--ease)}.mode:hover .oic .prl{animation:prDraw 1s var(--ease)}
@keyframes prDraw{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}
.oic .prh{transform-origin:24px 18px;transition:transform .5s var(--ease)}.mode:hover .oic .prh{transform:translateY(-2px) scale(1.06)}
`;
  document.head.appendChild(s);
})();

const PR_IC = `<svg class="oic" viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="5" width="40" height="38" rx="9" fill="#ffffff10" stroke="#ffffff55" stroke-width="1.6"/>
  <g class="prh"><circle cx="24" cy="17" r="6.5" fill="color-mix(in srgb,var(--accent) 70%,#000)" stroke="#fff" stroke-width="1.8"/><path d="M13.5 32 C15 25.5,33 25.5,34.5 32" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>
  <path class="prl" d="M9 38 L17 35 L23 36.5 L30 31 L39 28" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const prN = (v, d = 0) => v == null ? "–" : Number(v).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const prSign = (v, d = 0, unit = "") => v == null ? "" : (v > 0 ? "+" : v < 0 ? "−" : "±") + prN(Math.abs(v), d) + unit;
const prCls = v => v > 0 ? "pr-up" : v < 0 ? "pr-down" : "";
const prAvatar = id => id ? `https://a.ppy.sh/${encodeURIComponent(id)}` : "";
function prDur(sec){ if(!sec) return "–"; const h = Math.floor(sec / 3600); return h >= 1 ? prN(h) + " h" : Math.round(sec / 60) + " min"; }
function prDays(d){ return d == null ? "" : d <= 1 ? "about a day" : d < 60 ? `about ${d} days` : `about ${Math.round(d / 30)} months`; }

/* own best plays known to osu!review (used when there is no osu! API key) */
function prLocalTop(name){
  const me = String(name || "").toLowerCase(), best = {};
  APL().filter(p => String(p.player || "").toLowerCase() === me && p.pp && p.passed !== false).forEach(p => {
    const k = p.md5 || p.id; if(!best[k] || best[k].pp < p.pp) best[k] = p; });
  return Object.values(best).sort((a, b) => b.pp - a.pp).slice(0, 100).map(p => ({ id: p.id, pp: p.pp, acc: p.acc,
    mods: p.mods || [], title: p.title, version: p.version, stars: p.stars, miss: p.miss, rank: null, local: true, at: p.added }));
}
function prPatternJS(top){
  if(!top.length) return null; const mods = {};
  top.forEach(s => { let k = (s.mods || []).filter(m => ["HD","HR","DT","NC","EZ","FL","HT"].includes(m)).join("").replace("NC","DT") || "NM"; mods[k] = (mods[k] || 0) + 1; });
  const st = top.map(s => s.stars).filter(Boolean).sort((a, b) => a - b), q = a => a.length ? [a[Math.floor(a.length / 4)], a[Math.floor(3 * a.length / 4)]] : null;
  const accs = top.map(s => s.acc).filter(Boolean);
  return { n: top.length, mods: Object.entries(mods).sort((a, b) => b[1] - a[1]).slice(0, 6), stars: q(st), bpm: null, len: null,
    acc: accs.length ? accs.reduce((a, b) => a + b, 0) / accs.length : null, fc: top.filter(s => !s.miss).length };
}

/* ------------------------------------------------------------------ page */
async function renderProfile(){
  $("#empty").style.display = "none";
  const V = $("#view"); V.style.display = "block";
  if(!PR.data) V.innerHTML = `<section id="prPage"><div class="pr-empty">Loading your profile…</div></section>`;
  await prFetch(true);
  clearInterval(PR.timer);
  PR.timer = setInterval(() => { if(VIEW !== "profile" || document.hidden){ if(VIEW !== "profile") clearInterval(PR.timer); return; } prFetch(false); }, 5000);
}
async function prFetch(force){
  let d; try{ d = await api("/api/profile"); }catch(_){ return; }
  if(VIEW !== "profile") return;
  const key = JSON.stringify(d);
  if(!force && key === PR.key) return;
  PR.key = key; PR.data = d; prDraw(d);
}

function prDraw(d){
  const V = $("#view");
  if(!d || !d.known){
    V.innerHTML = `<section id="prPage"><div class="pr-empty"><h2>No osu! account yet</h2>
      Start osu! (stable or lazer), log in and keep osu!review open – it reads who is logged in through tosu and starts tracking your profile right away.</div></section>`;
    return;
  }
  const u = d.user || {}, now = d.now || {}, td = d.today || {}, wk = d.week || {};
  const top = (d.top && d.top.length) ? d.top : prLocalTop(d.name);
  const local = !(d.top && d.top.length);
  const pat = d.pattern || prPatternJS(top);
  const live = `<span class="pr-live">● live${d.client ? " · osu!" + esc(d.client) : ""}</span>`;
  const tile = (k, n, delta, cls) => `<div class="pr-tile"><div class="k">${k}</div><div class="n">${n}</div><div class="d ${cls || ""}">${delta || "&nbsp;"}</div></div>`;
  const head = `<div class="pr-head"><div class="pr-cover" ${u.cover ? `style="background-image:url('${esc(u.cover)}')"` : ""}></div>
    <div class="pr-row"><div class="pr-av" style="background-image:url('${prAvatar(d.id)}')"></div>
      <div class="pr-who"><h2>${esc(d.name || "?")}${d.country ? `<span class="cc">${esc(d.country)}</span>` : ""}${d.live ? live : `<span class="pr-live off">offline</span>`}</h2>
        <div class="meta">osu!standard${now.lvl ? ` · level ${Math.floor(now.lvl)}` : ""}${u.joined ? ` · since ${new Date(u.joined).getFullYear()}` : ""}${d.since ? ` · tracked by osu!review since ${new Date(d.since * 1000).toLocaleDateString(T("locale"))}` : ""}</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="prOpen">Open osu! profile</button>${d.api ? `<button class="btn" id="prRef" title="Load the official profile again">↻</button>` : ""}</div></div></div>`;
  const tiles = `<div class="pr-tiles">
    ${tile("Global rank", now.rank ? "#" + prN(now.rank) : "–", td.rank ? (td.rank > 0 ? "▲ " : "▼ ") + prN(Math.abs(td.rank)) + " today" : "± 0 today", prCls(td.rank))}
    ${tile("Country rank", u.country_rank ? "#" + prN(u.country_rank) : "–", u.country_rank ? (d.country || "") : (d.api ? "" : "needs an osu! API key"))}
    ${tile("Performance", now.pp ? prN(now.pp) + " pp" : "–", td.pp ? prSign(td.pp, 0, " pp today") : "± 0 pp today", prCls(td.pp))}
    ${tile("Accuracy", now.acc ? prN(now.acc, 2) + " %" : "–", td.acc ? prSign(td.acc, 2, " % today") : "± 0.00 % today", prCls(td.acc))}
    ${tile("Play count", prN(now.pc), td.pc ? prSign(td.pc, 0, " today") : "")}
    ${u.play_time ? tile("Play time", prDur(u.play_time), u.max_combo ? "max combo " + prN(u.max_combo) + "x" : "") : tile("Ranked score", now.rs ? prN(now.rs / 1e9, 2) + " B" : "–", wk.pp != null ? prSign(wk.pp, 0, " pp this week") : "", prCls(wk.pp))}
  </div>`;
  const hist = d.history || [];
  const chart = `<div class="pr-card"><h3>Rank history<span class="sp"></span><span class="pr-rng">${[[7,"7 d"],[30,"30 d"],[90,"90 d"],[0,"all"]].map(([v,l]) => `<button data-r="${v}" class="${PR.range === v ? "on" : ""}">${l}</button>`).join("")}</span></h3>
    ${hist.length >= 2 ? `<canvas id="prChart"></canvas><div class="sub" id="prChartSub"></div>`
      : `<div class="sub" style="margin-top:10px">osu!review records your rank from now on – the chart fills up as you play.${d.api ? "" : " With an osu! API key (Settings) the last 90 days show up right away."}</div>`}</div>`;
  const gains = d.gains_today || [];
  const sess = `<div class="pr-card"><h3>Today's session</h3>
    <div class="pr-big"><div><b class="${prCls(td.pp)}">${prSign(td.pp || 0, 1, " pp")}</b><span>${gains.length ? `from ${gains.length} play${gains.length > 1 ? "s" : ""}` : td.pp > 0 ? "since midnight" : "no pp gained yet"}</span></div>
      <div><b>${prN(td.pc || 0)}</b><span>plays today</span></div><div><b class="${prCls(td.rank)}">${td.rank ? (td.rank > 0 ? "▲" : "▼") + prN(Math.abs(td.rank)) : "±0"}</b><span>ranks</span></div></div>
    ${gains.length ? `<div class="sub" style="margin-top:10px;text-transform:uppercase;font-size:11px;letter-spacing:.5px">Plays that gave pp</div>` +
      gains.slice().reverse().map(g => `<div class="pr-gain"><div class="t"><b>${esc(g.title || "?")}</b><span>[${esc(g.version || "?")}]${g.mods ? " · " + esc(g.mods) : ""} · ${ago(g.t)}</span></div>
        <div class="v">+${prN(g.pp, 1)} pp${g.rank ? `<small>▲ ${prN(g.rank)} ranks</small>` : ""}</div></div>`).join("") : ""}</div>`;
  /* --- analysis cards */
  const nx = d.next;
  const cNext = `<div class="pr-card"><div class="pr-lbl">Next top play</div>${nx && nx.floor ? `
      <div class="pr-msg">A score needs <b>${prN(nx.floor + 1)} pp</b> to get into your top 100.</div>
      <div class="pr-opt">${nx.options.map(o => `<span>${o.slot === 1 ? "new #1" : o.slot >= 100 ? "just in" : "around #" + o.slot}</span><span>${prN(o.pp)} pp score</span><b>+${prN(o.gain, 1)} pp</b>`).join("")}</div>
      ${nx.stars_nm ? `<div class="pr-note">From your own top plays: that's about a <b>${prN(nx.stars_nm, 1)}★</b> map (no mod) at 98 %+.</div>` : ""}`
    : `<div class="pr-note">${d.api ? "Loading your top 100…" : "Needs your full top 100 from the osu! servers – add an osu! API key in Settings (free, takes a minute)."}</div>`}</div>`;
  const mm = pat && pat.mods.length ? Math.max(...pat.mods.map(m => m[1])) : 1;
  const cPat = `<div class="pr-card"><div class="pr-lbl">Your pattern · top ${pat ? pat.n : 0}${local ? " in osu!review" : ""}</div>${pat ? `
      <div class="pr-bars">${pat.mods.map(([k, v]) => `<span>${esc(k)}</span><span class="tr"><i style="width:${Math.max(3, v / mm * 100)}%"></i></span><span>${Math.round(v / pat.n * 100)} %</span>`).join("")}</div>
      <div class="pr-note">${[pat.stars ? `mostly ${prN(pat.stars[0], 1)}–${prN(pat.stars[1], 1)}★` : "", pat.bpm ? `${prN(pat.bpm[0])}–${prN(pat.bpm[1])} BPM` : "",
        pat.len ? `${Math.round(pat.len[0] / 60 * 10) / 10}–${Math.round(pat.len[1] / 60 * 10) / 10} min` : "", pat.acc ? `Ø ${prN(pat.acc, 2)} %` : "", `${pat.fc}/${pat.n} FC`].filter(Boolean).join(" · ")}</div>` :
      `<div class="pr-note">No plays with pp yet.</div>`}</div>`;
  const cRep = prReplayCard(d.name, pat);
  const g = d.goal;
  const cGoal = `<div class="pr-card"><div class="pr-lbl">Goal: rank #${g ? prN(g.target) : "–"}</div>${g ? `
      <div class="pr-msg">${prN(g.ranks)} ranks to go${g.pp != null ? ` – about <b>${prN(g.pp)} pp</b>` : ""}.</div>
      ${g.progress != null ? `<div class="pr-prog"><i style="width:${Math.round(g.progress * 100)}%"></i></div>` : ""}
      <div class="pr-note">${g.eta_days != null ? `At your pace of the last two weeks (${prN(g.per_day, 0)} ranks a day): ${prDays(g.eta_days)}.` : g.per_day != null && g.per_day <= 0 ? "You haven't climbed in the last two weeks – one good top play changes that." : "Play a few days with osu!review open and it can tell you how long it takes."}</div>` :
      `<div class="pr-note">Needs your rank first.</div>`}
      <div class="pr-goal">Your own goal: #<input id="prGoal" type="number" min="1" placeholder="auto" value="${g && g.custom ? g.target : ""}"><button class="btn small" id="prGoalSet">Set</button></div></div>`;
  const topL = top.slice(0, 15);
  const cTop = `<div class="pr-card"><h3>Top plays <small>${local ? "your plays in osu!review" : "from the osu! servers"}</small><span class="sp"></span>
      ${u.grades ? `<small>SS ${prN((u.grades.ss || 0) + (u.grades.ssh || 0))} · S ${prN((u.grades.s || 0) + (u.grades.sh || 0))} · A ${prN(u.grades.a)}</small>` : ""}</h3>
    ${topL.length ? `<div class="pr-top">${topL.map((s, i) => { const gr = s.rank || (s.acc >= 100 ? "X" : !s.miss && s.acc >= 93 ? "S" : s.acc >= 90 ? "A" : "B");
      return `<${s.local ? `button data-id="${esc(s.id)}"` : "div"} class="pr-trow"><span class="g g${esc(String(gr).replace("H", ""))}">${esc(String(gr).replace("XH", "SS").replace("X", "SS").replace("SH", "S"))}</span>
        <span class="t"><b>${esc(s.title || "?")}</b><span>[${esc(s.version || "?")}]${s.at ? " · " + (typeof s.at === "number" ? ago(s.at) : new Date(s.at).toLocaleDateString(T("locale"))) : ""}</span></span>
        <span class="m">${(s.mods || []).length ? esc(s.mods.join(" ")) : "NM"}</span><span class="m x">${s.stars ? prN(s.stars, 2) + "★" : ""}</span>
        <span class="m x">${s.acc ? prN(s.acc, 2) + " %" : ""}${s.miss ? ` · ${s.miss}✕` : ""}</span>
        <span class="pp">${prN(s.pp)} pp${s.weight ? `<small>${prN(s.weight * s.pp / 100)} weighted</small>` : ""}</span></${s.local ? "button" : "div"}>`; }).join("")}</div>`
      : `<div class="sub" style="margin-top:8px">No plays with pp yet.</div>`}</div>`;
  V.innerHTML = `<section id="prPage"><div><h2 class="pgh">${shI("profile")}Profile</h2><div class="pgsub">Your osu! statistics and analysis in one place.</div></div>${head}${tiles}<div class="pr-2">${chart}${sess}</div><div class="pr-an">${cNext}${cPat}${cRep}${cGoal}</div>${cTop}
    ${d.api_err ? `<div class="sub" style="color:#ff8097">osu! API: ${esc(d.api_err)}</div>` : ""}</section>`;
  $("#prOpen").onclick = () => api("/api/profile/open", { method: "POST" });
  const rf = $("#prRef"); if(rf) rf.onclick = () => { api("/api/profile/refresh", { method: "POST" }); toast("Loading your osu! profile…"); setTimeout(() => prFetch(true), 4000); };
  V.querySelectorAll(".pr-rng button").forEach(b => b.onclick = () => { PR.range = +b.dataset.r; prDraw(PR.data); });
  V.querySelectorAll(".pr-trow[data-id]").forEach(b => b.onclick = () => { VIEW = "scores"; document.querySelectorAll("#nav button").forEach(x => x.classList.toggle("on", x.dataset.view === "scores")); navIndicator(); select(b.dataset.id); });
  $("#prGoalSet").onclick = async () => { const v = parseInt($("#prGoal").value || "0", 10) || 0; await api("/api/profile/goal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rank: v }) }); prFetch(true); };
  prChart(hist);
}

/* what your replays say, next to your top plays */
function prReplayCard(name, pat){
  const me = String(name || "").toLowerCase();
  const mine = APL().filter(p => String(p.player || "").toLowerCase() === me).slice(0, 40);
  const R = {}; let n = 0;
  mine.forEach(p => { for(const k in (p.reasons || {})){ if(k === "failed" || !REASON[k]) continue; R[k] = (R[k] || 0) + p.reasons[k]; n += p.reasons[k]; } });
  const rs = Object.entries(R).sort((a, b) => b[1] - a[1]);
  let msg = `<div class="pr-note">Play a few maps with osu!review open – then it shows where your misses come from.</div>`;
  if(rs.length && n >= 5){
    const [k, v] = rs[0], lab = REASON[k]({ off_px: 0, dir: 0, cursor_dist: 9, err: 0 })[0];
    msg = `<div class="pr-msg"><b>${Math.round(v / n * 100)} %</b> of your misses: ${esc(lab)}.</div>
      <div class="pr-bars">${rs.slice(0, 4).map(([k2, v2]) => `<span style="grid-column:1/3;font-size:12px;color:var(--ink2)">${esc(REASON[k2]({ off_px: 0, dir: 0, cursor_dist: 9, err: 0 })[0])}</span><span>${v2}</span>`).join("")}</div>`;
    const lim = mine.filter(p => p.pat);
    const sb = lim.map(p => p.pat.s_bpm).filter(Boolean), jd = lim.map(p => p.pat.j_d).filter(Boolean);
    if(pat && pat.bpm && sb.length) msg += `<div class="pr-note">Streams start to break for you around <b>${prN(Math.min(...sb))} BPM</b>; your top plays sit at ${prN(pat.bpm[0])}–${prN(pat.bpm[1])} BPM.</div>`;
  }
  return `<div class="pr-card"><div class="pr-lbl">From your replays · last ${mine.length}</div>${msg}</div>`;
}

function prChart(hist){
  const cv = $("#prChart"); if(!cv) return;
  let P = hist.filter(p => p.rank);
  if(PR.range){ const cut = new Date(Date.now() - PR.range * 86400000).toISOString().slice(0, 10); P = P.filter(p => p.d >= cut); }
  if(P.length < 2){ const g = cv.getContext("2d"); cv.width = cv.clientWidth; cv.height = cv.clientHeight; g.fillStyle = "rgba(255,255,255,.5)"; g.font = "13px " + getComputedStyle(document.body).fontFamily; g.fillText("Not enough days in this range yet.", 10, 24); return; }
  autoSize(cv, () => prChart(PR.data.history || []));
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext("2d"); g.scale(dpr, dpr);
  const rk = P.map(p => p.rank), lo = Math.min(...rk), hi = Math.max(...rk), pad = Math.max(1, (hi - lo) * .12);
  const L = 58, X = i => L + i * (W - L - 12) / (P.length - 1), Y = r => 12 + (r - (lo - pad)) / ((hi + pad) - (lo - pad)) * (H - 34);
  const fam = getComputedStyle(document.body).fontFamily; g.font = "11px " + fam;
  g.strokeStyle = "rgba(255,255,255,.07)"; g.fillStyle = "rgba(255,255,255,.5)"; g.textAlign = "right";
  for(let i = 0; i <= 3; i++){ const r = lo - pad + i * ((hi + pad) - (lo - pad)) / 3, y = Y(r); g.beginPath(); g.moveTo(L, y); g.lineTo(W - 8, y); g.stroke(); g.fillText("#" + prN(Math.round(r)), L - 8, y + 4); }
  [0, Math.floor((P.length - 1) / 2), P.length - 1].forEach((i, j) => (g.textAlign = ["left", "center", "right"][j], g.fillText(new Date(P[i].d).toLocaleDateString(T("locale"), { day: "numeric", month: "short" }), X(i), H - 6)));
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, UI.ac + "40"); gr.addColorStop(1, UI.ac + "00");
  g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(i), Y(p.rank)) : g.moveTo(X(i), Y(p.rank))); g.lineTo(X(P.length - 1), H - 22); g.lineTo(X(0), H - 22); g.fillStyle = gr; g.fill();
  g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(i), Y(p.rank)) : g.moveTo(X(i), Y(p.rank))); g.strokeStyle = UI.ac; g.lineWidth = 2; g.lineJoin = "round"; g.stroke();
  const e = P[P.length - 1]; g.fillStyle = UI.ac; g.beginPath(); g.arc(X(P.length - 1), Y(e.rank), 4.5, 0, 7); g.fill(); g.strokeStyle = "#0008"; g.lineWidth = 2; g.stroke();
  const diff = P[0].rank - e.rank, sub = $("#prChartSub");
  if(sub) sub.innerHTML = `${PR.range ? `Last ${PR.range} days` : "Since tracking started"}: <span class="${prCls(diff)}">${diff >= 0 ? "▲" : "▼"} ${prN(Math.abs(diff))} ranks</span> · best #${prN(lo)}`;
  cv.onmousemove = ev => { const r = cv.getBoundingClientRect(), i = Math.max(0, Math.min(P.length - 1, Math.round((ev.clientX - r.left - L) / ((W - L - 12) / (P.length - 1))))), p = P[i], t = $("#tip");
    t.innerHTML = `<b>#${prN(p.rank)}</b>${p.pp ? ` · ${prN(p.pp)} pp` : ""}<br>${new Date(p.d).toLocaleDateString(T("locale"), { weekday: "short", day: "numeric", month: "short" })}`;
    t.style.display = "block"; t.style.left = (ev.clientX + 14) + "px"; t.style.top = (ev.clientY + 14) + "px"; };
  cv.onmouseleave = () => $("#tip").style.display = "none";
}

/* ------------------------------------------------------------------ home */
function prHomeBind(){
  const w = $("#prw"); if(w) w.onclick = () => { const c = document.querySelector('.mode[data-go="profile"]'); c ? sceneChange(c, "profile") : showView("profile"); };
}
