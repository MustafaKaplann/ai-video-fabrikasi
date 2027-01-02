# mix.py <hikaye klasörü> : anlatım + kodla üretilmiş müzik + efekt -> audio/mix.wav. Hazır ses dosyası yok, hepsi numpy.
# Hedef: -14 LUFS civarı, tepe -1,2 dBTP; müzik hiç susmaz, bölüm kartından önceki siyahta düşer, söz sırasında kısılır.
# Müzik havası plan başına: hikaye.json'da "muzik": "gerilim" | "karanlik" | "sakin" | "umut". Yazılmazsa bölüm içindeki yerinden çıkar.
import sys, json, subprocess, pathlib, functools, numpy as np
from scipy.signal import oaconvolve, sosfilt, butter
SR=48000; S=pathlib.Path(sys.argv[1]).resolve(); C=json.load(open(S/'audio/cues.json',encoding='utf-8')); Z=json.load(open(S/'voice/zaman.json',encoding='utf-8')); D=C['DUR']; N=int(D*SR); R=np.random.default_rng(7); PL=C['planlar']
F=np.float32
def load(p):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(p),'-af','highpass=70,equalizer=f=140:g=2:w=1:t=o,equalizer=f=3400:g=2.5:w=1:t=o,acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=2','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,F).copy()
def band(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4),len(x))
def T(d): return np.arange(int(d*SR))/SR
def nz(d): return R.standard_normal(int(d*SR))
def yaz(b,t,x,g=1,pan=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    j=min(N,i+len(x))
    if j>i: b[0,i:j]+=(x[:j-i]*g*(1-max(pan,0)*.7)).astype(F); b[1,i:j]+=(x[:j-i]*g*(1+min(pan,0)*.7)).astype(F)
def yanki(x,sn=2.6,g=.35):
    n=int(sn*SR)
    for c in range(2):
        ir=band(R.standard_normal(n)*np.exp(-np.arange(n)/SR*(6.9/sn)),150,5200); ir=(ir/np.sqrt((ir**2).sum())).astype(F); x[c]+=oaconvolve(x[c],ir)[:N].astype(F)*g
    return x
# ---- efektler
def vurus(g=1):
    t=T(2.8); f=38+70*np.exp(-t*22); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.1); x+=band(nz(2.8),60,900)*np.exp(-t*14)*.9+band(nz(2.8),1500,7000)*np.exp(-t*45)*.35; return np.tanh(x*1.8)*.8*g
def vin(d=.9):
    t=T(d); k=t/d; x=nz(d); y=np.zeros_like(x)
    for lo,hi,a,b in [(200,900,0,.7),(700,2600,.3,.95),(2200,8000,.6,1.05)]: y+=band(x,lo,hi)*np.clip(1-abs((k-(a+b)/2)/((b-a)/1.4)),0,1)
    return y*k**1.6*np.minimum(1,(d-t)/.05)*.9
def gok():
    t=T(4.5); e=(np.exp(-t*1.1)*(.5+.5*np.interp(t,np.linspace(0,4.5,40),R.random(40))))*np.minimum(1,t/.02); return np.tanh(band(nz(4.5),25,260)*e*5)*.55+band(nz(4.5),800,5000)*np.exp(-t*22)*.5
def tik():
    t=T(.06); return (np.sin(2*np.pi*2300*t)*np.exp(-t*160)+band(nz(.06),1500,8000)*np.exp(-t*220)*.8)*.4
def daktilo():
    x=np.zeros(int(1.4*SR))
    for i in range(16): j=int((i*.062+R.random()*.012)*SR); k=tik(); x[j:j+len(k)]+=k*(.6+.4*R.random())
    return x
def patla():
    t=T(3); cam=sum(np.sin(2*np.pi*f*t+R.random()*6)*np.exp(-t*(8+R.random()*14)) for f in R.uniform(1900,8800,34))/7; x=cam*.55+band(nz(3),2500,12000)*np.exp(-t*24)*.8; v=vurus(.7); x[:len(v)]+=v[:len(x)]; return x
def yan():
    t=T(1.6); return (np.sign(np.sin(2*np.pi*100*t))*.10*np.exp(-t*4)*(1+(np.sin(2*np.pi*31*t)>0))+band(nz(1.6),1800,9000)*np.exp(-t*50)*.7+np.sin(2*np.pi*1760*t)*np.exp(-t*3)*.05)
