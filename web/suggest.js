/* osu!review – Map suggestions: ranked maps from your own osu! library that fit the range your plays show.
   Candidates: /api/suggest (core/suggest.py, reads osu!.db). Exact pp: rosu-pp here in the client. */
"use strict";

const SG = { mods: "DT", goal: "farm", len: "any", src: "lib", sort: "fit", view: "list", lo: null, hi: null, data: null, run: 0, dl: {} };
try{ Object.assign(SG, JSON.parse(localStorage.getItem("osr_sg") || "{}"), { data: null, run: 0 }); }catch(_){}
const SG_MODBITS = { NM: 0, HD: 8, DT: 64, HDDT: 72, HR: 16, HDHR: 24 };

(function sgCss(){
  const s = document.createElement("style");
  s.textContent = `
.sgp{padding:26px 32px 40px;display:flex;flex-direction:column;gap:18px}
.sgf{display:flex;gap:22px;flex-wrap:wrap;align-items:center}.sgf .l{font-size:11px;color:var(--ink3);text-transform:uppercase;letter-spacing:.5px;margin-right:6px}
.sgf .grp{display:inline-flex;gap:6px}
.sgrange{position:relative;height:12px;border-radius:6px;background:#ffffff10;margin:12px 0 6px}
.sgrange i{position:absolute;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,var(--accent2),var(--accent))}
.sgrange u{position:absolute;top:0;bottom:0;border-radius:6px;border:1px dashed #ffffff66}
.sgrange b{position:absolute;top:-4px;width:3px;height:20px;border-radius:2px;background:#fff;box-shadow:0 0 8px #fff8}
.sgh,.sgrow{display:grid;grid-template-columns:78px minmax(0,1fr) 64px 48px 52px 150px 84px 210px;gap:14px;align-items:center}
.sgh{font-size:11px;color:var(--ink3);text-transform:uppercase;letter-spacing:.5px;padding:0 10px 8px}
.sgrow{padding:9px 10px;border-radius:14px;background:var(--panel2);border:1px solid var(--line);margin-bottom:8px;font-size:13.5px;transition:border-color .15s}
.sgrow:hover{border-color:color-mix(in srgb,var(--accent) 45%,transparent)}
.sgbg{width:78px;height:46px;border-radius:10px;background:#ffffff0a center/cover}
.sgt{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sgt small{color:var(--ink3);font-weight:400}
.sgd{font-size:12px;color:var(--ink2);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sgtag{font-size:10.5px;padding:2px 8px;border-radius:99px;margin-left:8px}.sgtag.r{background:#86efac22;color:#86efac}.sgtag.a{background:#7dd3fc22;color:#7dd3fc}
.sgpp{font-variant-numeric:tabular-nums;color:var(--ink2)}.sgpp b{color:var(--ink)}
.sggain{font-weight:700;color:var(--ink);font-size:15px;line-height:1.25}.sggain.lo{color:var(--ink2);font-size:14px}.sggain.z{color:var(--ink3);font-size:13px;font-weight:500}
.sgbtns{display:flex;gap:6px;justify-content:flex-end}
.sgtag.n{background:#c4b5fd22;color:#c4b5fd}.sgow{font-size:11px;font-weight:600;color:#fbbf24}
.btn.dl{min-width:96px;white-space:nowrap}.sgbtns .btn{white-space:nowrap}.sgp a[data-pps]{color:var(--accent,#ff66aa)}.btn.dl.done{background:#86efac22;color:#86efac;border-color:#86efac55}
.sgfb{display:grid;grid-template-columns:1.35fr 1.25fr .8fr 1.2fr;gap:12px}
.sgfb .gcard{padding:12px 14px}.sgfb h4{display:flex;align-items:center;gap:8px;margin:0 0 9px;font-size:14px}.sgfb h4 .si{width:17px;height:17px;color:var(--accent)}
.sgfb .grp{display:flex;gap:6px;flex-wrap:wrap}
.sgfb .grp button{height:32px;padding:0 11px;border-radius:9px;border:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.18);color:var(--ink2);font:inherit;font-size:13px;cursor:pointer;display:flex;align-items:center;gap:6px}
.sgfb .grp button .si{width:15px;height:15px}
.sgfb .grp button.on{color:var(--on,#fff);border-color:color-mix(in srgb,var(--accent-l) 60%,transparent);background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 50%,transparent),color-mix(in srgb,var(--accent2) 35%,transparent));box-shadow:0 0 12px -2px color-mix(in srgb,var(--accent) 50%,transparent)}
.sgfb select,.sgsel{width:100%;height:32px;border-radius:9px;border:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.25);color:var(--ink);font:inherit;font-size:13px;padding:0 10px}
.sgrg{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:12px;margin-top:12px}
.dual{position:relative;height:44px;margin:4px 6px 0}
.dual .tr{position:absolute;left:0;right:0;top:27px;height:6px;border-radius:6px;background:rgba(255,255,255,.12)}
.dual .fl{position:absolute;top:27px;height:6px;border-radius:6px;background:linear-gradient(90deg,var(--accent2),var(--accent));box-shadow:0 0 12px var(--accent)}
.dual .au{position:absolute;top:24px;height:12px;border-radius:6px;border:1px dashed #ffffff55}
.dual input{position:absolute;left:0;right:0;top:20px;width:100%;margin:0;-webkit-appearance:none;appearance:none;background:none;pointer-events:none;height:20px}
.dual input::-webkit-slider-thumb{-webkit-appearance:none;pointer-events:auto;width:20px;height:20px;border-radius:50%;background:var(--accent-l);border:3px solid var(--accent);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 25%,transparent),0 0 12px var(--accent);cursor:grab}
.dual b{position:absolute;top:-6px;transform:translateX(-50%);padding:2px 8px;border-radius:7px;font-size:12px;background:color-mix(in srgb,var(--accent) 30%,#1a1024);border:1px solid color-mix(in srgb,var(--accent) 60%,transparent);white-space:nowrap}
.sgsk{display:grid;grid-template-columns:minmax(0,1fr) 190px;gap:18px;align-items:end}
.sghist{display:flex;align-items:flex-end;gap:2px;height:52px}.sghist i{flex:1;border-radius:2px 2px 0 0;background:color-mix(in srgb,var(--accent) 35%,transparent)}.sghist i.in{background:var(--accent);box-shadow:0 0 8px color-mix(in srgb,var(--accent) 60%,transparent)}
.sgstat{display:flex;align-items:center;gap:16px;justify-content:space-around}
.sgstat>div{text-align:left}.sgstat .l{font-size:12px;color:var(--ink2)}.sgstat .v{font-size:28px;font-weight:800;line-height:1.1}
.sglh{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}.sglh h3{margin:0}
.sglh .cnt{padding:2px 9px;border-radius:8px;font-size:12px;background:rgba(255,255,255,.07)}
.sglh .sp{flex:1}
.sgvw{display:inline-flex;gap:3px;padding:3px;border-radius:10px;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.08)}
.sgvw button{width:32px;height:28px;border:0;border-radius:7px;background:none;color:var(--ink2);cursor:pointer;display:grid;place-items:center}.sgvw button .si{width:16px;height:16px}
.sgvw button.on{background:color-mix(in srgb,var(--accent) 40%,transparent);color:#fff}
.sggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.sgc{border-radius:14px;border:1px solid rgba(255,255,255,.08);background:var(--panel2);overflow:hidden;display:flex;flex-direction:column}
.sgc .im{height:96px;background:#2a2033 center/cover;position:relative}.sgc .im span{position:absolute;right:8px;top:8px;padding:2px 8px;border-radius:7px;background:#000a;font-weight:700;font-size:12.5px}
.sgc .bd{padding:10px 12px;display:flex;flex-direction:column;gap:4px;flex:1}.sgc .t{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sgc .d{font-size:12px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sgc .pp{display:flex;justify-content:space-between;font-size:12.5px;margin-top:4px}.sgc .pp b{color:var(--accent-l)}
.sgc .sgbtns{margin-top:auto;padding-top:8px;justify-content:stretch}.sgc .sgbtns .btn{flex:1}
.sgrow .sgpp b{color:var(--accent-l)}
@media (max-width:1250px){.sgfb{grid-template-columns:1fr 1fr}.sgrg{grid-template-columns:1fr}}
@media (max-width:1150px){.sgh,.sgrow{grid-template-columns:64px minmax(0,1fr) 58px 44px 48px 120px 70px 196px;gap:10px}.sgbg{width:64px;height:40px}}
`;
  document.head.appendChild(s);
})();

