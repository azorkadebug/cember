# Canlı kuralların kısa yoklaması; veri bırakmaz. Şifre depoda değil, ~/oryantiring-gizli içinde.
import json,os,urllib.request,urllib.error
K='AIzaSyCqFz90e4cZwvXelY3boHHfLjGjo6plccc';B='https://firestore.googleapis.com/v1/projects/cember-oryantiring/databases/(default)/documents'
def i(m,u,d=None,t=None):
    h={'content-type':'application/json'}
    if t:h['authorization']='Bearer '+t
    try:
        with urllib.request.urlopen(urllib.request.Request(u,method=m,headers=h,data=json.dumps(d).encode() if d is not None else None)) as r:return r.status,json.load(r)
    except urllib.error.HTTPError as e:return e.code,{}
g=json.load(open(os.path.expanduser('~/oryantiring-gizli/ogretmen.json')))
t=i('POST','https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+K,{'email':g['eposta'],'password':g['sifre'],'returnSecureToken':True})[1]['idToken']
for ad,b,s in [('anonim nokta listesi',i('GET',B+'/noktalar')[0],403),('anonim parkur listesi',i('GET',B+'/parkurlar')[0],403),('anonim sonuç listesi',i('GET',B+'/sonuclar')[0],403),('anonim nokta yazma',i('POST',B+'/noktalar',{'fields':{}})[0],403),('öğretmen nokta listesi',i('GET',B+'/noktalar',t=t)[0],200),('öğretmen sonuç listesi',i('GET',B+'/sonuclar',t=t)[0],200)]:print('OK ' if b==s else 'HATA',ad,b)