def ip():
    t=T(2); x=sum(np.sin(2*np.pi*55*h*(1+.0006*h*h)*t)*np.exp(-t*(1.3+h*.55))/h**.7 for h in range(1,16)); return x*.28+band(nz(2),900,5000)*np.exp(-t*40)*.4+vurus(.45)[:len(t)]
def ates():
    d=4.2; t=T(d); return band(nz(d),70,1300)*(.6+.4*np.interp(t,np.linspace(0,d,60),R.random(60)))*np.minimum(1,t/.3)*np.minimum(1,(d-t)/.6)*.55+(R.random(len(t))>.9997)*.5
def harfler():
    x=np.zeros(int(1.8*SR))
    for i in range(24): k=tik()*1.2; k=k+vurus(.12)[:len(k)]; j=int(R.random()*1.5*SR); x[j:j+len(k)]+=k
    return x
def kagit():
    t=T(.55); return band(nz(.55),900,7000)*np.interp(t,[0,.05,.12,.2,.33,.55],[0,.8,.25,.6,.15,0])*.5
def kalem():
    t=T(.8); return band(nz(.8),1200,5200)*np.minimum(1,t/.04)*np.minimum(1,(.8-t)/.1)*(.6+.4*np.sin(2*np.pi*11*t))*.30
E_=dict(gok=gok,daktilo=daktilo,vin=vin,vurus=vurus,tik=tik,patla=patla,yan=yan,ip=ip,ates=ates,harfler=harfler,kagit=kagit,kalem=kalem,kart=lambda:vurus(1.1)); hazne={}
EK=C.get('ek') or {}                                    # cpp-3d, papercraft, explainer, pixelcore: repoların müziği ve efektleri (ortak/repo_ses.py); belgeselde boş
def ekdosya(ad): return np.load(S/'audio/ek'/f'{ad}.npy')
def ekefekt(ad):
    x=ekdosya(f"e_{ad.replace(':','_')}_{len(hazne.get(ad,[]))}").mean(0); q=np.abs(x)>1e-3*np.abs(x).max(); x=x[:len(q)-int(q[::-1].argmax())]; return x/max(np.abs(x).max(),1e-6)*(.35 if len(x)<.12*SR else .6)
def efekt(ad):   # her efektin 3 çeşidi önbellekte: uzun videoda hem hız hem çeşitlilik
    L=hazne.setdefault(ad,[]); 
    if len(L)<3: L.append(ekefekt(ad) if ':' in ad else E_[ad]()); return L[-1]
    return L[int(R.integers(3))]
# ---- müzik
def nota(m): return 440*2**((m-69)/12)
@functools.lru_cache(maxsize=600)
def yay(ms,d,bri=1500,a=.5,r=.8,titre=0):
    t=T(d); x=np.zeros(len(t))
    for m in ms:
        for dt in (.996,1,1.0045): x+=((t*nota(m)*dt+.0012*np.sin(2*np.pi*5.1*t)*nota(m)/50+R.random())%1*2-1)
    x=band(x,40,bri)/len(ms)**.7
    if titre: x*=.55+.45*np.abs(np.sin(np.pi*titre*t))**.6
    return x*np.clip(np.minimum(t/a,(d-t)/r),0,1)*.16
@functools.lru_cache(maxsize=200)
def bas(m,d): t=T(d); return np.tanh((np.sin(2*np.pi*nota(m)*t)+.35*np.sin(4*np.pi*nota(m)*t))*1.5)*np.minimum(1,t/.02)*np.exp(-t*1.2)*.4
@functools.lru_cache(maxsize=200)
def piyano(m,d=2.4): t=T(d); return sum(np.sin(2*np.pi*nota(m)*h*(1+.0004*h*h)*t)*np.exp(-t*(1.2+h*.9))/h**1.5 for h in range(1,7))*np.minimum(1,t/.004)*.16
B=60/96; BAR=4*B
YURU=[[(38,(62,65,69)),(34,(62,65,70)),(43,(62,67,70)),(33,(61,64,69))],[(38,(62,65,69)),(41,(60,65,69)),(36,(60,64,67)),(43,(62,67,70))],[(34,(62,65,70)),(36,(60,64,67)),(38,(62,65,69)),(38,(62,65,69))]]
UMUT=[(41,(60,65,69)),(36,(60,64,67)),(38,(62,65,69)),(34,(62,65,70))]; KAY=[0,-2,3,-4,1]
muz=np.zeros((2,N),F); efk=np.zeros((2,N),F); ses=np.zeros((2,N),F); soz=np.zeros(N,bool)
for v in Z['sesler']:
    x=load(S/'voice'/v['dosya'])[int(v.get('kes',0)*SR):]; x=x[:int(v['sure']*SR)] if v.get('sure') else x; n=min(240,len(x)); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); yaz(ses,v['t'],x); i=int(v['t']*SR); soz[i:i+len(x)]=True
