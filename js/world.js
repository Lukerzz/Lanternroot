'use strict';
/* ---------- places: how every area is laid out ---------- */
const VOID=0,GR=1,PATH=2,WATER=3,WALL=4,FLOOR=5,WOOD=6,LAVA=7,GR2=8,SOILB=9;
const SOLT=[1,0,0,1,1,0,0,1,0,0];
const AR={};/* areas built so far */
const obj=(k,x,y,o)=>({k,x,y,...o});
function mkArea(id,n,w,h,o={}){return{id,n,w,h,t:new Uint8Array(w*h),base:[],objs:[],at:new Map(),sol:new Uint8Array(w*h),exits:[],camps:[],spots:[],rooms:null,ch:new Map(),pz:{},...o}}
const rect=(a,x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<a.w&&j<a.h)a.t[j*a.w+i]=v};
const disc=(a,cx,cy,r,v,only)=>{for(let j=Math.floor(cy-r);j<=cy+r;j++)for(let i=Math.floor(cx-r);i<=cx+r;i++)if(i>0&&j>0&&i<a.w-1&&j<a.h-1&&hyp(i-cx,(j-cy))<=r+.2&&(!only||only(a.t[j*a.w+i])))a.t[j*a.w+i]=v};
/* a wandering path between two points; crosses water as a wooden bridge */
function trail(a,r,x0,y0,x1,y1,w=1,v=PATH){let x=x0,y=y0,n=0,wb=r.r(0,9);while((Math.abs(x-x1)>.8||Math.abs(y-y1)>.8)&&n++<900){const d=Math.atan2(y1-y,x1-x)+Math.sin(n*.16+wb)*.75*Math.min(1,hyp(x1-x,y1-y)/9);x+=Math.cos(d)*.6;y+=Math.sin(d)*.6;for(let j=-w;j<=w;j++)for(let i=-w;i<=w;i++){if(w>1&&Math.abs(i)+Math.abs(j)>w+1)continue;const X=Math.round(x)+i,Y=Math.round(y)+j;if(X<1||Y<1||X>=a.w-1||Y>=a.h-1)continue;const k=Y*a.w+X,t=a.t[k];if(t===WATER||t===LAVA)a.t[k]=WOOD;else if(t===WALL)a.t[k]=v;else if(t!==WOOD&&(Math.abs(i)+Math.abs(j)<=(w>1?1:1)))a.t[k]=v}}}
function flood(a,x,y,also){const s=new Uint8Array(a.w*a.h),q=[y*a.w+x];s[q[0]]=1;while(q.length){const i=q.pop(),X=i%a.w;for(const d of[1,-1,a.w,-a.w]){const j=i+d;if(j<0||j>=s.length||s[j]||d===1&&X===a.w-1||d===-1&&X===0||SOLT[a.t[j]]||also&&also(j))continue;s[j]=1;q.push(j)}}return s}

/* ---- farm ---- */
function bFarm(){const a=mkArea('farm','Lanternroot Farm',58,46,{out:1,pal:'home',water:'river',mus:7}),r=RNG(11);a.t.fill(GR);
  for(let y=0;y<46;y++)for(let x=0;x<58;x++){const e=Math.min(x,57-x,45-y,y);if(e<2+noise(x*9,y*9)*1.6)a.t[y*58+x]=WALL;else if(noise(x*5+40,y*5)>.62)a.t[y*58+x]=GR2}
  rect(a,2,3,54,2,WATER);rect(a,1,2,56,1,WALL);rect(a,2,40,54,2,WATER);rect(a,1,42,56,2,WALL);
  disc(a,46,31,4.6,WATER);disc(a,43,33,3,WATER);
  rect(a,53,19,5,4,PATH);trail(a,r,11,13,30,17,1);trail(a,r,30,17,56,21,1);trail(a,r,28,17,28,6,1);trail(a,r,29,17,28,39,1);trail(a,r,30,17,37,12,1);trail(a,r,37,12,46,12,1);trail(a,r,20,14,24,13,1);
  rect(a,27,0,4,3,PATH);rect(a,27,42,4,4,PATH);rect(a,27,3,4,2,WATER);rect(a,27,40,4,2,WATER);rect(a,26,5,6,2,PATH);rect(a,26,38,6,2,PATH);
  const B=a.base;B.push(obj('bld',8,11,{id:'house',w:7,h:4}),obj('bld',21,11,{id:'green',w:7,h:4,pj:'green'}),obj('bld',34,11,{id:'coop',w:5,h:3,pj:'coop'}),obj('bld',43,11,{id:'barn',w:7,h:4,pj:'barn'}),obj('bld',49,27,{id:'stable',w:5,h:3,pj:'stable'}),obj('bin',16,12),obj('mail',7,13),obj('way',32,20,{f:'way.farm'}),obj('proj',26,7,{id:'bridge'}),obj('proj',26,37,{id:'docks'}),obj('grave',5,20));
  a.exits.push({x:57,y:18,w:1,h:6,to:'town',tx:2,ty:23},{x:26,y:0,w:6,h:1,to:'wood',tx:42,ty:60},{x:26,y:45,w:6,h:1,to:'coast',tx:42,ty:3});
  a.span=[['bridge',27,3,4,2],['docks',27,40,4,2]];
  /* years of weeds, stones and stumps */
  const free=(x,y)=>a.t[y*58+x]===GR||a.t[y*58+x]===GR2,used=new Set();for(const o of B)for(let i=-1;i<=(o.w||1);i++)for(let j=-(o.h||1);j<=2;j++)used.add((o.y+j)*58+o.x+i);
  for(let y=5;y<39;y++)for(let x=3;x<54;x++){if(!free(x,y)||used.has(y*58+x)||hyp(x-13,y-17)<5)continue;const n=noise(x*11+9,y*11+70),q=r();if(q<.05+n*.10)B.push(obj('tree',x,y,{v:r()<.7?0:1,own:1}));else if(q<.17)B.push(obj('rock',x,y,{own:1}));else if(q<.38)B.push(obj('weed',x,y,{own:1}));else if(q<.395)B.push(obj('stump',x,y,{own:1}))}
  return a}

