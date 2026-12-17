// Reusable page patterns proven on the embodied-harness survey talk (2026-11).
// Each takes the lib object L (from makeLib) and plain data; layout maths lives here.
const path = require('path');
const fs = require('fs');

const exists = (p) => p && fs.existsSync(p);

// Orbit scene: centre badge, inner ring of demo/architecture cards (counter-clockwise),
// outer ring of logo chips (clockwise). Motion paths keep images upright.
async function drawOrbit(L, s, o = {}) {
  const { C } = L;
  const cx = o.cx ?? 9.4, cy = o.cy ?? 3.8;
  const outer = o.outer || { rx: 3.12, ry: 2.55 }, inner = o.inner || { rx: 1.98, ry: 1.62 };
  const A = (f) => (path.isAbsolute(f) ? f : path.join(L.ASSET, f));
  if (exists(A('halo_blue.png'))) await L.image(s, A('halo_blue.png'), { x: cx - 2.5, y: cy - 2.5, w: 5.0, h: 5.0, stretch: true, anim: { g: 0, fx: 'fade' } });
  L.ellipse(s, { x: cx - outer.rx, y: cy - outer.ry, w: 2 * outer.rx, h: 2 * outer.ry, line: '3A5068', lw: 1, anim: { g: 0.2, fx: 'fade' } });
  L.ellipse(s, { x: cx - inner.rx, y: cy - inner.ry, w: 2 * inner.rx, h: 2 * inner.ry, line: '33475C', lw: 1, anim: { g: 0.2, fx: 'fade' } });
  if (exists(A('orbit_inner.png'))) await L.image(s, A('orbit_inner.png'), { x: cx - 1.32, y: cy - 1.32, w: 2.64, h: 2.64, anim: { g: 0.3, fx: 'fade', then: { g: 0.3, fx: 'spinR', dur: 26000 } } });
  if (o.center && exists(A(o.center))) {
    await L.image(s, A(o.center), { x: cx - 1.05, y: cy - 1.05, w: 2.1, h: 2.1, anim: { g: 0.1, fx: 'zoom' } });
    L.ellipse(s, { x: cx - 1.08, y: cy - 1.08, w: 2.16, h: 2.16, line: 'E8EEF5', lw: 4, anim: { g: 0.1, fx: 'zoom' } });
  }
  const cards = (o.cards || []).map(A).filter(exists), cw = o.cardW || 1.08, ch = o.cardH || 0.675;
  for (let i = 0; i < cards.length; i++) {
    const a = -90 + i * 360 / cards.length;
    const x = cx + inner.rx * Math.cos(a * Math.PI / 180) - cw / 2, y = cy + inner.ry * Math.sin(a * Math.PI / 180) - ch / 2;
    await L.image(s, cards[i], { x, y, w: cw, h: ch, stretch: true,
      anim: { g: 0.6 + i * 0.12, fx: 'zoom', then: { g: 0.6, fx: 'orbit', dur: o.innerDur || 36000, path: L.orbitPath(inner.rx, inner.ry, a, -1) } } });
  }
  const logos = (o.logos || []).map(A).filter(exists), lw = o.logoW || 1.12, lh = o.logoH || 0.51;
  for (let i = 0; i < logos.length; i++) {
    const a = -75 + i * 360 / logos.length;
    const x = cx + outer.rx * Math.cos(a * Math.PI / 180) - lw / 2, y = cy + outer.ry * Math.sin(a * Math.PI / 180) - lh / 2;
    await L.image(s, logos[i], { x, y, w: lw, h: lh, stretch: true,
      anim: { g: 1.4 + i * 0.1, fx: 'zoom', then: { g: 1.4, fx: 'orbit', dur: o.outerDur || 60000, path: L.orbitPath(outer.rx, outer.ry, a, 1) } } });
  }
}