kart=C['kart']; bolumler=[0]+[k for k in kart]+[D]
def hava(t):
    p=next((p for p in PL if t<p['t1']),PL[-1])
    if p.get('muzik'): return p['muzik'],p['ton']
    if p['ton']==0: return 'gerilim',0                                 # hook
    a=bolumler[p['ton']]; b=bolumler[p['ton']+1]; k=(t-a)/max(b-a,1); return ('sakin' if k<.30 else 'karanlik' if k<.55 else 'gerilim'),p['ton']
def kartta(t): return any(k-.4<=t<k+7.0 for k in kart)
t=0.; i=0
while t<D-.2:
    if kartta(t+.01):
        t=next(k for k in kart if k-.4<=t+.01<k+7.0)+7.0; i=0; continue
    h,no=hava(t)
    if h=='yok': i+=1; t+=BAR; continue
    k=KAY[no%5]; ch=(UMUT if h=='umut' else YURU[no%3])[i%4]; b=ch[0]+k; ak=tuple(m+k for m in ch[1]); sonr=min([x-.4 for x in kart if x-.4>t]+[D]); d=min(BAR+.6,sonr-t+.25)
    if d<.8: t+=BAR; continue
    if h=='gerilim':
        yaz(muz,t,yay((b,b+12),round(d,2),500,.25,.7),.8); yaz(muz,t,yay(tuple(m-12 for m in ak),round(d,2),1300,.5,.8),.7); guc=.7+.4*min(1,(i%16)/12)
        for q in range(16):
            if t+q*B/4<sonr: yaz(muz,t+q*B/4,yay((([b+24,b+24,b+31,b+24,b+36,b+24,b+31,b+34][q%8]),),.17,2300,.006,.10),(1.2 if q%4==0 else .7)*guc,(-.4 if q%2 else .4))
        for q in (0,1.5,2.5):
            if t+q*B<sonr: yaz(muz,t+q*B,bas(b,.7),.8)
        if i%8==7: yaz(muz,t,yay((ak[2]+12,),round(d,2),2600,1.2,.6,8),.45)
    elif h=='karanlik':
        yaz(muz,t,yay((b,b+7,b+12),round(d,2),420,.6,.8),.95); yaz(muz,t,yay(tuple(m-12 for m in ak),round(d,2),900,.9,.9),.6)
        for q in (0,2):
            if t+q*B<sonr: yaz(muz,t+q*B,bas(b,.7),.65)
        if i%2 and t+3*B<sonr: yaz(muz,t+3*B,piyano(ak[1]+12),.7,.3)
    else:
        yaz(muz,t,yay((b,b+12),round(d,2),500,.5,.8),.55); yaz(muz,t,yay(tuple(m-(0 if h=='umut' else 12) for m in ak),round(d,2),1500 if h=='umut' else 900,.7,.9),.6)
        ar=[ak[0]+12,ak[1]+12,ak[2]+12,ak[1]+12] if h!='umut' else [ak[0]+12,ak[2]+12,ak[1]+12,ak[2]+12,ak[0]+24,ak[2]+12,ak[1]+12,ak[2]+12]
        for q,m in enumerate(ar):
            tt=t+q*BAR/len(ar)
            if tt<sonr: yaz(muz,tt,piyano(m),1,(-.3 if q%2 else .3))
    i+=1; t+=BAR
