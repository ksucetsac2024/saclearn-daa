"use strict";
const HERO_STEPS = [
  ["Growth curves", "Asymptotic notation strips away machine constants to compare how algorithms scale: O(log n) stays nearly flat while O(n²) and O(2ⁿ) explode."],
  ["Self-balancing trees", "An AVL tree tracks balance factors at every insert and applies single or double rotations to keep height strictly O(log n)."],
  ["Graph traversal", "BFS explores layer by layer using a queue to guarantee unweighted shortest paths, while DFS dives deep to uncover cycles and finish times."],
  ["Minimum spanning trees", "Kruskal sorts edges by weight and uses Union–Find to lock in safe edges greedily while skipping any edge that closes a cycle."],
  ["Dynamic programming", "When subproblems overlap, DP fills a table diagonal by diagonal, reusing cached optimal costs instead of recomputing them exponentially."],
  ["Hardness & reductions", "P, NP, NP-Complete, and NP-Hard map the frontier of tractability. A single polynomial-time reduction proves a new problem is just as hard."]
];

function startHeroCanvas(root) {
  const cv = root.querySelector(".hero-cv");
  if (!cv) return () => {};
  const ctx = cv.getContext("2d");
  if (!ctx) return () => {};
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sh = root.querySelector("[data-sh]");
  const st = root.querySelector("[data-st]");
  const sk = root.querySelector("[data-sk]");
  const cap = root.querySelector(".story-cap");
  const bar = root.querySelector(".story-bar i");
  const dots = [...root.querySelectorAll("[data-sd]")];

  const DUR = 30000;
  let t0 = performance.now();
  let cur = 0;
  let raf = 0;
  let dead = false;
  let paused = false;
  let pauseAt = 0;
  let W = 0;
  let H = 0;
  let swapT = 0;

  const palette = () => {
    const cs = getComputedStyle(document.documentElement);
    const v = (k, fb) => cs.getPropertyValue(k).trim() || fb;
    return {
      paper: v("--paper", "#ffffff"),
      surface: v("--surface", "#f2f5f2"),
      fg: v("--fg", "#0f1c18"),
      muted: v("--muted", "#42534d"),
      subtle: v("--subtle", "#64756f"),
      line: v("--line", "#d6dfd9"),
      accent: v("--accent", "#0f766e"),
      accentSoft: v("--accent-soft", "rgba(15,118,110,0.12)"),
      amber: v("--amber", "#b45309"),
      amberSoft: v("--amber-soft", "rgba(180,83,9,0.14)"),
      green: v("--green", "#15803d"),
      greenSoft: v("--green-soft", "rgba(21,128,61,0.14)"),
      red: v("--red", "#b91c1c"),
      redSoft: v("--red-soft", "rgba(185,28,28,0.12)"),
      violet: v("--violet", "#6d28d9"),
      violetSoft: v("--violet-soft", "rgba(109,40,217,0.12)")
    };
  };

  let P = palette();
  const onTheme = () => { P = palette(); if (RM || paused) drawFrame(stepProg()); };
  window.addEventListener("themechange", onTheme);

  const resize = () => {
    const rect = cv.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = rect.width;
    H = rect.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (RM || paused) drawFrame(stepProg());
  };

  const ease = x => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const lerp = (a, b, t) => a + (b - a) * t;

  const badge = (text, x, y, bg, color) => {
    ctx.font = '600 11px "JetBrains Mono", monospace';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = bg;
    roundRect(x, y, w, 24, 12);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + w / 2, y + 12.5);
  };

  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const drawFrameHeader = (idx, label) => {
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = P.subtle;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`0${idx + 1} / ${label.toUpperCase()}`, 22, 18);
    ctx.strokeStyle = P.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(22, 40);
    ctx.lineTo(W - 22, 40);
    ctx.stroke();
  };

  const drawGrowth = u => {
    drawFrameHeader(0, "Asymptotic Growth");
    const padL = 52, padR = 88, padT = 68, padB = 50;
    const gw = W - padL - padR, gh = H - padT - padB;
    const ox = padL, oy = padT + gh;
    ctx.strokeStyle = P.line;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const yy = padT + (gh * i) / 4;
      ctx.beginPath(); ctx.moveTo(ox, yy); ctx.lineTo(ox + gw, yy); ctx.stroke();
    }
    ctx.strokeStyle = P.muted;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ox, padT);
    ctx.lineTo(ox, oy);
    ctx.lineTo(ox + gw + 8, oy);
    ctx.stroke();
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = P.subtle;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText("steps", ox - 10, padT + 4);
    ctx.textAlign = "center";
    ctx.fillText("input size n →", ox + gw / 2, oy + 24);

    const prog = ease(Math.min(1, u * 1.18));
    const curves = [
      { name: "O(log n)", col: P.green, fn: x => 0.14 * Math.log2(1 + x * 12) / Math.log2(13) },
      { name: "O(n)", col: P.accent, fn: x => 0.42 * x },
      { name: "O(n log n)", col: P.amber, fn: x => 0.72 * x * (0.4 + 0.6 * Math.log2(1 + x * 7) / Math.log2(8)) },
      { name: "O(n²)", col: P.red, fn: x => Math.min(1, x * x * 1.35) },
      { name: "O(2ⁿ)", col: P.violet, fn: x => Math.min(1, (Math.pow(2, x * 5.2) - 1) / 30) }
    ];
    const labelQueue = [];
    curves.forEach(c => {
      const steps = 64;
      const limit = Math.max(1, Math.floor(steps * prog));
      ctx.strokeStyle = c.col;
      ctx.lineWidth = c.name === "O(n)" ? 2.8 : 2.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      let lx = ox, ly = oy;
      for (let i = 0; i <= limit; i++) {
        const t = i / steps;
        const x = ox + t * gw;
        const y = oy - c.fn(t) * gh;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        lx = x; ly = y;
      }
      ctx.stroke();
      ctx.fillStyle = c.col;
      ctx.beginPath();
      ctx.arc(lx, ly, 4.2, 0, Math.PI * 2);
      ctx.fill();
      if (prog > 0.25) {
        labelQueue.push({ name: c.name, col: c.col, x: lx + 9, y: Math.max(padT + 8, Math.min(oy - 8, ly)) });
      }
    });
    labelQueue.sort((a, b) => a.y - b.y);
    for (let i = 1; i < labelQueue.length; i++) {
      if (labelQueue[i].y - labelQueue[i - 1].y < 14) labelQueue[i].y = labelQueue[i - 1].y + 14;
    }
    for (let i = labelQueue.length - 1; i > 0; i--) {
      if (labelQueue[i].y > oy - 6) labelQueue[i].y = oy - 6;
      if (labelQueue[i].y - labelQueue[i - 1].y < 14) labelQueue[i - 1].y = labelQueue[i].y - 14;
    }
    labelQueue.forEach(lb => {
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = lb.col;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lb.name, lb.x, lb.y);
    });
    if (prog > 0.6) {
      badge("n = " + Math.round(lerp(8, 1024, prog)), ox + 10, padT + 6, P.accentSoft, P.accent);
    }
  };

  const drawAVL = u => {
    drawFrameHeader(1, "AVL Rotation · RR Fix");
    const cx = W * 0.5, cy = H * 0.52;
    const t = ease(Math.max(0, Math.min(1, (u - 0.18) / 0.52)));
    const a0 = { x: cx - 72, y: cy - 78, k: "10", bf: u < 0.28 ? "−2" : "0", hot: u < 0.28 };
    const b0 = { x: cx, y: cy - 8, k: "20", bf: u < 0.28 ? "−1" : "0", hot: false };
    const c0 = { x: cx + 72, y: cy + 62, k: "30", bf: "0", hot: false };
    const nodes = [
      { k: a0.k, x: lerp(a0.x, cx - 96, t), y: lerp(a0.y, cy + 44, t), bf: a0.bf, hot: a0.hot },
      { k: b0.k, x: lerp(b0.x, cx, t), y: lerp(b0.y, cy - 52, t), bf: b0.bf, hot: false, piv: true },
      { k: c0.k, x: lerp(c0.x, cx + 96, t), y: lerp(c0.y, cy + 44, t), bf: c0.bf, hot: false }
    ];
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = t > 0.4 ? P.accent : P.line;
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    ctx.lineTo(nodes[1].x, nodes[1].y);
    ctx.lineTo(nodes[2].x, nodes[2].y);
    ctx.stroke();

    nodes.forEach(nd => {
      const r = 28;
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, r, 0, Math.PI * 2);
      ctx.fillStyle = nd.hot ? P.redSoft : (nd.piv && t > 0.5 ? P.accentSoft : P.paper);
      ctx.fill();
      ctx.lineWidth = nd.hot ? 2.5 : (nd.piv && t > 0.5 ? 2.5 : 1.75);
      ctx.strokeStyle = nd.hot ? P.red : (nd.piv && t > 0.5 ? P.accent : P.muted);
      ctx.stroke();

      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.fillStyle = P.fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(nd.k, nd.x, nd.y + 0.5);

      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = nd.hot ? P.red : P.green;
      ctx.textAlign = "left";
      ctx.fillText("bf=" + nd.bf, nd.x + r + 8, nd.y - r + 10);
    });

    if (t < 0.25) {
      badge("RR imbalance at 10 (bf = −2)", 22, H - 46, P.redSoft, P.red);
    } else if (t < 0.85) {
      badge("Left-rotate around 10 →", 22, H - 46, P.amberSoft, P.amber);
    } else {
      badge("Balanced · height = 1 · O(log n)", 22, H - 46, P.greenSoft, P.green);
    }
  };

  const drawBFS = u => {
    drawFrameHeader(2, "BFS Layer Frontier");
    const sx = W / 500, sy = H / 360;
    const pts = [
      { id: "S", x: 100, y: 185, d: 0 },
      { id: "A", x: 205, y: 102, d: 1 },
      { id: "B", x: 205, y: 268, d: 1 },
      { id: "C", x: 325, y: 78, d: 2 },
      { id: "D", x: 315, y: 185, d: 2 },
      { id: "E", x: 325, y: 290, d: 2 },
      { id: "T", x: 422, y: 185, d: 3 }
    ].map(n => ({ ...n, x: n.x * sx, y: n.y * sy }));
    const byId = Object.fromEntries(pts.map(p => [p.id, p]));
    const edges = [["S","A"],["S","B"],["A","C"],["A","D"],["B","D"],["B","E"],["C","T"],["D","T"],["E","T"]];
    const wave = u * 3.8;
    const activeD = Math.min(3, Math.floor(wave));

    const ringR = Math.max(0, wave - 0.1) * Math.min(W, H) * 0.24;
    if (ringR > 6) {
      ctx.strokeStyle = P.accentSoft;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(byId.S.x, byId.S.y, ringR, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }

    edges.forEach(([a, b]) => {
      const pa = byId[a], pb = byId[b];
      const lit = pa.d < activeD && pb.d <= activeD;
      ctx.strokeStyle = lit ? P.accent : P.line;
      ctx.lineWidth = lit ? 2.5 : 1.5;
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    });

    pts.forEach(p => {
      const state = p.d < activeD ? "done" : p.d === activeD ? "cur" : "idle";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
      ctx.fillStyle = state === "done" ? P.greenSoft : state === "cur" ? P.accentSoft : P.paper;
      ctx.fill();
      ctx.lineWidth = state === "idle" ? 1.5 : 2.5;
      ctx.strokeStyle = state === "done" ? P.green : state === "cur" ? P.accent : P.line;
      ctx.stroke();
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillStyle = P.fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.id, p.x, p.y);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = state === "idle" ? P.subtle : P.fg;
      ctx.fillText(state === "idle" ? "d=∞" : `d=${p.d}`, p.x, p.y + 32);
    });
    badge(`Exploring layer d = ${activeD}`, 22, H - 46, P.accentSoft, P.accent);
  };

  const drawMST = u => {
    drawFrameHeader(3, "Kruskal's MST");
    const sx = W / 500, sy = H / 360;
    const pts = [
      { id: "A", x: 96, y: 112 },
      { id: "B", x: 250, y: 74 },
      { id: "C", x: 404, y: 118 },
      { id: "D", x: 140, y: 266 },
      { id: "E", x: 356, y: 266 }
    ].map(n => ({ ...n, x: n.x * sx, y: n.y * sy }));
    const byId = Object.fromEntries(pts.map(p => [p.id, p]));
    const edges = [
      { u: "A", v: "B", w: 2, ok: true },
      { u: "B", v: "C", w: 3, ok: true },
      { u: "A", v: "D", w: 4, ok: true },
      { u: "B", v: "D", w: 5, ok: false },
      { u: "C", v: "E", w: 6, ok: true },
      { u: "D", v: "E", w: 7, ok: false }
    ];
    const step = Math.min(edges.length, Math.floor(u * 6.8));
    let total = 0;

    edges.forEach((e, i) => {
      const pa = byId[e.u], pb = byId[e.v];
      ctx.save();
      if (i < step) {
        if (e.ok) {
          total += e.w;
          ctx.strokeStyle = P.accent;
          ctx.lineWidth = 3.2;
        } else {
          ctx.strokeStyle = P.red;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
        }
      } else {
        ctx.strokeStyle = P.line;
        ctx.lineWidth = 1.5;
      }
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      ctx.restore();
      const mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
      ctx.fillStyle = P.paper;
      roundRect(mx - 12, my - 10, 24, 20, 5);
      ctx.fill();
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = i < step ? (e.ok ? P.accent : P.red) : P.subtle;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(e.w), mx, my);
    });

    pts.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 21, 0, Math.PI * 2);
      ctx.fillStyle = P.paper;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = step >= 5 ? P.accent : P.muted;
      ctx.stroke();
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillStyle = P.fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.id, p.x, p.y);
    });

    badge(`Total MST weight = ${total}`, 22, H - 46, P.greenSoft, P.green);
    if (step > 0) {
      const last = edges[step - 1];
      badge(last.ok ? `Added (${last.u},${last.v}) w=${last.w}` : `Skipped (${last.u},${last.v}) cycle`, W - 180, H - 46, last.ok ? P.accentSoft : P.redSoft, last.ok ? P.accent : P.red);
    }
  };

  const drawDP = u => {
    drawFrameHeader(4, "DP Table · Matrix Chain");
    const vals = [
      ["0", "6k", "18k", "30k"],
      ["—", "0", "24k", "48k"],
      ["—", "—", "0", "36k"],
      ["—", "—", "—", "0"]
    ];
    const order = [
      [0,0],[1,1],[2,2],[3,3],
      [0,1],[1,2],[2,3],
      [0,2],[1,3],
      [0,3]
    ];
    const filled = Math.min(order.length, Math.floor(u * 11.2));
    const active = filled > 0 ? order[filled - 1] : null;
    const cs = Math.min(62, (W - 140) / 4);
    const sx = (W - cs * 4) / 2, sy = (H - cs * 4) / 2 + 8;

    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = P.subtle;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 4; i++) {
      ctx.fillText(`A${i + 1}`, sx + i * cs + cs / 2, sy - 16);
      ctx.fillText(`A${i + 1}`, sx - 20, sy + i * cs + cs / 2);
    }

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x = sx + c * cs, y = sy + r * cs;
        const idx = order.findIndex(([ar, ac]) => ar === r && ac === c);
        const isDone = idx >= 0 && idx < filled;
        const isCur = active && active[0] === r && active[1] === c;
        ctx.fillStyle = c < r ? P.surface : isCur ? P.amberSoft : isDone ? (r === 0 && c === 3 ? P.greenSoft : P.accentSoft) : P.paper;
        ctx.strokeStyle = isCur ? P.amber : isDone ? (r === 0 && c === 3 ? P.green : P.accent) : P.line;
        ctx.lineWidth = isCur ? 2.4 : 1;
        roundRect(x + 2, y + 2, cs - 4, cs - 4, 8);
        ctx.fill();
        ctx.stroke();

        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.fillStyle = c < r ? P.subtle : isDone ? P.fg : P.line;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(c < r ? "·" : isDone ? vals[r][c] : "?", x + cs / 2, y + cs / 2);
      }
    }
    badge(filled === order.length ? "Optimal ((A1A2)(A3A4)) = 30,000" : "Filling diagonal by chain length", 22, H - 46, filled === order.length ? P.greenSoft : P.accentSoft, filled === order.length ? P.green : P.accent);
  };

  const drawClasses = u => {
    drawFrameHeader(5, "Complexity Classes");
    const cx = W * 0.44, cy = H * 0.56;
    const sc = Math.min(W, H) / 360;
    const a = ease(Math.min(1, u * 1.4));

    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = P.violetSoft;
    ctx.strokeStyle = P.violet;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx + 38 * sc, cy - 18 * sc, 136 * sc, 92 * sc, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillStyle = P.violet;
    ctx.textAlign = "left";
    ctx.fillText("NP-Hard", cx + 72 * sc, cy - 72 * sc);

    ctx.fillStyle = P.accentSoft;
    ctx.strokeStyle = P.accent;
    ctx.beginPath();
    ctx.ellipse(cx - 26 * sc, cy + 8 * sc, 118 * sc, 80 * sc, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = P.accent;
    ctx.fillText("NP", cx - 114 * sc, cy - 28 * sc);

    ctx.fillStyle = P.amberSoft;
    ctx.strokeStyle = P.amber;
    ctx.beginPath();
    ctx.ellipse(cx + 12 * sc, cy - 4 * sc, 56 * sc, 40 * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = P.amber;
    ctx.textAlign = "center";
    ctx.fillText("NPC", cx + 14 * sc, cy - 4 * sc);

    ctx.fillStyle = P.greenSoft;
    ctx.strokeStyle = P.green;
    ctx.beginPath();
    ctx.ellipse(cx - 64 * sc, cy + 28 * sc, 42 * sc, 28 * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = P.green;
    ctx.fillText("P", cx - 64 * sc, cy + 28 * sc);
    ctx.restore();

    if (u > 0.35) {
      badge("CLIQUE ≤p VERTEX-COVER", 22, H - 46, P.amberSoft, P.amber);
    }
  };

  const drawers = [drawGrowth, drawAVL, drawBFS, drawMST, drawDP, drawClasses];

  const stepProg = () => {
    if (RM) return 0.99;
    const elapsed = ((paused ? pauseAt : performance.now()) - t0) % DUR;
    return elapsed / DUR;
  };

  const drawFrame = p => {
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    const idx = Math.min(5, Math.floor(p * 6));
    const localU = Math.min(1, p * 6 - idx);
    drawers[idx](localU);
    if (bar) bar.style.width = `${p * 100}%`;
    if (idx !== cur) {
      cur = idx;
      if (cap) {
        cap.classList.add("swap");
        clearTimeout(swapT);
        swapT = setTimeout(() => {
          if (sh) sh.textContent = HERO_STEPS[idx][0];
          if (st) st.textContent = HERO_STEPS[idx][1];
          if (sk) sk.textContent = `${idx + 1} of 6`;
          cap.classList.remove("swap");
        }, 140);
      }
    }
    dots.forEach((d, i) => d.classList.toggle("on", i === idx));
  };

  const loop = () => {
    if (dead) return;
    drawFrame(stepProg());
    if (!RM && !paused) raf = requestAnimationFrame(loop);
  };

  dots.forEach(btn => {
    btn.addEventListener("click", () => {
      const k = Number(btn.dataset.sd);
      t0 = performance.now() - ((k + 0.08) / 6) * DUR;
      if (paused) pauseAt = performance.now();
      drawFrame(stepProg());
    });
  });

  const applyCaption = idx => {
    if (sh) sh.textContent = HERO_STEPS[idx][0];
    if (st) st.textContent = HERO_STEPS[idx][1];
    if (sk) sk.textContent = `${idx + 1} of 6`;
  };
  applyCaption(0);

  const ro = new ResizeObserver(resize);
  ro.observe(cv);
  resize();
  if (RM) {
    drawFrame(0.14);
  } else {
    raf = requestAnimationFrame(loop);
  }

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(swapT);
    ro.disconnect();
    window.removeEventListener("themechange", onTheme);
  };
}
