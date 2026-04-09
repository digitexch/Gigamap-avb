/**
 * render.js — SVG rendering engine
 * ==================================
 * Draws all concentric rings: center hub, sector arcs, numbered badges,
 * rectangular blocks, vertical bars, and dot grids.
 */

const svg = document.getElementById("g");
const tt  = document.getElementById("tt");
const CX  = 800, CY = 700;
const NS  = "http://www.w3.org/2000/svg";

let DM = false;   // dark mode flag
let lo = true;     // connection lines visible

// ─── SVG helpers ───
const $    = t => document.createElementNS(NS, t);
const P    = (a, r) => { const d = a * Math.PI / 180; return [CX + r * Math.cos(d), CY + r * Math.sin(d)]; };
const sec  = (r1, r2, sa, ea) => {
  if (ea < sa) ea += 360;
  const s = sa * Math.PI / 180, e = ea * Math.PI / 180;
  const ax = CX + r1 * Math.cos(s), ay = CY + r1 * Math.sin(s);
  const bx = CX + r1 * Math.cos(e), by = CY + r1 * Math.sin(e);
  const fx = CX + r2 * Math.cos(e), fy = CY + r2 * Math.sin(e);
  const hx = CX + r2 * Math.cos(s), hy = CY + r2 * Math.sin(s);
  const lg = (ea - sa) > 180 ? 1 : 0;
  return `M${ax},${ay} A${r1},${r1} 0 ${lg},1 ${bx},${by} L${fx},${fy} A${r2},${r2} 0 ${lg},0 ${hx},${hy} Z`;
};

// ─── ViewBox pan/zoom ───
const mapR = 500;
let vb = { x: 0, y: 0, w: 0, h: 0 };

function initVB() {
  const vw = svg.clientWidth, vh = svg.clientHeight;
  const aspect = vw / vh;
  let vbW = mapR * 2, vbH = mapR * 2;
  if (aspect > 1) vbW = vbH * aspect; else vbH = vbW / aspect;
  svg.setAttribute("viewBox", `${CX - vbW / 2} ${CY - vbH / 2} ${vbW} ${vbH}`);
}
const getVB = () => { const p = svg.getAttribute("viewBox").split(" ").map(Number); vb = { x: p[0], y: p[1], w: p[2], h: p[3] }; };
const setVB = () => svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);

function zi() { getVB(); const f = 0.77; vb.x += vb.w * (1 - f) / 2; vb.y += vb.h * (1 - f) / 2; vb.w *= f; vb.h *= f; setVB(); }
function zo() { getVB(); const f = 1.3;  vb.x -= vb.w * (f - 1) / 2; vb.y -= vb.h * (f - 1) / 2; vb.w *= f; vb.h *= f; setVB(); }
function rv() { initVB(); }
function tl(el) { lo = !lo; el.classList.toggle("on"); document.querySelectorAll(".cn").forEach(c => c.style.display = lo ? "" : "none"); }
function toggleDark() { DM = !DM; document.body.classList.toggle("dark", DM); }

// ─── Registries ───
const AN = {};   // node ID → SVG group element
const AC = {};   // node ID → array of connection path elements
const BG = [];   // background elements (for dimming)
const NL = {};   // node ID → { text, sub }

const mkBG = (el, sector) => { el.classList.add("bg"); el.dataset.sector = sector || ""; BG.push(el); };

// ─── Connection line factory ───
function mkLine(x1, y1, x2, y2, srcId, tgtId) {
  const perpX = y2 - y1, perpY = -(x2 - x1);
  const len = Math.sqrt(perpX * perpX + perpY * perpY) || 1;
  const cx_ = (x1 + x2) / 2 + (perpX / len) * 40;
  const cy_ = (y1 + y2) / 2 + (perpY / len) * 40;
  const ln = $("path");
  ln.setAttribute("d", `M${x1},${y1} Q${cx_},${cy_} ${x2},${y2}`);
  ln.setAttribute("fill", "none");
  ln.setAttribute("stroke", DM ? "#ffffff" : "#3355aa");
  ln.setAttribute("stroke-width", "1.5");
  ln.setAttribute("class", "cn");
  mg.appendChild(ln);
  if (!AC[srcId]) AC[srcId] = []; AC[srcId].push(ln);
  if (!AC[tgtId]) AC[tgtId] = []; AC[tgtId].push(ln);
}

function nodePos(lid) {
  const dot = D.dots.find(d => d.id === lid);
  if (dot) return P(dot.a, dot.r);
  const nm = lid.match(/^n_(\d+)_(\d+)$/);
  if (nm) return P(parseInt(nm[2]), 230);
  return null;
}

// ─── Main group + defs ───
const mg = $("g"); mg.id = "mg"; svg.appendChild(mg);
const df = $("defs"); mg.appendChild(df);