/* ---- town ---- */
function bTown(){const a=mkArea('town','Hollowmere',62,48,{out:1,pal:'home',water:'river',mus:2}),r=RNG(23);a.t.fill(GR);
  for(let y=0;y<48;y++)for(let x=0;x<62;x++){const e=Math.min(x,61-x,47-y,y);if(e<2+noise(x*9+30,y*9)*1.8)a.t[y*62+x]=WALL;else if(noise(x*5+90,y*5+9)>.6)a.t[y*62+x]=GR2}
  disc(a,30,23,7.4,FLOOR);for(const[x0,y0,x1,y1]of[[1,23,24,23],[36,23,60,23],[37,1,37,17],[37,17,33,19],[21,10,21,16],[21,16,26,19],[21,10,30,11],[30,11,37,11],[14,18,21,16],[8,20,14,18],[42,18,37,17],[48,20,42,18],[54,10,50,14],[50,14,48,20],[35,30,33,27],[48,31,40,30],[40,30,35,30],[10,30,17,27],[17,27,24,24],[21,38,24,31],[24,31,28,28],[46,11,50,14],[34,38,33,31],[50,40,46,35],[46,35,48,31],[10,41,21,38],[53,38,50,40]])trail(a,r,x0,y0,x1,y1,1);
  rect(a,0,21,3,5,PATH);rect(a,59,21,3,5,PATH);rect(a,35,0,5,3,PATH);rect(a,27,40,20,4,WATER);disc(a,37,42,4,WATER);rect(a,33,38,3,4,WOOD);disc(a,50,40,3,GR2);
  a.base.push(obj('tree0',28,24,{w:5,h:3}),obj('bld',27,9,{id:'townhall',w:6,h:4}),obj('bld',18,8,{id:'archive',w:7,h:4,pj:'archive'}),obj('bld',12,16,{id:'store',w:6,h:4,pj:'store'}),obj('bld',5,18,{id:'ranch',w:6,h:4}),obj('bld',40,16,{id:'forge',w:6,h:4,pj:'forge'}),obj('bld',48,18,{id:'guard',w:5,h:4}),obj('bld',31,28+1,{id:'inn',w:8,h:4,pj:'inn'}),obj('bld',46,29,{id:'tock',w:6,h:4}),obj('bld',7,28,{id:'fern',w:6,h:4}),obj('bld',18,36,{id:'hall',w:7,h:4,pj:'hall'}),obj('bld',43,9,{id:'obser',w:5,h:4,pj:'obser'}),obj('bld',51,36,{id:'cot1',w:5,h:4}),obj('bld',7,40,{id:'cot2',w:5,h:4}),obj('minein',54,8),obj('way',36,26,{f:'way.town'}),obj('board',24,27),obj('bench',25,20),obj('bench',35,20),obj('proj',39,26,{id:'plaza'}),obj('proj',56,20,{id:'wall'}),obj('well',22,29),obj('fire',50,42),obj('stall',26,28,{fest:1}),obj('stall',33,18,{fest:2}));
  for(const[x,y]of[[24,19],[36,19],[24,25],[40,21],[18,21],[46,22],[12,24],[37,14],[30,31]])a.base.push(obj('post',x,y));
  a.exits.push({x:0,y:20,w:1,h:7,to:'farm',tx:55,ty:21},{x:34,y:0,w:7,h:1,to:'frost',tx:42,ty:60,need:'cloak'},{x:61,y:20,w:1,h:7,to:'dune',tx:3,ty:32,need:'veil'});
  const used=new Set();for(const o of a.base)for(let i=-2;i<=(o.w||1)+1;i++)for(let j=-(o.h||1)-1;j<=2;j++)used.add((o.y+j)*62+o.x+i);for(const n in NPC)for(const[q,x,y]of NPC[n].at)if(q==='town')for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)used.add((y+j)*62+x+i);
  for(let y=3;y<45;y++)for(let x=3;x<59;x++){const t=a.t[y*62+x];if(t!==GR&&t!==GR2||used.has(y*62+x))continue;const q=r();if(q<.05)a.base.push(obj('tree',x,y,{v:r.i(0,1),keep:1}));else if(q<.11)a.base.push(obj('flower',x,y,{v:r.i(0,4)}));else if(q<.16)a.base.push(obj('tuft',x,y))}
  return a}

