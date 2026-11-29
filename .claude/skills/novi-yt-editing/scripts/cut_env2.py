import cut_common as c, numpy as np,sys,os
a=c.readwav(os.path.join(c.P,'media','raw16k.wav'))
from scipy.signal import butter,sosfilt
for r in sys.argv[1:]:
    s,e=map(float,r.split(':')); x=a[int(s*16000):int(e*16000)]
    h=sosfilt(butter(4,3000,'hp',fs=16000,output='sos'),x)
    print('==',s,e,'(full / >3k)')
    for i in range(0,len(x)//160):
        f=lambda y:20*np.log10(np.sqrt((y[i*160:(i+1)*160]**2).mean())+1e-9)
        print(f'{s+i/100:7.2f} {f(x):6.1f} {f(h):6.1f} '+'#'*max(0,int((f(x)+75)/2)))
