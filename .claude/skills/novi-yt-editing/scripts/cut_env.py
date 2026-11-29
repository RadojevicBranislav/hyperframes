import numpy as np,sys,os
db=np.load(os.path.join(os.path.dirname(__file__),'..','edit','env_db.npy'))
for r in sys.argv[1:]:
    a,b=map(float,r.split(':')); print('==',a,b)
    for i in range(int(a*100),int(b*100),4):
        v=db[i:i+4].max(); print(f'{i/100:7.2f} {v:6.1f} '+'#'*max(0,int((v+75)/2)))
