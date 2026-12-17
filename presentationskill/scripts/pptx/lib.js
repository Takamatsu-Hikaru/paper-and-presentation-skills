// General design system + slide helpers for pptxgenjs decks with native PowerPoint motion.
// Usage: const L = makeLib(pres, { root, font, mono, colors, sections });
// Every helper takes `anim` = number | { g, fx, d, dur, path, then } and records it for post.py.
//   fx: rise | fade | wipeL | wipeU | wipeD | zoom   (entrance)
//       spin | spinR                                 (endless emphasis rotation, dur ms)
//       orbit                                        (endless motion path, dur ms, path from orbitPath)
// Name a shape `!!xxx` (o.name) on two consecutive slides and give the second slide transition 'morph'
// to make PowerPoint morph it. Suffix a name with __3dL/__3dR/__3dF/__3dI to get a 3D camera in post.py.
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

const W = 13.333, H = 7.5; // LAYOUT_WIDE
const DEFAULT_COLORS = {
  ink: '1E2A38', body: '334155', muted: '64748B', faint: '94A3B8',
  line: 'DCE3EA', pale: 'F4F6F9', white: 'FFFFFF', dark: '0F1B2A', dark2: '182838',
  blue: '3F78AD', blueL: 'E7EFF7', blueM: 'A9C4DE',
  purple: '7E5BA8', purpleL: 'F0EBF6', purpleM: 'C6B4DC',
  orange: 'C97F32', orangeL: 'FBF0E3', orangeM: 'EBC79E',
  rose: 'B94F64', roseL: 'F8E8EC', roseM: 'E2AEB9',
  gold: 'D9A23A', goldL: 'FBF3E1',
  navy: '1F3A5F', navyL: 'E6ECF3',
};

const sizeCache = {};
async function imgSize(p) {
  if (!sizeCache[p]) { const m = await sharp(p).metadata(); sizeCache[p] = { w: m.width, h: m.height }; }
  return sizeCache[p];
}
const iconCache = {};
async function iconPng(name, color, px = 256) {
  const key = `${name}|${color}|${px}`;
  if (iconCache[key]) return iconCache[key];
  const lib = require('react-icons/lu'); // Lucide line icons, e.g. LuBot, LuWorkflow
  const Comp = lib[name];
  if (!Comp) throw new Error('icon not found: ' + name);
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { size: px, color: '#' + color, strokeWidth: 1.8 }));
  const buf = await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer();
  iconCache[key] = 'image/png;base64,' + buf.toString('base64');
  return iconCache[key];
}