function sgSave(){ try{ localStorage.setItem("osr_sg", JSON.stringify({ mods: SG.mods, goal: SG.goal, len: SG.len, src: SG.src, sort: SG.sort, view: SG.view })); }catch(_){} }

async function renderSuggest(){
  $("#empty").style.display = "none"; const V = $("#view"); V.style.display = "block";
  const run = ++SG.run;
  const seg = (key, vals) => `<div class="grp">${vals.map(([v, t, ic]) => `<button class="${SG[key] === v ? "on" : ""}" data-sg="${key}" data-v="${v}">${ic ? shI(ic) : ""}${t}</button>`).join("")}</div>`;
  V.innerHTML = `<section class="sgp">
    ${pgHero({ icon: "suggest", eyebrow: "Map discovery", title: "Map Suggestions", sub: "Find maps that fit your skill, goals and playstyle – from your own library or new ones to download. pp worked out on your PC." })}
    <div class="sgfb">
      <div class="gcard"><h4>${shI("cube")}Mods</h4>${seg("mods", [["NM", "NM"], ["HD", "HD"], ["HR", "HR"], ["DT", "DT"], ["HDDT", "HDDT"], ["HDHR", "HDHR"]])}</div>
      <div class="gcard"><h4>${shI("target")}Goal</h4>${seg("goal", [["farm", "Farm", "star"], ["improve", "Improve", "chart"], ["chill", "Chill", "clock"]])}</div>
      <div class="gcard"><h4>${shI("clock")}Length</h4><select id="sgLen">${[["any", "Any"], ["short", "Under 2 min"], ["mid", "2 – 4 min"], ["long", "Over 4 min"]].map(([v, t]) => `<option value="${v}"${SG.len === v ? " selected" : ""}>${t}</option>`).join("")}</select></div>
      <div class="gcard"><h4>${shI("list")}Source</h4>${seg("src", [["lib", "Library"], ["new", "Not downloaded"], ["both", "Both"]])}</div>
    </div>
    <div class="sgrg"><div class="gcard" id="sgSkill"><div class="hint" style="margin:0">Looking at your plays…</div></div>
      <div class="gcard sgstat" id="sgStat"><div><div class="l">Maps found</div><div class="v">–</div></div></div></div>
    <div class="gcard"><div class="sglh"><h3 id="sgTitle">Suggested maps</h3><span class="cnt" id="sgCnt">…</span><span class="sp"></span>
      <span style="font-size:12.5px;color:var(--ink2)">Sort by</span><select class="sgsel" id="sgSort" style="width:150px">${[["fit", "Best fit"], ["pp", "pp at your acc"], ["stars", "Stars"], ["bpm", "BPM"], ["len", "Length"]].map(([v, t]) => `<option value="${v}"${SG.sort === v ? " selected" : ""}>${t}</option>`).join("")}</select>
      <span class="sgvw"><button data-vw="list" class="${SG.view !== "grid" ? "on" : ""}" title="List">${shI("rows")}</button><button data-vw="grid" class="${SG.view === "grid" ? "on" : ""}" title="Tiles">${shI("grid")}</button></span></div>
      <div id="sgList"><div class="hint" style="margin:0">Picking maps…</div></div></div>
  </section>`;
  $("#sgLen").onchange = e => { SG.len = e.target.value; sgSave(); renderSuggest(); };
  $("#sgSort").onchange = e => { SG.sort = e.target.value; sgSave(); if(SG.rows) sgPaint(SG.rows, SG.data); };
  V.querySelectorAll("[data-vw]").forEach(b => b.onclick = () => { SG.view = b.dataset.vw; sgSave(); V.querySelectorAll("[data-vw]").forEach(x => x.classList.toggle("on", x === b)); if(SG.rows) sgPaint(SG.rows, SG.data); });
  V.querySelectorAll("[data-sg]").forEach(b => b.onclick = () => { SG[b.dataset.sg] = b.dataset.v; if(b.dataset.sg !== "src"){ SG.lo = SG.hi = null; } sgSave(); renderSuggest(); });
  let d;
  try{ d = await api(`/api/suggest?mods=${SG.mods}&goal=${SG.goal}&len=${SG.len}&src=${SG.src}${SG.lo != null ? `&lo=${SG.lo}&hi=${SG.hi}` : ""}`); }catch(e){ d = null; }
  if(run !== SG.run || VIEW !== "suggest") return;
  if(d && d.lib === "loading" && !d.lib_maps){ $("#sgList").innerHTML = `<div class="hint" style="margin:0">Reading your osu! library (osu!.db) – this takes a few seconds the first time…</div>`; setTimeout(() => { if(VIEW === "suggest" && run === SG.run) renderSuggest(); }, 2500); }
  SG.data = d;
  sgSkillHTML(d);
  if(!d) return;
  if(d.lib === "missing" && SG.src === "lib"){ $("#sgList").innerHTML = `<div class="hint" style="margin:0">Suggestions read your <b>osu! stable</b> library (osu!.db). No osu! stable folder is set in Settings – osu!lazer-only libraries aren't supported yet.</div>`; return; }
  if(!d.skill){ $("#sgList").innerHTML = `<div class="hint" style="margin:0">Play a few maps first – suggestions are based on your own plays.</div>`; return; }
  if(d.lib === "loading" && !d.lib_maps && SG.src === "lib") return;
  if(SG.src !== "lib" && d.pps === "loading" && !d.pool_new){
    $("#sgList").innerHTML = `<div class="hint" style="margin:0">Getting the farm map list from osu-pps.com – a few seconds the first time…</div>`;
    setTimeout(() => { if(VIEW === "suggest" && run === SG.run) renderSuggest(); }, 3000);
    if(!d.maps.length) return;
  }
  if(SG.src === "new" && d.pps === "error" && !d.maps.length){ $("#sgList").innerHTML = `<div class="hint" style="margin:0">Couldn't get the map list from osu-pps.com (${esc(d.pps_error || "offline?")}). Check your internet and try again.</div>`; return; }
  if(!d.maps.length){ const c0 = $("#sgCnt"); if(c0) c0.textContent = "0"; $("#sgList").innerHTML = `<div class="hint" style="margin:0">No ranked maps ${SG.src === "lib" ? "in your library" : SG.src === "new" ? "you don't have yet" : ""} fit ${SG.mods} · ${sgGoalName()} (${d.window ? d.window[0].toFixed(1) + "–" + d.window[1].toFixed(1) + "★" : ""}). Try another goal, length or mod.</div>`; return; }
  await sgList(d, run);
}

