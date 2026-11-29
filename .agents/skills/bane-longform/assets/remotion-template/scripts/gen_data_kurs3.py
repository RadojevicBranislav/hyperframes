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
 ("funnel1",17.9,34.3,{"tof":20.4,"mof":21.0,"bof":21.5,"back":22.7,"att":28.3,"steer":33.4}),
 ("kinds",55.8,85.0,{"edu":56.8,"fun":65.8,"third":83.8}),
 ("personal",85.0,106.6,{"c1":93.4,"c2":95.1,"c3":101.0,"c4":102.9,"c5":103.9,"c6":105.0}),
 ("nosell",116.9,121.0,{"tag":118.1,"no":119.3,"zero":119.6}),
 ("months",143.0,151.2,{"n":146.2,"zero":148.2}),
 ("give",192.2,198.6,{"info":193.6,"adv":194.4,"free":196.0,"heart":197.3}),
 ("respect",215.9,222.4,{"opinion":217.1,"exp":218.8,"crowd":219.6}),
 ("funnel2",228.6,254.8,{"tof":234.2,"mof":241.5,"bof":242.0,"back":244.8,"att":248.6,"steer":253.1}),
 ("skool1",257.2,269.5,{"sk":258.3,"mid":263.3,"free":268.7}),
 ("skool2",271.0,288.5,{"six":272.9,"m1":282.5,"m2":285.6,"m3":287.5}),
 ("premium",292.0,309.5,{"next":293.3,"prem":300.6,"sub":302.9,"acad":308.6}),
 ("pipeline",330.4,341.8,{"ig":332.0,"an":334.1,"cr":335.1,"st":337.6,"rest":340.4}),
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
CAPS=[cap(0.64,4.4,["E dobro, sad počinjemo","sa radom"]),
 cap(4.4,8.2,["generalno je jako bitno","da razumemo"]),
 cap(8.7,12.9,["kako Instagram","funkcioniše"]),
 cap(323.1,326.5,["Tako da, sada kada","smo prošli ovaj uvod"]),
 cap(326.6,330.3,["možemo polako da krenemo","sa glavnim delom"])]
segs=[{"t":r(s['of']/FPS),"e":r((s['of']+s['ef']-s['sf'])/FPS)} for s in C['segs']]
json.dump({"fps":FPS,"durationFrames":8654,"scenes":S,"caps":CAPS,"segs":segs},open('remotion/src/data.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for s in S: print(s['id'],s['s'],s['e'],round(s['e']-s['s'],1),s['a'])