// ─── Draw everything ───
function renderMap(D) {

  // Center gradient
  const rg = $("radialGradient"); rg.id = "cg";
  [["0%", "#33bce1"], ["50%", "#1a4a6e"], ["100%", "#0f1a3e"]].forEach(([o, c]) => {
    const s = $("stop"); s.setAttribute("offset", o); s.setAttribute("stop-color", c); rg.appendChild(s);
  });
  df.appendChild(rg);

  // Gray ring bands
  [120, 190, 270, 360].forEach((r, i) => {
    const c = $("circle");
    c.setAttribute("cx", CX); c.setAttribute("cy", CY); c.setAttribute("r", r);
    c.setAttribute("fill", "none");
    c.setAttribute("stroke", i % 2 ? "#edeae5" : "#f2f0ec");
    c.setAttribute("stroke-width", i < 3 ? "65" : "55");
    c.setAttribute("opacity", "0.4");
    mkBG(c, ""); mg.appendChild(c);
  });

  // Center hub
  const cGrp = $("g"); cGrp.id = "center-hub"; mg.appendChild(cGrp);
  const co = $("circle"); co.setAttribute("cx", CX); co.setAttribute("cy", CY); co.setAttribute("r", "95");
  co.setAttribute("fill", "none"); co.setAttribute("stroke", "#a0c8e0"); co.setAttribute("stroke-width", "10"); co.setAttribute("opacity", "0.55");
  cGrp.appendChild(co);
  const ci = $("circle"); ci.setAttribute("cx", CX); ci.setAttribute("cy", CY); ci.setAttribute("r", "75");
  ci.setAttribute("fill", "url(#cg)"); ci.setAttribute("stroke", "#33bce1"); ci.setAttribute("stroke-width", "4");
  cGrp.appendChild(ci);
  const ct1 = $("text");
  ct1.setAttribute("x", CX); ct1.setAttribute("y", CY + 2);
  ct1.setAttribute("text-anchor", "middle"); ct1.setAttribute("dominant-baseline", "middle");
  ct1.setAttribute("font-size", "11"); ct1.setAttribute("font-weight", "700"); ct1.setAttribute("fill", "#fff");
  ct1.textContent = "Opportunities Gigamap";
  cGrp.appendChild(ct1);

  // ── Ring 1: Sector arcs ──
  D.sectors.forEach(s => {
    const gid = "sg_" + s.name.replace(/[^a-z]/gi, "");
    const lg = $("linearGradient"); lg.id = gid; lg.setAttribute("gradientTransform", "rotate(45)");
    [["0%", s.color, "0.95"], ["100%", s.color, "0.65"]].forEach(([o, c, op]) => {
      const st = $("stop"); st.setAttribute("offset", o); st.setAttribute("stop-color", c); st.setAttribute("stop-opacity", op); lg.appendChild(st);
    });
    df.appendChild(lg);
    const mid = ((s.sa + (s.ea < s.sa ? s.ea + 360 : s.ea)) / 2) % 360;
    const [lx, ly] = P(mid, 137); const rot = mid < 180 ? mid - 90 : mid + 90;
    const sId = "s_" + s.name;
    const sg = $("g"); sg.setAttribute("class", "nd"); sg.dataset.nid = sId;
    const p = $("path"); p.setAttribute("d", sec(100, 175, s.sa + 0.5, s.ea - 0.5));
    p.setAttribute("fill", `url(#${gid})`); p.setAttribute("stroke", "#fff"); p.setAttribute("stroke-width", "2.5"); sg.appendChild(p);
    const lt = $("text");
    lt.setAttribute("x", lx); lt.setAttribute("y", ly); lt.setAttribute("text-anchor", "middle");
    lt.setAttribute("font-size", "16"); lt.setAttribute("font-weight", "700"); lt.setAttribute("fill", "#fff");
    lt.setAttribute("transform", `rotate(${rot},${lx},${ly})`); lt.textContent = s.name;
    sg.appendChild(lt);
    mg.appendChild(sg); AN[sId] = sg;
    NL[sId] = { text: s.name, sub: s.desc || "" };
    // Connection lines to badges
    const [sx2, sy2] = P(mid, 175);
    D.numbered.filter(n => n.c === s.color).forEach(n => {
      const nid = "n_" + n.n + "_" + n.a; const [nx, ny] = P(n.a, 230);
      mkLine(sx2, sy2, nx, ny, sId, nid);
    });
    attachHover(sg, sId, s.name, s.desc, s.color);
  });

  // ── Ring 2: Numbered badges ──
  D.numbered.forEach(n => {
    const [bx, by] = P(n.a, 230); const nid = "n_" + n.n + "_" + n.a;
    const bg = $("g"); bg.setAttribute("class", "nd"); bg.dataset.nid = nid;
    const bc = $("circle"); bc.setAttribute("cx", bx); bc.setAttribute("cy", by); bc.setAttribute("r", "18");
    bc.setAttribute("fill", n.c); bc.setAttribute("stroke", "#fff"); bc.setAttribute("stroke-width", "3"); bg.appendChild(bc);
    const bt = $("text"); bt.setAttribute("x", bx); bt.setAttribute("y", by + 6); bt.setAttribute("text-anchor", "middle");
    bt.setAttribute("font-size", "14"); bt.setAttribute("font-weight", "700"); bt.setAttribute("fill", "#fff"); bt.textContent = n.n;
    bg.appendChild(bt);
    mg.appendChild(bg); AN[nid] = bg;
    NL[nid] = { text: n.label || ("Badge " + n.n), sub: n.desc || "" };
    (n.links || []).forEach(lid => {
      const dot = D.dots.find(d => d.id === lid); if (!dot) return;
      const [dx, dy] = P(dot.a, dot.r);
      mkLine(bx, by, dx, dy, nid, lid);
    });
    attachHover(bg, nid, n.label, n.desc, null);
  });

  // ── Ring 2.5: Blocks + vertical bars ──
  (D.blocks || []).forEach((b, i) => {
    const bid = "bl_" + i;
    const bmid = (b.sa + b.ea) / 2; const [bx, by] = P(bmid, (b.r1 + b.r2) / 2);
    const bg = $("g"); bg.setAttribute("class", "nd"); bg.dataset.nid = bid;
    const bp = $("path"); bp.setAttribute("d", sec(b.r1, b.r2, b.sa + 0.3, b.ea - 0.3));
    bp.setAttribute("fill", b.c); bp.setAttribute("opacity", "0.7"); bp.setAttribute("stroke", "#fff"); bp.setAttribute("stroke-width", "1.5");
    bg.appendChild(bp);
    const ba = bmid % 360; const br = (ba < 90 || ba > 270) ? ba : ba - 180;
    const bt = $("text"); bt.setAttribute("x", bx); bt.setAttribute("y", by + 3); bt.setAttribute("text-anchor", "middle");
    bt.setAttribute("font-size", "8"); bt.setAttribute("font-weight", "600"); bt.setAttribute("fill", "#fff");
    bt.setAttribute("transform", `rotate(${br},${bx},${by})`); bt.textContent = b.label;
    bg.appendChild(bt);
    mg.appendChild(bg); AN[bid] = bg;
    NL[bid] = { text: b.label || ("Block " + i), sub: b.desc || "" };
    (b.links || []).forEach(lid => { const tp = nodePos(lid); if (!tp) return; mkLine(bx, by, tp[0], tp[1], bid, lid); });

    // Vertical coloured bars
    const barColors = ["#e05555", "#dbb830", "#40a060", "#3aada8", "#888"];
    const barNames  = ["Risk", "Growth", "Quality", "Efficiency", "Baseline"];
    const totalBarSpan = b.ea - b.sa - 0.6;
    const barW = totalBarSpan / barColors.length;
    barColors.forEach((bc, bi) => {
      const bsa = b.sa + 0.3 + bi * barW;
      const barId = "bar_" + i + "_" + bi;
      const barMid = (bsa + bsa + barW - 0.3) / 2; const [barX, barY] = P(barMid, b.r2 + 16);
      const barG = $("g"); barG.setAttribute("class", "nd"); barG.dataset.nid = barId;
      const bar = $("path"); bar.setAttribute("d", sec(b.r2 + 2, b.r2 + 30, bsa, bsa + barW - 0.3));
      bar.setAttribute("fill", bc); bar.setAttribute("opacity", "0.85"); barG.appendChild(bar);
      mg.appendChild(barG); AN[barId] = barG;
      NL[barId] = { text: barNames[bi] || "Metric", sub: b.label || "" };
      const barLinks = (D.bar_links || {})[barId] || [];
      barLinks.forEach(lid => { const tp = nodePos(lid); if (!tp) return; mkLine(barX, barY, tp[0], tp[1], barId, lid); });
      attachHover(barG, barId, barNames[bi], b.label, b.c);
    });

    attachHover(bg, bid, b.label, b.desc, b.c);
  });

  // ── Rings 3–5: Dot grids ──
  D.dots.forEach(d => {
    const [dx, dy] = P(d.a, d.r);
    const dg = $("g"); dg.setAttribute("class", "nd"); dg.dataset.nid = d.id;
    const dc = $("circle"); dc.setAttribute("cx", dx); dc.setAttribute("cy", dy); dc.setAttribute("r", "6");
    dc.setAttribute("fill", d.c); dc.setAttribute("opacity", "0.7"); dc.setAttribute("stroke", "#fff"); dc.setAttribute("stroke-width", "0.8");
    dg.appendChild(dc); mg.appendChild(dg); AN[d.id] = dg;
    NL[d.id] = { text: d.label || d.id, sub: "" };
    attachHover(dg, d.id, d.label || d.id, null, null);
  });
}
