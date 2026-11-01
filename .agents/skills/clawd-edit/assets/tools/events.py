import json
ev = json.load(open('transcript/events.json'))
sfx = [
    (2.30, 'click', .35), (2.70, 'whoosh', .30), (4.50, 'whoosh', .30),
    (5.25, 'click', .30), (5.80, 'click', .30), (6.35, 'click', .30), (6.80, 'whoosh', .25),
    (7.50, 'click', .35), (7.90, 'click', .35), (8.30, 'click', .35), (8.65, 'whoosh', .30),
    (10.60, 'click', .25), (11.75, 'click', .40), (12.30, 'whoosh', .30),
    (13.70, 'deep', .40), (14.10, 'click', .50), (14.50, 'whoosh', .25), (15.00, 'whoosh', .30),
    (19.30, 'click', .30), (19.35, 'whoosh', .35), (21.25, 'whoosh', .35),
    (24.75, 'click', .35), (24.90, 'click', .35), (25.20, 'whoosh', .30), (25.70, 'whoosh', .25),
    (27.40, 'click', .20), (27.60, 'click', .20), (27.80, 'click', .20), (28.00, 'click', .20), (28.20, 'click', .20),
    (29.40, 'whoosh', .30),
]
out = dict(frames=ev['frames'], duration=ev['duration'], joins=ev['joins'],
           split_keys=[0, 19.4, 19.7, 21.0, 21.3, 400], sfx=[list(x) for x in sfx])
json.dump(out, open('remotion/src/events.json', 'w'), indent=1)
print('events ok', out['frames'], len(sfx), 'sfx')
