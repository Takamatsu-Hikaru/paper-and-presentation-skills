// One slide of every pattern. Run `node make_assets.js decor && node make_assets.js placeholders` first.
const path = require('path');
const P = require('../../patterns');

module.exports = async (L) => {
  const { C } = L;
  const E = (f) => path.join(L.ASSET, 'example', f);
  // satellites for the orbit: cards + logo chips (normally made with make_assets.js card/logos)
  const fs = require('fs');
  const make = require('child_process').execFileSync;
  const B = path.join(__dirname, '..', '..');
  for (let i = 1; i <= 5; i++) if (!fs.existsSync(path.join(L.ASSET, 'cards', `c_demo${i}.png`))) make('node', [path.join(B, 'make_assets.js'), 'card', E(`demo${i}.png`), `c_demo${i}.png`]);
  if (!fs.existsSync(path.join(L.ASSET, 'cards', 'l_logo1.png'))) make('node', [path.join(B, 'make_assets.js'), 'logos', path.join(L.ASSET, 'example')]);
  if (!fs.existsSync(path.join(L.ASSET, 'badge.png'))) make('node', [path.join(B, 'make_assets.js'), 'badge', E('demo1.png'), '0.7', '0.56', '0.2']);
  const orbit = { cards: [1, 2, 3, 4, 5].map(i => `cards/c_demo${i}.png`), logos: [1, 2, 3, 4, 5, 6].map(i => `cards/l_logo${i}.png`), center: 'badge.png' };

  await P.cover(L, { kicker: '综述讲解  ·  2026.11', title: '示例标题\n第二行', subtitle: '一句话说清楚研究对象', en: 'English subtitle line',
    keywords: [['关键词一', C.blue], ['关键词二', C.orange], ['关键词三', C.purple]], authors: '作者甲   作者乙', orbit,
    notes: '封面讲稿：直接介绍题目与主线，不写“这一页”“先看”。' });

  // claim slide: title states the finding; content enters in narrative order
  {
    const s = L.slide({ sec: 'intro', title: '同一模型在两种接口下的表现', sub: '版式演示 · 以下数值为虚构示例', src: '示例数据，仅演示排版',
      notes: '讲稿写成口语，但不用设问。' });
    [['63.1% → 71.7%', '成功率'], ['17.0 → 8.7', '模型调用'], ['788k → 276k', '输入 token']].forEach(([n, t], i) => {
      L.rect(s, { x: 0.6 + i * 4.09, y: 2.1, w: 3.95, h: 2.0, r: 0.1, fill: C.blueL, anim: { g: 1 + i * 0.5, fx: 'rise' } });
      L.text(s, n, { x: 0.85 + i * 4.09, y: 2.3, w: 3.5, h: 0.9, size: 32, bold: true, color: C.blue, anim: { g: 1.2 + i * 0.5, fx: 'zoom' } });
      L.text(s, t, { x: 0.85 + i * 4.09, y: 3.25, w: 3.5, h: 0.5, size: 15, color: C.body, anim: { g: 1.2 + i * 0.5, fx: 'fade' } });
    });
    L.arrow(s, 0.8, 4.7, 12.5, 4.7, { color: C.faint, lw: 2, anim: { g: 3, fx: 'wipeL' } });
  }

  L.divider('method', { lead: '分隔页导语用一句陈述句，不用设问。', items: ['看点一', '看点二', '看点三'], notes: '分隔页讲稿。' });

  // overview -> detail (morph): thumbnails named !!dm_<key> grow into the detail slide
  const items = [1, 2, 3, 4, 5, 6].map(i => ({ key: `p${i}`, kind: i % 2 ? { t: '学界', c: C.navy } : { t: '产业', c: C.gold }, short: `Lab ${String.fromCharCode(64 + i)}`, sub: `System ${i}`, demo: E(`demo${i}.png`) }));
  await P.overview(L, { sec: 'now', title: '前沿总览：环形排布，下一页平滑放大', items, center: [{ text: 'RUA\n', options: { bold: true, fontSize: 20, color: C.white } }, { text: '大模型 + Harness', options: { fontSize: 10, color: 'B8C4D2' } }], notes: '总览讲稿。' });
  await P.detailPair(L, { sec: 'now', title: '分组详情：架构图、真机 demo、关键数字', src: '来源列在这里', notes: '详情讲稿。', items: [
    { key: 'p1', kind: items[0].kind, org: 'Lab A', date: '2026.11', sys: 'System 1', arch: E('arch1.png'), demo: E('demo1.png'), desc: '规划与执行怎样分工，一两句。', nums: ['关键数字一', '关键数字二'] },
    { key: 'p2', kind: items[1].kind, org: 'Lab B', date: '2026.11', sys: 'System 2', demo: E('demo2.png'), desc: '没有官方架构图时用原生形状画，并注明依据。', nums: ['关键数字'], numColor: C.orange,
      archNote: '官方未发布架构图；依据博客描述绘制',
      drawArch: async (L, s, b, g) => {
        ['编排', '执行模型', '本体'].forEach((t, k) => {
          const x = b.x + 0.1 + k * (b.w - 0.2) / 3;
          L.rect(s, { x, y: b.y + 0.3, w: (b.w - 0.2) / 3 - 0.3, h: 0.9, r: 0.06, fill: C.pale, line: C.orange, anim: { g: g + k * 0.35, fx: 'rise' } });
          L.text(s, t, { x, y: b.y + 0.3, w: (b.w - 0.2) / 3 - 0.3, h: 0.9, size: 12, bold: true, color: C.orange, align: 'center', valign: 'middle', anim: { g: g + k * 0.35, fx: 'rise' } });
        });
      } },
  ] });

  await P.layerStack(L, { sec: 'now', title: '机器人任务中的规划、接口与执行', src: '教学示例 · 六种任务的简化流程', notes: '以抓取为例，规划层确定抓取点，接口层读取位姿，执行层控制夹爪。',
    layers: [['编排层', '目标 · 步骤 · 进度', C.purple], ['接口层', '观测 · 调用 · 反馈', C.blue], ['执行层', '移动 · 抓取 · 放置', C.orange]],
    heads: [['任务', C.ink], ['编排层', C.purple], ['接口层', C.blue], ['执行层', C.orange]],
    rows: [
      ['定位', 'Find', '选择目标物', '获取检测框', '转动相机'],
      ['导航', 'Navigate', '规划路径', '读取地图', '驱动底盘'],
      ['抓取', 'Pick', '确定抓取点', '读取物体位姿', '闭合夹爪'],
      ['搬运', 'Transport', '选择通道', '检查障碍物', '沿路径移动'],
      ['放置', 'Place', '确定落点', '检查可用空间', '松开夹爪'],
      ['复位', 'Reset', '返回待机位', '读取关节状态', '收回机械臂'],
    ] });

  P.references(L, { cols: [{ head: '主要引用', items: [['RT-2', 'Brohan et al. 2023'], ['SayCan', 'Ahn et al. 2022']] }, { items: [['CaP', 'Liang et al. 2023']] }, { head: '前沿系统', color: C.navy, items: [['System 1', 'Lab A, 2026']] }] });
  P.acknowledgements(L, { names: ['Name One', 'Name Two', 'Name Three'], lines: ['感谢以上同学与老师的帮助'] });
  await P.thanks(L, { orbit, links: [['综述', '题目（中英文版）'], ['项目', 'example.org']], authors: '作者甲   作者乙' });
};
