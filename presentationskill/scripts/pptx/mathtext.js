// Tiny math-ish text: M('(o_{t+1}, r_t)') -> pptxgenjs runs with sub/superscripts, italic Cambria.
function M(str, opt = {}) {
  const runs = [];
  let i = 0, buf = '';
  const push = (t, o) => { if (t) runs.push({ text: t, options: { italic: true, ...opt, ...o } }); };
  while (i < str.length) {
    const ch = str[i];
    if (ch === '_' || ch === '^') {
      push(buf); buf = '';
      let t;
      if (str[i + 1] === '{') {
        let depth = 0, j = i + 1;
        for (; j < str.length; j++) { if (str[j] === '{') depth++; else if (str[j] === '}') { depth--; if (depth === 0) break; } }
        t = str.slice(i + 2, j); i = j + 1;
      } else { t = str[i + 1]; i += 2; }
      push(t, ch === '_' ? { subscript: true } : { superscript: true });
    } else { buf += ch; i++; }
  }
  push(buf);
  return runs;
}
module.exports = { M };
