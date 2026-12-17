"""Post-process a pptxgenjs deck: transitions, entrance/emphasis/motion animations, 3D cameras, zh-CN tags.

usage: python -P post.py in.pptx anim.json out.pptx
anim.json (written by build.js) = {"anim": {"<slide#>": [{"name","g","fx","d","dur","path"}]},
                                   "transitions": {"<slide#>": "fade|push|morph|none"}, "gap": ms, "gaps": {}}
- All effects auto-play on slide entry ("with previous" + delay g*gap+d ms), so no clicks are needed.
- fx: rise fade wipeL wipeU wipeD zoom (entrance); spin spinR (endless rotation); orbit (endless motion path).
- Shapes named ...__3dL/__3dR/__3dF/__3dI get a 3D camera preset (perspective left/right/heroic/isometric).
- Every run gets lang="zh-CN" so PowerPoint applies East Asian line breaking (no punctuation at line start).
- Morph: give the slide transition "morph" and reuse a shape name starting with "!!" on both slides.
Verify with render.ps1 (PowerPoint COM counts MainSequence effects per slide) and video_check.ps1.
"""
import json, re, sys, zipfile, shutil

src, spec_path, out = sys.argv[1:4]
spec = json.load(open(spec_path, encoding='utf-8'))
ANIM, TRANS = spec['anim'], spec['transitions']
GAP = spec.get('gap', 380)
GAPS = spec.get('gaps', {})  # per-slide override
DUR = 520

P14 = 'http://schemas.microsoft.com/office/powerpoint/2010/main'
P159 = 'http://schemas.microsoft.com/office/powerpoint/2015/09/main'
MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006'


def transition_xml(kind):
    if kind == 'push':
        return '<p:transition spd="med"><p:push dir="u"/></p:transition>'
    if kind == 'morph':
        return (f'<mc:AlternateContent xmlns:mc="{MC}"><mc:Choice xmlns:p159="{P159}" Requires="p159">'
                f'<p:transition spd="slow" xmlns:p14="{P14}" p14:dur="1200"><p159:morph option="byObject"/></p:transition>'
                '</mc:Choice><mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')
    if kind == 'none':
        return ''
    return '<p:transition spd="med"><p:fade/></p:transition>'


class Ids:
    def __init__(self): self.n = 2
    def next(self):
        self.n += 1
        return self.n


def tgt(spid):
    return f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'


def spin(ids, spid, delay, dur, rev):
    cid = ids.next()
    by = -21600000 if rev else 21600000
    return (f'<p:par><p:cTn id="{cid}" presetID="8" presetClass="emph" presetSubtype="0" repeatCount="indefinite" fill="hold" nodeType="withEffect">'
            f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>'
            f'<p:animRot by="{by}"><p:cBhvr><p:cTn id="{ids.next()}" dur="{dur}" fill="hold"/>{tgt(spid)}'
            '<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>'
            '</p:childTnLst></p:cTn></p:par>')


def orbit(ids, spid, delay, dur, path):
    cid = ids.next()
    return (f'<p:par><p:cTn id="{cid}" presetID="0" presetClass="path" presetSubtype="0" accel="0" decel="0" repeatCount="indefinite" fill="hold" nodeType="withEffect">'
            f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>'
            f'<p:animMotion origin="layout" path="{path}" pathEditMode="relative"><p:cBhvr><p:cTn id="{ids.next()}" dur="{dur}" fill="hold"/>{tgt(spid)}'
            '<p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:rCtr x="0" y="0"/></p:animMotion>'
            '</p:childTnLst></p:cTn></p:par>')


def effect(ids, spid, fx, delay):
    cid = ids.next()
    preset = {'fade': ('10', '0'), 'rise': ('42', '0'), 'wipeL': ('22', '8'), 'wipeD': ('22', '1'), 'wipeU': ('22', '4'), 'zoom': ('53', '16')}[fx]
    inner = []
    inner.append(f'<p:set><p:cBhvr><p:cTn id="{ids.next()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>{tgt(spid)}'
                 '<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>')
    if fx == 'wipeL':
        inner.append(f'<p:animEffect transition="in" filter="wipe(left)"><p:cBhvr><p:cTn id="{ids.next()}" dur="{DUR}"/>{tgt(spid)}</p:cBhvr></p:animEffect>')
    elif fx == 'wipeU':
        inner.append(f'<p:animEffect transition="in" filter="wipe(up)"><p:cBhvr><p:cTn id="{ids.next()}" dur="{DUR}"/>{tgt(spid)}</p:cBhvr></p:animEffect>')
    elif fx == 'wipeD':
        inner.append(f'<p:animEffect transition="in" filter="wipe(down)"><p:cBhvr><p:cTn id="{ids.next()}" dur="{DUR}"/>{tgt(spid)}</p:cBhvr></p:animEffect>')
    else:
        inner.append(f'<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{ids.next()}" dur="{DUR}"/>{tgt(spid)}</p:cBhvr></p:animEffect>')
    if fx == 'rise':
        inner.append(f'<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="{ids.next()}" dur="{DUR}" decel="100000" fill="hold"/>{tgt(spid)}'
                     '<p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst>'
                     '<p:tav tm="0"><p:val><p:strVal val="#ppt_y+0.025"/></p:val></p:tav>'
                     '<p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim>')
    if fx == 'zoom':
        for attr in ('ppt_w', 'ppt_h'):
            inner.append(f'<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="{ids.next()}" dur="{DUR}" decel="100000" fill="hold"/>{tgt(spid)}'
                         f'<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst>'
                         f'<p:tav tm="0"><p:val><p:strVal val="#{attr}*0.6"/></p:val></p:tav>'
                         f'<p:tav tm="100000"><p:val><p:strVal val="#{attr}"/></p:val></p:tav></p:tavLst></p:anim>')
    return (f'<p:par><p:cTn id="{cid}" presetID="{preset[0]}" presetClass="entr" presetSubtype="{preset[1]}" fill="hold" grpId="0" nodeType="withEffect">'
            f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>{"".join(inner)}</p:childTnLst></p:cTn></p:par>')


def timing_xml(items, gap):
    ids = Ids()
    effs = []
    for it in items:
        t0 = int(it['g'] * gap + it.get('d', 0))
        if it['fx'] == 'orbit':
            effs.append(orbit(ids, it['spid'], t0, it.get('dur', 30000), it['path']))
        elif it['fx'] in ('spin', 'spinR'):
            effs.append(spin(ids, it['spid'], t0, it.get('dur', 24000), it['fx'] == 'spinR'))
        else:
            effs.append(effect(ids, it['spid'], it['fx'], t0))
    seen_b, bl = set(), []
    for it in items:
        if it['is_sp'] and it['fx'] not in ('spin', 'spinR', 'orbit') and it['spid'] not in seen_b:
            seen_b.add(it['spid']); bl.append(it['spid'])
    bld = ''.join(f'<p:bldP spid="{sp}" grpId="0"/>' for sp in bl)
    root = ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            f'<p:par><p:cTn id="{ids.next()}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
            f'<p:par><p:cTn id="{ids.next()}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
            f'{"".join(effs)}'
            '</p:childTnLst></p:cTn></p:par>'
            '</p:childTnLst></p:cTn></p:par>'
            '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
            '</p:childTnLst></p:cTn></p:par></p:tnLst>'
            + (f'<p:bldLst>{bld}</p:bldLst>' if bld else '') + '</p:timing>')
    # fix ids: the two wrapper pars took ids after effects were numbered; renumber sequentially for safety
    n = [0]
    def ren(m):
        n[0] += 1
        return f'<p:cTn id="{n[0]}"'
    return re.sub(r'<p:cTn id="\d+"', ren, root)