/* ---- wild places ---- */
const GEN={wood:{seed:101,in:[[42,60]],wall:.74,wat:.70,tree:.2,tv:[2,3],rock:.03,ore:[['copperore',.012]],ent:[['gloom',8,8,'cavein']],water:'river'},
coast:{seed:202,in:[[42,3]],wall:.8,wat:.60,tree:.05,tv:[4],rock:.04,ore:[['copperore',.01],['ironore',.006]],water:'sea',sea:1},
gloom:{seed:303,in:[[42,60]],wall:.60,wat:.72,tree:.13,tv:[5,6],rock:.05,ore:[['ironore',.016],['goldore',.003]],water:'cave',dark:1},
dune:{seed:404,in:[[3,32]],wall:.76,wat:.86,tree:.035,tv:[7],rock:.05,ore:[['ironore',.01],['goldore',.008]],water:'oasis',ent:[['cinder',78,10,'cavein']]},
frost:{seed:505,in:[[42,60]],wall:.68,wat:.72,tree:.12,tv:[8],rock:.05,ore:[['goldore',.012],['starore',.002]],water:'ice'},
cinder:{seed:606,in:[[4,54]],wall:.68,wat:.66,tree:.05,tv:[9],rock:.07,ore:[['goldore',.012],['starore',.008]],water:'lava',lava:1,dark:1},
root:{seed:707,in:[[42,60]],wall:.62,wat:.72,tree:.12,tv:[10],rock:.05,ore:[['starore',.014]],water:'cave',dark:1}};
function bWild(id){const q=GEN[id],W=84,H=64,a=mkArea(id,BIO[id].n,W,H,{out:!q.dark||id==='cinder',dark:!!q.dark,pal:id,water:q.water,mus:BIO[id].mus,bio:id,lv:BIO[id].lv}),r=RNG(q.seed),o1=r.i(0,255),o2=r.i(0,255),o3=r.i(0,255);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=Math.min(x,W-1-x,y,H-1-y),n=noise(x*4+o1,y*4+o2),m=noise(x*3+o3,y*3+o1),g=noise(x*6+o2,y*6+o3);let t=g>.56?GR2:GR;if(n>q.wall)t=WALL;else if(m>q.wat)t=q.lava?LAVA:WATER;if(q.sea&&(y>46+noise(x*5,9)*9||x>74+noise(9,y*5)*6))t=WATER;if(e<3+noise(x*8,y*8)*2&&!(q.sea&&(y>40||x>66)))t=WALL;if(e<1)t=q.sea&&(y>40||x>66)?WATER:WALL;a.t[y*W+x]=t}
  /* smooth away lonely single squares of rock and water */const tidy=(k,lo)=>{const c=a.t.slice();for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x;let n=0;for(const d of[1,-1,W,-W,W+1,W-1,-W+1,-W-1])if(c[i+d]===k)n++;if(c[i]===k&&n<lo)a.t[i]=GR;else if(c[i]!==k&&n>5&&c[i]!==PATH&&c[i]!==WOOD)a.t[i]=k}};const wk=q.lava?LAVA:WATER;tidy(WALL,4);tidy(wk,4);tidy(WALL,4);tidy(wk,4);
  const[ex,ey]=q.in[0],P=[[ex,ey]];
  /* scatter the important spots well apart */
  const far=(n,md,edge=8)=>{const o=[];for(let k=0;k<n;k++){let best=null,bd=-1;for(let i=0;i<60;i++){const x=r.i(edge,W-1-edge),y=r.i(edge,(q.sea?44:H-1-edge)),X=q.sea?Math.min(x,68):x,d=Math.min(...P.map(p=>hyp(p[0]-X,p[1]-y)));if(d>bd){bd=d;best=[X,y]}if(d>md)break}P.push(best);o.push(best)}return o};
  /* the temple sits as far from the way in as it can */
  let T=null,td=0;for(let i=0;i<200;i++){const x=r.i(10,W-12),y=r.i(11,q.sea?42:H-12),X=q.sea?Math.min(x,66):x,d=hyp(X-ex,y-ey);if(d>td&&!(q.ent||[]).some(e=>hyp(e[1]-X,e[2]-y)<16)){td=d;T=[X,y]}}P.push(T);
  const ents=(q.ent||[]).map(e=>{P.push([e[1],e[2]]);return e}),mid=far(1,18)[0],el=far(1,18)[0],sp=far(5,14),ch=far(4,12);
  const hub=[mid,...sp,...ch,el,T,...ents.map(e=>[e[1],e[2]])];
  /* join everything: each new place links to the nearest place already joined */
  const inn=[[ex,ey]];rect(a,ex-2,ey-2,5,5,PATH);if(ey>H/2)rect(a,ex-2,ey,5,H-ey,PATH);else if(ey<6)rect(a,ex-2,0,5,ey+1,PATH);if(ex<6)rect(a,0,ey-2,ex+1,5,PATH);
  const left=hub.slice();while(left.length){let b=null,bd=1e9;left.forEach((p,i)=>inn.forEach(n=>{const d=hyp(p[0]-n[0],p[1]-n[1]);if(d<bd){bd=d;b=[i,n]}}));const p=left.splice(b[0],1)[0];trail(a,r,b[1][0],b[1][1],p[0],p[1],1);inn.push(p)}
  trail(a,r,mid[0],mid[1],T[0],T[1]+2,1);
  {/* crumbs left where a path cut through */for(let z=0;z<2;z++)for(let y=3;y<H-3;y++)for(let x=3;x<W-3;x++){const i=y*W+x,k=a.t[i];if(k!==WALL&&k!==wk)continue;const same=d=>a.t[i+d]===k;if(same(1)+same(-1)+same(W)+same(-W)<2)a.t[i]=k===wk?GR2:PATH}}
  const clr=(x,y,rr,v)=>disc(a,x,y,rr,v||GR);clr(T[0],T[1]+1,4.5,PATH);clr(el[0],el[1],5.5,GR2);clr(mid[0],mid[1],3,PATH);for(const p of sp)clr(p[0],p[1],2.6);for(const p of ch)clr(p[0],p[1],1.6);for(const e of ents)clr(e[1],e[2]+1,3,PATH);
  const fl=flood(a,ex,ey);
  /* sealed pockets with something good inside: carved only through solid rock */
  const B=a.base,used=new Set(),mark=(x,y,rr=1)=>{for(let j=-rr;j<=rr;j++)for(let i=-rr;i<=rr;i++)used.add((y+j)*W+x+i)};
  let sec=0;for(let k=0;k<900&&sec<3;k++){const x=r.i(6,W-7),y=r.i(6,H-8);let ok=true;for(let j=-1;j<=1&&ok;j++)for(let i=-1;i<=1;i++)if(a.t[(y+j)*W+x+i]!==WALL||fl[(y+j)*W+x+i]){ok=false;break}if(!ok||used.has(y*W+x))continue;let door=null;for(const[dx,dy]of[[0,1],[1,0],[-1,0],[0,-1]]){let n=2,X=x+dx*2,Y=y+dy*2;while(n<5&&a.t[Y*W+X]===WALL){X+=dx;Y+=dy;n++}if(fl[Y*W+X]&&!SOLT[a.t[Y*W+X]]){door=[dx,dy,n];break}}if(!door)continue;
    const[dx,dy,n]=door;for(let j=0;j<=0;j++)a.t[y*W+x]=GR2;a.t[(y-dy)*W+x-dx]=a.t[(y-dy)*W+x-dx];for(let m=1;m<n;m++)a.t[(y+dy*m)*W+x+dx*m]=PATH;B.push(obj('chest',x,y,{f:`c.${id}.s${sec}`,tier:2}),obj('crack',x+dx*(n-1),y+dy*(n-1),{f:`x.${id}.${sec}`}));mark(x,y,1);mark(x+dx*(n-1),y+dy*(n-1),1);sec++}
  const fl2=flood(a,ex,ey);for(let i=0;i<W*H;i++)if(!fl2[i]&&!SOLT[a.t[i]])a.t[i]=WALL;
  B.push(obj('temple',T[0],T[1],{to:'d_'+id,w:3,h:2}));mark(T[0],T[1]+1,4);B.push(obj('way',mid[0],mid[1],{f:'way.'+id}));mark(mid[0],mid[1],2);mark(ex,ey,4);
  for(const e of ents){B.push(obj(e[3],e[1],e[2],{to:e[0]}));mark(e[1],e[2]+1,3)}
  ch.forEach((p,i)=>{B.push(obj('chest',p[0],p[1],{f:`c.${id}.${i}`,tier:1}));mark(p[0],p[1],1)});
  a.spots=sp;sp.forEach(p=>mark(p[0],p[1],2));a.camps.push({x:el[0],y:el[1],k:BIO[id].foes[r.i(0,2)],n:1,elder:1});mark(el[0],el[1],4);
  for(let k=0,n=0;k<4000&&n<15;k++){const x=r.i(5,W-6),y=r.i(5,H-6);if(!fl2[y*W+x]||used.has(y*W+x)||hyp(x-ex,y-ey)<11||a.camps.some(c=>hyp(c.x-x,c.y-y)<8)||hyp(x-T[0],y-T[1])<6)continue;a.camps.push({x,y,k:BIO[id].foes[n%3],n:r.i(2,3)});n++}
  /* lost wisps hide a little way off the path */
  for(let k=0,n=0;k<3000&&n<5;k++){const x=r.i(5,W-6),y=r.i(5,H-6),i=y*W+x;if(!fl2[i]||used.has(i)||a.t[i]===PATH||B.some(o=>o.k==='wisp'&&hyp(o.x-x,o.y-y)<14))continue;B.push(obj('wisp',x,y,{f:`w.${id}.${n}`}));mark(x,y,0);n++}
  a.open=[];const okp=(x,y)=>fl2[y*W+x]&&!used.has(y*W+x)&&(a.t[y*W+x]===GR||a.t[y*W+x]===GR2);
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){if(!okp(x,y))continue;const n=noise(x*7+o3,y*7+o2);let s=r(),d;if((s-=q.tree*(n>.5?1.7:.35))<0)B.push(obj('tree',x,y,{v:q.tv[r.i(0,q.tv.length-1)]}));else if((s-=q.rock)<0)B.push(obj('rock',x,y,{v:r.i(0,1)}));else if((s-=.006)<0)B.push(obj('stump',x,y));else if((d=q.ore.find(o=>(s-=o[1])<0)))B.push(obj('ore',x,y,{o:d[0]}));else if((s-=.07)<0)B.push(obj('weed',x,y));else if((s-=.03)<0)B.push(obj('tuft',x,y));else a.open.push(y*W+x)}
  a.exits.push(id==='wood'?{x:39,y:63,w:7,h:1,to:'farm',tx:28,ty:6}:id==='coast'?{x:39,y:0,w:7,h:1,to:'farm',tx:28,ty:39}:id==='gloom'?{x:39,y:63,w:7,h:1,to:'wood',tx:8,ty:10}:id==='dune'?{x:0,y:29,w:1,h:7,to:'town',tx:59,ty:23}:id==='frost'?{x:39,y:63,w:7,h:1,to:'town',tx:37,ty:3}:id==='cinder'?{x:0,y:51,w:1,h:7,to:'dune',tx:78,ty:12}:{x:39,y:63,w:7,h:1,to:'town',tx:30,ty:26});
  return a}