// Dark cover: kicker pill, two-line title, subtitle, English line, keyword chips, authors, orbit on the right.
async function cover(L, o) {
  const { C, W } = L;
  const s = L.slide({ bg: C.dark, noNum: true, transition: 'fade', sectionTitle: o.section || '开场', notes: o.notes });
  if (fs.existsSync(path.join(L.ASSET, 'dotgrid.png'))) await L.image(s, 'dotgrid.png', { x: 0, y: 0, w: W, h: 7.5, stretch: true, name: `dk${s._dkIndex}_grid` });
  await drawOrbit(L, s, o.orbit || {});
  if (o.kicker) L.pill(s, o.kicker, { x: 0.9, y: 1.2, w: 2.1, size: 11, fill: '22364C', color: 'B8C4D2', anim: { g: 0.6, fx: 'fade' } });
  L.text(s, o.title, { x: 0.9, y: 1.68, w: 5.6, h: 1.85, size: o.titleSize || 46, bold: true, color: C.white, lsm: 1.08, anim: { g: 1, fx: 'rise' } });
  if (o.subtitle) L.text(s, o.subtitle, { x: 0.9, y: 3.6, w: 5.6, h: 0.5, size: 22, color: 'C9D4E0', anim: { g: 1.6, fx: 'rise' } });
  if (o.en) L.text(s, o.en, { x: 0.9, y: 4.15, w: 5.6, h: 0.6, size: 12, color: '7F92A8', lsm: 1.2, anim: { g: 1.6, fx: 'rise' } });
  (o.keywords || []).forEach(([t, c], i) => {
    L.rect(s, { x: 0.9 + i * 1.38, y: 5.0, w: 1.24, h: 0.38, r: 0.19, fill: c, tr: 10, anim: { g: 2.2 + i * 0.3, fx: 'rise' } });
    L.text(s, t, { x: 0.9 + i * 1.38, y: 5.0, w: 1.24, h: 0.38, size: 12.5, bold: true, color: C.white, align: 'center', valign: 'middle', anim: { g: 2.2 + i * 0.3, fx: 'rise' } });
  });
  if (o.authors) L.text(s, o.authors, { x: 0.9, y: 6.2, w: 5, h: 0.36, size: 14, color: 'B8C4D2', valign: 'middle', anim: { g: 3, fx: 'fade' } });
  return s;
}

// Overview of many players on an ellipse; each card's thumbnail is named !!dm_<key> so the next
// detail slide (transition 'morph') grows it into place.
// items: [{ key, kind: {t, c}, short, sub, demo, demoCrop }]
async function overview(L, o) {
  const { C } = L;
  const s = L.slide({ sec: o.sec, title: o.title, src: o.src, notes: o.notes });
  const cx = 6.67, cy = 4.32;
  if (fs.existsSync(path.join(L.ASSET, 'orbit_outer.png'))) await L.image(s, 'orbit_outer.png', { x: cx - 1.55, y: cy - 1.55, w: 3.1, h: 3.1, anim: { g: 0.2, fx: 'fade', then: { g: 0.2, fx: 'spin', dur: 36000 } } });
  L.ellipse(s, { x: cx - 0.82, y: cy - 0.82, w: 1.64, h: 1.64, fill: C.dark, anim: { g: 0, fx: 'zoom' } });
  L.text(s, o.center || [{ text: 'RUA', options: { bold: true, fontSize: 20, color: C.white } }], { x: cx - 0.82, y: cy - 0.82, w: 1.64, h: 1.64, align: 'center', valign: 'middle', lsm: 1.1, anim: { g: 0, fx: 'zoom' } });
  const n = o.items.length, rx = 4.95, ry = 2.2, cw = 2.18, ch = 1.18;
  for (let i = 0; i < n; i++) {
    const p = o.items[i], a = (-90 + i * 360 / n) * Math.PI / 180;
    const x = cx + rx * Math.cos(a) - cw / 2, y = cy + ry * Math.sin(a) - ch / 2, g = 1 + i * 0.32;
    L.rect(s, { x, y, w: cw, h: ch, r: 0.07, fill: C.white, line: C.line, shadow: true, anim: { g, fx: 'zoom' } });
    await L.image(s, p.demo, { x: x + 0.06, y: y + 0.06, w: cw - 0.12, h: 0.6, cover: true, crop: p.demoCrop, name: `!!dm_${p.key}`, anim: { g, fx: 'zoom' } });
    if (p.kind) {
      L.rect(s, { x: x + 0.06, y: y + 0.06, w: 0.46, h: 0.22, r: 0.04, fill: p.kind.c, anim: { g, fx: 'zoom' } });
      L.text(s, p.kind.t, { x: x + 0.06, y: y + 0.06, w: 0.46, h: 0.22, size: 9, bold: true, color: C.white, align: 'center', valign: 'middle', anim: { g, fx: 'zoom' } });
    }
    L.text(s, [{ text: p.short + '\n', options: { bold: true, color: C.ink, fontSize: 11 } }, { text: p.sub || '', options: { color: C.muted, fontSize: 9.5 } }], { x: x + 0.1, y: y + 0.68, w: cw - 0.16, h: 0.47, size: 11, valign: 'middle', lsm: 1.0, anim: { g, fx: 'zoom' } });
  }
  return s;
}