function sgGoalName(){ return { farm: "farm pp", improve: "improve", chill: "chill" }[SG.goal]; }

function sgSkillHTML(d){
  const box = $("#sgSkill"), st = $("#sgStat"); if(!box) return;
  const s = d && d.skill;
  if(!s){ box.innerHTML = `<div class="hint" style="margin:0">${d ? "No plays yet to judge your skill from." : "Couldn't load suggestions."}</div>`; return; }
  const win = d.window || [s.lo, s.hi], aw = d.auto_window || win;
  const lo = Math.max(0, Math.floor(Math.min(s.min, win[0], aw[0]) - .6)), hi = Math.ceil(Math.max(s.max, win[1], aw[1]) + .6), X = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100));
  // your own plays with these mods, as a star histogram
  const g = d.mods, me = typeof homeMe === "function" ? homeMe() : null;
  const fit = p => { const m = p.mods || [], dt = m.includes("DT") || m.includes("NC"), hr = m.includes("HR"); return /DT/.test(g) ? dt : /HR/.test(g) ? hr && !dt : !dt && !hr; };
  const st_ = plays.filter(p => p.player === me && p.stars > 1 && fit(p)).map(p => p.stars), N = 34, bins = Array(N).fill(0);
  st_.forEach(v => { const i = Math.floor((v - lo) / (hi - lo) * N); if(i >= 0 && i < N) bins[i]++; });
  const bm = Math.max(1, ...bins);
  box.innerHTML = `<div class="hd2"><h3>${shI("star")}Skill range <small>${s.src === "estimated" ? `estimated – only ${s.n} ${esc(d.mods)} plays` : `from ${s.n} ${esc(d.mods)} plays`} · usual acc ${s.acc.toFixed(1)} %</small></h3>
      ${d.custom ? `<button class="btn small" id="sgAuto">Back to auto (${aw[0].toFixed(1)}–${aw[1].toFixed(1)}★)</button>` : `<small style="color:var(--ink3)">drag to pick your own range</small>`}</div>
    <div class="sgsk"><div class="dual" id="sgDual"><div class="tr"></div><div class="au" style="left:${X(aw[0])}%;width:${X(aw[1]) - X(aw[0])}%" title="auto range for ${sgGoalName()}"></div><div class="fl" id="sgFl"></div>
      <input type="range" id="sgLo" min="${lo}" max="${hi}" step="0.05" value="${win[0]}"><input type="range" id="sgHi" min="${lo}" max="${hi}" step="0.05" value="${win[1]}"><b id="sgBLo"></b><b id="sgBHi"></b></div>
      <div class="sghist" title="Your ${esc(d.mods)} plays by star rating">${bins.map((c, i) => { const v = lo + (i + .5) / N * (hi - lo); return `<i class="${v >= win[0] && v <= win[1] ? "in" : ""}" style="height:${c ? 8 + c / bm * 92 : 3}%"></i>`; }).join("")}</div></div>
    <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink3);margin:6px 6px 0"><span>${lo.toFixed(1)}★</span><span>comfortable ${s.lo.toFixed(1)}–${s.hi.toFixed(1)}★ · best ${esc(d.mods)} play ${s.best_star.toFixed(1)}★ · dashed = auto</span><span>${hi.toFixed(1)}★</span></div>`;
  const L = $("#sgLo"), H = $("#sgHi"), paint = () => { let a = +L.value, b = +H.value; if(a > b - .2){ if(document.activeElement === L) L.value = a = b - .2; else H.value = b = a + .2; }
    $("#sgFl").style.cssText = `left:${X(a)}%;width:${X(b) - X(a)}%`; const bl = $("#sgBLo"), bh = $("#sgBHi"); bl.style.left = X(a) + "%"; bl.textContent = a.toFixed(2) + " ★"; bh.style.left = X(b) + "%"; bh.textContent = b.toFixed(2) + " ★"; };
  paint(); L.oninput = H.oninput = paint;
  L.onchange = H.onchange = () => { SG.lo = (+L.value).toFixed(2); SG.hi = (+H.value).toFixed(2); renderSuggest(); };
  const au = $("#sgAuto"); if(au) au.onclick = () => { SG.lo = SG.hi = null; renderSuggest(); };
  const top = d.top || [], t50 = top.length >= 50 ? top[49] : top.length ? top[top.length - 1] : null;
  const found = SG.src === "new" ? (d.pool_new ?? 0) : (d.pool || 0) + (SG.src === "both" ? d.pool_new || 0 : 0);
  if(st) st.innerHTML = `<div><div class="l">${shI("suggest")} Maps found</div><div class="v">${found.toLocaleString()}</div><div class="l">${SG.src === "new" ? "to download" : SG.src === "both" ? "library + new" : "in your library"}</div></div>
    <div><div class="l">#50 top play</div><div class="v">${t50 != null ? Math.round(t50) : "–"}<small style="font-size:14px"> pp</small></div><div class="l">${d.stream_bpm ? "stream ≈ " + Math.round(d.stream_bpm) + " BPM" : ""}</div></div>`;
}