/* ---- temples: rooms joined like beads, with side rooms ---- */
const RW=20,RH=14,DLEN={wood:6,coast:7,gloom:7,dune:8,frost:8,cinder:9,root:9};
function bTemple(b){const id='d_'+b,lv=BIO[b].lv,n=DLEN[b],GW=6,GH=6;let R=null,seed=lv*7001;
  for(let tryn=0;!R&&tryn<400;tryn++){const r=RNG(seed+tryn),g=new Map(),L=[];let x=r.i(1,4),y=5;const key=(x,y)=>x+','+y;g.set(key(x,y),0);L.push({x,y,p:-1,main:1});
    let ok=true;for(let i=1;i<n&&ok;i++){const o=r.shuffle([[0,-1],[1,0],[-1,0],[0,-1]]).map(d=>[x+d[0],y+d[1]]).filter(q=>q[0]>=0&&q[1]>=0&&q[0]<GW&&q[1]<GH&&!g.has(key(...q)));if(!o.length){ok=false;break}[x,y]=o[0];g.set(key(x,y),i);L.push({x,y,p:i-1,main:1})}
    if(!ok)continue;/* side rooms: one key, one treasure, sometimes more */
    const want=lv<3?2:lv<6?3:4,lock=Math.floor(n/2)+1;let made=0;for(let s=0;s<want;s++){const lo=s===0?1:s===1?1:lock,hi=s===0?lock-1:n-2,c=[];for(let i=lo;i<=hi;i++)for(const d of[[1,0],[-1,0],[0,1],[0,-1]]){const q=[L[i].x+d[0],L[i].y+d[1]];if(q[0]>=0&&q[1]>=0&&q[0]<GW&&q[1]<GH&&!g.has(key(...q)))c.push([i,...q])}if(!c.length)break;const[p,X,Y]=r.pick(c);g.set(key(X,Y),L.length);L.push({x:X,y:Y,p,side:s});made++}
    if(made<want)continue;L.lock=lock;R=[L,r]}
  const[L,r]=R,a=mkArea(id,TEMPLE[b],GW*RW,GH*RH,{pal:b,dun:b,dark:1,lv,mus:b==='root'?8:BIO[b].mus===1?10:11,water:'cave'});a.rooms=L;
  const PZ=r.shuffle(['torch','plate','simon','statue','pots','torch','plate','simon']);let pz=0;
  L.forEach((m,i)=>{const X=m.x*RW,Y=m.y*RH;m.i=i;m.X=X;m.Y=Y;m.f=`r.${b}.${i}`;rect(a,X+1,Y+2,18,11,FLOOR);
    m.kind=i===0?'start':m.side===0?'key':m.side>0?'loot':i===n-1?'door':i===n-2?'mini':i%2===1?'fight':'puzzle';if(m.kind==='puzzle')m.pz=PZ[pz++]});
  /* pillars, pools and rubble: symmetrical, never in front of doors */
  L.forEach((m,i)=>{const s=r.i(0,4),q=(x,y,v)=>{for(const[u,w]of[[x,y],[19-x,y],[x,14-y],[19-x,14-y]])a.t[(m.Y+w)*a.w+m.X+u]=v};if(m.kind==='puzzle'||m.kind==='start'||m.kind==='door')return;if(s===0){q(4,4,WALL);q(5,4,WALL)}else if(s===1){for(const x of[4,5])for(const y of[4,5])q(x,y,b==='cinder'?LAVA:WATER)}else if(s===2){q(3,4,WALL);q(6,5,WALL)}else if(s===3){q(3,5,GR2);q(4,5,GR2);q(4,4,GR2);q(5,4,GR2)}else{q(5,5,WALL)}});
  /* doorways, and what holds each one shut */
  L.forEach((m,i)=>{if(m.p<0)return;const p=L[m.p],dx=m.x-p.x,dy=m.y-p.y,c=[];if(dx){const X=dx>0?p.X+19:m.X+19,Y=p.Y+6;rect(a,X,Y,2,3,FLOOR);c.push(dx>0?X:X+1,Y,1,3)}else{const Y=dy>0?p.Y+13:m.Y+13,X=p.X+8;rect(a,X,Y,3,3,FLOOR);c.push(X,Y+1,3,1)}
    const need=m.side===undefined&&i===L.lock?'key':(p.kind==='fight'||p.kind==='puzzle'||p.kind==='mini')&&m.side===undefined?'clear':m.side>1?'clear':'';if(need)a.base.push(obj('gate',c[0],c[1],{gw:c[2],gh:c[3],need,f:need==='key'?`k.${b}.open`:p.f,v:dx?1:0}))});
  L.forEach((m,i)=>{const X=m.X,Y=m.Y,B=a.base,F=BIO[b].foes;for(const x of[3,16])B.push(obj('wtorch',X+x,Y+1));
    if(m.kind==='start'){a.start=[X+9,Y+10];B.push(obj('stairs',X+9,Y+12,{to:b}),obj('sign',X+6,Y+8,{txt:THINT[b]}))}
    if(m.kind==='fight'||m.kind==='mini'){const mini=m.kind==='mini';if(mini)a.camps.push({x:X+9,y:Y+7,k:F[2],n:1,elder:1,room:i});a.camps.push({x:X+6,y:Y+6,k:F[i%3],n:2,room:i},{x:X+13,y:Y+8,k:F[(i+1)%3],n:mini?1:lv>3?3:2,room:i});if(mini)B.push(obj('chest',X+9,Y+3,{f:`c.${b}.bk`,need:m.f,give:'bkey',tier:3}))}
    if(m.kind==='key')B.push(obj('chest',X+9,Y+6,{f:`c.${b}.k`,give:'key',tier:3})),a.camps.push({x:X+13,y:Y+9,k:F[0],n:2,room:i});
    if(m.kind==='loot')B.push(obj('chest',X+9,Y+6,{f:`c.${b}.l${m.side}`,tier:m.side>1?3:2,art:m.side===1?ARTI[b][0]:m.side===2?ARTI[b][1]:null})),a.camps.push({x:X+5,y:Y+9,k:F[1],n:2,room:i});
    if(m.kind==='door'){B.push(obj('bdoor',X+9,Y+5,{to:'b_'+b,w:3}),obj('heal',X+4,Y+9,{f:`h.${b}`}))}
    if(m.pz==='torch'){const s=[[4,4],[15,4],[4,10],[15,10],[9,4]].slice(0,lv>2?5:4),o=r.shuffle(s.map((_,k)=>k+1));s.forEach((p,k)=>B.push(obj('torch',X+p[0],Y+p[1],{rm:i,n:o[k]})));B.push(obj('sign',X+9,Y+7,{txt:'Each flame has a number of stones around it. Wake them from fewest to most.'}))}
    if(m.pz==='plate'){for(let y=0;y<3;y++)for(let x=0;x<3;x++)B.push(obj('plate',X+6+x*3,Y+4+y*3,{rm:i,n:y*3+x}));const s=Array(9).fill(1),k=lv<3?2:lv<5?3:4;for(const c of r.shuffle([0,1,2,3,4,5,6,7,8]).slice(0,k))for(const j of plateHit(c))s[j]^=1;m.init=s;B.push(obj('sign',X+3,Y+3,{txt:'Step on a stone and it changes, and so do the ones beside it. Light all nine.'}))}
    if(m.pz==='simon'){m.seq=Array.from({length:lv<3?3:lv<6?4:5},()=>r.i(0,3));[[5,5],[14,5],[5,10],[14,10]].forEach((p,k)=>B.push(obj('chime',X+p[0],Y+p[1],{rm:i,n:k})));B.push(obj('lyre',X+9,Y+7,{rm:i}))}
    if(m.pz==='statue'){const d=r.i(0,3);m.goal=d;[[5,5],[14,5],[5,10],[14,10]].forEach((p,k)=>B.push(obj('statue',X+p[0],Y+p[1],{rm:i,n:k,st:1})));m.init=[0,1,2,3].map(k=>(d+1+(k+r.i(0,2))%3)%4);B.push(obj('sign',X+9,Y+7,{txt:'"When the keepers prayed, all four faced '+['the sea, to the south.','the setting sun, to the west.','the cold, to the north.','the sunrise, to the east.'][d]+'"'}))}
    if(m.pz==='pots'){const s=[];for(let y=3;y<12;y+=2)for(let x=3;x<17;x+=2)if(r()<.5&&!(x>7&&x<12&&y>5&&y<9))s.push([x,y]);const w=r.i(0,s.length-1);s.forEach((p,k)=>B.push(obj('pot',X+p[0],Y+p[1],{rm:i,sw:k===w?1:0})));B.push(obj('sign',X+9,Y+7,{txt:'Someone hid the switch in the one place a tidy person would never look.'}))}});
  a.exits=[];return a}
