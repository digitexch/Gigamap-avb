/**
 * interactions.js — Hover, click-lock, pan, zoom, labels
 * ========================================================
 */

// ─── Dimming helpers ───
const dimBG   = (...ids) => BG.forEach(b => { if (!ids.includes(b.dataset.sector) && b.dataset.sector !== "") b.classList.add("dm"); });
const undimBG = ()       => BG.forEach(b => b.classList.remove("dm"));

// ─── Connection walking ───
let locked = null;
let lockedLabels = [];

function getConn(nid) {
  const conn = new Set([nid]);
  Object.entries(AC).forEach(([id, lines]) => {
    lines.forEach(l => { if (AC[nid] && AC[nid].includes(l)) conn.add(id); });
  });
  return conn;
}

// ─── SVG label cards (shown on click-lock) ───
function buildLabels(nodeIds, primaryId) {
  const items = [];
  nodeIds.forEach(nid => {
    if (nid.startsWith("s_")) return;
    const el = AN[nid]; const nl = NL[nid];
    if (!el || !nl) return;
    const bb = el.getBBox();
    const isPrimary = nid === primaryId;
    items.push({ nid, ax: bb.x + bb.width + 4, ay: bb.y + bb.height / 2, text: nl.text, sub: isPrimary ? nl.sub : "", isPrimary });
  });
  if (!items.length) return [];
  items.sort((a, b) => a.ay - b.ay);
  const LH = 24, GAP = 6, PRIMARY_EXTRA = 14;
  items.forEach(it => { it.rw = Math.max(80, Math.max(it.text.length, (it.sub || "").length) * 7 + 20); it.rh = it.sub ? LH + PRIMARY_EXTRA : LH; });
  const labelX = Math.max(...items.map(it => it.ax)) + 30;
  const totalH = items.reduce((s, it) => s + it.rh + GAP, 0) - GAP;
  const midY = items.reduce((s, it) => s + it.ay, 0) / items.length;
  let curY = midY - totalH / 2;
  const result = [];
  items.forEach(it => {
    const lg = $("g"); lg.setAttribute("class", "lock-label");
    // Leader line
    const ln = $("line"); ln.setAttribute("x1", it.ax); ln.setAttribute("y1", it.ay);
    ln.setAttribute("x2", labelX); ln.setAttribute("y2", curY + it.rh / 2);
    ln.setAttribute("stroke", DM ? "#475569" : "#bbb"); ln.setAttribute("stroke-width", "0.8"); lg.appendChild(ln);
    // Box
    const rect = $("rect"); rect.setAttribute("x", labelX); rect.setAttribute("y", curY);
    rect.setAttribute("width", it.rw); rect.setAttribute("height", it.rh); rect.setAttribute("rx", "3");
    rect.setAttribute("fill", DM ? "#1e293b" : "white"); rect.setAttribute("stroke", DM ? "#475569" : "#bbb");
    rect.setAttribute("stroke-width", "0.8"); lg.appendChild(rect);
    // Title
    const t1 = $("text"); t1.setAttribute("x", labelX + 8); t1.setAttribute("y", curY + 16);
    t1.setAttribute("font-size", "11"); t1.setAttribute("font-weight", it.isPrimary ? "700" : "600");
    t1.setAttribute("fill", DM ? "#e2e8f0" : "#1a1a2e"); t1.setAttribute("font-family", "Segoe UI,sans-serif");
    t1.textContent = it.text; lg.appendChild(t1);
    if (it.sub) {
      const ts = $("text"); ts.setAttribute("x", labelX + 8); ts.setAttribute("y", curY + 30);
      ts.setAttribute("font-size", "9"); ts.setAttribute("fill", DM ? "#94a3b8" : "#888");
      ts.setAttribute("font-family", "Segoe UI,sans-serif"); ts.textContent = it.sub; lg.appendChild(ts);
    }
    mg.appendChild(lg); result.push(lg);
    curY += it.rh + GAP;
  });
  return result;
}