/* profile pp you'd gain: your top plays weighted 100 % · 95 % · 90 % …, with the new play sorted in */
function sgGain(top, pp, old){
  const L = top.slice(); if(old){ const i = L.findIndex(v => Math.abs(v - old) < .5); if(i >= 0) L.splice(i, 1); }
  const W = a => a.slice(0, 100).reduce((s, v, i) => s + v * Math.pow(.95, i), 0);
  const before = W(top), after = W([...L, pp].sort((a, b) => b - a));
  return after - before;
}

async function sgList(d, run){
  const box = $("#sgList"); const s = d.skill, bits = SG_MODBITS[d.mods] ?? 0, top = d.top || [];
  $("#sgTitle").textContent = `Suggested maps · ${d.mods} · ${sgGoalName()}`; SG.rows = null;
  box.innerHTML = `<div class="hint" style="margin:0" id="sgProg">Working out pp for ${d.maps.length} maps…</div>`;
  let m; try{ m = await rosu(); }catch(e){ box.innerHTML = `<div class="hint" style="margin:0">The pp calculator isn't ready yet – try again in a moment.</div>`; return; }
  const rows = [];
  const texts = {};
  const grab = x => fetch(x.remote ? `/api/suggest/osuweb/${x.bid}` : `/api/suggest/osu/${x.md5}`).then(r => r.ok ? r.text() : null).catch(() => null);
  for(let i = 0; i < d.maps.length; i++){
    if(run !== SG.run || VIEW !== "suggest") return;
    const x = d.maps[i];
    if(!(i in texts)) for(let k = i; k < Math.min(i + 4, d.maps.length); k++) texts[k] = grab(d.maps[k]);
    try{
      const text = await texts[i];
      if(!text) continue;
      const map = new m.Beatmap(text);
      try{
        const pp = a => new m.Performance({ mods: bits, accuracy: a }).calculate(map);
        const p95 = pp(95), p98 = pp(98), p100 = pp(100), mine = pp(Math.min(100, s.acc));
        x.pp = [p95.pp, p98.pp, p100.pp]; x.mine = mine.pp; x.stars = p100.difficulty.stars; x.approx = false;
        x.gain = sgGain(top, mine.pp, x.played && x.played.pp);
      } finally { try{ map.free(); }catch(_){} }
      // osu!.db can hold old / missing star ratings: keep only maps whose real stars are still in range
      const tol = x.remote ? .1 : .3;
      if(!d.window || (x.stars >= d.window[0] - tol && x.stars <= d.window[1] + tol)) rows.push(x);
    }catch(_){ }
    if(i % 5 === 4){ const pr = $("#sgProg"); if(pr) pr.textContent = `Working out pp… ${i + 1} / ${d.maps.length}`; await new Promise(r => setTimeout(r, 0)); }
  }
  if(run !== SG.run || VIEW !== "suggest") return;
  SG.rows = rows; sgPaint(rows, d);
}

