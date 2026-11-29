import json
C=json.load(open('work/cut.json'));FPS=30
def cut(x):
    for s in C['segs']:
        a,b=s['sf']/FPS,s['ef']/FPS
        if a-1e-6<=x<=b+1e-6: return s['of']/FPS+(x-a)
    for s in C['segs']:
        if s['sf']/FPS>x: return s['of']/FPS
    return C['frames']/FPS
r=lambda v:round(v,3)
SC=[
 ("platforms",9.06,20.5,{"ig":10.0,"tt":10.7,"fb":11.45,"yt":12.3,"x":16.4,"th":18.6}),
 ("seesaw",40.9,54.6,{"bal":41.8,"video":45.0,"slike":51.6}),
 ("years",56.3,63.3,{"n":58.8,"sl":60.9}),
 ("tower",87.0,92.8,{"s":87.4}),
 ("growth",94.0,103.6,{"s":94.1}),
 ("equal",157.3,162.9,{"n50":158.7,"n0":160.7,"eq":161.9}),
 ("mirror",163.3,168.2,{"m":163.7,"q":165.8}),
 ("mountain",179.8,188.8,{"climb":180.1,"top":186.5}),
 ("shorts",191.5,199.2,{"yt":193.3,"tt":197.3,"ig":197.9}),
 ("crosspost",217.9,228.6,{"ig":218.8,"th":221.0,"fb":221.6,"three":224.0,"one":226.8}),
]
S=[]
for id,a,b,an in SC:
    s,e=cut(a),cut(b)
    S.append({"id":id,"s":r(s),"e":r(e),"a":{k:r(max(0.2,cut(v)-s)) for k,v in an.items()}})
for i in range(1,len(S)):
    d=S[i]['s']-S[i-1]['e']
    if 0<d<0.5:
        S[i]['s']=S[i-1]['e']; S[i]['a']={k:r(v+d) for k,v in S[i]['a'].items()}
def cap(a,b,lines,hl=None):
    s,e=cut(a),cut(b)
    words=[w for l in lines for w in l.split()]
    tot=sum(len(w)+1 for w in words);t=s;ws=[]
    for w in words:
        d=(e-s)*(len(w)+1)/tot; ws.append({"w":w,"a":r(t)}); t+=d
    return {"s":r(s),"e":r(e),"lines":lines,"words":ws,"hl":hl or []}
CAPS=[cap(0.60,3.0,["E dobro, što se tiče","društvenih mreža"]),
 cap(3.05,6.9,["mi imamo tu naravno","više društvenih mreža"]),
 cap(271.5,276.2,["ali za sada su ovo","što ću vam predavati"]),
 cap(276.6,281.0,["Generalna pravila na kojima","društvene mreže funkcionišu"],["pravila"])]
segs=[{"t":r(s['of']/FPS),"e":r((s['of']+s['ef']-s['sf'])/FPS)} for s in C['segs']]
json.dump({"fps":FPS,"durationFrames":7201,"scenes":S,"caps":CAPS,"segs":segs},open('remotion/src/data.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for s in S: print(s['id'],s['s'],s['e'],round(s['e']-s['s'],1),s['a'])