function clearLabels() { lockedLabels.forEach(l => l.remove()); lockedLabels = []; }

// ─── Hover on/off ───
function hoverOn(nid, sectorColor) {
  if (locked && locked !== nid) return;
  const conn = getConn(nid);
  if (AC[nid]) AC[nid].forEach(l => l.classList.add("sh"));
  Object.entries(AN).forEach(([id, el]) => { if (!conn.has(id)) el.classList.add("dm"); });
  if (sectorColor) dimBG(sectorColor); else dimBG("");
}

function hoverOff(nid) {
  if (locked) return;
  if (AC[nid]) AC[nid].forEach(l => l.classList.remove("sh"));
  Object.values(AN).forEach(n => n.classList.remove("dm")); undimBG();
}

// ─── Click-lock ───
function clickOn(nid, sectorColor) {
  if (locked === nid) {
    locked = null;
    if (AC[nid]) AC[nid].forEach(l => l.classList.remove("sh"));
    Object.values(AN).forEach(n => n.classList.remove("dm")); undimBG();
    tt.style.display = "none"; clearLabels();
  } else {
    if (locked) {
      if (AC[locked]) AC[locked].forEach(l => l.classList.remove("sh"));
      Object.values(AN).forEach(n => n.classList.remove("dm")); undimBG(); clearLabels();
    }
    locked = nid;
    hoverOn(nid, sectorColor);
    tt.style.display = "none";
    lockedLabels = buildLabels([...getConn(nid)], nid);
  }
}

// Click empty space → unlock
svg.addEventListener("click", e => {
  if (e.target === svg || e.target.id === "mg") {
    if (locked) {
      if (AC[locked]) AC[locked].forEach(l => l.classList.remove("sh"));
      Object.values(AN).forEach(n => n.classList.remove("dm")); undimBG();
      locked = null; tt.style.display = "none"; clearLabels();
    }
  }
});

// ─── Attach hover/click to any element ───
function attachHover(el, nid, title, desc, sectorColor) {
  el.addEventListener("mouseenter", e => {
    if (locked && locked !== nid) return;
    hoverOn(nid, sectorColor);
    tt.innerHTML = `<b>${title}</b>${desc ? '<div class="s">' + desc + "</div>" : ""}`;
    tt.style.display = "block"; tt.style.left = (e.clientX + 14) + "px"; tt.style.top = (e.clientY + 14) + "px";
  });
  el.addEventListener("mousemove", e => {
    if (locked && locked !== nid) return;
    tt.style.left = (e.clientX + 14) + "px"; tt.style.top = (e.clientY + 14) + "px";
  });
  el.addEventListener("mouseleave", () => { hoverOff(nid); if (!locked) tt.style.display = "none"; });
  el.addEventListener("click", e => { e.stopPropagation(); clickOn(nid, sectorColor); });
}

// ─── Pan ───
let dr = false, ds = { x: 0, y: 0 };
svg.onmousedown  = e => { dr = true; getVB(); ds = { x: e.clientX, y: e.clientY }; };
svg.onmousemove  = e => { if (dr) { const dx = e.clientX - ds.x, dy = e.clientY - ds.y; const scale = vb.w / svg.clientWidth; vb.x -= dx * scale; vb.y -= dy * scale; ds.x = e.clientX; ds.y = e.clientY; setVB(); } };
svg.onmouseup    = () => dr = false;
svg.onmouseleave = () => dr = false;

// ─── Scroll zoom ───
svg.addEventListener("wheel", e => {
  e.preventDefault(); getVB();
  const f = e.deltaY > 0 ? 1.08 : 0.92;
  vb.x += vb.w * (1 - f) / 2; vb.y += vb.h * (1 - f) / 2;
  vb.w *= f; vb.h *= f; setVB();
}, { passive: false });
