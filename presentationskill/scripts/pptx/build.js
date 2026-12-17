// Build a deck: node build.js [deck.config.js] [out.pptx]
// The config exports { font?, mono?, colors?, sections(C)|{}, modules: ['slides/a.js', ...], title?, author? , root? }.
// Writes out.pptx plus out.anim.json; then run: python -P post.py out.pptx out.anim.json out-anim.pptx
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const { makeLib } = require('./lib');

(async () => {
  const cfgPath = path.resolve(process.argv[2] || 'deck.config.js');
  const cfg = require(cfgPath);
  const root = cfg.root || path.resolve(path.dirname(cfgPath), '..');
  const out = path.resolve(process.argv[3] || path.join(root, 'output', 'deck.pptx'));
  if (!/\.pptx$/i.test(out)) throw new Error('Output path must end in .pptx');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  if (cfg.title) pres.title = cfg.title;
  if (cfg.author) pres.author = cfg.author;
  pres.theme = { headFontFace: cfg.font || 'Microsoft YaHei', bodyFontFace: cfg.font || 'Microsoft YaHei' };
  const L = makeLib(pres, { ...cfg, root });
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
  for (const m of cfg.modules) {
    if (only && !only.some(k => m.includes(k))) continue;
    const f = path.resolve(path.dirname(cfgPath), m);
    const before = L.count;
    await require(f)(L);
    console.log(path.basename(m), 'slides', before + 1, '-', L.count);
  }
  await pres.writeFile({ fileName: out });
  fs.writeFileSync(out.replace(/\.pptx$/i, '.anim.json'), JSON.stringify({ anim: L.anim, transitions: L.transitions, gap: cfg.gap || 380 }, null, 1));
  console.log('wrote', out, 'slides:', L.count);
})().catch(e => { console.error(e); process.exit(1); });