function makeLib(pres, cfg = {}) {
  const ROOT = cfg.root || path.resolve(__dirname, '..');
  const ASSET = path.join(ROOT, 'assets');
  const FIG = path.join(ASSET, 'fig');
  const FONT = cfg.font || 'Microsoft YaHei';
  const MONO = cfg.mono || 'Consolas';
  const C = { ...DEFAULT_COLORS, ...(cfg.colors || {}) };
  // sections: key -> { num, name, c, l, sub? }  (sub: true = no progress dot on dividers)
  const SEC = typeof cfg.sections === 'function' ? cfg.sections(C) : (cfg.sections || {});
  const anim = {}, transitions = {};
  let slideCount = 0, lastSection = null;

  const S = (slide) => slide._dkIndex;
  function nm(slide, kind) { slide._dkK = (slide._dkK || 0) + 1; return `dk${S(slide)}_${kind}${slide._dkK}`; }
  function reg(slide, name, a) {
    if (a === undefined || a === null || a === false) return;
    const spec = typeof a === 'number' ? { g: a } : a;
    (anim[S(slide)] = anim[S(slide)] || []).push({ name, g: spec.g, fx: spec.fx || 'rise', d: spec.d || 0, dur: spec.dur, path: spec.path });
    if (spec.then) reg(slide, name, spec.then);
  }

  // ----- primitives -----
  function rect(s, o) {
    const name = o.name || nm(s, 'r');
    const opt = {
      x: o.x, y: o.y, w: o.w, h: o.h, objectName: name,
      fill: o.fill ? { color: o.fill, transparency: o.tr || 0 } : { type: 'none' },
      line: o.line ? { color: o.line, width: o.lw || 1, dashType: o.dash || 'solid' } : { type: 'none' },
    };
    if (o.r) opt.rectRadius = o.r;
    if (o.shadow) opt.shadow = { type: 'outer', color: '1E2A38', opacity: 0.10, blur: 8, offset: 2, angle: 90 };
    s.addShape(o.r ? pres.ShapeType.roundRect : pres.ShapeType.rect, opt);
    reg(s, name, o.anim);
    return name;
  }
  function ellipse(s, o) {
    const name = o.name || nm(s, 'e');
    s.addShape(pres.ShapeType.ellipse, {
      x: o.x, y: o.y, w: o.w, h: o.h, objectName: name,
      fill: o.fill ? { color: o.fill, transparency: o.tr || 0 } : { type: 'none' },
      line: o.line ? { color: o.line, width: o.lw || 1 } : { type: 'none' },
    });
    reg(s, name, o.anim);
    return name;
  }
  // t: string (use '\n' for line breaks) or runs [{ text, options }]
  function text(s, t, o) {
    const name = o.name || nm(s, 't');
    const opt = {
      x: o.x, y: o.y, w: o.w, h: o.h, objectName: name, isTextBox: true,
      fontFace: o.font || FONT, fontSize: o.size || 16, color: o.color || C.body,
      bold: !!o.bold, italic: !!o.italic, align: o.align || 'left', valign: o.valign || 'top',
      margin: o.margin === undefined ? 0 : o.margin, paraSpaceAfter: o.psa || 0,
      lineSpacingMultiple: o.lsm || 1.12, fit: 'none', wrap: true,
    };
    if (o.fill) opt.fill = { color: o.fill };
    s.addText(t, opt);
    reg(s, name, o.anim);
    return name;
  }
  function bullets(s, items, o) {
    const runs = items.map((it, i) => {
      const t = typeof it === 'string' ? it : it.t, sub = typeof it === 'object' && it.sub;
      return { text: t, options: { bullet: { indent: sub ? 18 : 16 }, indentLevel: sub ? 1 : 0,
        fontSize: sub ? (o.size || 16) - 2 : (o.size || 16), color: sub ? C.muted : (o.color || C.body),
        breakLine: i < items.length - 1, paraSpaceAfter: o.psa === undefined ? 6 : o.psa } };
    });
    return text(s, runs, { ...o, psa: undefined });
  }
  function line(s, o) {
    const name = o.name || nm(s, 'l');
    s.addShape(pres.ShapeType.line, {
      x: o.x, y: o.y, w: o.w || 0, h: o.h || 0, objectName: name, flipH: !!o.flipH, flipV: !!o.flipV,
      line: { color: o.color || C.faint, width: o.lw || 1.25, dashType: o.dash || 'solid', endArrowType: o.arrow || undefined, beginArrowType: o.barrow },
    });
    reg(s, name, o.anim);
    return name;
  }
  function arrow(s, x1, y1, x2, y2, o = {}) {
    return line(s, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1, arrow: 'triangle', ...o });
  }
  // image: contain (default) | stretch | crop {l,t,r,b fractions} | cover (center-crop to fill, after crop)
  async function image(s, file, o) {
    const p = path.isAbsolute(file) ? file : (fs.existsSync(path.join(FIG, file)) ? path.join(FIG, file) : path.join(ASSET, file));
    const sz = await imgSize(p);
    let { x, y, w, h } = o;
    const name = o.name || nm(s, 'i');
    if (o.cover) {
      const c0 = o.crop || { l: 0, t: 0, r: 0, b: 0 };
      const ia = sz.w * (1 - c0.l - c0.r) / (sz.h * (1 - c0.t - c0.b)), ba = w / h;
      if (ia > ba) { const k = (1 - ba / ia) * (1 - c0.l - c0.r) / 2; o = { ...o, crop: { ...c0, l: c0.l + k, r: c0.r + k } }; }
      else { const k = (1 - ia / ba) * (1 - c0.t - c0.b); o = { ...o, crop: { ...c0, t: c0.t + (o.coverTop ? 0 : k / 2), b: c0.b + (o.coverTop ? k : k / 2) } }; }
    }
    const ax = o.align === 'left' ? 0 : (o.align === 'right' ? 1 : 0.5), ay = o.valign === 'top' ? 0 : (o.valign === 'bottom' ? 1 : 0.5);
    if (o.crop) {
      const cw = sz.w * (1 - o.crop.l - o.crop.r), ch = sz.h * (1 - o.crop.t - o.crop.b);
      const sc = Math.min(w / cw, h / ch), nw = cw * sc, nh = ch * sc;
      x += (w - nw) * ax; y += (h - nh) * ay;
      const fullW = nw / (1 - o.crop.l - o.crop.r), fullH = nh / (1 - o.crop.t - o.crop.b);
      s.addImage({ path: p, x, y, w: fullW, h: fullH, objectName: name, altText: o.alt || path.basename(p), sizing: { type: 'crop', x: fullW * o.crop.l, y: fullH * o.crop.t, w: nw, h: nh } });
      reg(s, name, o.anim);
      return { name, x, y, w: nw, h: nh };
    }
    if (o.stretch) {
      s.addImage({ path: p, x, y, w, h, objectName: name, altText: o.alt || path.basename(p) });
      reg(s, name, o.anim);
      return { name, x, y, w, h };
    }
    const sc = Math.min(w / sz.w, h / sz.h), nw = sz.w * sc, nh = sz.h * sc;
    x += (w - nw) * ax; y += (h - nh) * ay;
    s.addImage({ path: p, x, y, w: nw, h: nh, objectName: name, altText: o.alt || path.basename(p) });
    reg(s, name, o.anim);
    return { name, x, y, w: nw, h: nh };
  }
  async function icon(s, iconName, o) {
    const size = o.size || 0.5;
    if (o.circle) {
      ellipse(s, { x: o.x, y: o.y, w: size, h: size, fill: o.circle, anim: o.anim });
      const pad = size * 0.24, name = nm(s, 'ic');
      s.addImage({ data: await iconPng(iconName, o.color || C.white), x: o.x + pad, y: o.y + pad, w: size - 2 * pad, h: size - 2 * pad, objectName: name });
      reg(s, name, o.anim);
      return name;
    }
    const name = nm(s, 'ic');
    s.addImage({ data: await iconPng(iconName, o.color || C.ink), x: o.x, y: o.y, w: size, h: size, objectName: name });
    reg(s, name, o.anim);
    return name;
  }

  // ----- composites -----
  function pill(s, t, o) {
    const w = o.w || (0.22 + t.length * (o.size || 11) * 0.0165), h = o.h || 0.3;
    rect(s, { x: o.x, y: o.y, w, h, r: h / 2, fill: o.fill || C.pale, line: o.line, anim: o.anim });
    text(s, t, { x: o.x, y: o.y, w, h, size: o.size || 11, color: o.color || C.body, bold: o.bold !== false, align: 'center', valign: 'middle', anim: o.anim });
    return w;
  }
  function code(s, t, o) {
    rect(s, { x: o.x, y: o.y, w: o.w, h: o.h, r: 0.06, fill: o.fill || C.ink, anim: o.anim });
    text(s, t, { x: o.x + 0.2, y: o.y + 0.12, w: o.w - 0.4, h: o.h - 0.24, font: MONO, size: o.size || 13, color: o.color || 'E2E8F0', valign: 'middle', anim: o.anim, lsm: 1.25 });
  }

  // ----- slide frames -----
  // content slide: section chip, claim title, optional subtitle, source footer, page number, notes
  function slide(o = {}) {
    const secTitle = o.sectionTitle || (SEC[o.sec] ? `${SEC[o.sec].num} ${SEC[o.sec].name}` : lastSection || (cfg.firstSection || '开场'));
    if (secTitle !== lastSection) { pres.addSection({ title: secTitle }); lastSection = secTitle; }
    const s = pres.addSlide({ sectionTitle: secTitle });
    slideCount += 1; s._dkIndex = slideCount;
    s.background = { color: o.bg || C.white };
    transitions[slideCount] = o.transition || 'fade';
    const sec = SEC[o.sec];
    if (sec) {
      const label = `${sec.num}  ${sec.name}`, w = 0.3 + label.length * 0.118;
      rect(s, { x: 0.6, y: 0.36, w, h: 0.3, r: 0.15, fill: sec.l, name: `dk${slideCount}_chipbg` });
      ellipse(s, { x: 0.7, y: 0.45, w: 0.12, h: 0.12, fill: sec.c, name: `dk${slideCount}_chipdot` });
      text(s, label, { x: 0.88, y: 0.36, w: w - 0.3, h: 0.3, size: 11, bold: true, color: sec.c, valign: 'middle', name: `dk${slideCount}_chip` });
    }
    if (o.title) text(s, o.title, { x: 0.6, y: 0.74, w: W - 1.2, h: 0.62, size: o.tsize || 28, bold: true, color: C.ink, valign: 'middle', name: `dk${slideCount}_title` });
    if (o.sub) text(s, o.sub, { x: 0.6, y: 1.36, w: W - 1.2, h: 0.4, size: 15, color: C.muted, valign: 'middle', name: `dk${slideCount}_sub` });
    if (o.src) text(s, o.src, { x: 0.6, y: 7.06, w: W - 2.2, h: 0.26, size: 9, color: C.faint, valign: 'middle', name: `dk${slideCount}_src` });
    if (!o.noNum) text(s, String(slideCount).padStart(2, '0'), { x: W - 1.2, y: 7.06, w: 0.6, h: 0.26, size: 10, color: C.faint, align: 'right', valign: 'middle', name: `dk${slideCount}_num` });
    if (o.notes) s.addNotes(o.notes);
    return s;
  }
  const onDark = (c) => (c === C.ink ? 'CBD5E1' : (c === C.navy ? '7FA6D6' : c));
  // dark section divider: big number, name, one declarative lead sentence, 2-4 preview items, progress dots
  function divider(secKey, o) {
    const sec = SEC[secKey];
    const s = slide({ bg: C.dark, transition: 'push', noNum: true, notes: o.notes, sectionTitle: `${sec.num} ${sec.name}` });
    text(s, sec.num, { x: 0.9, y: 1.35, w: 3, h: 1.5, size: 88, bold: true, color: onDark(sec.c), anim: { g: 0, fx: 'fade' } });
    text(s, sec.name, { x: 0.9, y: 2.95, w: 8, h: 0.8, size: 36, bold: true, color: C.white, anim: { g: 1, fx: 'rise' } });
    text(s, o.lead || o.q || '', { x: 0.9, y: 3.8, w: 7.6, h: 1.0, size: 18, color: 'B8C4D2', lsm: 1.3, anim: { g: 2, fx: 'rise' } });
    (o.items || []).forEach((it, i) => {
      const y = 1.6 + i * 1.04;
      rect(s, { x: 8.9, y, w: 3.6, h: 0.86, r: 0.08, fill: C.dark2, line: '2B3E52', anim: { g: 3 + i * 0.6, fx: 'rise' } });
      ellipse(s, { x: 9.12, y: y + 0.36, w: 0.14, h: 0.14, fill: onDark(sec.c), anim: { g: 3 + i * 0.6, fx: 'rise' } });
      text(s, it, { x: 9.42, y, w: 2.95, h: 0.86, size: 15, color: 'E2E8F0', valign: 'middle', anim: { g: 3 + i * 0.6, fx: 'rise' } });
    });
    const keys = Object.keys(SEC).filter(k => !SEC[k].sub), step = Math.min(1.5, 11.6 / Math.max(keys.length, 1));
    keys.forEach((k, i) => {
      const x = 0.9 + i * step, cur = k === secKey;
      ellipse(s, { x, y: 6.55, w: 0.16, h: 0.16, fill: cur ? onDark(SEC[k].c) : '3A4B5E', name: `dk${s._dkIndex}_pd${i}` });
      text(s, SEC[k].name, { x: x + 0.24, y: 6.47, w: step - 0.25, h: 0.32, size: 10, color: cur ? C.white : '6B7C90', bold: cur, valign: 'middle', name: `dk${s._dkIndex}_pt${i}` });
    });
    return s;
  }
  // relative motion path for an object sitting on an ellipse (radii in inches) at angle a0deg; dir 1 = clockwise
  function orbitPath(rx, ry, a0deg, dir = 1, n = 60) {
    const a0 = a0deg * Math.PI / 180, pts = ['M 0 0'];
    for (let i = 1; i <= n; i++) {
      const a = a0 + dir * 2 * Math.PI * i / n;
      pts.push(`L ${((rx * (Math.cos(a) - Math.cos(a0))) / W).toFixed(4)} ${((ry * (Math.sin(a) - Math.sin(a0))) / H).toFixed(4)}`);
    }
    return pts.join(' ') + ' E';
  }

  return { pres, C, SEC, FONT, MONO, W, H, ROOT, FIG, ASSET, anim, transitions, onDark,
    slide, divider, rect, ellipse, text, bullets, line, arrow, image, icon, pill, code, iconPng, orbitPath,
    get count() { return slideCount; } };
}

module.exports = { makeLib, DEFAULT_COLORS, W, H };