def find_shapes(xml):
    """map name -> (spid, is_sp) by scanning cNvPr within p:sp / p:pic / p:cxnSp"""
    res = {}
    for m in re.finditer(r'<p:(sp|pic|cxnSp)>.*?</p:\1>', xml, flags=re.S):
        block, kind = m.group(0), m.group(1)
        c = re.search(r'<p:cNvPr id="(\d+)" name="([^"]*)"', block)
        if c:
            res[c.group(2)] = (c.group(1), kind == 'sp' and '<p:txBody>' in block)
    return res


zin = zipfile.ZipFile(src)
zout = zipfile.ZipFile(out + '.tmp', 'w', zipfile.ZIP_DEFLATED)
report = []
for item in zin.infolist():
    data = zin.read(item.filename)
    m = re.match(r'ppt/slides/slide(\d+)\.xml$', item.filename)
    if m:
        n = m.group(1)
        xml = data.decode('utf-8')
        xml = re.sub(r'<p:transition.*?</p:transition>|<p:timing>.*?</p:timing>', '', xml, flags=re.S)
        # Chinese line-breaking rules (no orphan punctuation at line start) need an East Asian language tag
        xml = re.sub(r'lang="en-US"( altLang="en-US")?', 'lang="zh-CN" altLang="en-US"', xml)
        # 3D perspective for shapes whose name ends with __3dL / __3dR / __3dF (picture tilted in space)
        def add3d(m):
            block = m.group(0)
            nmx = re.search(r'name="([^"]*__3d([LRFI]))"', block)
            if not nmx or '<a:scene3d>' in block:
                return block
            cam = {'L': 'perspectiveLeft', 'R': 'perspectiveRight', 'F': 'perspectiveHeroicExtremeRightFacing', 'I': 'isometricOffAxis1Top'}[nmx.group(2)]
            sc = f'<a:scene3d><a:camera prst="{cam}"/><a:lightRig rig="threePt" dir="t"/></a:scene3d>'
            return re.sub(r'</p:spPr>', sc + '</p:spPr>', block, count=1)
        xml = re.sub(r'<p:(pic|sp)>.*?</p:(?:pic|sp)>', add3d, xml, flags=re.S)
        shapes = find_shapes(xml)
        items, missing = [], []
        for a in ANIM.get(n, []):
            if a['name'] in shapes:
                spid, is_sp = shapes[a['name']]
                items.append({**a, 'spid': spid, 'is_sp': is_sp})
            else:
                missing.append(a['name'])
        # de-dup by spid (keep first)
        seen, uniq = set(), []
        for it in items:
            k = (it['spid'], 'entr' if it['fx'] not in ('spin', 'spinR', 'orbit') else it['fx'])
            if k not in seen:
                seen.add(k); uniq.append(it)
        ins = transition_xml(TRANS.get(n, 'fade'))
        if uniq:
            ins += timing_xml(uniq, GAPS.get(n, GAP))
        # insert after </p:clrMapOvr> if present, else after </p:cSld>
        if '</p:clrMapOvr>' in xml:
            xml = xml.replace('</p:clrMapOvr>', '</p:clrMapOvr>' + ins, 1)
        else:
            xml = xml.replace('</p:cSld>', '</p:cSld>' + ins, 1)
        if 'mc:AlternateContent' in ins and 'xmlns:mc=' not in xml[:600]:
            pass  # namespace declared inline on the element
        data = xml.encode('utf-8')
        report.append((int(n), len(uniq), missing))
    zout.writestr(item, data)
zout.close()
shutil.move(out + '.tmp', out)
for n, k, miss in sorted(report):
    if miss:
        print(f'slide {n}: {k} anims, MISSING {miss[:5]}')
print('animated slides:', sum(1 for _, k, _ in report if k), 'total effects:', sum(k for _, k, _ in report))