const plateHit=c=>{const o=[c];if(c%3)o.push(c-1);if(c%3<2)o.push(c+1);if(c>2)o.push(c-3);if(c<6)o.push(c+3);return o};
const TEMPLE={wood:'Thorn Temple',coast:'The Drowned Galleon',gloom:'The Sleeping Cap',dune:'Hall of Noon',frost:'The Still Palace',cinder:'The Old Forge',root:'Heart of the Dark'};
const THINT={wood:'"The guardian of the wood was gentle once. Bring light, and patience."',coast:'"Here lies the Merry Gull. She is not finished lying here."',gloom:'"Shh. She only wants everyone to rest."',dune:'"At noon there are no shadows. That was the idea."',frost:'"I will wait here until she comes back."',cinder:'"Everything can be made again. Except the first thing."',root:'"Everything you ever gave the tree is still here."'};
/* where bosses live */
function bArena(b){const mine=/^m\d/.test(b),lv=mine?({m20:3,m40:5,m60:8})[b]:BIO[b].lv,a=mkArea('b_'+b,mine?'Deep in the mine':TEMPLE[b],30,24,{pal:mine?'mine':b,dark:1,boss:b,lv,mus:8,water:'cave'});for(let y=2;y<22;y++)for(let x=1;x<29;x++)if(hyp((x-14.5)/14,(y-12)/10.4)<=1)a.t[y*30+x]=noise(x*9,y*9+lv*20)>.6?GR2:FLOOR;rect(a,13,19,4,4,FLOOR);a.start=[14,20];a.base.push(obj('stairs',14,22,{to:mine?'mine':'d_'+b}));for(const[x,y]of[[5,5],[24,5],[5,18],[24,18]])a.base.push(obj('brazier',x,y));return a}
/* ---- the mine: a new cave each day, deeper forever ---- */
function bMine(f,day){const a=mkArea('m_'+f,'Rootdeep Mine, floor '+f,38,30,{pal:'mine',dark:1,mine:f,lv:Math.min(8,1+Math.floor(f/8)),mus:3,water:'cave'}),W=38,H=30;
  for(let s=0;s<50;s++){const r=RNG(day*977+f*131+s*7),o=r.i(0,255),p=r.i(0,255);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=Math.min(x,W-1-x,y,H-1-y);a.t[y*W+x]=e<2||noise(x*7+o,y*7+p)>.58?WALL:noise(x*5+p,y*5+o)>.7?WATER:noise(x*9+p,y*9)>.55?GR2:GR}
    const ex=r.i(5,W-6),ey=r.i(5,H-6);disc(a,ex,ey,2.4,GR);const fl=flood(a,ex,ey);let c=0,B=null,bd=0;for(let i=0;i<W*H;i++)if(fl[i]){c++;const d=hyp(i%W-ex,(i/W|0)-ey);if(d>bd){bd=d;B=i}}if(c<(s<40?330:90))continue;
    for(let i=0;i<W*H;i++)if(!fl[i]&&!SOLT[a.t[i]])a.t[i]=WALL;a.start=[ex,ey+1];a.base.push(obj('up',ex,ey),obj('down',B%W,B/W|0));const used=new Set([B,ey*W+ex,(ey+1)*W+ex]);
    const ores=[['copperore',f<12?.05:.015],['ironore',f<8?0:f<30?.045:.02],['goldore',f<18?0:f<45?.035:.03],['starore',f<32?0:.018+f*.0004],['gem',.004+f*.00025]];
    for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x;if(!fl[i]||used.has(i)||hyp(x-ex,y-ey)<2.3||hyp(x-B%W,y-(B/W|0))<1.6)continue;let q=r(),d;if((d=ores.find(o=>(q-=o[1])<0)))a.base.push(obj('ore',x,y,{o:d[0]}));else if((q-=.13)<0)a.base.push(obj('rock',x,y,{v:1}));else if((q-=.02)<0)a.base.push(obj('pot',x,y,{}));}
    for(let k=0,n=0;k<400&&n<4+Math.min(4,f/10|0);k++){const x=r.i(3,W-4),y=r.i(3,H-4);if(!fl[y*W+x]||hyp(x-ex,y-ey)<9)continue;a.camps.push({x,y,k:['mite','bug','lbat'][n%3],n:r.i(1,2)});n++}
    if(f%5===0&&f%20)a.base.push(obj('chest',ex+2,ey,{f:'c.m.'+f,tier:f>40?3:f>15?2:1,art:f===15?'a_coin':f===35?'a_skull':null}));
    return a}}