for kt in kart:   # bölüm kartı: üç büyük akor + vuruşlar
    for q,(b,ch) in enumerate([YURU[0][0],YURU[0][1],YURU[0][0]]):
        tt=kt+[.1,2.6,4.8][q]; d=[2.8,2.5,2.3][q]; yaz(muz,tt,yay((b,b+12,b+19),d,1500,.08 if q else .6,.7,0),1.7); yaz(muz,tt,yay(ch+(ch[0]+12,),d,2600,.12,.8,8),1.0)
        for u in (0,.75,1.5) if q<2 else (0,): yaz(efk,tt+u,vurus(.6 if u else .9))
for c in C['cues']:
    if c['tur'] not in E_ and ':' not in c['tur']: print('UYARI: bilinmeyen efekt',c['tur']); continue
    x=efekt(c['tur']); yaz(efk,c['t'],x,c['g']*{'tik':.55,'gok':.8,'vin':.55,'vurus':.6}.get(c['tur'],.75),float(R.uniform(-.25,.25)))
rms=lambda x:float(np.sqrt((x.astype(np.float64)**2).mean()+1e-12))
def dolu(x): q=np.abs(x).max(0)>1e-4; return float(np.sqrt((x[:,q].astype(np.float64)**2).mean())) if q.any() else 1.
if EK.get('muzik'):                                     # her katman çaldığı yerde aynı yükseklikte, sonra planın "g" değeri
    if np.abs(muz).max()>0: muz*=.05/dolu(muz)
    for m in EK['muzik']:
        x=ekdosya(m['dosya'])[:,:N]; x=x*(.05/dolu(x)); g=np.interp(np.arange(x.shape[1])/SR,[u for t,_ in m['guc'] for u in (t,t+EK['olcu']-.05)],[v for _,v in m['guc'] for u in (0,1)]); muz[:,:x.shape[1]]+=(x*g).astype(F)
ort=np.zeros((2,N),F)
for o in EK.get('ortam',[]):
    x=ekdosya(o['dosya']); n=x.shape[1]; x=x*(.018/max(rms(x),1e-6)); r=int(min(.5*SR,n/3)); x[:,:r]*=np.linspace(0,1,r); x[:,-r:]*=np.linspace(1,0,r); j=int(o['t']*SR); n=min(n,N-j); ort[:,j:j+n]+=x[:,:n].astype(F)
muz=yanki(muz,2.4,.30); efk=yanki(efk,2.8,.28); ses=yanki(ses,.9,.045)
nk=np.ones(N,bool)
for k in kart: nk[int(k*SR):int((k+7)*SR)]=False
if EK or any(p.get('muzik')=='yok' for p in PL):
    q=nk&(np.abs(muz).max(0)>1e-3); nk=q if q.any() else nk      # müziksiz planlar ortalamayı düşürüp kalanı bağırtmasın
if soz.any(): ses/=rms(ses[:,soz])/.13
muz*=.13*.40/rms(muz[:,nk]); tp=np.abs(efk).max(0); efk*=.30/max(float(np.percentile(tp[tp>1e-4],98)) if (tp>1e-4).any() else 1,1e-3)
e=sosfilt(butter(1,6,fs=SR,output='sos'),np.abs(ses).max(0)).astype(F); e=np.clip(e/.05,0,1); mix=ses+muz*(1-.42*e)+efk*(1-.25*e)+ort; mix=np.tanh(mix*1.35)/1.1; n=int(.5*SR); mix[:,-n:]*=np.linspace(1,0,n)
p=S/'audio/ham_mix.wav'; q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',str(p)],stdin=subprocess.PIPE); q.stdin.write(mix.T.astype(F).tobytes()); q.stdin.close(); assert q.wait()==0
I='I=-14:TP=-1.2:LRA=7'; o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(p),'-af',f'loudnorm={I}:print_format=json','-f','null','-'],capture_output=True,text=True,errors='replace').stderr; m=json.loads(o[o.rindex('{'):o.rindex('}')+1])
subprocess.run(['ffmpeg','-v','error','-y','-i',str(p),'-af',f"loudnorm={I}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}",'-ar',str(SR),str(S/'audio/mix.wav')],check=True); p.unlink()
print(f'mix.wav {D:.1f} sn, {len(C["cues"])} efekt, {len(kart)} bölüm kartı')
