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
 ("five",27.0,51.6,{"r":30.5,"c":32.7,"s":38.2,"st":42.1,"l":44.3,"five":47.6}),
 ("reels1",51.6,63.3,{"video":52.8,"trust":61.7}),
 ("views",64.1,79.0,{"fast":65.2,"views":74.7}),
 ("viral",99.5,111.0,{"seven":101.9,"night":106.9,"twenty":109.1}),
 ("carousel",142.4,167.2,{"car":143.3,"hidden":149.6,"music":158.7,"reels":165.7}),
 ("gate",173.4,193.0,{"no":173.9,"gate":178.5,"stuck":186.7}),
 ("photo",196.4,215.3,{"single":197.3,"biz":206.9,"none":209.6,"life":213.0}),
 ("story",217.3,236.5,{"story":218.5,"trans":223.9,"tof":226.2,"mof":228.6,"web":235.7}),
 ("forward",240.0,257.5,{"sk":241.7,"two":242.9,"fw":249.7,"part":255.1}),
 ("wait20",268.9,287.2,{"live":269.9,"wait":276.3,"nopoint":283.2,"notreq":285.6}),
 ("liveroom",288.2,298.2,{"close":291.0,"help":293.4,"live":297.5}),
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
CAPS=[cap(0.2,4.6,["Pošto smo rekli da će fokus","biti isključivo na Instagramu"]),
 cap(4.6,9.4,["onda ćemo to preći","u glavnom delu kursa"]),
 cap(9.8,16.0,["jer se pokazalo da je to moja najveća strana","sa kojom mogu najviše da vam pomognem"]),
 cap(16.2,26.0,["najbitnije je da znamo koje vrste","sadržaja se kače na Instagramu"])]
segs=[{"t":r(s['of']/FPS),"e":r((s['of']+s['ef']-s['sf'])/FPS)} for s in C['segs']]
json.dump({"fps":FPS,"durationFrames":6634,"scenes":S,"caps":CAPS,"segs":segs},open('remotion/src/data.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for s in S: print(s['id'],s['s'],s['e'],round(s['e']-s['s'],1),s['a'])
