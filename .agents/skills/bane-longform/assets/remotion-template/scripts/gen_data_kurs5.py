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
 ("three",43.0,50.6,{"three":45.4,"hook":49.9}),
 ("hook",52.3,73.5,{"sec":55.0,"viz":60.2,"txt":64.1,"spk":70.4}),
 ("scroll",99.0,117.2,{"stop":101.5,"stay":113.0,"long":116.6}),
 ("body",131.8,164.6,{"body":133.5,"sauce":137.7,"best":140.6,"wait":153.6,"know":162.2}),
 ("cta",165.4,187.5,{"cta":166.3,"claude":170.5,"link":177.0,"follow":184.3}),
 ("skeptic",188.0,206.0,{"skept":190.1,"fo":193.5,"li":195.3,"sh":196.0,"sv":196.7,"order":200.9,"no":203.2}),
 ("help",224.5,234.0,{"adv":227.7,"direct":228.6,"sell":232.8}),
 ("selfish",245.0,254.6,{"self":248.3,"avoid":253.8}),
 ("year",258.8,268.6,{"year":260.2,"help":265.3,"nothing":267.9}),
 ("community",272.0,292.3,{"comm":273.1,"skool":275.1,"mat":277.6,"evt":280.4,"nw":281.5}),
 ("free",298.5,314.0,{"free":301.2,"later":303.2}),
 ("authority",328.8,344.0,{"auth":330.2,"ex":336.6,"cl":340.1,"kn":342.0}),
 ("convert",344.4,358.0,{"co":346.8,"ch":350.6,"ta":354.5}),
]
S=[]
for id,a,b,an in SC:
    s,e=cut(a),cut(b)
    S.append({"id":id,"s":r(s),"e":r(e),"a":{k:r(max(0.9,cut(v)-s)) for k,v in an.items()}})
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
CAPS=[cap(7.0,12.0,["Evo kako da na najprostiji","način napraviš svoj sadržaj"]),
 cap(12.1,19.0,["Ako bih morao da saberem sve","što smo radili dosad"]),
 cap(19.6,24.0,["u najjednostavniju moguću formu","za pravljenje sadržaja"]),
 cap(373.0,378.5,["Taj period od prvih 12 meseci","je ključan, možda čak i duže"]),
 cap(378.6,381.8,["da vi ne tražite","ništa"])]
segs=[{"t":r(s['of']/FPS),"e":r((s['of']+s['ef']-s['sf'])/FPS)} for s in C['segs']]
json.dump({"fps":FPS,"durationFrames":9497,"scenes":S,"caps":CAPS,"segs":segs},open('remotion/src/data.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for s in S: print(s['id'],s['s'],s['e'],round(s['e']-s['s'],1),s['a'])
