// Example deck config. Project layout:  <root>/build (these scripts)  <root>/assets  <root>/output  <root>/review
const path = require('path');
module.exports = {
  root: path.resolve(__dirname, '..', '..'),
  title: 'Example deck',
  font: 'Microsoft YaHei',
  // colors: { blue: '...' },  // override any token of DEFAULT_COLORS
  sections: (C) => ({
    intro: { num: '01', name: '问题与框架', c: C.ink, l: C.pale },
    now: { num: '01', name: '前沿动态', c: C.gold, l: C.goldL, sub: true },
    method: { num: '02', name: '方法', c: C.blue, l: C.blueL },
    ours: { num: '03', name: '我们的落地', c: C.navy, l: C.navyL },
  }),
  modules: ['slides/demo.js'],
};
