// Asset generator. Run from the build dir; writes into <root>/assets (root = DECK_ROOT or parent dir).
//   node make_assets.js decor                         orbit rings, halo, dot grid, dark gradient
//   node make_assets.js badge <img> [cx cy r]         circular badge (fractions of width/height/width) -> assets/badge.png
//   node make_assets.js card <img> <out.png> [W H]    rounded white-bordered card -> assets/cards/<out>
//   node make_assets.js logos <dir>                   every PNG in dir -> white pill chip assets/cards/l_<name>.png
//   node make_assets.js placeholders                  labelled demo images for the example deck
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const ROOT = process.env.DECK_ROOT || path.resolve(__dirname, '..');
const A = path.join(ROOT, 'assets'), CARDS = path.join(A, 'cards');
fs.mkdirSync(CARDS, { recursive: true });

const svgPng = (svg, out, size) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(out);
const dot = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r * 2.4}" fill="${c}" opacity="0.18"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
function arc(c, R, a0, a1, col, w) {
  const p0 = [c + R * Math.cos(a0), c + R * Math.sin(a0)], p1 = [c + R * Math.cos(a1), c + R * Math.sin(a1)];
  return `<path d="M${p0} A${R},${R} 0 0 1 ${p1}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
}

async function decor() {
  const S = 1200, c = S / 2, R = 560;
  let g = `<circle cx="${c}" cy="${c}" r="${R}" stroke="#5B6F86" stroke-width="3" stroke-dasharray="6 14" fill="none" opacity="0.8"/>` + arc(c, R, -1.9, -0.35, '#3F78AD', 7) + arc(c, R, 1.25, 2.8, '#7E5BA8', 7);
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; g += dot(c + R * Math.cos(a), c + R * Math.sin(a), i % 3 === 1 ? 15 : 11, i < 3 ? '#5E95C8' : '#9B7CC4'); }
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${g}</svg>`, path.join(A, 'orbit_outer.png'), S);
  g = `<circle cx="${c}" cy="${c}" r="${R}" stroke="#41556B" stroke-width="4" fill="none"/>` + arc(c, R, 0.2, 1.3, '#D9A23A', 10) + arc(c, R, 3.3, 4.4, '#C97F32', 10);
  for (let i = 0; i < 3; i++) { const a = Math.PI / 6 + i * 2 * Math.PI / 3; g += dot(c + R * Math.cos(a), c + R * Math.sin(a), 18, ['#E8B65A', '#D97A8E', '#E8B65A'][i]); }
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${g}</svg>`, path.join(A, 'orbit_inner.png'), S);
  await svgPng(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><defs><radialGradient id="h"><stop offset="0" stop-color="#3F78AD" stop-opacity="0.55"/><stop offset="0.55" stop-color="#3F78AD" stop-opacity="0.12"/><stop offset="1" stop-color="#3F78AD" stop-opacity="0"/></radialGradient></defs><circle cx="${c}" cy="${c}" r="${c}" fill="url(#h)"/></svg>`, path.join(A, 'halo_blue.png'), S);
  let d = ''; const w = 1600, h = 900;
  for (let y = 20; y < h; y += 36) for (let x = 20; x < w; x += 36) d += `<circle cx="${x}" cy="${y}" r="1.6" fill="#8FA3BA" opacity="${(0.05 + 0.2 * x / w).toFixed(3)}"/>`;
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${d}</svg>`)).png().toFile(path.join(A, 'dotgrid.png'));
  // real alpha gradient (stacked translucent strips show visible banding; do not fake gradients that way)
  const gw = 1600, gh = 240, buf = Buffer.alloc(gw * gh * 4);
  for (let y = 0; y < gh; y++) { const a = Math.round(255 * Math.pow(1 - y / (gh - 1), 1.6)); for (let x = 0; x < gw; x++) { const i = (y * gw + x) * 4; buf[i] = 0x0F; buf[i + 1] = 0x1B; buf[i + 2] = 0x2A; buf[i + 3] = a; } }
  await sharp(buf, { raw: { width: gw, height: gh, channels: 4 } }).png().toFile(path.join(A, 'grad_dark_down.png'));
}
async function badge(src, cxf = 0.5, cyf = 0.5, rf = 0.3) {
  const m = await sharp(src).metadata(), cx = Math.round(m.width * cxf), cy = Math.round(m.height * cyf), r = Math.round(m.width * rf);
  const crop = await sharp(src).extract({ left: Math.max(0, cx - r), top: Math.max(0, cy - r), width: 2 * r, height: 2 * r }).resize(1000, 1000).png().toBuffer();
  const mask = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000"><circle cx="500" cy="500" r="498" fill="#fff"/></svg>');
  await sharp(crop).composite([{ input: mask, blend: 'dest-in' }]).png().toFile(path.join(A, 'badge.png'));
}
async function card(src, out, W = 560, H = 350) {
  const b = 10, r = 22;
  const inner = await sharp(src).resize(W - 2 * b, H - 2 * b, { fit: 'cover', position: 'centre' }).png().toBuffer();
  const maskIn = Buffer.from(`<svg width="${W - 2 * b}" height="${H - 2 * b}"><rect width="100%" height="100%" rx="${r - 6}" fill="#fff"/></svg>`);
  const innerR = await sharp(inner).composite([{ input: maskIn, blend: 'dest-in' }]).png().toBuffer();
  const base = Buffer.from(`<svg width="${W}" height="${H}"><rect width="100%" height="100%" rx="${r}" fill="#ffffff"/></svg>`);
  await sharp(base).composite([{ input: innerR, left: b, top: b }]).png().toFile(path.join(CARDS, out));
}
async function logoChip(src, out, W = 440, H = 200) {
  const logo = await sharp(src).trim().resize(W - 70, H - 60, { fit: 'inside' }).png().toBuffer();
  const m = await sharp(logo).metadata();
  const base = Buffer.from(`<svg width="${W}" height="${H}"><rect width="100%" height="100%" rx="${H / 2}" fill="#ffffff"/></svg>`);
  await sharp(base).composite([{ input: logo, left: Math.round((W - m.width) / 2), top: Math.round((H - m.height) / 2) }]).png().toFile(path.join(CARDS, out));
}
async function placeholders() {
  const E = path.join(A, 'example'); fs.mkdirSync(E, { recursive: true });
  const cols = [['#3F78AD', '#A9C4DE'], ['#7E5BA8', '#C6B4DC'], ['#C97F32', '#EBC79E'], ['#B94F64', '#E2AEB9'], ['#1F3A5F', '#7FA6D6'], ['#D9A23A', '#F3D79A']];
  for (let i = 0; i < 6; i++) {
    const [a, b] = cols[i];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#g)"/><circle cx="1150" cy="560" r="230" fill="#fff" opacity="0.25"/><rect x="160" y="620" width="560" height="200" rx="28" fill="#fff" opacity="0.3"/><text x="160" y="320" font-family="Arial" font-size="150" font-weight="700" fill="#fff">DEMO ${i + 1}</text></svg>`;
    await sharp(Buffer.from(svg)).png().toFile(path.join(E, `demo${i + 1}.png`));
    const arch = `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="700"><rect width="1800" height="700" fill="#fff"/>${[0, 1, 2].map(k => `<rect x="${80 + k * 580}" y="200" width="460" height="300" rx="30" fill="${b}" stroke="${a}" stroke-width="8"/><text x="${150 + k * 580}" y="370" font-family="Arial" font-size="64" fill="${a}">Stage ${k + 1}</text>`).join('')}<path d="M545 350 L640 350 M1125 350 L1220 350" stroke="#94A3B8" stroke-width="10"/></svg>`;
    await sharp(Buffer.from(arch)).png().toFile(path.join(E, `arch${i + 1}.png`));
    const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="240"><circle cx="120" cy="120" r="90" fill="${a}"/><text x="250" y="160" font-family="Arial" font-size="120" font-weight="700" fill="${a}">Lab ${String.fromCharCode(65 + i)}</text></svg>`;
    await sharp(Buffer.from(logo)).png().toFile(path.join(E, `logo${i + 1}.png`));
  }
}

(async () => {
  const [mode, ...args] = process.argv.slice(2);
  if (mode === 'decor') await decor();
  else if (mode === 'badge') await badge(args[0], ...args.slice(1).map(Number));
  else if (mode === 'card') await card(args[0], args[1], Number(args[2] || 560), Number(args[3] || 350));
  else if (mode === 'logos') { for (const f of fs.readdirSync(args[0]).filter(f => f.endsWith('.png'))) await logoChip(path.join(args[0], f), 'l_' + f); }
  else if (mode === 'placeholders') await placeholders();
  else { console.log('modes: decor | badge <img> [cx cy r] | card <img> <out> [W H] | logos <dir> | placeholders'); return; }
  console.log('ok', mode);
})().catch(e => { console.error(e); process.exit(1); });
