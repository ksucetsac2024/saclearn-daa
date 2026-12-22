"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const INF = Infinity;
const fmt = v => (v === INF ? "∞" : v === -INF ? "−∞" : (typeof v === "number" && v < 0 ? "−" + (-v) : String(v)));
const r2 = x => Math.round(x * 100) / 100;
let _uid = 0;
const uid = p => p + "_" + (++_uid);
const clone = o => JSON.parse(JSON.stringify(o));
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const natCmp = (a, b) => {
  const na = Number(a), nb = Number(b);
  if (!isNaN(na) && !isNaN(nb) && String(a).trim() !== "" && String(b).trim() !== "") return na - nb;
  return String(a).localeCompare(String(b), undefined, { numeric: true });
};

const PKEY = "daa-guide-progress-v1";
const FKEY = "sacdaa:fc";
const TKEY = "sacdaa:theme";

const store = {
  get(k, d) {
    try {
      const p = new URLSearchParams(window.location.search);
      if (p.has("sync")) {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(p.get("sync")))));
        if (decoded && typeof decoded === "object" && "topics" in decoded) {
          localStorage.setItem(k, JSON.stringify(decoded.topics || {}));
          if (Array.isArray(decoded.fc)) localStorage.setItem(FKEY, JSON.stringify(decoded.fc));
          const url = new URL(window.location.href);
          url.searchParams.delete("sync");
          window.history.replaceState({}, "", url.pathname + url.hash);
          return decoded.topics || d;
        }
        localStorage.setItem(k, JSON.stringify(decoded));
        const url = new URL(window.location.href);
        url.searchParams.delete("sync");
        window.history.replaceState({}, "", url.pathname + url.hash);
        return decoded;
      }
      const v = localStorage.getItem(k);
      return v == null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      window.dispatchEvent(new CustomEvent("saclearn:progress", { detail: { course: "daa", progress: v } }));
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "SACLEARN_PROGRESS_UPDATE", course: "daa", data: v }, "*");
      }
    } catch {}
  },
  exportSyncUrl(k) {
    const payload = { topics: JSON.parse(localStorage.getItem(k) || "{}"), fc: JSON.parse(localStorage.getItem(FKEY) || "[]") };
    const enc = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    const url = new URL(window.location.href);
    url.searchParams.set("sync", enc);
    return url.toString();
  }
};

function parseNums(s) {
  return String(s).split(/[\s,;]+/).filter(x => x !== "").map(x => {
    const v = Number(x);
    if (isNaN(v)) throw new Error(`"${x}" is not a number.`);
    return v;
  });
}
function parseList(s) { return String(s).split(/[\s,;]+/).filter(x => x !== ""); }

function hydrateIcons(root = document) {
  $$("[data-ico]", root).forEach(el => {
    const sz = Number(el.dataset.sz) || 18;
    el.innerHTML = ic(el.dataset.ico, sz);
  });
}

function toast(msg) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("on");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("on"), 2200);
}

function applyTheme(t, announce = false) {
  const theme = t === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(TKEY, theme); } catch {}
  $$('meta[name="theme-color"]').forEach(m => { m.content = theme === "dark" ? "#080e0d" : "#fbfaf7"; });
  $$("[data-theme-btn]").forEach(b => {
    b.innerHTML = ic(theme === "dark" ? "sun" : "moon", 17);
    b.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    b.setAttribute("title", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  });
  window.dispatchEvent(new Event("themechange"));
  if (announce) toast(theme === "dark" ? "Obsidian dark theme" : "Warm paper light theme");
}

function wireTheme() {
  const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(cur, false);
  $$("[data-theme-btn]").forEach(b => {
    b.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true));
  });
}

function makePlayer(host, render, onBeforeAction) {
  host.classList.add("player");
  host.innerHTML = `<div class="stage"></div><div class="cap" aria-live="polite"></div>
  <div class="ctrl">
    <button class="btn sm" data-a="first" title="First step" aria-label="First step">${ic("skipBack", 14)}</button>
    <button class="btn sm" data-a="prev">${ic("chevLeft", 14)} Back</button>
    <span class="cnt"></span>
    <button class="btn sm pri" data-a="next">Next ${ic("chevRight", 14)}</button>
    <button class="btn sm" data-a="last" title="Last step" aria-label="Last step">${ic("skipFwd", 14)}</button>
    <button class="btn sm" data-a="play">${ic("play", 14)} Play</button>
    <input type="range" min="0" max="0" value="0" aria-label="Jump to step">
    <button class="btn sm btn-challenge" data-a="challenge" title="Active recall mode: predict before seeing">${ic("bulb", 14)} Challenge</button>
  </div>`;
  const stage = $(".stage", host), cap = $(".cap", host), cnt = $(".cnt", host), rng = $("input[type=range]", host);
  const bPlay = $('[data-a="play"]', host);
  let frames = [], i = 0, timer = null, challenge = false;
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    bPlay.innerHTML = `${ic("play", 14)} Play`;
  }
  function show() {
    const f = frames[i];
    if (!f) { stage.innerHTML = ""; cap.innerHTML = ""; cnt.textContent = "–"; return; }
    try { stage.innerHTML = render(f, i, frames); } catch (e) { stage.innerHTML = `<p class="err">${esc(e.message)}</p>`; console.error(e); }
    if (challenge && i > 0 && f.msg) {
      cap.innerHTML = `<div class="cap-challenge"><span>${ic("bulb", 15)} <b>Predict:</b> Work out step ${i + 1} on paper first.</span><button class="btn sm pri reveal-step-btn" type="button">Reveal</button></div>`;
      const rev = cap.querySelector(".reveal-step-btn");
      if (rev) rev.addEventListener("click", () => { cap.innerHTML = f.msg || ""; });
    } else {
      cap.innerHTML = f.msg || "";
    }
    cnt.textContent = `Step ${i + 1} / ${frames.length}`;
    rng.max = Math.max(0, frames.length - 1);
    rng.value = i;
    $('[data-a="prev"]', host).disabled = $('[data-a="first"]', host).disabled = i === 0;
    $('[data-a="next"]', host).disabled = $('[data-a="last"]', host).disabled = i === frames.length - 1;
  }
  $(".ctrl", host).addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (onBeforeAction) onBeforeAction();
    const a = b.dataset.a;
    if (a === "challenge") {
      challenge = !challenge;
      b.classList.toggle("on", challenge);
      show();
      return;
    }
    if (a === "play") {
      if (timer) { stop(); return; }
      if (i >= frames.length - 1) i = 0;
      bPlay.innerHTML = `${ic("pause", 14)} Pause`;
      show();
      timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; show(); }, 1300);
      return;
    }
    stop();
    if (a === "first") i = 0; else if (a === "last") i = frames.length - 1;
    else if (a === "prev") i = Math.max(0, i - 1); else if (a === "next") i = Math.min(frames.length - 1, i + 1);
    show();
  });
  rng.addEventListener("input", () => { stop(); i = +rng.value; show(); });
  return { load(fs, start = 0) { stop(); frames = fs; i = Math.min(start, fs.length - 1); show(); }, stop };
}

const WIDGETS = {};
function bench(id, spec) { WIDGETS[id] = spec; }
function initWidget(el) {
  if (el.dataset.ready) return;
  el.dataset.ready = "1";
  const spec = WIDGETS[el.id]; if (!spec) return;
  const top = $(".bench-top", el);
  if (top && !$(".bench-focus-btn", top)) {
    const fb = document.createElement("button");
    fb.type = "button";
    fb.className = "bench-focus-btn";
    fb.title = "Fullscreen focus mode (Esc to exit)";
    fb.innerHTML = `${ic("max", 13)} Focus`;
    fb.addEventListener("click", () => {
      const active = el.classList.toggle("focus-mode");
      fb.innerHTML = active ? `${ic("min", 13)} Exit` : `${ic("max", 13)} Focus`;
      document.body.style.overflow = active ? "hidden" : "";
    });
    top.appendChild(fb);
  }
  let errBox = $(".err", el);
  if (!errBox) { errBox = document.createElement("div"); errBox.className = "err"; const pl = $(".player, .out", el); el.insertBefore(errBox, pl || null); }
  let tmr = null, dirty = false;
  const run = () => {
    clearTimeout(tmr); tmr = null; dirty = false;
    errBox.textContent = "";
    try {
      const res = spec.build(el);
      if (player) { if (!res || !res.length) throw new Error("Nothing to show for this input."); player.load(res); }
    } catch (e) { errBox.textContent = e.message; console.error(e); }
  };
  const flush = () => { if (dirty) run(); };
  const player = spec.render ? makePlayer($(".player", el), spec.render, flush) : null;
  $$("input, select, textarea", el).forEach(inp => {
    inp.addEventListener("change", run);
    if (inp.type === "range" || inp.tagName !== "SELECT") {
      inp.addEventListener("input", () => {
        dirty = true;
        clearTimeout(tmr);
        tmr = setTimeout(run, inp.type === "range" ? 0 : 350);
      });
    }
    if (inp.tagName === "INPUT" && inp.type !== "checkbox" && inp.type !== "range") inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); run(); } });
  });
  $$(".chip[data-fill]", el).forEach(c => c.addEventListener("click", () => {
    const vals = JSON.parse(c.dataset.fill);
    for (const k in vals) {
      const inp = el.querySelector("#" + k);
      if (!inp) continue;
      if (inp.type === "checkbox") inp.checked = !!vals[k]; else inp.value = vals[k];
    }
    run();
  }));
  if (spec.init) spec.init(el);
  run();
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    const f = document.querySelector(".bench.focus-mode");
    if (f) {
      f.classList.remove("focus-mode");
      const btn = f.querySelector(".bench-focus-btn");
      if (btn) btn.innerHTML = `${ic("max", 13)} Focus`;
      document.body.style.overflow = "";
    }
  }
});

