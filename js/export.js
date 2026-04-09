/**
 * export.js — PNG and SVG export
 * ================================
 */

const exportVB = "100 0 1400 1400";

function prepareClone() {
  const clone = svg.cloneNode(true);
  clone.setAttribute("viewBox", exportVB);
  clone.removeAttribute("style");
  if (!locked) {
    clone.querySelectorAll(".cn").forEach(l => l.remove());
    clone.querySelectorAll(".dm").forEach(el => el.classList.remove("dm"));
    clone.querySelectorAll(".lock-label").forEach(el => el.remove());
  } else {
    clone.querySelectorAll(".cn").forEach(l => { if (!l.classList.contains("sh")) l.remove(); });
  }
  return clone;
}

function exportSVG() {
  const clone = prepareClone();
  clone.setAttribute("width", "2000"); clone.setAttribute("height", "2000");
  const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = "gigamap.svg"; a.click(); URL.revokeObjectURL(a.href);
}

function exportPNG() {
  const clone = prepareClone();
  clone.setAttribute("width", "3000"); clone.setAttribute("height", "3000");
  const svgData = new XMLSerializer().serializeToString(clone);
  const canvas = document.createElement("canvas");
  canvas.width = 3000; canvas.height = 3000;
  const ctx2 = canvas.getContext("2d");
  const img = new Image();
  img.onload = () => {
    ctx2.fillStyle = DM ? "#0f1a2e" : "#ffffff";
    ctx2.fillRect(0, 0, 3000, 3000);
    ctx2.drawImage(img, 0, 0, 3000, 3000);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png"); a.download = "gigamap.png"; a.click();
  };
  img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
}