function sgPaint(rows, d){
  const box = $("#sgList"); if(!box) return; const s = d.skill, top = d.top || [];
  const sure = top.length >= 100;      // profile gain only means something when we know your whole top 100
  const fitSort = (a, b) => SG.goal === "improve" ? a.stars - b.stars : SG.goal === "farm" && SG.src === "new" ? b.ow - a.ow : sure ? b.gain - a.gain || b.mine - a.mine : b.mine - a.mine;
  rows = [...rows].sort({ pp: (a, b) => b.mine - a.mine, stars: (a, b) => b.stars - a.stars, bpm: (a, b) => b.bpm - a.bpm, len: (a, b) => a.len - b.len }[SG.sort] || fitSort);
  const cnt = $("#sgCnt"); if(cnt) cnt.textContent = rows.length;
  const show = rows.slice(0, SG.view === "grid" ? 30 : 25);
  if(!show.length){ box.innerHTML = `<div class="hint" style="margin:0">None of the ${d.maps.length} maps picked turned out to be in your range once their pp were worked out. Try another goal or mod.</div>`; return; }
  const fmt = s2 => Math.floor(s2 / 60) + ":" + String(Math.round(s2 % 60)).padStart(2, "0");
  const sc = v => v >= 6.5 ? "#ff8097" : v >= 5.3 ? "#fbbf24" : v >= 4 ? "#7dd3fc" : "#86efac";
  const ago = t => { if(!t) return ""; const dd = (Date.now() / 1000 - t) / 86400; return dd < 1 ? "today" : dd < 2 ? "yesterday" : dd < 14 ? Math.round(dd) + " days ago" : dd < 60 ? Math.round(dd / 7) + " weeks ago" : Math.round(dd / 30) + " months ago"; };
  if(SG.view === "grid"){
    box.innerHTML = `<div class="sggrid">${show.map(x => { const bg = x.remote ? `https://assets.ppy.sh/beatmaps/${x.sid}/covers/list.jpg` : `/api/suggest/bg/${x.md5}`;
      return `<div class="sgc"><div class="im" style="background-image:url('${bg}')"><span style="color:${sc(x.stars)}">★ ${x.stars.toFixed(2)}</span></div><div class="bd">
        <div class="t">${esc(x.title)}</div><div class="d">${esc(x.artist)} · [${esc(x.version)}]</div><div class="d">${x.bpm} BPM · ${fmt(x.len)} · AR ${x.ar} OD ${x.od}${x.remote ? " · new" : ""}</div>
        <div class="pp"><span>95 % ${Math.round(x.pp[0])}</span><b>98 % ${Math.round(x.pp[1])}</b><span>100 % ${Math.round(x.pp[2])}</span></div>
        <div class="sgbtns">${x.remote ? sgDlBtn(x.sid) : `<button class="btn small" data-copy="${esc(x.title + " " + x.version)}">Copy name</button>`}${x.bid ? `<button class="btn small" data-bid="${x.bid}">osu! ↗</button>` : ""}</div></div></div>`; }).join("")}</div>`;
    sgBind(box); return;
  }
  box.innerHTML = `<div class="sgh"><span></span><span>Map</span><span>Stars</span><span>BPM</span><span>Length</span><span>pp 95 / 98 / 100 %</span><span>You ≈</span><span></span></div>
    ${show.map(x => { const g = x.gain;
      const note = x.remote ? `not in your library · ${x.passes.toLocaleString()} passes` : x.played ? `your best ${x.played.acc.toFixed(1)} % with ${esc(d.mods)} · ${ago(x.played.when)}` : x.new ? "never played" : `played, but not with ${esc(d.mods)}`;
      const bg = x.remote ? `https://assets.ppy.sh/beatmaps/${x.sid}/covers/list.jpg` : `/api/suggest/bg/${x.md5}`;
      return `<div class="sgrow" data-md5="${x.md5 || ""}">
        <div class="sgbg" style="background-image:url('${bg}')"></div>
        <div style="min-width:0"><div class="sgt">${esc(x.title)} <small>[${esc(x.version)}]</small><span class="sgtag ${x.status === "ranked" ? "r" : "a"}">${x.status}</span>${x.remote ? `<span class="sgtag n">new</span>` : ""}</div>
          <div class="sgd">${esc(x.artist)}${x.creator ? " · mapped by " + esc(x.creator) : ""} · ${note} · AR ${x.ar} OD ${x.od}${x.remote && x.ow ? ` · <span class="sgow" title="osu-pps.com farm rating: how much pp this map gives compared to how many people play it">farm ${x.ow}</span>` : ""}</div></div>
        <div style="color:${sc(x.stars)};font-weight:700">${x.stars.toFixed(2)}★</div><div>${x.bpm}</div><div>${fmt(x.len)}</div>
        <div class="sgpp">${Math.round(x.pp[0])} / ${Math.round(x.pp[1])} / <b>${Math.round(x.pp[2])}</b></div>
        <div class="sggain" title="pp at your usual ${s.acc.toFixed(1)} % with a full combo">${Math.round(x.mine)} pp${sure ? `<div style="font-size:11px;font-weight:600;color:${g < .5 ? "var(--ink3)" : "#86efac"}">${g < .5 ? "profile ± 0" : "profile +" + Math.round(g)}</div>` : ""}</div>
        <div class="sgbtns">${x.remote ? sgDlBtn(x.sid) : `<button class="btn small" data-copy="${esc(x.title + " " + x.version)}" title="Copy, then paste into osu!'s song search">Copy name</button>`}${x.bid ? `<button class="btn small${x.remote ? "" : " primary"}" data-bid="${x.bid}">osu! ↗</button>` : ""}</div></div>`; }).join("")}
    <div class="hint" style="margin-top:6px">“You ≈” = pp at your usual ${s.acc.toFixed(1)} % with a full combo${sure ? " · profile = how much your total pp would rise" : ` · the profile gain shows once osu!review knows 100 of your plays (now ${top.length})`} · only ranked / approved maps give pp${d.maps.some(x => x.remote) ? ` · new maps from <a href="#" data-pps>osu-pps.com</a> (grumd), downloads without video from a beatmap mirror (catboy.best / nerinyan.moe) and open straight in osu!` : ""}</div>`;
  sgBind(box);
}

function sgBind(box){
  box.querySelectorAll("[data-pps]").forEach(a => a.onclick = e => { e.preventDefault(); api(`/api/suggest/web/pps`, { method: "POST", body: "{}" }); });
  box.querySelectorAll("[data-dl]").forEach(b => b.onclick = () => sgDownload(+b.dataset.dl));
  box.querySelectorAll("[data-bid]").forEach(b => b.onclick = () => api(`/api/suggest/web/${b.dataset.bid}`, { method: "POST", body: "{}" }));
  box.querySelectorAll("[data-copy]").forEach(b => b.onclick = async () => { try{ await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied ✓"; setTimeout(() => b.textContent = "Copy name", 1500); }catch(_){ b.textContent = "Can't copy"; } });
}

function sgDlBtn(sid){
  const j = SG.dl[sid];
  if(j && j.state === "done") return `<button class="btn small dl done" data-dl="${sid}" title="Downloaded – osu! imports it. Click to open it again">In osu! ✓</button>`;
  if(j && j.state === "loading") return `<button class="btn small dl" data-dl="${sid}" disabled>${Math.round((j.progress || 0) * 100)} %</button>`;
  if(j && j.state === "error") return `<button class="btn small dl primary" data-dl="${sid}" title="${esc(j.error || "")}">Retry ↓</button>`;
  return `<button class="btn small dl primary" data-dl="${sid}" title="Download the map (no video) and open it in osu!">Download ↓</button>`;
}

async function sgDownload(sid){
  const paint = () => document.querySelectorAll(`[data-dl="${sid}"]`).forEach(b => { b.outerHTML = sgDlBtn(sid); });
  const rebind = () => document.querySelectorAll(`[data-dl="${sid}"]`).forEach(b => b.onclick = () => sgDownload(sid));
  if(SG.dl[sid] && SG.dl[sid].state === "done"){ SG.dl[sid] = null; }
  try{ SG.dl[sid] = await api(`/api/suggest/download/${sid}`, { method: "POST", body: "{}" }); }catch(e){ SG.dl[sid] = { state: "error", error: String(e) }; }
  paint(); rebind();
  while(SG.dl[sid] && SG.dl[sid].state === "loading"){
    await new Promise(r => setTimeout(r, 400));
    try{ const all = await api("/api/suggest/downloads"); SG.dl[sid] = all[sid] || all[String(sid)] || SG.dl[sid]; }catch(_){ }
    paint(); rebind();
  }
}
