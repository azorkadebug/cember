(function(root){
  'use strict'
  const DURATION=72, RULES=[0,6,15,25,37,45,60].map((startT)=>({startT,jumpT:startT}))
  const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
  const sx=q=>q%2? -1:1, sy=q=>q<2?1:-1
  const local=(q,x,y)=>({x:sx(q)*(x-7.6),y:sy(q)*(y-3.2)})
  const YUVALAR=list(4,q=>({...local(q,0,0),r:.85})), MERKEZ={x:0,y:0,r:1.15}
  const rad=Math.PI/180

  function nest(q,k,r){
    const a=(-45+36*k)*rad
    return local(q,r*Math.cos(a),r*Math.sin(a))
  }

  function center(q,k,r){
    const a=(k+.5)*22.5*rad
    return {x:-sx(q)*r*Math.cos(a),y:-sy(q)*r*Math.sin(a)}
  }
  const eggs=list(24,i=>i<16?center(i>>2,i%4,.97):center((i-16)>>1,i%2*2+.5,.62))
  const paths=list(16,()=>[]), events=[]

  function key(i,t,p){paths[i].push({t,...p})}

  // Her üçlü hedef yuva, alma ve eve bırakma zamanını gösterir.
  const raids=[
    [3, 25, 30.5, 1, 37.5, 42.25, 3, 48.75, 54],
    [2, 28, 31, 1, 37, 42.5, 2, 52.5, 56],
    [1, 26, 31.75, 3, 37, 43, 1, 49, 55],
    [2, 29, 32.25, 3, 36.75, 43.75, 1, 53.5, 58.25],
    [0, 25.5, 30.75, 2, 36.5, 42, 0, 48, 53.75],
    [3, 28.25, 31.5, 0, 36.25, 42.5, 3, 51, 54.5],
    [2, 26.5, 32, 0, 37.25, 43, 2, 49.25, 55.25],
    [3, 29.5, 32.5, 2, 38.5, 44.5, 3, 53.25, 56.5],
    [3, 26.75, 33, 1, 39, 44.75, 3, 49.5, 55.75],
    [0, 28.75, 31.25, 1, 38.25, 43.5, 3, 50.75, 56.25],
    [1, 27.75, 32.75, 0, 36, 39.5, 3, 45.5, 51.5],
    [0, 29.25, 33.25, 1, 40, 45.75, 3, 51.25, 57],
    [0, 25.75, 31.5, 1, 35, 37.75, 0, 44.25, 50],
    [2, 31, 36.5, 0, 43, 48.25],
    [2, 26.25, 32, 1, 35.5, 38, 2, 44.5, 50.5],
    [2, 33.5, 38.75, 1, 43.5, 46, 2, 53, 59]
  ]
  const tempo=list(16,i=>({
    speed:3.45+(i*7%16)*.05,
    bend:.48+(i*11%16)*.01,
    delay:[1,2,2,3, 0,1,2,3, 0,2,3,1, 1,3,1,2][i]*.25
  }))
  function setup(q,j){
    const {x,y}=YUVALAR[q]
    return {x:x+sx(q)*sy(q)*(1.5-j)*.72,y:y-1.2}
  }

  for(let i=0;i<16;i++){
    const q=i>>2,j=i%4
    key(i,0,setup(q,j));key(i,6+tempo[i].delay,setup(q,j))
    if(q<2)key(i,7.5+tempo[i].delay,local(q,4.3-j*.83,-1.1+j*.46))
    else key(i,7+tempo[i].delay,local(q,[-1.25,-1.2,1.2,2.4][j],[1.25,.1,.15,1.2][j]))
    const trip=(t,target,u,id=-1)=>{
      events.push({i,t,q:target,take:true,id},{i,t:u,q,take:false,target})
    }
    trip([10.5,10.25,10.5,10.75,9.25,10,10.25,10.5,9.5,10.25,10.75,10.5,9.75,10.5,10,10.75][i],
      -1,15+(i*7%16)*.25,i)
    if(j%2){
      const n=q*2+(j>>1)
      trip(21+n*.25,-1,n===7?26.25:24+n*.25,16+n)
    }else{
      key(i,20,center(q,j,2.28))
      key(i,21.5,{x:sx(q)*.5,y:-sy(q)*(j?2:3.65)})
    }
    if(i===1)key(i,47.5,local(q,8,1))
    if(i===5)key(i,47,local(q,8,1))
    if(i===14)key(i,39.25,local(q,3.7,1.7))
    const plan=raids[i]
    for(let n=0;n<plan.length;n+=3)trip(plan[n+1],plan[n],plan[n+2])
    if(plan.at(-1)<53){
      key(i,54.75,i===14?local(q,11.5,1):local(q,5.5+j*.1,2+j*.6))
      key(i,58.5,local(q,1.2+j*1.3,4-j*.5))
    }
    key(i,60,local(q,1.65,j*.85-.94))
    key(i,62.75,setup(q,j));key(i,72,setup(q,j))
  }

  events.sort((a,b)=>a.t-b.t)
  const slots=list(4,()=>Array(10).fill(-1)),hands=Array(16).fill(-1)
  const last=list(4,()=>Array(10).fill(-10))
  for(const e of events){
    const {i,t,q,take}=e
    let p
    if(q<0){
      e.point=eggs[e.id]
      p=center(i>>2,e.id<16?i%4:i%4-.5,e.id<16?1.75:1.49)
    }else{
      // Yaklaşma yönüne yakın, son temastan beri boşalan bir konum seç.
      const other=take?i>>2:e.target
      const angle=other<0?25:[0,0,90,23][q^other]
      let k=-1,best=Infinity
      for(let m=0;m<10;m++){
        if((slots[q][m]>=0)!==take)continue
        const cost=-Math.cos((36*m-45-angle)*rad)+10*Math.max(0,1.5-t+last[q][m])
        if(cost<best){best=cost;k=m}
      }
      if(k<0)throw Error('Yuva kapasitesi')
      last[q][k]=t
      e.id=take?slots[q][k]:hands[i]
      slots[q][k]=take?-1:e.id
      e.point=nest(q,k,.59)
      p=nest(q,k,1.18)
    }
    hands[i]=take?e.id:-1
    key(i,t-.25,p)
    key(i,t<11?(i===0?12:11):i===15&&t===38.75?41:t+.25,p)
  }
  paths.forEach(path=>path.sort((a,b)=>a.t-b.t))

  // Kontrol noktaları 0,25 saniye aralıklı. Temas noktaları sabit kalır.
  const N=289, X=new Float64Array(N*16),Y=X.slice(), free=X.slice()
  paths.forEach((path,i)=>{
    for(let a=1;a<path.length;a++){
      const p=path[a-1],b=path[a]
      for(let n=p.t*4;n<=b.t*4;n++){
        const h=n*16+i,l=(n-p.t*4)/(4*(b.t-p.t)),u=l-Math.sin(2*Math.PI*l)/(2*Math.PI)
        X[h]=p.x+(b.x-p.x)*u;Y[h]=p.y+(b.y-p.y)*u
        if(p.t>=24 && Math.abs(b.y-p.y)>3 && Math.abs(b.x-p.x)<4){
          X[h]+=sx(i>>2)*(i===1||i===5?4.6:i%4<2?2:-1)*Math.sin(Math.PI*l)
        }
        if(Math.abs(b.x-p.x)>10 && Math.abs(b.y-p.y)>3){
          Y[h]+=sy(i>>2)*(i===0||i===11?-2.6:2.6)*Math.sin(Math.PI*l)
        }
        free[h]=+(u>0&&u<1&&(p.x!==b.x||p.y!==b.y))
      }
    }
  })
  const circles=[MERKEZ,...YUVALAR]

  function relax(pass){
    for(let n=25;n<=252;n++)for(let h=n*16;h<n*16+16;h++){
      if(free[h]){
        const w=pass < 22 ? .065 : .012
        X[h]+=w*(X[h-16]+X[h+16]-2*X[h])
        Y[h]+=w*(Y[h-16]+Y[h+16]-2*Y[h])
      }
      let dx=X[h]-X[h-16],dy=Y[h]-Y[h-16],d=dx*dx+dy*dy
      const limit=tempo[h%16].speed/4
      if(d>limit**2){
        const w=(1-limit/Math.sqrt(d))/(free[h]+free[h-16]||1)
        X[h]-=dx*w*free[h];Y[h]-=dy*w*free[h]
        X[h-16]+=dx*w*free[h-16];Y[h-16]+=dy*w*free[h-16]
      }
      for(let ci=0;ci<5;ci++){
        const c=circles[ci]
        dx=X[h]-c.x;dy=Y[h]-c.y;d=dx*dx+dy*dy
        const r=c.r+.30
        if(d<r*r&&free[h]){
          const w=r/Math.sqrt(d||.0001)-1
          X[h]+=dx*w;Y[h]+=dy*w
        }
      }
      Y[h]=Math.max(-4.57,Math.min(4.57,Y[h]))
      X[h]=Math.max(-9.57,Math.min(9.57,X[h]))
      for(let k=n*16;k<h;k++){
        dx=X[h]-X[k];dy=Y[h]-Y[k];d=dx*dx+dy*dy
        if(d>10)continue
        // İki doğrusal yol parçasının en yakın olduğu anda ayır.
        const ex=X[h-16]-X[k-16]-dx,ey=Y[h-16]-Y[k-16]-dy
        const u=Math.max(0,Math.min(1,-(dx*ex+dy*ey)/(ex*ex+ey*ey||1)))
        dx+=u*ex;dy+=u*ey;d=dx*dx+dy*dy
        const gap=n<32||n>244?.73:.88
        if(d<gap**2){
          if(d<1e-9){dx=.001;dy=.002;d=.000005}
          const w=(gap/Math.sqrt(d)-1)*.65
          for(let m=0;m<=16;m+=16){
            const f=w*(m?u:1-u)
            X[h-m]+=dx*f*free[h-m];Y[h-m]+=dy*f*free[h-m]
            X[k-m]-=dx*f*free[k-m];Y[k-m]-=dy*f*free[k-m]
          }
        }
      }
    }
  }
  for(let pass=0;pass<42;pass++)relax(pass)

  // Kübik B-spline ve zamana göre türevi.

  function sample(i,t){
    const n=Math.min(287,Math.floor(t*4)),u=t*4-n,h=n*16+i

    function coord(A,v){
      const a=A[h-16]??A[h],b=A[h],c=A[h+16],d=A[h+32]??c
      const p=c-a,r=a-2*b+c,s=d-3*c+3*b-a
      return v?2*(p+2*r*u+s*u*u):(a+4*b+c+u*(3*p+u*(3*r+s*u)))/6
    }
    return {x:coord(X),y:coord(Y),vx:coord(X,true),vy:coord(Y,true)}
  }
  const clamp=u=>Math.max(0,Math.min(1,u))

  function ease(u){u=clamp(u);return u*u*(3-2*u)}
  const mix=(a,b,u)=>a+(b-a)*u
  const jobs=list(16,i=>events.filter(e=>e.i===i))
  const histories=list(24,i=>events.filter(e=>e.id===i))
  const delta=a=>Math.atan2(Math.sin(a),Math.cos(a))
  // Açıları yumuşatmadan önce ±π geçişlerini kesintisiz hale getir.
  const motion=jobs.map((job,i)=>{
    const angle=[],phase=[]
    let prev,a=0,f=0
    for(let n=0;n<=576;n++){
      const t=n/8,p=sample(i,t),e=job.find(e=>Math.abs(t-e.t)<=.5)
      if(prev)f+=Math.hypot(p.x-prev.x,p.y-prev.y)*Math.PI/1.1
      let goal=a
      if(e)goal=Math.atan2(e.point.y-p.y,e.point.x-p.x)
      else if(i===15&&t>39&&t<=41)goal=-Math.PI/2
      else if(t<=5.25||t>=62.25)goal=Math.PI/2
      else if(Math.hypot(p.vx,p.vy)>.15)goal=Math.atan2(p.vy,p.vx)
      a+=delta(goal-a)
      angle.push(a);phase.push(f);prev=p
    }
    for(let pass=0;pass<6;pass++){
      const old=angle.slice()
      for(let n=1;n<576;n++)angle[n]=(old[n-1]+2*old[n]+old[n+1])/4
    }
    return {angle,phase}
  })

  function player(id,t){
    const p=sample(id,t),takim=id>>2,n=Math.min(575,Math.floor(t*8)),u=t*8-n
    const {angle,phase}=motion[id]
    let yon=mix(angle[n],angle[n+1],u),faz=mix(phase[n],phase[n+1],u)
    const speed=Math.hypot(p.vx,p.vy)
    let poz=speed>.12?'kos':'dur',pozU=clamp(speed/3)
    const {bend}=tempo[id]
    const e=jobs[id].find(e=>Math.abs(e.t-t)<bend)
    if(e){poz='egil';pozU=ease(1-Math.abs(e.t-t)/bend)}
    if(id===0&&t>11.37&&t<12.37){
      poz='egil';pozU=.83*ease(1-Math.abs(t-11.87)/.5);yon+=.65*pozU
    }
    if(id===15&&t>=39.12&&t<=40.85){
      poz='bekci';pozU=ease((t-39.12)/.3)*ease((40.85-t)/.3)
    }
    if(t>=66){poz=takim===0?'sevin':'alkis';pozU=ease((t-66)*3)}
    return {id,takim,...p,yon,faz,poz,pozU,tasidigi:-1}
  }

  const badges=[
  [4.6,6.6,'basla','gold'],[11,13.2,'birTane','red',0],
  [15.9,18,'birak','green',8],[22.75,24.95,'bosaldi','gold'],
  [25,27.5,'yagma','orange'],[39.25,40.85,'bekciYok','red',15],
  [60,62.6,'bitti','gold'],[66,71.8,'kazanan','win']
  ]

  function rate(t){
    let r=1
    for(const a of [4.8,10.75,11.87,15.25,22.5,26,40,58.75,60,66])
    r=Math.min(r,.55+.45*ease(Math.abs(t-a)/1.15))
    return r
  }

  function durum(time){
    const t=Math.max(0,Math.min(DURATION,time)),oyuncular=list(16,i=>player(i,t))
    const skor=[0,0,0,0],kivilcim=[]
    let merkezde=0
    const yumurtalar=histories.map((history,id)=>{
      let n=0
      while(n<history.length&&history[n].t<=t)n++
      const e=history[n-1],renk=id%4
      if(!e){
        merkezde++
        return {id,...eggs[id],z:0,nerede:'merkez',yuva:-1,oyuncu:-1,renk}
      }
      if(!e.take){
        skor[e.q]++
        return {id,...e.point,z:0,nerede:'yuva',yuva:e.q,oyuncu:-1,renk}
      }
      const p=oyuncular[e.i],drop=history[n]
      p.tasidigi=id
      const near=t-e.t<drop.t-t?e:drop,u=ease(Math.abs(t-near.t)/.55)
      return {id,x:mix(near.point.x,p.x+.29*Math.cos(p.yon),u),
        y:mix(near.point.y,p.y+.29*Math.sin(p.yon),u),z:.84*u,
        nerede:'elde',yuva:-1,oyuncu:e.i,renk}
    })
    for(const e of events)if(t>=e.t&&t<e.t+.5)
    kivilcim.push({...e.point,z:.12,u:2*(t-e.t),takim:e.i>>2})
    let rozet=null,vurgu=null
    for(const [start,end,anahtar,stil,i] of badges)if(t>=start&&t<end){
      const alfa=ease(Math.min(t-start,end-t)/.32)
      const p=oyuncular[i]??{x:0,y:3.1}
      rozet={anahtar,stil,x:p.x,y:p.y,z:i===undefined?0:1.75,alfa,olcek:.8+.2*alfa}
      const takim=({birak:2,yagma:1,bekciYok:3,kazanan:0})[anahtar]??-1
      if(anahtar!=='bitti')vurgu={tur:takim<0?'merkez':'yuva',takim,alfa}
    }
    const dt=t>=59?t-60:t-4.8,duduk=dt>=0&&dt<.8
    return {t,ruleIdx:RULES.filter(r=>t>=r.startT).length-1,oyuncular,yumurtalar,skor,merkezde,rozet,
      ogretmen:{x:0,y:-5.4,duduk,dudukU:duduk?dt/.8:-1,alkis:t>=66},
      kivilcim,vurgu,oklar:[],kazanan:t>=66?0:-1,konfetiU:t>=66?(t-66)/6:-1}
  }

  root.YuvaKoreo={DURATION,RULES,YUVALAR,MERKEZ,durum,rate}
})(typeof window==='undefined'?globalThis:window)


