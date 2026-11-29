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
 ("ten",2.0,14.3,{"ten":3.3,"laz":11.3}),
 ("notime",15.0,36.0,{"six":25.2,"screen":25.8,"others":32.5,"own":33.6}),
 ("nocamera",43.3,57.0,{"lap":48.0,"phone":50.5,"only":55.1,"cam":43.8}),
 ("what",57.8,101.5,{"ns":58.2,"comp":73.6,"ideas":75.0,"rec":78.0,"learn":83.3,"help":90.5,"exp":93.1,"skills":97.3}),
 ("think",104.5,131.0,{"q":105.3,"fol":109.3,"care":121.8,"self":125.4}),
 ("ugly",146.5,162.5,{"look":148.0,"voice":149.6,"first":157.7,"hundred":160.0}),
 ("saturated",166.5,192.5,{"sat":168.5,"same":172.8,"contra":180.1,"diff":187.9}),
 ("editai",204.3,219.8,{"edit":205.2,"ai":208.9,"done":210.8,"cam":216.1}),
 ("perfect",224.3,238.5,{"go":230.3,"perfect":233.8,"never":236.5}),
 ("liveplan",244.0,264.5,{"alive":246.1,"rigid":252.9,"crack":254.0}),
 ("leap",277.8,292.0,{"pct":279.1,"plan":281.0,"jump":286.9,"now":288.6}),
 ("monday",301.9,326.5,{"mon":303.0,"no":305.0,"jan":316.8}),
 ("startnow",333.0,364.4,{"plans":334.9,"start":344.5,"all":347.4}),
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
CAPS=[cap(2.4,7.2,["Evo deset najčešćih izgovora","koje ljudi imaju za pravljenje mreža"]),
 cap(7.3,14.0,["A verujte mi, sve su to laži","koje sami sebi spinujete u glavi"])]
segs=[{"t":r(s['of']/FPS),"e":r((s['of']+s['ef']-s['sf'])/FPS)} for s in C['segs']]
json.dump({"fps":FPS,"durationFrames":8664,"scenes":S,"caps":CAPS,"segs":segs},open('remotion/src/data.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for s in S: print(s['id'],s['s'],s['e'],round(s['e']-s['s'],1),s['a'])