/* ---- indoors ---- */
function bHome(){const l=lvl('house'),w=[11,15,21,25][l],h=[8,9,10,12][l],a=mkArea('home','Home',28,18,{pal:'home',inside:1,mus:7,floor:1});/* the grid never changes size, so furniture stays put when the house grows */rect(a,1,3,w,h,WOOD);rect(a,5,h+3,2,1,WOOD);a.start=[5,h+1];a.vw=w+2;a.vh=h+5;a.base.push(obj('bed',2,4,{w:2,h:2}),obj('out',5,h+3,{to:'farm',tx:11,ty:12,w:2}),obj('stove',6,3,{on:l>0}),obj('window',8,2));if(w>14)a.base.push(obj('window',13,2));if(w>20)a.base.push(obj('window',18,2));return a}
function bGreen(){const a=mkArea('green','Greenhouse',20,18,{pal:'home',inside:1,mus:7,soil:1,glass:1});rect(a,1,3,18,13,FLOOR);rect(a,3,5,14,9,SOILB);rect(a,9,16,2,2,FLOOR);a.start=[9,14];a.base.push(obj('out',9,17,{to:'farm',tx:24,ty:12,w:2}));return a}

/* ---------- keeping a place up to date with what has happened in it ---------- */
function area(id){if(AR[id])return AR[id];let a;if(id==='farm')a=bFarm();else if(id==='town')a=bTown();else if(id==='home')a=bHome();else if(id==='green')a=bGreen();else if(GEN[id])a=bWild(id);else if(id.startsWith('d_'))a=bTemple(id.slice(2));else if(id.startsWith('b_'))a=bArena(id.slice(2));else if(id.startsWith('m_'))a=bMine(+id.slice(2),G.W.day);else throw new Error('no area '+id);AR[id]=a;a.t0=a.t.slice();refresh(a);return a}
const NODEHP={tree:5,rock:3,ore:4,stump:6,weed:1,tuft:1,pot:1,crack:1};
const SOLK={tree:1,rock:1,ore:1,stump:1,pot:1,crack:1,chest:1,bld:1,tree0:1,way:1,proj:1,board:1,bin:1,mail:1,grave:1,well:1,fire:1,stall:1,post:1,bench:1,temple:1,cavein:1,minein:1,sign:1,torch:1,chime:1,lyre:1,statue:1,brazier:1,gate:1,bdoor:1,heal:1,up:1,down:0,bed:1,stove:1,qo:1,hurtnpc:1};
/* rebuild the list of things standing in an area */
function refresh(a){const W=G.W,L=[],gone=W.gone[a.id]||{},day=W.day;a.t.set(a.t0);if(a.span)for(const[p,x,y,w,h]of a.span)if(lvl(p))rect(a,x,y,w,h,WOOD);
  for(const b of a.base){const i=b.y*a.w+b.x;if(gone[i]>day)continue;if(b.k==='wisp'&&has(b.f))continue;if(b.k==='crack'&&has(b.f))continue;if(b.k==='gate'&&has(b.f))continue;if(b.k==='stall'&&!festival())continue;if(b.k==='proj'&&!projOpen(b.id))continue;if(b.k==='bld'&&b.pj&&!lvl(b.pj)&&(a.id==='farm'||b.id==='hall'||b.id==='obser')){if(projOpen(b.pj))L.push({k:'proj',id:b.pj,x:b.x+(b.w>>1),y:b.y});continue}
    if(b.k==='weed'&&a.id==='farm'&&W.soil.farm?.[i])continue;L.push({...b})}
  if(a.open&&!a.boss){/* today's wild finds */const r=RNG(day*7919+a.w*31+(a.lv||0)*613+5),F=FORAGE[a.id];for(let n=0;n<14;n++){const i=a.open[r.i(0,a.open.length-1)];if(gone[i]>day)continue;L.push({k:'forage',x:i%a.w,y:i/a.w|0,o:F[Math.min(F.length-1,Math.floor(r()*F.length))],i})}for(let n=0;n<3+lvl('archive');n++){const i=a.open[r.i(0,a.open.length-1)];if(!(gone[i]>day))L.push({k:'dig',x:i%a.w,y:i/a.w|0,i})}}
  for(const q of QOBJ)if(q.a===a.id&&has(q.on)&&!has(q.off||q.f)){const s=q.s!==undefined?a.spots[q.s]:q.xy;L.push({k:'qo',q,x:s[0],y:s[1],f:q.f})}
  const P=W.put[a.id];if(P)for(const i in P){const p=P[i];L.push({k:'put',id:p.k,p,x:i%a.w,y:i/a.w|0,put:1})}
  a.objs=L;a.at=new Map();a.sol.fill(0);for(let i=0;i<a.t.length;i++)a.sol[i]=SOLT[a.t[i]];
  for(const o of L)plant(a,o);a.dirty=1;a.ch.clear();return a}