// Two (or one) players side by side: header, architecture area (image or custom drawArch), demo (morph target), text.
// item: { key, kind, org, date, sys, arch, archCrop, archNote, drawArch(L, s, box, g), demo, demoCrop, desc, nums: [] }
async function detailPair(L, o) {
  const { C } = L;
  const s = L.slide({ sec: o.sec, title: o.title, src: o.src, notes: o.notes, transition: o.transition || 'morph' });
  const w = o.items.length === 1 ? 12.13 : 5.92;
  for (let j = 0; j < o.items.length; j++) {
    const p = o.items[j], x = 0.6 + j * (w + 0.29), y0 = 1.62, g = j * 2.2;
    L.rect(s, { x, y: y0, w, h: 5.3, r: 0.1, fill: C.pale, name: `!!card${j}` });
    if (p.kind) {
      L.rect(s, { x: x + 0.22, y: y0 + 0.2, w: 0.5, h: 0.26, r: 0.05, fill: p.kind.c, anim: { g: g + 0.3, fx: 'fade' } });
      L.text(s, p.kind.t, { x: x + 0.22, y: y0 + 0.2, w: 0.5, h: 0.26, size: 10, bold: true, color: C.white, align: 'center', valign: 'middle', anim: { g: g + 0.3, fx: 'fade' } });
    }
    L.text(s, [p.org, p.date].filter(Boolean).join('  ·  '), { x: x + 0.82, y: y0 + 0.18, w: w - 1.0, h: 0.3, size: 11, color: C.muted, valign: 'middle', anim: { g: g + 0.3, fx: 'fade' } });
    L.text(s, p.sys, { x: x + 0.22, y: y0 + 0.52, w: w - 0.44, h: 0.42, size: 17, bold: true, color: C.ink, valign: 'middle', anim: { g: g + 0.3, fx: 'rise' } });
    L.rect(s, { x: x + 0.22, y: y0 + 1.04, w: w - 0.44, h: 2.12, r: 0.05, fill: C.white, anim: { g: g + 0.6, fx: 'fade' } });
    if (p.drawArch) await p.drawArch(L, s, { x: x + 0.3, y: y0 + 1.1, w: w - 0.6, h: 2.0 }, g + 0.6);
    else if (p.arch) await L.image(s, p.arch, { x: x + 0.3, y: y0 + 1.1, w: w - 0.6, h: p.archNote ? 1.78 : 2.0, crop: p.archCrop, anim: { g: g + 0.6, fx: 'fade' } });
    if (p.archNote) L.text(s, p.archNote, { x: x + 0.3, y: y0 + 2.9, w: w - 0.6, h: 0.22, size: 9, color: C.faint, align: 'center', anim: { g: g + 0.6, fx: 'fade' } });
    // morph target: no entrance animation, PowerPoint morph brings it in
    await L.image(s, p.demo, { x: x + 0.22, y: y0 + 3.3, w: 2.25, h: 1.82, cover: true, crop: p.demoCrop, name: `!!dm_${p.key}` });
    L.text(s, p.desc || '', { x: x + 2.62, y: y0 + 3.28, w: w - 2.84, h: 1.12, size: 11.5, color: C.body, lsm: 1.22, anim: { g: g + 1.0, fx: 'rise' } });
    if (p.nums && p.nums.length) L.text(s, p.nums.map((t, k) => ({ text: t, options: { breakLine: k < p.nums.length - 1, bullet: { indent: 10 } } })), { x: x + 2.62, y: y0 + 4.42, w: w - 2.84, h: 0.75, size: 11, bold: true, color: p.numColor || C.navy, lsm: 1.15, psa: 2, anim: { g: g + 1.4, fx: 'rise' } });
  }
  return s;
}

