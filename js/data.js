/**
 * data.js — Builds the map data structure from PILLARS config
 * =============================================================
 * Generates sectors, badges, blocks, dots and wires connection links.
 * No external dependencies — purely deterministic with seeded random.
 */

function seedRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildData(pillars) {
  const rand = seedRandom(42);
  const keys = Object.keys(pillars);
  const n = keys.length || 1;
  const span = 360 / n;
  const startAngle = 270;
  const data = { sectors: [], numbered: [], blocks: [], dots: [], bar_links: {} };

  keys.forEach((name, idx) => {
    const p = pillars[name];
    const sa = (startAngle + idx * span) % 360;
    const ea = (sa + span) % 360;

    // Sector arc
    data.sectors.push({ name, sa, ea, color: p.color, desc: p.desc });

    // Numbered badges (4 per sector)
    p.badges.forEach((badge, bi) => {
      const a = (sa + (bi + 0.5) * (span / 4)) % 360;
      data.numbered.push({
        n: bi + 1, a, c: p.color,
        label: badge.label, desc: badge.desc, links: [],
      });
    });

    // Blocks (4 per sector)
    const gap = 2.0;
    const nBlocks = p.blocks.length;
    const blockW = (span - gap * (nBlocks + 1)) / nBlocks;
    p.blocks.forEach((block, bi) => {
      const bsa = sa + gap + bi * (blockW + gap);
      const bea = bsa + blockW;
      data.blocks.push({
        label: block.label, sa: bsa % 360, ea: bea % 360,
        r1: 265, r2: 300, c: p.color, desc: block.desc, links: [],
      });
    });

    // Dots (12 labels × 3 rows = 36 per sector)
    const dotStep = span / 12;
    p.dots.forEach((label, di) => {
      for (let row = 0; row < 3; row++) {
        const a = (sa + (di + 0.5) * dotStep) % 360;
        data.dots.push({
          id: `d_${p.prefix}_${row}_${di}`,
          a, r: 345 + row * 18,
          c: p.color, o: 0.3 + row * 0.1,
          label,
        });
      }
    });
  });

  // Wire badge → dot links
  data.numbered.forEach(n => {
    let prefix = "";
    for (const [, cfg] of Object.entries(pillars)) {
      if (cfg.color === n.c) { prefix = cfg.prefix; break; }
    }
    n.links = Array.from({ length: 3 }, (_, i) => `d_${prefix}_0_${n.n * 3 - 3 + i}`)
      .filter(id => data.dots.some(d => d.id === id));
  });

  // Wire block → dot links + bar → dot links
  const colorToPrefix = {};
  for (const [, cfg] of Object.entries(pillars)) colorToPrefix[cfg.color] = cfg.prefix;

  data.blocks.forEach((blk, bi) => {
    const pfx = colorToPrefix[blk.c] || "";
    const sectorDots = data.dots.filter(d => d.id.startsWith(`d_${pfx}_`)).map(d => d.id);
    const nPick = 2 + Math.floor(rand() * 3);
    const picked = [];
    for (let i = 0; i < Math.min(nPick, sectorDots.length); i++) {
      const idx2 = Math.floor(rand() * sectorDots.length);
      if (!picked.includes(sectorDots[idx2])) picked.push(sectorDots[idx2]);
    }
    blk.links = picked;

    // Bar links (5 bars per block)
    for (let vi = 0; vi < 5; vi++) {
      const barId = `bar_${bi}_${vi}`;
      const bPick = [];
      for (let j = 0; j < 2; j++) {
        const idx3 = Math.floor(rand() * sectorDots.length);
        if (!bPick.includes(sectorDots[idx3])) bPick.push(sectorDots[idx3]);
      }
      data.bar_links[barId] = bPick;
    }
  });

  return data;
}