const MK_KINDS = ["", "hi", "ok", "bad", "tree", "back", "fwd", "cross", "ink"];
function svgDefs(id) {
  return `<defs>${MK_KINDS.map(k => `<marker id="${id}-${k || "d"}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk ${k}" d="M0,0 L10,5 L0,10 z"/></marker>`).join("")}</defs>`;
}
function circleLayout(ids, cx = 200, cy = 170, R = null) {
  const n = ids.length, pos = {};
  R = R || Math.max(90, Math.min(200, 34 * n / Math.PI));
  ids.forEach((id, k) => {
    const a = -Math.PI / 2 + 2 * Math.PI * k / n;
    pos[id] = { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  });
  return pos;
}
function drawGraph(g, opt = {}) {
  const R = g.r || 17, id = uid("g");
  const P = {}; g.nodes.forEach(n => P[n.id] = n);
  const xs = g.nodes.map(n => n.x), ys = g.nodes.map(n => n.y);
  const pad = 34;
  const minx = Math.min(...xs) - pad - 10, maxx = Math.max(...xs) + pad + 10, miny = Math.min(...ys) - pad, maxy = Math.max(...ys) + pad + 10;
  const W = maxx - minx, H = maxy - miny;
  const has = new Set(g.edges.map(e => e.u + "→" + e.v));
  let out = `<svg viewBox="${minx} ${miny} ${W} ${H}" width="${Math.min(W * (opt.scale || 1), opt.maxW || 620)}" role="img" aria-label="${esc(opt.aria || "graph")}">${svgDefs(id)}`;
  let labels = "";
  for (const e of g.edges) {
    const a = P[e.u], b = P[e.v]; if (!a || !b) continue;
    const cls = e.cls || "";
    const mk = g.directed ? ` marker-end="url(#${id}-${MK_KINDS.includes(cls) && cls ? cls : "d"})"` : "";
    if (e.u === e.v) {
      out += `<path class="e ${cls}" d="M${a.x - 8},${a.y - R + 2} C${a.x - 30},${a.y - R - 40} ${a.x + 30},${a.y - R - 40} ${a.x + 8},${a.y - R + 2}"${mk}/>`;
      if (e.w !== undefined || e.label) labels += wlabel(a.x, a.y - R - 34, e.label ?? fmt(e.w));
      continue;
    }
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const curved = g.directed && has.has(e.v + "→" + e.u);
    if (curved) {
      const nx = -uy, ny = ux, off = 22;
      const cx = (a.x + b.x) / 2 + nx * off, cy = (a.y + b.y) / 2 + ny * off;
      const s = toward(a, cx, cy, R), t = toward(b, cx, cy, R + 2);
      out += `<path class="e ${cls}" d="M${s.x},${s.y} Q${cx},${cy} ${t.x},${t.y}"${mk}/>`;
      if (e.w !== undefined || e.label) labels += wlabel((a.x + b.x) / 2 + nx * off * 0.62, (a.y + b.y) / 2 + ny * off * 0.62, e.label ?? fmt(e.w));
    } else {
      const sx = a.x + ux * R, sy = a.y + uy * R, tx = b.x - ux * (R + (g.directed ? 2 : 0)), ty = b.y - uy * (R + (g.directed ? 2 : 0));
      out += `<line class="e ${cls}" x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}"${mk}/>`;
      if (e.w !== undefined || e.label) {
        const t = e.lpos ?? 0.5;
        labels += wlabel(a.x + dx * t, a.y + dy * t, e.label ?? fmt(e.w));
      }
    }
  }
  out += labels;
  for (const n of g.nodes) {
    out += `<g class="n ${n.cls || ""}"><circle cx="${n.x}" cy="${n.y}" r="${R}"/><text class="lbl" x="${n.x}" y="${n.y + 5}" text-anchor="middle">${esc(n.label ?? n.id)}</text>`;
    if (n.sub !== undefined && n.sub !== "") out += `<text class="sub${n.subHot ? " hot" : ""}" x="${n.x}" y="${n.y + R + 14}" text-anchor="middle">${esc(n.sub)}</text>`;
    out += `</g>`;
  }
  return out + `</svg>`;
}
function toward(c, x, y, R) { const dx = x - c.x, dy = y - c.y, L = Math.hypot(dx, dy) || 1; return { x: c.x + dx / L * R, y: c.y + dy / L * R }; }
function wlabel(x, y, t) {
  const s = String(t), w = 8 * s.length + 8;
  return `<rect class="wtbg" x="${x - w / 2}" y="${y - 10}" width="${w}" height="18" rx="4"/><text class="wt" x="${x}" y="${y + 4}" text-anchor="middle">${esc(s)}</text>`;
}
function parseGraph(text, { directed = false, weighted = false } = {}) {
  const nodes = [], seen = new Set(), edges = [], keys = new Set();
  const addN = x => { if (!seen.has(x)) { seen.add(x); nodes.push(x); } };
  for (let raw of String(text).split(/\n|;/)) {
    const line = raw.replace(/[(),]/g, " ").replace(/->|→|—|–/g, " ").trim();
    if (!line) continue;
    const t = line.split(/\s+/);
    if (t.length === 1) { addN(t[0]); continue; }
    const [u, v] = t; let w = t[2] !== undefined ? Number(t[2]) : undefined;
    if (weighted && (w === undefined || isNaN(w))) throw new Error(`Edge "${raw.trim()}" needs a weight: write it as "u v weight".`);
    if (!weighted) w = undefined;
    addN(u); addN(v);
    const k = directed ? u + "|" + v : [u, v].sort().join("|");
    if (keys.has(k)) continue;
    keys.add(k);
    edges.push({ u, v, w });
  }
  if (!nodes.length) throw new Error("Enter at least one edge, one per line, like: A B 4");
  return { nodes, edges, directed };
}
function adjOf(G) {
  const adj = {}; G.nodes.forEach(n => adj[n] = []);
  for (const e of G.edges) {
    adj[e.u].push({ v: e.v, w: e.w, e });
    if (!G.directed && e.u !== e.v) adj[e.v].push({ v: e.u, w: e.w, e });
  }
  for (const k in adj) adj[k].sort((a, b) => natCmp(a.v, b.v));
  return adj;
}
function positionsFor(G, preset) {
  if (preset && G.nodes.every(n => preset[n])) return preset;
  return circleLayout([...G.nodes].sort(natCmp));
}
function viewGraph(G, pos, { ncls = {}, nsub = {}, ecls = () => "", directed = G.directed, hot = {} } = {}) {
  return {
    directed,
    nodes: G.nodes.map(id => ({ id, x: pos[id].x, y: pos[id].y, cls: ncls[id] || "", sub: nsub[id], subHot: hot[id] })),
    edges: G.edges.map(e => ({ u: e.u, v: e.v, w: e.w, cls: ecls(e) || "" }))
  };
}
const ekey = (u, v, directed) => directed ? u + "|" + v : [u, v].sort().join("|");

function layoutTree(roots, { nodeW = n => n.w || 34, gap = 14, levelH = 64 } = {}) {
  const next = [], all = [];
  function shift(n, dx) { n.x += dx; (n.children || []).forEach(c => shift(c, dx)); }
  function bump(n) { const d = n.depth; next[d] = Math.max(next[d] ?? -Infinity, n.x + n.w / 2 + gap); (n.children || []).forEach(bump); }
  function rec(n, d) {
    n.depth = d; n.w = nodeW(n); all.push(n);
    const kids = n.children || [];
    if (!kids.length) n.x = (next[d] ?? 0) + n.w / 2;
    else {
      kids.forEach(c => rec(c, d + 1));
      n.x = (kids[0].x + kids[kids.length - 1].x) / 2;
      const minX = (next[d] ?? 0) + n.w / 2;
      if (n.x < minX) { shift(n, minX - n.x); bump(n); }
    }
    next[d] = n.x + n.w / 2 + gap;
  }
  roots.forEach(r => rec(r, 0));
  all.forEach(n => n.y = n.depth * levelH);
  return all;
}
function drawTree(roots, opt = {}) {
  const R = opt.r || 17;
  const all = layoutTree(roots, { nodeW: opt.nodeW || (n => n.box ? n.box : 2 * R + 6), gap: opt.gap ?? 14, levelH: opt.levelH || 64 });
  if (!all.length) return `<p class="faint">(empty)</p>`;
  const pad = 26;
  const minx = Math.min(...all.map(n => n.x - n.w / 2)) - pad, maxx = Math.max(...all.map(n => n.x + n.w / 2)) + pad;
  const maxy = Math.max(...all.map(n => n.y)) + R + pad + (opt.extraBottom || 16);
  const miny = -R - pad + 6;
  const W = maxx - minx, H = maxy - miny;
  const id = uid("t");
  let s = `<svg viewBox="${minx} ${miny} ${W} ${H}" width="${Math.min(W * (opt.scale || 1), opt.maxW || 900)}" role="img" aria-label="${esc(opt.aria || "tree")}">${svgDefs(id)}`;
  for (const n of all) for (const c of n.children || []) {
    const cls = c.ecls || "";
    const y1 = n.y + (n.box ? 14 : R), y2 = c.y - (c.box ? 14 : R);
    s += `<line class="e ${cls}" x1="${n.x}" y1="${y1}" x2="${c.x}" y2="${y2}"${opt.arrowsUp ? ` marker-start="url(#${id}-ink)"` : ""}/>`;
    if (c.elabel) s += `<text class="faint" x="${(n.x + c.x) / 2 + (c.x < n.x ? -6 : 6)}" y="${(y1 + y2) / 2 + 4}" text-anchor="${c.x < n.x ? "end" : c.x > n.x ? "start" : "middle"}">${esc(c.elabel)}</text>`;
  }
  for (const n of all) {
    if (n.box) {
      s += `<g class="n ${n.cls || ""}"><rect x="${n.x - n.box / 2}" y="${n.y - 14}" width="${n.box}" height="28" rx="5"/><text class="${n.small ? "sub" : "lbl"} mono" x="${n.x}" y="${n.y + 5}" text-anchor="middle" style="font-size:${n.fs || 13}px">${esc(n.label)}</text></g>`;
    } else {
      s += `<g class="n ${n.cls || ""}"><circle cx="${n.x}" cy="${n.y}" r="${R}"/><text class="lbl" x="${n.x}" y="${n.y + 5}" text-anchor="middle">${esc(n.label)}</text></g>`;
    }
    if (n.note !== undefined && n.note !== "") s += `<text class="sub${n.noteHot ? " hot" : ""}" x="${n.x + (n.box ? 0 : R + 4)}" y="${n.box ? n.y + 30 : n.y - R + 2}" text-anchor="${n.box ? "middle" : "start"}">${esc(n.note)}</text>`;
    if (n.under !== undefined) s += `<text class="sub${n.underHot ? " hot" : ""}" x="${n.x}" y="${n.y + (n.box ? 30 : R + 14)}" text-anchor="middle">${esc(n.under)}</text>`;
  }
  return s + `</svg>`;
}
function drawBinTree(root, opt = {}) {
  if (!root) return `<p class="faint" style="padding:10px">(empty tree)</p>`;
  const R = opt.r || 18, dx = opt.dx || 44, dy = opt.dy || 62;
  const list = []; let rank = 0;
  (function walk(n, d) { if (!n) return; walk(n.l, d + 1); n._x = rank++ * dx; n._y = d * dy; list.push(n); walk(n.r, d + 1); })(root, 0);
  const W = (rank - 1) * dx + 2 * R + 60, H = Math.max(...list.map(n => n._y)) + 2 * R + 40;
  let s = `<svg viewBox="${-R - 30} ${-R - 12} ${W} ${H}" width="${Math.min(W, opt.maxW || 900)}" role="img" aria-label="${esc(opt.aria || "binary tree")}">`;
  for (const n of list) for (const c of [n.l, n.r]) if (c) s += `<line class="e ${c.ecls || ""}" x1="${n._x}" y1="${n._y + R}" x2="${c._x}" y2="${c._y - R}"/>`;
  for (const n of list) {
    const lab = String(n.k);
    const fs = lab.length > 3 ? 11 : 14;
    s += `<g class="n ${n.cls || ""}"><circle cx="${n._x}" cy="${n._y}" r="${R}"/><text class="lbl" x="${n._x}" y="${n._y + 5}" text-anchor="middle" style="font-size:${fs}px">${esc(lab)}</text></g>`;
    if (n.note !== undefined) s += `<text class="sub${n.noteHot ? " hot" : ""}" x="${n._x + R + 2}" y="${n._y - R + 4}">${esc(n.note)}</text>`;
  }
  return s + `</svg>`;
}
function table(head, rows, { cls = "num", rowHead = null } = {}) {
  const cell = (x, tag = "td") => {
    if (x && typeof x === "object" && "v" in x) return `<${tag} class="${x.c || ""}">${x.raw ? x.v : esc(fmt(x.v))}</${tag}>`;
    return `<${tag}>${esc(fmt(x))}</${tag}>`;
  };
  let h = `<div class="tbl-wrap"><table class="tbl ${cls}">`;
  if (head) h += `<tr>${head.map(x => cell(x, "th")).join("")}</tr>`;
  rows.forEach((r, i) => { h += `<tr>${rowHead ? cell(rowHead[i], "th") : ""}${r.map(x => cell(x)).join("")}</tr>`; });
  return h + `</table></div>`;
}
function arr(vals, cls = []) {
  return `<div class="arr">${vals.map((v, i) => `<span class="${cls[i] || ""}">${esc(fmt(v))}</span>`).join("")}</div>`;
}
function matrixHTML(M, labels, { hl = () => "" } = {}) {
  return table(["", ...labels], M.map((row, i) => row.map((v, j) => ({ v, c: hl(i, j) }))), { rowHead: labels });
}

const STATIC = {};
let progress = store.get(PKEY, {});
let BENCH_INDEX = [];
let heroCleanup = null;
let waCleanup = null;
let prevRouteKey = null;

const DAA_CHAT = [
  ["me", "Hey SAC, Master theorem and DP tables are stressing me out."],
  ["sac", "We have got you. All 25 DAA topics are broken down step by step."],
  ["me", "Even AVL rotations and Matrix Chain Multiplication?"],
  ["sac", "Especially those. Type your own keys or dimensions and trace every step live."],
  ["me", "Can I test myself before the KTU exam too?"],
  ["sac", "Yes — 40 flashcards, 84 MCQs, and a 60-mark Model Paper with marking schemes."],
  ["me", "And is all of this free?"],
  ["sac", "Always. Made by CET students, for students."]
];

function startAboutChat() {
  const root = $("#about-wa");
  if (!root || waCleanup) return;
  const box = $("[data-wa-b]", root), st = $("[data-wa-st]", root);
  if (!box || !st) return;
  const T = [];
  let dead = false, running = false;
  const later = (fn, ms) => { const id = setTimeout(() => { if (!dead && root.isConnected) fn(); }, ms); T.push(id); };
  const time = i => {
    const t = new Date(2026, 0, 1, 9, 41 + i);
    return t.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toLowerCase();
  };
  const bubble = (who, txt, i) => {
    const b = document.createElement("div");
    b.className = "wa-m " + who;
    b.innerHTML = `<span>${esc(txt)}</span><i>${time(i)}${who === "me" ? '<svg width="16" height="11" viewBox="0 0 16 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m1 6 3 3 6-8"/><path d="m6 6 3 3 6-8"/></svg>' : ""}</i>`;
    box.appendChild(b);
    box.scrollTop = box.scrollHeight;
    return b;
  };
  const typing = () => {
    const t = document.createElement("div");
    t.className = "wa-m sac wa-typing";
    t.innerHTML = "<span><b></b><b></b><b></b></span>";
    box.appendChild(t);
    box.scrollTop = box.scrollHeight;
    return t;
  };
  if (RM) {
    box.innerHTML = "";
    DAA_CHAT.forEach(([w, t], i) => bubble(w, t, i));
    $$(".wa-m.me i", box).forEach(x => x.classList.add("read"));
    waCleanup = () => { dead = true; };
    return;
  }
  const play = () => {
    if (running || dead) return;
    running = true;
    box.innerHTML = "";
    let t = 400;
    DAA_CHAT.forEach(([w, txt], i) => {
      if (w === "sac") {
        later(() => { st.textContent = "typing…"; }, t);
        const k = [];
        later(() => k.push(typing()), t);
        t += 850 + txt.length * 14;
        later(() => {
          k.forEach(x => x.remove());
          st.textContent = "online";
          bubble("sac", txt, i);
          const last = $$(".wa-m.me i", box).pop();
          if (last) last.classList.add("read");
        }, t);
        t += 650;
      } else {
        t += 450;
        later(() => bubble("me", txt, i), t);
        t += 850;
      }
    });
    later(() => {
      running = false;
      box.classList.add("fade");
      later(() => { box.classList.remove("fade"); if (!dead) play(); }, 550);
    }, t + 3000);
  };
  play();
  waCleanup = () => { dead = true; T.forEach(clearTimeout); T.length = 0; running = false; box.innerHTML = ""; };
}

function topics() { return $$(".topic").filter(t => t.dataset.mod && t.dataset.mod !== "0"); }

function setDone(id, val, silent = false) {
  progress[id] = !!val;
  store.set(PKEY, progress);
  paintProgress();
  if (!silent) toast(val ? "Topic marked as done" : "Topic marked incomplete");
}

function paintProgress() {
  const ts = topics(), n = ts.length, d = ts.filter(t => progress[t.id]).length;
  $$("[data-tick]").forEach(el => el.classList.toggle("done", !!progress[el.dataset.tick]));
  $$(".prog-bar i").forEach(i => { if (i.id !== "fc-prog-bar") i.style.width = (n ? (100 * d) / n : 0) + "%"; });
  $$(".prog-text").forEach(el => el.textContent = `${d} / ${n}`);
  for (const m of ["1", "2", "3", "4"]) {
    const mt = ts.filter(t => t.dataset.mod === m);
    const cnt = mt.filter(t => progress[t.id]).length;
    const pct = mt.length ? Math.round((100 * cnt) / mt.length) : 0;
    $$(`.mprog[data-mod="${m}"], .rail-mod-prog[data-mod="${m}"]`).forEach(el => el.textContent = `${cnt}/${mt.length}`);
    $$(`.mod-prog-bar[data-mod="${m}"]`).forEach(el => el.style.width = pct + "%");
    $$(`.mod-pct[data-mod="${m}"]`).forEach(el => el.textContent = `${pct}% done`);
  }
  $$(".done-btn").forEach(b => {
    const id = b.dataset.id, done = !!progress[id];
    b.classList.toggle("isdone", done);
    b.innerHTML = done ? `${ic("check", 14)} Done` : "Mark as done";
  });
}

function organizeTopics() {
  const ts = topics();
  BENCH_INDEX = [];
  ts.forEach((t, k) => {
    const mod = t.dataset.mod;
    const hdr = $("header", t);
    const quizSec = $("section.quiz", t);
    const benches = $$(".bench", t);
    const mcqs = quizSec ? $$(".mcq", quizSec) : [];
    const h2Count = $$("h2", t).filter(h => !h.closest(".quiz")).length;

    benches.forEach(b => {
      const bt = $("h3", b);
      BENCH_INDEX.push({
        id: b.id,
        topicId: t.id,
        topicTitle: t.dataset.title || "",
        mod,
        title: bt ? bt.textContent.trim() : b.id,
        tag: DAA_BENCH_META[b.id] || `Module ${mod}`
      });
    });

    const kp = DAA_KEYPOINTS[t.id] || [];
    const learnPane = document.createElement("div");
    learnPane.className = "t-pane";
    learnPane.dataset.pane = "learn";

    if (kp.length) {
      const box = document.createElement("div");
      box.className = "takeaways";
      box.innerHTML = `<h3>${ic("bulb", 17)} Key points</h3><ul>${kp.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
      learnPane.appendChild(box);
    }

    const practicePane = document.createElement("div");
    practicePane.className = "t-pane";
    practicePane.dataset.pane = "practice";
    practicePane.hidden = true;

    const quizPane = document.createElement("div");
    quizPane.className = "t-pane";
    quizPane.dataset.pane = "quiz";
    quizPane.hidden = true;

    const nodes = [...t.childNodes];
    nodes.forEach(node => {
      if (node === hdr) return;
      if (node === quizSec) {
        quizPane.appendChild(node);
        return;
      }
      if (node.nodeType === 1 && node.classList.contains("bench")) {
        practicePane.appendChild(node);
        return;
      }
      learnPane.appendChild(node);
    });

    if (benches.length) {
      const intro = document.createElement("p");
      intro.className = "pane-note";
      intro.textContent = "Test your own inputs step by step. Toggle Challenge mode to predict each step on paper before revealing the trace, or open Focus mode for full-screen stepping.";
      practicePane.prepend(intro);

      const cta = document.createElement("div");
      cta.className = "practice-cta-bar";
      cta.innerHTML = `<div><b>Ready to trace it yourself?</b><small>This topic has ${benches.length} interactive ${benches.length === 1 ? "bench" : "benches"} waiting in the Practice tab.</small></div><button type="button" class="btn pri sm" data-goto-tab="practice">${ic("cpu", 14)} Open Practice ${ic("right", 14)}</button>`;
      learnPane.appendChild(cta);
    } else {
      practicePane.innerHTML = `<p class="pane-note">This topic is conceptual and proof-focused, so there is no separate stepper bench here. Review the diagrams in Learn or test yourself in Quick check.</p><button type="button" class="btn sm" data-goto-tab="quiz">${ic("checks", 14)} Go to Quick check</button>`;
    }

    if (!mcqs.length) {
      quizPane.innerHTML = `<p class="pane-note">No quick-check questions for this topic.</p>`;
    }

    if (hdr) {
      hdr.classList.add("topic-hero");
      const meta = document.createElement("div");
      meta.className = "topic-chips";
      meta.innerHTML = `<span class="chip">Module ${mod}</span><span class="chip ghost">${benches.length} ${benches.length === 1 ? "bench" : "benches"}</span><span class="chip ghost">${mcqs.length} MCQs</span>`;
      hdr.appendChild(meta);
      if (!$(".eyebrow", hdr)) {
        hdr.insertAdjacentHTML("afterbegin", `<span class="eyebrow">Module ${mod} · Topic ${k + 1} of ${ts.length}</span>`);
      }
    }

    const tabs = document.createElement("div");
    tabs.className = "tabs";
    tabs.setAttribute("role", "tablist");
    tabs.innerHTML = `<button type="button" class="tab on" role="tab" aria-selected="true" data-tab="learn">${ic("book", 15)} Learn <span class="ct">${Math.max(1, h2Count)}</span></button><button type="button" class="tab" role="tab" aria-selected="false" data-tab="practice">${ic("cpu", 15)} Practice <span class="ct">${benches.length}</span></button><button type="button" class="tab" role="tab" aria-selected="false" data-tab="quiz">${ic("checks", 15)} Quick check <span class="ct">${mcqs.length}</span></button><span class="tabs-spacer"></span><button type="button" class="btn sm done-btn" data-id="${t.id}">Mark as done</button>`;

    const jumpWrap = document.createElement("div");
    jumpWrap.className = "mobile-jump";
    jumpWrap.innerHTML = `<select aria-label="Jump to a topic" data-mjump></select>`;

    t.prepend(jumpWrap);
    if (hdr) {
      hdr.insertAdjacentElement("afterend", tabs);
      tabs.insertAdjacentElement("afterend", learnPane);
    } else {
      t.append(tabs, learnPane);
    }
    learnPane.insertAdjacentElement("afterend", practicePane);
    practicePane.insertAdjacentElement("afterend", quizPane);

    const prev = ts[k - 1], next = ts[k + 1];
    const f = document.createElement("div");
    f.className = "topic-foot";
    f.innerHTML = `${prev ? `<a class="btn" href="#${prev.id}">${ic("left", 15)} ${esc(prev.dataset.title)}</a>` : `<a class="btn" href="#home">${ic("left", 15)} Overview</a>`}<span class="sp"></span><button type="button" class="btn done-btn" data-id="${t.id}"></button>${next ? `<a class="btn pri" href="#${next.id}">${esc(next.dataset.title)} ${ic("right", 15)}</a>` : `<a class="btn pri" href="#benches">All benches ${ic("right", 15)}</a>`}`;
    t.appendChild(f);

    const setTab = name => {
      $$("[data-tab]", tabs).forEach(b => {
        const on = b.dataset.tab === name;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      [learnPane, practicePane, quizPane].forEach(p => { p.hidden = p.dataset.pane !== name; });
      if (name === "practice") $$(".bench", practicePane).forEach(initWidget);
    };
    t._setTab = setTab;
    tabs.addEventListener("click", e => {
      const b = e.target.closest("[data-tab]");
      if (b) setTab(b.dataset.tab);
    });
    t.addEventListener("click", e => {
      const gt = e.target.closest("[data-goto-tab]");
      if (gt) { setTab(gt.dataset.gotoTab); tabs.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  });

  const optHtml = ["1", "2", "3", "4"].map(m => {
    const mt = ts.filter(x => x.dataset.mod === m);
    return `<optgroup label="Module ${m} · ${esc(DAA_MODS[m].title)}">${mt.map(x => `<option value="${x.id}">${esc(x.dataset.title)}</option>`).join("")}</optgroup>`;
  }).join("");
  $$("[data-mjump]").forEach(sel => {
    sel.innerHTML = optHtml;
    const owner = sel.closest(".topic");
    if (owner) sel.value = owner.id;
    sel.addEventListener("change", () => { location.hash = "#" + sel.value; });
  });
}

function buildNav() {
  const ts = topics();
  let rail = "", home = "", pop = "";
  for (const m of ["1", "2", "3", "4"]) {
    const mt = ts.filter(t => t.dataset.mod === m);
    const items = mt.map(t => `<li><a href="#${t.id}" data-nav="${t.id}"><span class="tick" data-tick="${t.id}"></span><span>${esc(t.dataset.title)}</span></a></li>`).join("");
    rail += `<div class="rail-mod-group open" data-mod="${m}">
      <button class="rail-mod-header" type="button" aria-expanded="true">
        <span class="rail-mod-num">${m}</span>
        <span class="rail-mod-title">${esc(DAA_MODS[m].short)}</span>
        <span class="rail-mod-prog" data-mod="${m}">0/${mt.length}</span>
        <span class="rail-mod-chevron">${ic("down", 13)}</span>
      </button>
      <ul class="rail-mod-topics">${items}</ul>
    </div>`;
    home += `<article class="mod" data-reveal="${(Number(m) - 1) * 60}">
      <div class="mod-top"><span class="mod-n">0${m}</span><span class="chip ghost">${mt.length} topics</span></div>
      <h3>${esc(DAA_MODS[m].title)}</h3>
      <p class="mod-sum">${esc(DAA_MODS[m].sum)}</p>
      <ol>${mt.map(t => `<li><a href="#${t.id}"><span class="tick" data-tick="${t.id}"></span><span>${esc(t.dataset.title)}</span></a></li>`).join("")}</ol>
      <div class="mod-foot">
        <div class="mod-prog-wrap"><div class="prog-bar"><i class="mod-prog-bar" data-mod="${m}"></i></div><span class="mod-pct" data-mod="${m}">0% done</span></div>
        <a class="btn sm" href="#${mt[0].id}">Open ${ic("right", 14)}</a>
      </div>
    </article>`;
    pop += `<a role="menuitem" href="#${mt[0].id}" class="mmenu-item"><span class="mmenu-num">${m}</span><span><b>${esc(DAA_MODS[m].title)}</b><small>${mt.length} topics</small></span></a>`;
  }
  $("#rail-list").innerHTML = rail;
  $("#home-mods").innerHTML = home;
  const popList = $("#modules-popover-list");
  if (popList) popList.innerHTML = pop;

  $$(".rail-mod-header").forEach(btn => {
    btn.addEventListener("click", () => {
      const open = btn.closest(".rail-mod-group").classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  document.addEventListener("click", e => {
    const b = e.target.closest(".done-btn");
    if (b) setDone(b.dataset.id, !progress[b.dataset.id]);
  });

  const mm = $("#modules-menu");
  if (mm) {
    const btn = $("#modules-menu-btn");
    const set = o => { mm.classList.toggle("open", o); btn?.setAttribute("aria-expanded", o ? "true" : "false"); };
    btn?.addEventListener("click", e => { e.stopPropagation(); set(matchMedia("(hover:hover)").matches ? true : !mm.classList.contains("open")); });
    mm.addEventListener("mouseenter", () => matchMedia("(hover:hover)").matches && set(true));
    mm.addEventListener("mouseleave", () => matchMedia("(hover:hover)").matches && set(false));
    $$("a", mm).forEach(a => a.addEventListener("click", () => set(false)));
    document.addEventListener("click", e => { if (!mm.contains(e.target)) set(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  }
}

function animateHeroHeadline() {
  const el = $("#hero-title-text");
  if (!el || RM) return;
  let delay = 80;
  const wrapChars = (text, italic) => {
    const out = document.createDocumentFragment();
    const wrap = italic ? document.createElement("em") : out;
    if (italic) out.appendChild(wrap);
    for (const ch of text) {
      if (ch === " ") {
        wrap.appendChild(document.createTextNode(" "));
      } else {
        const sp = document.createElement("span");
        sp.className = "ch";
        sp.style.animationDelay = `${delay}ms`;
        sp.textContent = ch;
        wrap.appendChild(sp);
        delay += 28;
      }
    }
    return out;
  };
  el.textContent = "";
  el.appendChild(wrapChars("Watch every ", false));
  el.appendChild(document.createElement("br"));
  el.appendChild(wrapChars("algorithm", true));
  el.appendChild(wrapChars(" run", false));
}

function setupReveals(root = document) {
  const nodes = $$("[data-reveal]:not(.in)", root);
  if (!nodes.length) return;
  if (RM) { nodes.forEach(n => n.classList.add("in")); return; }
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.transitionDelay = (e.target.dataset.reveal || 0) + "ms";
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -6% 0px" });
  nodes.forEach(n => io.observe(n));
}

let counted = false;
function setupCounters() {
  if (counted) return;
  const stats = $("#home-stats");
  if (!stats) return;
  const run = () => {
    if (counted) return;
    counted = true;
    $$("[data-count]", stats).forEach(el => {
      const target = Number(el.dataset.count);
      if (RM) { el.textContent = target; return; }
      const t0 = performance.now();
      const tick = now => {
        const u = Math.min(1, (now - t0) / 850);
        el.textContent = Math.round(target * (1 - Math.pow(1 - u, 3)));
        if (u < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.25 });
  io.observe(stats);
}

function buildBenchesGallery() {
  const grid = $("#benches-grid");
  const filters = $("#bench-filters");
  if (!grid || !filters) return;
  grid.innerHTML = BENCH_INDEX.map(b => `<a class="bcard" data-mod="${b.mod}" href="#${b.topicId}~${b.id}">
    <div class="bcard-top"><span class="chip">M${b.mod}</span><span class="chip ghost">${esc(b.tag)}</span></div>
    <h3>${esc(b.title)}</h3>
    <p>${esc(b.topicTitle)}</p>
    <span class="bcard-go">Open bench ${ic("right", 14)}</span>
  </a>`).join("");
  filters.addEventListener("click", e => {
    const btn = e.target.closest("[data-bf]");
    if (!btn) return;
    $$("[data-bf]", filters).forEach(x => x.classList.toggle("on", x === btn));
    const m = btn.dataset.bf;
    $$(".bcard", grid).forEach(c => { c.hidden = m !== "0" && c.dataset.mod !== m; });
  });
}

function wireFlashcards() {
  const card = $("#flash-card");
  if (!card) return;
  const F = DAA_FLASHCARDS;
  let mod = 0, hide = false, list = F.slice(), idx = 0;
  let mastered;
  try { mastered = new Set(JSON.parse(localStorage.getItem(FKEY) || "[]")); } catch { mastered = new Set(); }

  const save = () => {
    try { localStorage.setItem(FKEY, JSON.stringify([...mastered])); } catch {}
    window.dispatchEvent(new CustomEvent("saclearn:progress", { detail: { course: "daa", progress, flashcards: [...mastered] } }));
  };
  const filter = () => {
    list = F.filter(f => (!mod || f.m === mod) && !(hide && mastered.has(F.indexOf(f))));
    idx = Math.min(idx, Math.max(0, list.length - 1));
  };
  const draw = () => {
    card.classList.remove("flip");
    const f = list[idx];
    const bar = $("#fc-prog-bar"), txt = $("#fc-mastered-text");
    if (bar) bar.style.width = (100 * mastered.size / F.length) + "%";
    if (txt) txt.textContent = `${mastered.size} of ${F.length} mastered`;
    if (!f) {
      $("#fc-meta").textContent = "Complete";
      $("#fc-q").textContent = "All cards mastered here.";
      $("#fc-a").textContent = "Toggle off Hide mastered or pick another module.";
      $("#fc-count").textContent = "0 / 0";
      $("#fc-mark").disabled = true;
      return;
    }
    $("#fc-mark").disabled = false;
    const gi = F.indexOf(f);
    $("#fc-meta").textContent = `Module ${f.m} · ${mastered.has(gi) ? "Mastered" : "Card " + (gi + 1)}`;
    $("#fc-q").innerHTML = f.q;
    $("#fc-a").innerHTML = f.a;
    $("#fc-count").textContent = `${idx + 1} / ${list.length}`;
    $("#fc-mark").innerHTML = mastered.has(gi) ? `${ic("check", 15)} Mastered` : "Mark mastered";
    $("#fc-mark").classList.toggle("pri", mastered.has(gi));
  };
  const flip = () => { if (list.length) card.classList.toggle("flip"); };
  const move = d => { if (!list.length) return; idx = (idx + d + list.length) % list.length; draw(); };
  const mark = () => {
    const f = list[idx];
    if (!f) return;
    const gi = F.indexOf(f);
    const add = !mastered.has(gi);
    add ? mastered.add(gi) : mastered.delete(gi);
    save();
    toast(add ? "Marked as mastered" : "Removed from mastered");
    if (hide) filter();
    draw();
  };

  card.addEventListener("click", flip);
  $("#fc-prev")?.addEventListener("click", () => move(-1));
  $("#fc-next")?.addEventListener("click", () => move(1));
  $("#fc-mark")?.addEventListener("click", mark);
  $$("[data-fcf]").forEach(b => b.addEventListener("click", () => {
    $$("[data-fcf]").forEach(x => x.classList.toggle("on", x === b));
    mod = Number(b.dataset.fcf);
    idx = 0;
    filter();
    draw();
  }));
  $("#fc-shuffle")?.addEventListener("click", () => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [list[i], list[j]] = [list[j], list[i]];
    }
    idx = 0;
    draw();
    toast("Deck shuffled");
  });
  $("#fc-hide")?.addEventListener("click", e => {
    hide = !hide;
    e.currentTarget.classList.toggle("on", hide);
    filter();
    draw();
  });
  document.addEventListener("keydown", e => {
    const sec = $("#flashcards");
    if (!sec || !sec.classList.contains("show")) return;
    if (e.target.matches("input, textarea, select") || $("#search-dialog")?.open || $("#sync-dialog")?.open) return;
    if (e.key === " ") { e.preventDefault(); flip(); }
    else if (e.key === "ArrowRight") move(1);
    else if (e.key === "ArrowLeft") move(-1);
    else if (e.key === "m" || e.key === "M") mark();
  });
  filter();
  draw();
}

function enhanceMockPaper() {
  const cards = $$("#mt-mqp-view .mt-q-card");
  cards.forEach((card, i) => {
    const det = $("details.reveal", card);
    if (!det || card.classList.contains("enhanced")) return;
    card.classList.add("enhanced");
    const hintText = DAA_MQP_HINTS[i] || "Sketch your approach on paper first before checking the marking scheme.";
    const ctl = document.createElement("div");
    ctl.className = "mt-att-ctl";
    ctl.innerHTML = `<button type="button" class="btn sm" data-mqp-hint>${ic("bulb", 14)} Hint</button><button type="button" class="btn sm pri" data-mqp-show>${ic("eye", 14)} I have tried it — show answer</button>`;
    const hint = document.createElement("div");
    hint.className = "mt-hint";
    hint.hidden = true;
    hint.innerHTML = `<b>Approach hint:</b> ${esc(hintText)}`;
    det.insertAdjacentElement("beforebegin", ctl);
    ctl.insertAdjacentElement("afterend", hint);

    $("[data-mqp-hint]", ctl).addEventListener("click", () => { hint.hidden = !hint.hidden; });
    $("[data-mqp-show]", ctl).addEventListener("click", e => {
      det.open = !det.open;
      e.currentTarget.innerHTML = det.open ? `${ic("check", 14)} Hide answer` : `${ic("eye", 14)} I have tried it — show answer`;
      e.currentTarget.classList.toggle("pri", !det.open);
    });
  });
}

function applyRoute(rawHash) {
  const cleaned = (rawHash || "").replace(/^#/, "");
  const [pagePart, benchPart] = cleaned.split("~");
  const targetId = pagePart || "home";
  const t = targetId && document.getElementById(targetId);
  const target = t && (t.classList.contains("topic") || t.id === "home") ? t : $("#home");
  const isHome = target.id === "home";
  const shell = $("#app-shell");

  $$(".topic.show, .home.show").forEach(x => x.classList.remove("show"));
  target.classList.add("show");
  shell?.classList.toggle("on-home", isHome);

  $$("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === target.id));
  $$("[data-hnav]").forEach(a => a.classList.toggle("on", a.dataset.hnav === target.id));
  const mmBtn = $("#modules-menu-btn");
  if (mmBtn) mmBtn.classList.toggle("on", !!(target.dataset.mod && target.dataset.mod !== "0"));

  const crumb = $("#page-breadcrumbs");
  if (crumb) {
    if (target.id === "cheatsheet") {
      crumb.innerHTML = `<a href="#home">PCCST502</a><span class="sep">/</span><span class="cur">Complexity Cheat Sheet</span>`;
    } else if (target.id === "mock-test") {
      crumb.innerHTML = `<a href="#home">PCCST502</a><span class="sep">/</span><span class="cur">Mock Exam &amp; MQP</span>`;
    } else if (target.id === "benches") {
      crumb.innerHTML = `<a href="#home">PCCST502</a><span class="sep">/</span><span class="cur">Interactive Benches</span>`;
    } else if (target.id === "flashcards") {
      crumb.innerHTML = `<a href="#home">PCCST502</a><span class="sep">/</span><span class="cur">Flashcards</span>`;
    } else if (target.id === "about") {
      crumb.innerHTML = `<a href="#home">PCCST502</a><span class="sep">/</span><span class="cur">About</span>`;
    } else if (target.dataset.mod && DAA_MODS[target.dataset.mod]) {
      crumb.innerHTML = `<a href="#home">PCCST502</a><span class="sep">/</span><span>Module ${target.dataset.mod} · ${esc(DAA_MODS[target.dataset.mod].short)}</span><span class="sep">/</span><span class="cur">${esc(target.dataset.title || "")}</span>`;
      const grp = $(`.rail-mod-group[data-mod="${target.dataset.mod}"]`);
      if (grp) grp.classList.add("open");
    } else {
      crumb.innerHTML = "";
    }
  }

  $$("[data-static]", target).forEach(el => {
    if (!el.dataset.ready) { el.dataset.ready = 1; STATIC[el.dataset.static] && STATIC[el.dataset.static](el); }
  });

  if (benchPart && target._setTab) {
    target._setTab("practice");
    requestAnimationFrame(() => {
      const bel = document.getElementById(benchPart);
      if (bel) { initWidget(bel); bel.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  } else if (target.dataset.mod && target.dataset.mod !== "0" && target._setTab) {
    target._setTab("learn");
  } else {
    $$(".bench", target).forEach(initWidget);
  }

  if (isHome) {
    if (!heroCleanup && typeof startHeroCanvas === "function") heroCleanup = startHeroCanvas($("#hero-stage"));
    setupCounters();
  } else if (heroCleanup) {
    heroCleanup();
    heroCleanup = null;
  }

  if (target.id === "about") startAboutChat();
  else if (waCleanup) { waCleanup(); waCleanup = null; }

  setupReveals(target);
  document.title = (target.dataset.title && !isHome ? target.dataset.title + " · " : "") + "DAA · SAC LEARN";
  $(".rail")?.classList.remove("open");
  $("#rail-backdrop")?.classList.remove("open");
  $("#menu-btn")?.setAttribute("aria-expanded", "false");
  if (!benchPart) window.scrollTo(0, 0);
}

function route() {
  const h = location.hash || "#home";
  if (h === prevRouteKey) return;
  const first = prevRouteKey === null;
  prevRouteKey = h;
  if (!first && !RM && document.startViewTransition) {
    const vt = document.startViewTransition(() => applyRoute(h));
    [vt.ready, vt.finished, vt.updateCallbackDone].forEach(p => p && p.catch(() => {}));
  } else {
    applyRoute(h);
  }
}

function wireScrollChrome() {
  const hdr = $("#site-header");
  const bar = $("#scroll-trace-bar");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (hdr) hdr.classList.toggle("hide", y > lastY && y > 320);
    lastY = y;
    if (bar) {
      const mx = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${mx > 0 ? Math.min(1, y / mx) : 0})`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function wireQuizzes() {
  $$(".mcq").forEach(q => {
    const ans = +q.dataset.answer;
    const btns = $$(".opts button", q);
    btns.forEach((b, i) => b.addEventListener("click", () => {
      if (q.classList.contains("answered")) return;
      q.classList.add("answered");
      btns.forEach((x, j) => { x.disabled = true; if (j === ans) x.classList.add("right"); });
      if (i !== ans) b.classList.add("wrong");
    }));
  });
}

function wireSync() {
  const dlg = $("#sync-dialog");
  const urlInp = $("#sync-url-input");
  const status = $("#sync-status");
  if (!dlg) return;
  const open = () => {
    urlInp.value = store.exportSyncUrl(PKEY);
    status.className = "sync-status";
    status.textContent = "";
    dlg.showModal();
  };
  $("#open-sync-btn")?.addEventListener("click", open);
  $("#hdr-sync-btn")?.addEventListener("click", open);
  $("#home-sync-card")?.addEventListener("click", open);
  $("#close-sync-btn")?.addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  $("#copy-sync-btn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(urlInp.value);
      status.className = "sync-status";
      status.textContent = "Transfer link copied to clipboard.";
      toast("Transfer link copied");
    } catch {
      urlInp.select();
      status.className = "sync-status err";
      status.textContent = "Copy failed. Please copy the URL above manually.";
    }
  });
  $("#export-file-btn")?.addEventListener("click", () => {
    const snapshot = { topics: progress, fc: JSON.parse(localStorage.getItem(FKEY) || "[]") };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `saclearn-daa-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    status.className = "sync-status";
    status.textContent = "Backup file downloaded.";
    toast("Backup downloaded");
  });
  $("#import-file-input")?.addEventListener("change", e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(String(r.result));
        if (typeof parsed !== "object" || parsed === null) throw new Error();
        if ("topics" in parsed) {
          progress = Object.assign(progress, parsed.topics || {});
          if (Array.isArray(parsed.fc)) localStorage.setItem(FKEY, JSON.stringify(parsed.fc));
        } else {
          progress = Object.assign(progress, parsed);
        }
        store.set(PKEY, progress);
        paintProgress();
        urlInp.value = store.exportSyncUrl(PKEY);
        status.className = "sync-status";
        status.textContent = "Backup restored successfully.";
        toast("Progress restored");
      } catch {
        status.className = "sync-status err";
        status.textContent = "Failed to parse backup file.";
      }
      e.target.value = "";
    };
    r.readAsText(file);
  });
  window.addEventListener("storage", e => {
    if (e.key === PKEY) { progress = store.get(PKEY, {}); paintProgress(); }
  });
  window.addEventListener("message", e => {
    if (e.data?.type === "SACLEARN_SET_PROGRESS" && e.data.course === "daa" && e.data.data) {
      progress = e.data.data;
      store.set(PKEY, progress);
      paintProgress();
    }
  });
}

function wireSidebar() {
  const CKEY = "daa-sidebar-collapsed";
  const shell = $("#app-shell");
  const edgeBtn = $("#rail-edge-btn");
  const menuBtn = $("#menu-btn");
  const rail = $("#rail-nav");
  const backdrop = $("#rail-backdrop");
  if (!shell) return;
  const setCollapsed = val => {
    shell.classList.toggle("collapsed", val);
    try { localStorage.setItem(CKEY, val ? "1" : "0"); } catch {}
  };
  const setDrawer = open => {
    rail?.classList.toggle("open", open);
    backdrop?.classList.toggle("open", open);
    menuBtn?.setAttribute("aria-expanded", open ? "true" : "false");
  };
  if (window.innerWidth > 900 && localStorage.getItem(CKEY) === "1") shell.classList.add("collapsed");
  edgeBtn?.addEventListener("click", () => setCollapsed(!shell.classList.contains("collapsed")));
  menuBtn?.addEventListener("click", () => setDrawer(!rail.classList.contains("open")));
  backdrop?.addEventListener("click", () => setDrawer(false));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && rail?.classList.contains("open")) setDrawer(false);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      e.preventDefault();
      if (shell.classList.contains("on-home")) return;
      setCollapsed(!shell.classList.contains("collapsed"));
    }
  });
}

function wireSearch() {
  const dlg = $("#search-dialog");
  const input = $("#cmd-search-input");
  const list = $("#cmd-results-list");
  if (!dlg || !input || !list) return;

  const getItems = () => {
    const out = [
      { title: "Course Overview", hash: "#home", meta: "Home", icon: "home" },
      { title: "All 28 Interactive Benches", hash: "#benches", meta: "Practice", icon: "cpu" },
      { title: "Revision Flashcards (40)", hash: "#flashcards", meta: "Recall", icon: "layers" },
      { title: "Complexity Cheat Sheet", hash: "#cheatsheet", meta: "Reference", icon: "table" },
      { title: "Mock Exam & MQP", hash: "#mock-test", meta: "Exam", icon: "cap" },
      { title: "About SAC LEARN", hash: "#about", meta: "Team & Info", icon: "info" }
    ];
    topics().forEach(t => out.push({ title: t.dataset.title || "", hash: `#${t.id}`, meta: `Module ${t.dataset.mod}`, icon: "book" }));
    BENCH_INDEX.forEach(b => out.push({ title: b.title, hash: `#${b.topicId}~${b.id}`, meta: `Bench · M${b.mod}`, icon: "terminal" }));
    return out;
  };

  const render = q => {
    const query = q.trim().toLowerCase();
    const filtered = getItems().filter(it => it.title.toLowerCase().includes(query) || it.meta.toLowerCase().includes(query)).slice(0, 40);
    if (!filtered.length) {
      list.innerHTML = `<div style="padding:18px;color:var(--subtle);font-size:13.5px;text-align:center">No matching topics or benches found.</div>`;
      return;
    }
    list.innerHTML = filtered.map((it, idx) => `<a class="cmd-item ${idx === 0 ? "selected" : ""}" href="${it.hash}">
      <span class="cmd-item-l">${ic(it.icon, 15)}<span>${esc(it.title)}</span></span>
      <span class="cmd-item-meta">${esc(it.meta)}</span>
    </a>`).join("");
  };

  const openDlg = () => { input.value = ""; render(""); dlg.showModal(); input.focus(); };
  const closeDlg = () => dlg.close();
  $("#open-search-btn")?.addEventListener("click", openDlg);
  $("#cmd-esc-btn")?.addEventListener("click", closeDlg);
  dlg.addEventListener("click", e => { if (e.target === dlg) closeDlg(); });
  list.addEventListener("click", e => { if (e.target.closest("a")) closeDlg(); });
  input.addEventListener("input", () => render(input.value));
  input.addEventListener("keydown", e => {
    const cur = $(".cmd-item.selected", list), all = $$(".cmd-item", list), idx = all.indexOf(cur);
    if (e.key === "ArrowDown" && all.length) {
      e.preventDefault(); cur?.classList.remove("selected");
      const nx = all[(idx + 1) % all.length]; nx.classList.add("selected"); nx.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp" && all.length) {
      e.preventDefault(); cur?.classList.remove("selected");
      const pv = all[(idx - 1 + all.length) % all.length]; pv.classList.add("selected"); pv.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && cur) {
      e.preventDefault(); cur.click(); closeDlg();
    }
  });
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      dlg.open ? closeDlg() : openDlg();
    }
  });
}

function wireCheatSheet() {
  const inp = $("#cs-search"), tbl = $("#cs-algo-table"), pills = $("#cs-filter-pills");
  if (!tbl) return;
  let activeMod = "all";
  const filter = () => {
    const q = (inp?.value || "").toLowerCase().trim();
    const matches = el => (activeMod === "all" || el.dataset.mod === activeMod.slice(1)) && (!q || el.textContent.toLowerCase().includes(q));
    $$("tbody tr", tbl).forEach(tr => { tr.style.display = matches(tr) ? "" : "none"; });
    $$(".cs-filter-card").forEach(c => { c.style.display = matches(c) ? "" : "none"; });
  };
  inp?.addEventListener("input", filter);
  pills?.addEventListener("click", e => {
    const b = e.target.closest(".cs-pill");
    if (!b) return;
    $$(".cs-pill", pills).forEach(x => x.classList.remove("on"));
    b.classList.add("on");
    activeMod = b.dataset.filter;
    filter();
  });
}

function wireMockTest() {
  const mqpView = $("#mt-mqp-view"), quizView = $("#mt-quiz-view"), tabs = $$(".mt-tab");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("on"));
      tab.classList.add("on");
      const isQuiz = tab.dataset.view === "quiz";
      if (mqpView) mqpView.style.display = isQuiz ? "none" : "";
      if (quizView) quizView.style.display = isQuiz ? "" : "none";
      if (isQuiz && !quizView.dataset.ready) initTimedQuiz();
    });
  });

  function initTimedQuiz() {
    quizView.dataset.ready = "1";
    const qList = [
      { q: "What is the time complexity of building an AVL tree from n sorted keys?", opts: ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"], a: 1, why: "Each insertion into an AVL tree takes O(log n), so n insertions require O(n log n) total time." },
      { q: "Master theorem solution for T(n) = 8T(n/2) + n^2 is:", opts: ["Θ(n^2)", "Θ(n^3)", "Θ(n^2 log n)", "Θ(n log n)"], a: 1, why: "n^(log_2 8) = n^3. Since f(n) = n^2 grows strictly slower by a polynomial gap (Case 1), T(n) = Θ(n^3)." },
      { q: "Which property allows path compression and union-by-rank to achieve nearly linear time?", opts: ["Inverse Ackermann function bound", "Master theorem", "Dynamic programming", "Fibonacci tree bound"], a: 0, why: "Any sequence of m union-find operations takes O(m α(n)) where α(n) is the inverse Ackermann function." },
      { q: "How many scalar multiplications are done in Strassen's matrix multiplication for two 2x2 blocks?", opts: ["8", "7", "6", "4"], a: 1, why: "Strassen replaces the naive 8 multiplications with 7 recursive multiplications." },
      { q: "Kosaraju's SCC algorithm requires:", opts: ["Two DFS traversals and graph transposition", "One BFS traversal", "Dijkstra and Prim", "Topological sort only"], a: 0, why: "Kosaraju runs DFS on G to get finish times, transposes G to G^T, and runs DFS in decreasing finish order." },
      { q: "Topological sorting can only be performed on:", opts: ["Undirected graphs", "Directed Acyclic Graphs (DAG)", "Complete graphs", "Bipartite graphs"], a: 1, why: "A graph with directed cycles cannot have a linear vertex ordering where all edges go forward." },
      { q: "Which problem can be solved optimally using a greedy approach?", opts: ["0/1 Knapsack", "Fractional Knapsack", "Longest Common Subsequence", "Traveling Salesperson Problem"], a: 1, why: "Fractional Knapsack has the greedy choice property; 0/1 Knapsack requires dynamic programming." },
      { q: "Dijkstra's shortest path algorithm can yield wrong answers if the graph has:", opts: ["Cycles", "Negative edge weights", "Directed edges", "Disconnected components"], a: 1, why: "Dijkstra greedily finalizes vertex distances, which fails if a negative edge reduces an already finalized distance." },
      { q: "Kruskal's algorithm finds a Minimum Spanning Tree using which data structure?", opts: ["Priority Queue only", "Disjoint Set (Union-Find)", "AVL Tree", "Hash Table"], a: 1, why: "Kruskal sorts all edges and uses Disjoint Sets to check whether adding an edge creates a cycle." },
      { q: "What is the time complexity of Matrix Chain Multiplication with n matrices?", opts: ["O(n^2)", "O(n^3)", "O(2^n)", "O(n!)"], a: 1, why: "There are O(n^2) subproblems (i, j) and each takes O(n) loop steps to find the optimal split k, giving O(n^3)." },
      { q: "Floyd-Warshall computes shortest paths between:", opts: ["Single source to all vertices", "All pairs of vertices", "Adjacent vertices only", "Leaves of a tree"], a: 1, why: "Floyd-Warshall is an O(V^3) dynamic programming algorithm for all-pairs shortest paths." },
      { q: "The state space tree for the 4-Queens problem has how many leaf nodes in brute force?", opts: ["16", "256", "64", "24"], a: 1, why: "Each of the 4 queens has 4 possible column choices, giving 4^4 = 256 configurations." },
      { q: "Which search strategy is primarily employed in Least-Cost Branch and Bound (LCBB)?", opts: ["Depth-First Search", "Breadth-First Search with FIFO Queue", "Priority Queue based on estimated bound", "Linear Search"], a: 2, why: "LCBB uses a min-heap priority queue to always expand the live node with the most promising bound." },
      { q: "If problem A is polynomial-time reducible to problem B (A ≤p B), and B is in P, then:", opts: ["A is in P", "A is NP-Complete", "A is NP-Hard", "B is NP-Complete"], a: 0, why: "If B can be solved in polynomial time, any instance of A can be mapped to B and solved in polynomial time." },
      { q: "The Cook-Levin theorem proved that which problem is NP-Complete?", opts: ["3-SAT", "Boolean Satisfiability (SAT)", "Vertex Cover", "Clique"], a: 1, why: "Cook proved that any problem in NP can be reduced to SAT, making SAT the first proven NP-Complete problem." },
      { q: "Vertex Cover of size k on G is equivalent to which problem on complement graph G'?", opts: ["Clique of size |V| - k", "Hamiltonian cycle", "Graph coloring", "Eulerian circuit"], a: 0, why: "S is a vertex cover of G iff V - S is an independent set of G, which is a clique in the complement graph G'." },
      { q: "What is the approximation ratio of First Fit Decreasing (FFD) for Bin Packing?", opts: ["2", "11/9 (about 1.22)", "1.5", "log n"], a: 1, why: "FFD guarantees using at most (11/9) OPT + 1 bins, which is asymptotically ~1.22 times the optimum." },
      { q: "Expected running time of Randomized Quicksort on any input is:", opts: ["O(n^2)", "O(n log n)", "O(n)", "O(log n)"], a: 1, why: "Randomized pivot selection guarantees balanced partitions on average, yielding expected O(n log n) time." },
      { q: "Which recurrence corresponds to Merge Sort?", opts: ["T(n) = 2T(n/2) + O(n)", "T(n) = T(n - 1) + O(1)", "T(n) = 7T(n/2) + O(n^2)", "T(n) = T(n/2) + O(1)"], a: 0, why: "Merge Sort splits the array in half (2 subproblems of size n/2) and merges in O(n) time." },
      { q: "In Dynamic Programming, memoization is associated with:", opts: ["Top-down approach", "Bottom-up tabulation", "Greedy choice", "Randomized partition"], a: 0, why: "Memoization starts from the top goal and caches recursive results on demand." }
    ];

    const quizList = $("#mt-quiz-list");
    let score = 0, answered = {}, remSec = 1800, interval = null;

    const renderQuestions = () => {
      score = 0; answered = {}; remSec = 1800;
      $("#mt-score-val").textContent = "0";
      $("#mt-timer-val").textContent = "30:00";
      $("#mt-result-host")?.remove();
      quizList.innerHTML = qList.map((item, i) => `<div class="card mcq" data-idx="${i}">
        <p><b>Q${i + 1}.</b> ${esc(item.q)}</p>
        <div class="opts">${item.opts.map((opt, oi) => `<button type="button" data-oi="${oi}">${esc(opt)}</button>`).join("")}</div>
        <div class="why">${esc(item.why)}</div>
      </div>`).join("");
      clearInterval(interval);
      interval = setInterval(() => {
        remSec--;
        if (remSec <= 0) {
          clearInterval(interval);
          $("#mt-timer-val").textContent = "00:00";
          $$("#mt-quiz-list button").forEach(b => b.disabled = true);
          showSummary("Time up");
          return;
        }
        $("#mt-timer-val").textContent = `${String(Math.floor(remSec / 60)).padStart(2, "0")}:${String(remSec % 60).padStart(2, "0")}`;
      }, 1000);
    };

    const showSummary = label => {
      $("#mt-result-host")?.remove();
      const pct = Math.round((score / qList.length) * 100);
      const banner = document.createElement("div");
      banner.id = "mt-result-host";
      banner.className = "mt-result-banner";
      banner.innerHTML = `<div><span class="label">${esc(label)}</span><div class="mt-result-score">${score} / ${qList.length} <span style="font-size:20px;color:var(--muted)">(${pct}%)</span></div></div><button type="button" class="btn pri" id="mt-retake-btn">${ic("sync", 14)} Retake Quiz</button>`;
      quizList.insertAdjacentElement("beforebegin", banner);
      $("#mt-retake-btn")?.addEventListener("click", renderQuestions);
      toast(`${label}: ${score}/${qList.length} (${pct}%)`);
      banner.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    quizList.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      const card = b.closest(".mcq"), qIdx = +card.dataset.idx;
      if (answered[qIdx] !== undefined) return;
      const selOpt = +b.dataset.oi, rightOpt = qList[qIdx].a;
      answered[qIdx] = selOpt;
      $$(".opts button", card).forEach((btn, oi) => { btn.disabled = true; if (oi === rightOpt) btn.classList.add("right"); });
      if (selOpt === rightOpt) { score++; $("#mt-score-val").textContent = score; } else b.classList.add("wrong");
      card.classList.add("answered");
    });

    $("#mt-submit-quiz-btn")?.addEventListener("click", () => {
      clearInterval(interval);
      $$("#mt-quiz-list button").forEach(b => b.disabled = true);
      showSummary("Quiz submitted");
    });

    renderQuestions();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  hydrateIcons();
  wireTheme();
  organizeTopics();
  buildNav();
  buildBenchesGallery();
  wireFlashcards();
  enhanceMockPaper();
  animateHeroHeadline();
  wireQuizzes();
  wireSync();
  wireSidebar();
  wireSearch();
  wireCheatSheet();
  wireMockTest();
  wireScrollChrome();
  paintProgress();
  window.addEventListener("hashchange", route);
  route();
});