// Three isometric plates on the left (3D camera via __3dI), comparison table on the right.
// layers: [[name, desc, color] x3] top->bottom; heads: [[label, color] x4]; rows: [[org, system, c1, c2, c3]]
async function layerStack(L, o) {
  const { C } = L;
  const s = L.slide({ sec: o.sec, title: o.title, src: o.src, notes: o.notes });
  o.layers.forEach(([t, d, c], i) => {
    const y = 2.05 + i * 1.5, g = 0.5 + (o.layers.length - 1 - i) * 0.5;
    L.rect(s, { x: 0.75, y, w: 2.9, h: 1.15, r: 0.08, fill: c, name: `dk${s._dkIndex}_plate${i}__3dI`, anim: { g, fx: 'rise' } });
    L.text(s, t, { x: 0.95, y: y + 0.36, w: 2.5, h: 0.42, size: 14, bold: true, color: C.white, align: 'center', valign: 'middle', anim: { g, fx: 'rise' } });
    L.text(s, d, { x: 0.75, y: y + 0.98, w: 2.9, h: 0.3, size: 10.5, color: C.muted, align: 'center', valign: 'middle', anim: { g, fx: 'rise' } });
  });
  const tx = 4.0, cws = o.colW || [2.05, 2.25, 2.3, 2.13], th = 0.5, ty = 1.85;
  let xx = tx;
  o.heads.forEach(([h, c], k) => { L.text(s, h, { x: xx + 0.08, y: ty, w: cws[k] - 0.1, h: 0.36, size: 12, bold: true, color: c, valign: 'middle', anim: 2 }); xx += cws[k]; });
  o.rows.forEach((r, i) => {
    const y = ty + 0.42 + i * (th + 0.06), g = 2.4 + i * 0.35, tw = cws.reduce((a, b) => a + b, 0);
    L.rect(s, { x: tx, y, w: tw, h: th, r: 0.05, fill: i % 2 ? C.white : C.pale, line: i % 2 ? C.line : undefined, lw: 0.5, anim: g });
    L.text(s, [{ text: r[0] + '\n', options: { bold: true, color: C.ink, fontSize: 11 } }, { text: r[1], options: { color: C.muted, fontSize: 9.5 } }], { x: tx + 0.1, y, w: cws[0] - 0.12, h: th, size: 11, valign: 'middle', lsm: 1.05, anim: g });
    let x2 = tx + cws[0];
    for (let k = 1; k < cws.length; k++) { L.text(s, r[k + 1] || '', { x: x2 + 0.08, y, w: cws[k] - 0.14, h: th, size: 10.5, color: C.body, valign: 'middle', lsm: 1.08, anim: g }); x2 += cws[k]; }
  });
  return s;
}

// References: up to 3 columns of [key, text]
function references(L, o) {
  const { C } = L;
  const s = L.slide({ title: o.title || '参考文献（节选）', sectionTitle: o.section || '结语', src: o.src, notes: o.notes });
  const n = o.cols.length, gap = 0.17, cw = (12.13 - gap * (n - 1)) / n, rh = o.rowH || 0.355;
  o.cols.forEach((col, j) => {
    const x = 0.6 + j * (cw + gap);
    L.text(s, col.head || ' ', { x, y: 1.62, w: cw, h: 0.3, size: 11.5, bold: true, color: col.color || C.muted, anim: { g: 0.5 + j * 0.6, fx: 'fade' } });
    col.items.forEach(([k, v], i) => L.text(s, [{ text: k + '  ', options: { bold: true, color: C.ink } }, { text: v, options: { color: C.muted } }], { x, y: 2.0 + i * rh, w: cw, h: rh, size: 9.5, valign: 'middle', anim: { g: 0.6 + j * 0.6, fx: 'fade' } }));
  });
  return s;
}

