import json,os
r=os.path.expanduser('~/cember-oryantiring/')
j=json.load(open(r+'firebase.json'));h=j['hosting'];h['public']='pub';h.pop('site')
s=json.dumps(h).replace("connect-src 'self'","connect-src 'self' http://127.0.0.1:8080 http://127.0.0.1:9099").replace("frame-src ","frame-src http://127.0.0.1:9099 ")
json.dump({'hosting':json.loads(s),'firestore':{'rules':'t.rules'},'emulators':{'hosting':{'host':'127.0.0.1','port':5055},'firestore':{'host':'127.0.0.1','port':8080},'auth':{'host':'127.0.0.1','port':9099},'ui':{'enabled':False}}},open('firebase.json','w'))
open('t.rules','w').write(open(r+'oryantiring-firebase/firestore.rules').read().replace('W6aLqx2wBxXLcSetevzdzE2pAQx1','ogretmen1'))