const osol=o=>o.k==='put'?!!PLACE[o.id]?.sol:!!SOLK[o.k];
function plant(a,o){const W=o.k==='gate'?o.gw:o.w||1,H=o.k==='gate'?o.gh:o.h||1;o.cx=o.x*TS+W*8;o.cy=(o.y+(o.k==='gate'?H-1:0))*TS+8;if(o.hp===undefined)o.hp=NODEHP[o.k]||0;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=o.x+i,y=o.k==='gate'||o.k==='bed'?o.y+j:o.y-j;if(x<0||y<0||x>=a.w||y>=a.h)continue;const q=y*a.w+x;if(o.k==='bed'&&0)continue;if(!a.at.has(q)||osol(o))a.at.set(q,o);if(osol(o))a.sol[q]=1}}
function lift(a,o){a.objs=a.objs.filter(x=>x!==o);const W=o.k==='gate'?o.gw:o.w||1,H=o.k==='gate'?o.gh:o.h||1;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const y=o.k==='gate'||o.k==='bed'?o.y+j:o.y-j,q=y*a.w+o.x+i;if(a.at.get(q)===o)a.at.delete(q);a.sol[q]=SOLT[a.t[q]]}
  /* something flat may have been underneath */for(const x of a.objs)if(!o.w&&x.x===o.x&&x.y===o.y)plant(a,x)}
