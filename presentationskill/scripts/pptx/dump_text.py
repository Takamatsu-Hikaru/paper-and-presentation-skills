import sys, zipfile, re, html
from xml.etree import ElementTree as ET
z = zipfile.ZipFile(sys.argv[1]); out = []
names = sorted([n for n in z.namelist() if re.match(r'ppt/slides/slide\d+\.xml$', n)], key=lambda n: int(re.findall(r'\d+', n)[0]))
for n in names:
    k = int(re.findall(r'\d+', n)[0]); x = z.read(n).decode('utf-8')
    paras = [''.join(re.findall(r'<a:t>([^<]*)</a:t>', p)) for p in re.findall(r'<a:p>.*?</a:p>', x, flags=re.S)]
    out.append(f'## Slide {k}\n' + '\n'.join(html.unescape(p) for p in paras if p.strip()))
    rel = z.read(f'ppt/slides/_rels/slide{k}.xml.rels').decode()
    m = re.search(r'Target="\.\./notesSlides/(notesSlide\d+\.xml)"', rel)
    if m:
        nx = z.read('ppt/notesSlides/' + m.group(1)).decode('utf-8')
        # Slide numbers and dates live outside the notes body.
        for shape in ET.fromstring(nx).iterfind('.//{*}sp'):
            if shape.find('.//{*}ph[@type="body"]') is None:
                continue
            body = [''.join(node.text or '' for node in para.iterfind('.//{*}t'))
                    for para in shape.iterfind('.//{*}p')]
            if any(body):
                out.append('[NOTES] ' + '\n'.join(body))
open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(out))
