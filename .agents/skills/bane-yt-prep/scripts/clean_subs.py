import sys,re,glob,os
d=sys.argv[1]
for f in sorted(glob.glob(d+'/*.en.srt')+glob.glob(d+'/*.en.vtt')):
    lines=[]; prev=''
    for l in open(f,encoding='utf-8'):
        l=re.sub(r'<[^>]+>','',l).strip()
        if not l or '-->' in l or l.isdigit() or l.startswith(('WEBVTT','Kind:','Language:')): continue
        if l==prev or (lines and l in lines[-1]): continue
        lines.append(l); prev=l
    t=' '.join(lines)
    out=os.path.join(d,os.path.basename(f).split('.')[0]+'.txt')
    open(out,'w',encoding='utf-8').write(t)
    print(os.path.basename(out), len(t.split()),'words')