const tileOf=(a,x,y)=>x<0||y<0||x>=a.w||y>=a.h?VOID:a.t[y*a.w+x];
const solid=(a,px,py)=>{const x=Math.floor(px/TS),y=Math.floor(py/TS);return x<0||y<0||x>=a.w||y>=a.h||!!a.sol[y*a.w+x]};
const boxHit=(a,x,y,r=4)=>solid(a,x-r,y-r)||solid(a,x+r,y-r)||solid(a,x-r,y+r)||solid(a,x+r,y+r);
/* nearest open tile, as pixels */
function nearFree(a,tx,ty,fl){for(let r=0;r<16;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r){const x=tx+i,y=ty+j;if(x>0&&y>0&&x<a.w-1&&y<a.h-1&&!a.sol[y*a.w+x]&&(!fl||fl[y*a.w+x]))return[x*TS+8,y*TS+8]}return[tx*TS+8,ty*TS+8]}
function move(a,e,dx,dy,r=4,fly){const st=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/4)||1;let hit=false;for(let i=0;i<st;i++){const nx=e.x+dx/st,ny=e.y+dy/st;if(fly?!(nx<20||nx>a.w*TS-20):!boxHit(a,nx,e.y,r))e.x=nx;else hit=true;if(fly?!(ny<20||ny>a.h*TS-20):!boxHit(a,e.x,ny,r))e.y=ny;else hit=true}return hit}
const roomAt=(a,x,y)=>{if(!a.rooms)return null;const X=Math.floor(x/TS/RW),Y=Math.floor(y/TS/RH);return a.rooms.find(m=>m.x===X&&m.y===Y)||null};