// Acknowledgements: name cards with initials (no affiliations unless asked), one or two thank-you lines
function acknowledgements(L, o) {
  const { C } = L;
  const s = L.slide({ title: o.title || '致谢', sectionTitle: o.section || '结语', notes: o.notes });
  const cols = o.colors || [C.blue, C.purple, C.orange, C.rose, C.navy, C.gold];
  const n = o.names.length, cw = Math.min(2.18, (12.13 - 0.25 * (n - 1)) / n);
  const gap = Math.min(n > 1 ? (12.13 - n * cw) / (n - 1) : 0, 0.45), x0 = 0.6 + (12.13 - n * cw - (n - 1) * gap) / 2;
  o.names.forEach((name, i) => {
    const x = x0 + i * (cw + gap), y = 2.35, g = 0.6 + i * 0.4;
    L.rect(s, { x, y, w: cw, h: 2.55, r: 0.12, fill: C.pale, anim: { g, fx: 'rise' } });
    const ini = name.split(/\s+/).map(t => t[0]).join('').slice(0, 3);
    L.ellipse(s, { x: x + cw / 2 - 0.55, y: y + 0.35, w: 1.1, h: 1.1, fill: cols[i % cols.length], anim: { g, fx: 'zoom' } });
    L.text(s, ini, { x: x + cw / 2 - 0.55, y: y + 0.35, w: 1.1, h: 1.1, size: 26, bold: true, color: C.white, align: 'center', valign: 'middle', anim: { g, fx: 'zoom' } });
    L.text(s, name, { x: x + 0.1, y: y + 1.65, w: cw - 0.2, h: 0.5, size: 16, bold: true, color: C.ink, align: 'center', valign: 'middle', anim: { g, fx: 'rise' } });
  });
  (o.lines || []).forEach((t, i) => L.text(s, t, { x: 0.6, y: 5.3 + i * 0.48, w: 12.13, h: 0.45, size: i ? 14 : 16, color: i ? C.muted : C.body, align: 'center', anim: { g: 3 + i * 0.3, fx: 'fade' } }));
  return s;
}

// Thanks: same orbit as the cover, big thanks, links, authors
async function thanks(L, o) {
  const { C, W } = L;
  const s = L.slide({ bg: C.dark, noNum: true, sectionTitle: o.section || '致谢', notes: o.notes });
  if (fs.existsSync(path.join(L.ASSET, 'dotgrid.png'))) await L.image(s, 'dotgrid.png', { x: 0, y: 0, w: W, h: 7.5, stretch: true, name: `dk${s._dkIndex}_grid` });
  await drawOrbit(L, s, o.orbit || {});
  L.text(s, o.title || '谢谢', { x: 0.9, y: 1.6, w: 5.5, h: 1.3, size: 60, bold: true, color: C.white, anim: { g: 1, fx: 'rise' } });
  if (o.subtitle !== false) L.text(s, o.subtitle || '欢迎提问与交流', { x: 0.9, y: 2.95, w: 5.5, h: 0.5, size: 20, color: 'C9D4E0', anim: { g: 1.5, fx: 'rise' } });
  (o.links || []).forEach(([k, v], i) => {
    const y = 4.05 + i * 0.55;
    L.text(s, k, { x: 0.9, y, w: 1.3, h: 0.4, size: 13, bold: true, color: C.gold, valign: 'middle', anim: { g: 2 + i * 0.3, fx: 'fade' } });
    L.text(s, v, { x: 2.2, y, w: 4.6, h: 0.4, size: 13, color: 'D5DEE8', valign: 'middle', anim: { g: 2 + i * 0.3, fx: 'fade' } });
  });
  if (o.authors) L.text(s, o.authors, { x: 0.9, y: 6.2, w: 5, h: 0.36, size: 14, color: 'B8C4D2', valign: 'middle', anim: { g: 3, fx: 'fade' } });
  return s;
}

module.exports = { drawOrbit, cover, overview, detailPair, layerStack, references, acknowledgements, thanks };
