import re,sys
p=sys.argv[1]; src=open(p,encoding='utf-8').read().split('\n')
U="A-ZČĆŠŽĐ"
rx=re.compile(r'(?<=[.?!])\s+(?=(?:\*\*)?["„“]?['+U+r'])')
out=[]
for l in src:
    if l.startswith('> '):
        parts=[s.strip() for s in rx.split(l[2:]) if s.strip()]
        for s in parts:
            if out and out[-1].startswith('> '): out.append('')
            out.append('> '+s)
    else:
        out.append(l)
open(p,'w',encoding='utf-8').write('\n'.join(out))
