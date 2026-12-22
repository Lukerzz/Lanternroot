'use strict';
/* ---------- saving ---------- this device first, then the player's own private cloud copy */
const Save={set:{mus:.55,sfx:.7,swapAB:false,shake:true,view:1,auto:true},slots:[null,null,null],cur:-1,db:null,last:-1,
  load(){try{Object.assign(this.set,JSON.parse(localStorage.getItem('lroot.set')||'{}'))}catch{}for(let i=0;i<3;i++)try{this.slots[i]=this.ok(JSON.parse(localStorage.getItem('lroot.'+i)||'null'))}catch{}},
  ok(s){return s&&s.v===1&&s.P&&s.W&&s.W.F?s:null},
  async cloud(){try{if(!window.claude?.use)return;const[db,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;const q=await db.collection('data/users/'+id).get();this.db=db;this.uid=id;
      q.docs.forEach(d=>{const m=/^slot([0-2])$/.exec(d.id);if(!m)return;const i=+m[1],s=(()=>{try{return this.ok(JSON.parse(d.data().j))}catch{return null}})(),l=this.slots[i];if(s&&(!l||s.t>l.t)&&this.cur!==i){this.slots[i]=s;this.local(i)}});this.pick();UI.refresh('title')}catch(e){console.warn('cloud save off',e)}},
  pick(){let b=0;this.last=-1;this.slots.forEach((s,i)=>{if(s&&s.t>b){b=s.t;this.last=i}})},
  local(i){try{localStorage.setItem('lroot.'+i,JSON.stringify(this.slots[i]))}catch{}},
  push(i,f){if(!this.db||this.busy||!this.slots[i])return;const now=Date.now();if(!f&&now-(this.lp||0)<25000)return;this.lp=now;this.busy=1;this.db.doc('data/users/'+this.uid+'/slot'+i).set({j:JSON.stringify(this.slots[i])}).catch(()=>{}).finally(()=>this.busy=0)},
  sets(){try{localStorage.setItem('lroot.set',JSON.stringify(this.set))}catch{}},
  now(f){if(this.cur<0||!G.on||G.demo)return;const o=this.slots[this.cur],P=JSON.parse(JSON.stringify(G.P));P.hp=Math.max(1,Math.round(G.p.hp));P.en=Math.round(G.p.en);P.mp=Math.round(G.p.mp);
    /* a visitor keeps what they carry, but their own farm stays as they left it */const visit=Net.visiting();if(visit&&!o)return;const s={v:1,t:Date.now(),P,W:visit?o.W:G.W,pos:visit?o.pos:G.safe,play:Math.round(G.play)};this.slots[this.cur]=visit?s:JSON.parse(JSON.stringify(s));this.local(this.cur);this.push(this.cur,f)},
  del(i){this.slots[i]=null;try{localStorage.removeItem('lroot.'+i)}catch{}if(this.db)this.db.doc('data/users/'+this.uid+'/slot'+i).delete().catch(()=>{});this.pick()}};

/* ---------- a new life ---------- */
const newP=o=>({n:'Wick',L:[1,1,0,0,0,0,0,0,0],pet:'cat',diff:1,lv:1,xp:0,tp:0,tal:{},gold:300,inv:{},bar:[],sel:0,w:'sword',ws:{sword:0},arm:0,tool:{axe:0,pick:0,hoe:0,can:0,rod:0},sp:['spark'],spc:'spark',sm:{},chs:[],ch:[],fr:{},talk:{},gift:{},st:{},log:{},ship:{},hpb:0,enb:0,mpb:0,rcp:[],f:{},wi:0,...o});
const newW=()=>({day:0,min:380,F:{m:0},gone:{},soil:{farm:{},green:{}},put:{home:{},farm:{},green:{},town:{}},st:{},an:[],pr:{},wx:'sun',ng:0,dead:{}});
const G={on:false,demo:false,P:null,W:null,p:null,area:null,foes:[],shots:[],fx:[],tel:[],help:[],npcs:[],t:0,play:0,shake:0,fade:0,fadeGo:null,camx:0,camy:0,nid:1,buffs:[],slain:{},stop:0,safe:null,dead:0};
const has=f=>!!G.W.F[f],val=f=>G.W.F[f],lvl=id=>G.W.pr[id]?.l||0,inv=id=>G.P.inv[id]||0,tal=k=>G.P.tal[k]||0,season=()=>(G.W.day/SLEN|0)%4,sday=()=>G.W.day%SLEN+1,hour=()=>G.W.min/60,T24=()=>G.W.day*24+G.W.min/60;
const chm=k=>{let v=0;for(const c of G.P.ch)v+=CHARM[c]?.[k]||0;return v};
const buff=k=>{let v=0;for(const b of G.buffs)if(b.k===k||b.k==='all'&&['atk','def','spd','magic'].includes(k))v=Math.max(v,b.v);return v};
const festival=()=>sday()===10&&hour()>=8&&hour()<23?{s:season()}:null;
const mhp=()=>60+G.P.lv*6+G.P.hpb+tal('b2')*10+chm('hp')+G.P.arm*8,men=()=>100+G.P.lv*4+G.P.enb,mmp=()=>40+G.P.lv*3+G.P.mpb+tal('s1')*10;
const luck=()=>tal('s5')*.7+chm('luck')+buff('luck')+(lvl('plaza')>0?.5:0)+(G.W.F.wish==='luck'?1:0);
const DIFF=[{n:'Easy',hp:.72,d:.5,t:'Gentle foes, and fainting costs nothing.'},{n:'Normal',hp:1,d:1,t:'A fair fight.'},{n:'Hard',hp:1.4,d:1.55,t:'Foes hit hard and take a beating.'}];
const chapter=()=>MAIN[Math.min(val('m')||0,MAIN.length-1)]?.ch||1;
function projOpen(id){const p=PROJ[id];if(!p||lvl(id)>=p.L.length)return false;const w=p.when;if(!w)return true;if(/^ch\d/.test(w))return chapter()>=+w[2]||has('end');if(w==='side')return has('side');return has('open.'+w)}
const townRank=()=>{let n=0;for(const k in PROJ)if(PROJ[k].w==='town')n+=lvl(k);return n<2?0:n<5?1:n<8?2:n<12?3:n<16?4:5};

/* ---------- shared changes ---------- everything that alters the world goes through op(), so co-op stays in step */
const OPS={
  so(a,i,d){const s=G.W.soil[a]||(G.W.soil[a]={});if(d)s[i]=d;else delete s[i];redrawSoil()},
  pu(a,i,d){const s=G.W.put[a]||(G.W.put[a]={});if(d)s[i]=d;else delete s[i];if(AR[a]){const A=AR[a],x=i%A.w,y=i/A.w|0;const o=A.objs.find(o=>o.put&&o.x===x&&o.y===y);if(o&&d&&o.id===d.k)o.p=d;else{if(o)lift(A,o);if(d){const q={k:'put',id:d.k,p:d,x,y,put:1};A.objs.push(q);plant(A,q)}}}},
  go(a,i,day){(G.W.gone[a]||(G.W.gone[a]={}))[i]=day;const A=AR[a];if(!A)return;const x=i%A.w,y=i/A.w|0,o=A.objs.find(o=>o.x===x&&o.y===y&&!o.put&&(NODEHP[o.k]||o.k==='forage'||o.k==='dig'));if(o){lift(A,o);if(A===G.area&&o.k!=='forage')debris(o)}},
  f(k,v,q){if(G.W.F[k]===v)return;if(v===null)delete G.W.F[k];else G.W.F[k]=v;if(!q)onFlag(k,v)},
  pj(id,g,c,up){const p=G.W.pr[id]||(G.W.pr[id]={l:0,g:0,c:{}});p.c=p.c||{};p.g=(p.g||0)+g;for(const k in c)p.c[k]=(p.c[k]||0)+c[k];if(up&&p.l<up){p.l=up;p.g=0;p.c={};built(id)}},
  st(id,n){const s=G.W.st;s[id]=(s[id]||0)+n;if(s[id]<=0)delete s[id]},
  an(i,d){if(d)G.W.an[i]=d;else G.W.an.splice(i,1)},
  pz(a,r,s){const A=AR[a];if(A)A.pz[r]=s}};
function op(n,...a){OPS[n](...a);Net.op(n,...a)}
const flag=(k,v=1)=>{if(G.W.F[k]!==v)op('f',k,v)};
let soilV=0;const redrawSoil=()=>soilV++;

/* ---------- things you carry ---------- */
const canBar=t=>t&&(t.t==='seed'||t.t==='place'||t.eat||t.t==='use');
function give(id,n=1,quiet){const P=G.P,t=it(id);if(!t){console.warn('no item',id);return}P.inv[id]=(P.inv[id]||0)+n;P.got=(P.got||0)+n;if(!P.log[id]&&t.t!=='seed'&&t.t!=='place'){P.log[id]=1;if(!quiet&&P.lv+P.xp>1)UI.toast('New: '+t.n,t.d,id)}
  if((t.t==='seed'||t.t==='use'||t.t==='food'||t.t==='place'&&!t.id.startsWith('tp_'))&&!P.bar.includes(id)&&P.bar.length<8)P.bar.push(id);if(!quiet)G.loot(id,n);hudSync()}
function take(id,n=1){const P=G.P;if((P.inv[id]||0)<n)return false;P.inv[id]-=n;if(P.inv[id]<=0){delete P.inv[id];const i=P.bar.indexOf(id);if(i>=0){P.bar.splice(i,1);if(P.sel>i+1)P.sel--;P.sel=clamp(P.sel,0,P.bar.length)}}hudSync();return true}
/* how many of a thing there are, counting shared storage; '*fish' means any fish */
const allOf=id=>id==='*fish'?Object.keys(FISH).reduce((n,f)=>n+allOf(f),0):inv(id)+(G.W.st[id]||0);
const enough=need=>Object.keys(need).every(k=>allOf(k)>=need[k]);
function spend(need){for(const k in need){let n=need[k];const L=k==='*fish'?Object.keys(FISH).sort((a,b)=>IT[a].v-IT[b].v):[k];for(const id of L){const a=Math.min(n,inv(id));if(a){take(id,a);n-=a}const b=Math.min(n,G.W.st[id]||0);if(b){op('st',id,-b);n-=b}if(!n)break}}}
const price=id=>{const t=it(id);let k=1+chm('sell');if(t.t==='crop'||t.t==='good')k+=tal('g1')*.08;if(has('fx.sell'))k+=.05;return Math.max(1,Math.round(t.v*k))};
const held=()=>G.P.sel===0?'hoe':G.P.bar[G.P.sel-1]||'hoe';
function addGold(n){G.P.gold=Math.max(0,G.P.gold+Math.round(n));hudSync()}
function xp(n){const P=G.P;n=Math.ceil(n*(1+chm('xp')+(lvl('plaza')>2?.15:0)));P.xp+=n;let up=0;while(P.xp>=XPL(P.lv)&&P.lv<60){P.xp-=XPL(P.lv);P.lv++;P.tp++;up=1}if(up){G.p.hp=mhp();G.p.mp=mmp();G.p.en=Math.min(men(),G.p.en+40);Snd.play('level');UI.toast('Level '+P.lv+'!','You have a talent point to spend','star');burst(G.p.x,G.p.y-8,'#ffe07a',26);hudSync()}}
const stat=(k,n=1)=>{G.P.st[k]=(G.P.st[k]||0)+n};

/* ---------- little visual things ---------- */
const part=(x,y,o)=>{if(G.fx.length<340)G.fx.push({k:'p',x,y,vx:0,vy:0,t:0,l:.5,c:'#fff',z:2,...o})};
function burst(x,y,c,n=10,s=70){for(let i=0;i<n;i++){const a=rand(TAU),v=rand(.3,1)*s;part(x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,l:rand(.3,.7),c,z:rand(1,3.6)|0,g:90})}}
const ring=(x,y,r,c)=>G.fx.push({k:'ring',x,y,r,c,t:0,l:.4});
const text=(x,y,s,c='#fff')=>G.fx.push({k:'txt',x,y,s:String(s),c,t:0,l:.9});
G.loots=[];G.loot=(id,n)=>{const q=G.loots.find(l=>l.id===id&&l.t<1.2);if(q){q.n+=n;q.t=Math.min(q.t,.3)}else G.loots.push({id,n,t:0})};
const NCOL={tree:'#6ab04a',rock:'#a4a0ae',ore:'#c8c0d0',stump:'#c08468',weed:'#7ac05a',tuft:'#8ad06a',pot:'#e09a68',crack:'#8a8494',dig:'#a8703c'};
function debris(o){const x=o.x*TS+8,y=o.y*TS+8;burst(x,y-(o.k==='tree'?14:2),NCOL[o.k]||'#fff',o.k==='tree'?24:10,o.k==='tree'?80:55)}

/* ---------- moving between places ---------- */
function warp(id,tx,ty,quick){const go=()=>{const old=G.area;let a;if(/^m_/.test(id)&&AR[id])delete AR[id];a=area(id);if(old!==a){if(old&&/^(d_|b_)/.test(old.id))old.pz={};refresh(a)}G.area=a;let x,y;if(tx===undefined){[x,y]=nearFree(a,...a.start)}else[x,y]=nearFree(a,tx,ty);const p=G.p;p.x=x;p.y=y;p.kx=p.ky=p.dash=0;p.last=null;G.foes=[];G.shots=[];G.tel=[];G.help=[];G.fx=[];G.camx=x;G.camy=y;G.snap=1;chunk.budget=14;G.exitLock=1;G.pet.x=x-10;G.pet.y=y;
      if(!a.boss)G.safe=/^m_/.test(id)?['town',54,10]:[id,x/TS|0,y/TS|0];if(!a.out&&!/^(town|farm)/.test(id))G.ride=0;spawnFoes(a);placeNpcs(true);wasIn(a,old);Snd.music(trackFor(a))};
  if(quick)go();else{G.fade=1;G.fadeGo=go}}
const trackFor=a=>a.boss?8:festival()&&a.id==='town'?0:a.mus??2;
function wasIn(a,old){if(G.demo)return;if(a.bio&&!has('seen.'+a.id)){flag('seen.'+a.id);UI.banner(a.n,BIO[a.bio].s)}else if(old!==a&&(a.dun||a.mine||a.boss&&BOSSN[a.boss]))UI.banner(a.boss?BOSSN[a.boss]:a.n,a.mine?(a.mine%5===0?'The lift stops here':''):'');else if(old!==a&&a.n)UI.toast(a.n,'');if(a.mine&&(val('mine')||0)<a.mine)flag('mine',a.mine);stat('mv')}
/* gates between places */
const GATE={cloak:[()=>G.P.inv.cloak||has('gate.cloak'),'The mountain wind cuts straight through you. You need a Winter Cloak.'],veil:[()=>G.P.inv.veil||has('gate.veil'),'The sand is hot enough to bake bread. You need a Sun Veil.'],boots:[()=>G.P.inv.boots||has('gate.boots'),'The ground ahead glows. You need Cinderwalk Boots.']};
function exits(){const a=G.area,p=G.p,x=p.x/TS,y=p.y/TS;let on=null;for(const e of a.exits)if(x>=e.x-.4&&x<=e.x+e.w+.4&&y>=e.y-.4&&y<=e.y+e.h+.4){on=e;break}
  if(!on){G.exitLock=0;return}if(G.exitLock||G.fade)return;if(on.need&&!GATE[on.need][0]()){G.exitLock=1;UI.toast('Not yet',GATE[on.need][1],on.need);p.x-=Math.sign((on.x+on.w/2)-a.w/2)*(on.w<2?12:0);p.y-=Math.sign((on.y+on.h/2)-a.h/2)*(on.h<2?12:0);return}G.exitLock=1;warp(on.to,on.tx,on.ty)}

/* ---------- starting and stopping ---------- */
function startGame(s,slot,demo){Save.cur=slot;G.demo=!!demo;const P=G.P={...newP(),...s.P};P.tool={...newP().tool,...P.tool};G.W={...newW(),...s.W};for(const k in newW().put)G.W.put[k]=G.W.put[k]||{};G.play=s.play||0;for(const k in AR)delete AR[k];G.on=true;G.area=null;G.slain={};G.buffs=[];G.dead=0;G.ride=0;G.fade=0;G.fadeGo=null;G.npcs=[];G.loots=[];G.siege=null;G.simon=null;G.sleeping=0;TM.length=0;
  G.p={x:0,y:0,f:0,a:Math.PI/2,hp:Math.min(P.hp??1e9,mhp()),en:Math.min(P.en??1e9,men()),mp:Math.min(P.mp??1e9,mmp()),kx:0,ky:0,inv:1,sw:0,swL:1,cd:0,ccd:0,tool:0,dash:0,dcd:0,walk:0,bed:0};G.pet={x:0,y:0,f:0,s:0};
  const q=s.pos||['farm',11,13];try{warp(q[0],q[1],q[2],true)}catch(e){console.warn(e);warp('farm',11,13,true)}hudSync(true)}
const hostSide=()=>!Net.visiting();

/* ---------- a new day ---------- the host's device works it out; visitors receive the result */
function nextDay(){const W=G.W,old=season(),rn=RNG(W.day*331+91);W.day++;W.min=360;const s=season(),q=rn(),fest=sday()===10;const rained=W.wx==='rain'||W.wx==='storm';
  for(const a of['farm','green']){const S=W.soil[a]||{};for(const k in S){const c=S[k];if(c.c){const C=CROP[c.c];if(c.w||a==='farm'&&rained){c.d=(c.d||0)+1;if(Math.random()<(W.F.q3||0)*.07)c.d++;c.d=Math.min(c.d,C.d)}if(a==='farm'&&!C.s.includes(String(s))){S[k]={w:0,x:1}}else c.w=0}else{if(Math.random()<.3||c.x)delete S[k];else c.w=0}}}
  if(old!==s)for(const k in W.soil.farm)if(W.soil.farm[k].x)delete W.soil.farm[k];
  const base=[['sun','sun','sun','rain','sun','rain','sun'],['sun','sun','sun','sun','storm','sun','rain'],['sun','rain','sun','fog','rain','sun','fog'],['snow','sun','snow','snow','sun','snow','sun']][s];W.wx=fest||W.day<3?'sun':W.day===3?'rain':base[Math.floor(q*7)];
  for(const a in W.gone){for(const i in W.gone[a])if(W.gone[a][i]<=W.day)delete W.gone[a][i];if(!Object.keys(W.gone[a]).length)delete W.gone[a]}
  /* sprinklers and helpers */
  for(const a of['farm','green']){const S=W.soil[a]||{},w=a==='farm'?58:20,pu=W.put[a]||{};if(a==='farm'&&(W.wx==='rain'||W.wx==='storm'))for(const k in S)S[k].w=1;for(const i in pu){const o=pu[i],x=i%w,y=i/w|0,R=PLACE[o.k]?.spr;const each=(r,plus,fn)=>{for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++){if(plus&&Math.abs(j)+Math.abs(k)>1)continue;const c=S[(y+j)*w+x+k];if(c)fn(c,(y+j)*w+x+k)}};if(R)each(R===1?1:R===2?1:2,R===1,c=>c.w=1);
      if(o.k==='golem')each(2,0,(c,k)=>{const C=CROP[c.c];if(C&&c.d>=C.d){W.st[c.c]=(W.st[c.c]||0)+1;if(C.r){c.d=C.d-C.r}else S[k]={w:1}}});if(o.k==='dryad')each(2,0,c=>{if(c.c&&rn()<.22)c.d=Math.min(CROP[c.c].d,c.d+1)});
      if(PLACE[o.k]?.tree){o.d=(o.d||0)+1;if(o.d>=13&&(o.d-10)%3===0)o.r=Math.min(3,(o.r||0)+1)}}}
  for(const n of W.an){n.d=(n.d||0)+1;if(n.pet===W.day-1)n.h=Math.min(100,(n.h||0)+8);else n.h=Math.max(0,(n.h||0)-2);if(n.d%ANIM[n.k].e===0)n.r=1}
  if(W.F.wish2==='rain'&&!fest){W.wx='rain';for(const k in W.soil.farm)W.soil.farm[k].w=1}delete W.F.wish;if(W.F.wish2){W.F.wish=W.F.wish2;delete W.F.wish2}W.dead={}}
function morning(sum){/* what each player wakes up to */const P=G.P,p=G.p,W=G.W;let gold=0,n=0;const best=[];for(const id in P.ship){const v=price(id)*P.ship[id];gold+=v;n+=P.ship[id];best.push([id,P.ship[id],v])}P.ship={};if(gold){addGold(gold);stat('earned',gold)}
  const k=sum==='late'?.5:1;p.hp=mhp();p.en=men()*k*(lvl('house')>2?1.25:1);p.mp=mmp();p.bed=0;G.buffs=[];P.f.not=0;P.f.supper=0;G.slain={};for(const id in AR)delete AR[id];if(W.F.wish==='hearty')p.en*=1.2;
  warp('home',4,6,true);p.f=0;questTick();Save.now(true);Snd.play('level');
  const d=['Day '+(sday())+' of '+SEASON[season()],best,gold,sum];UI.day(d)}
function sleep(){G.p.bed=1;if(Net.on&&Net.peers.size){UI.show('bed');return}goSleep()}
function goSleep(why){if(!hostSide()||G.sleeping)return;G.sleeping=1;UI.hide();G.fade=1;G.fadeGo=()=>{G.sleeping=0;const late=why==='late';if(late&&G.P.diff>0){addGold(-Math.min(300,G.P.gold*.05))}G.W.F.q3=tal('g3');nextDay();Net.world(late?'late':'');morning(late?'late':'')}}

/* ---------- using things ---------- */
const FV=[[0,1],[0,-1],[1,0],[-1,0]];
function front(d=13){const v=FV[G.p.f];return[Math.floor((G.p.x+v[0]*d)/TS),Math.floor((G.p.y+2+v[1]*d)/TS)]}
const tilled=(a,i)=>G.W.soil[a.id]?.[i];
const canTill=(a,x,y)=>{if(x<1||y<1||x>=a.w-1||y>=a.h-1)return false;const i=y*a.w+x,t=a.t[i];return(a.id==='farm'&&(t===GR||t===GR2)||t===SOILB)&&!a.sol[i]&&!a.at.has(i)};
const TOOLSH=[[1,1],[1,3],[1,5],[3,3],[3,5],[5,5],[5,7]];
function spread(tool){const[x,y]=front(),v=FV[G.p.f],[w,l]=TOOLSH[Math.min(6,(G.P.tool[tool]||0)+tal('g2'))],o=[];for(let j=0;j<l;j++)for(let i=0;i<w;i++){const s=i-(w>>1);o.push([x+v[0]*j+(v[0]?0:s),y+v[1]*j+(v[1]?0:s)])}return o}
function tired(n){const c=n*(1-chm('tool'));if(G.p.en<c){UI.toast('You are worn out','Eat something, or go to bed','s_turnip');Snd.play('no');return true}G.p.en-=c;hudSync();return false}
const swing=(k,t=.32)=>{G.p.tool=t;G.p.tk=k;G.p.cd=Math.max(G.p.cd,t)};
const NODE={tree:['axe','Chop'],stump:['axe','Chop'],rock:['pick','Break'],ore:['pick','Mine'],crack:['pick','Break'],weed:['','Clear'],tuft:['','Cut'],pot:['','Smash']};
const NEED={stump:[1,'You need a copper axe or better to split heartwood.'],ironore:[1,'You need a copper pickaxe or better for iron.'],goldore:[2,'You need an iron pickaxe or better for gold.'],starore:[3,'You need a gold pickaxe or better for starsteel.'],gem:[1,'You need a copper pickaxe or better for gems.'],crack:[2,'It is cracked, but thick. An iron pickaxe or a Pop Bomb would do it.']};
function hitNode(o,free,pow){const a=G.area,P=G.P,[tl]=NODE[o.k]||[''],key=o.k==='ore'?o.o:o.k,nd=NEED[key];if(nd&&P.tool[tl]<nd[0]&&!free){UI.hint(nd[1]);Snd.play('no');swing(tl);return}
  if(tl&&!free){if(tired(2))return;swing(tl)}Snd.play(tl==='axe'?'chop':tl==='pick'?'mine':'grass');o.hp-=free?pow||9:tl?1+P.tool[tl]*.9:9;o.sh=G.t+.2;const x=o.x*TS+8,y=o.y*TS+4;burst(x,y,NCOL[o.k],4,40);if(o.hp>0)return;
  const i=o.y*a.w+o.x,D=G.W.day,mine=!!a.mine;const back=o.own?9999:{tree:6,rock:3,ore:4,stump:8,weed:3,tuft:2,pot:1,crack:9999}[o.k];if(o.k==='crack'){flag(o.f);op('go',a.id,i,9999);Snd.play('boom')}else op('go',a.id,i,mine?D+1:o.own?9999:D+back);
  const R=(id,n)=>n>0&&give(id,n),L=luck();stat(o.k);
  if(o.k==='tree'){Snd.play('push');R('wood',(Math.random()*4|0)+5+P.tool.axe);if(Math.random()<.18)R('acorn',1);xp(3)}else if(o.k==='stump'){R('hard',2+(Math.random()*2|0)+(P.tool.axe>2?1:0));xp(8)}
  else if(o.k==='rock'){R('stone',(Math.random()*3|0)+2+(P.tool.pick>1?1:0));if(Math.random()<.14+(mine?.08:0))R('coal',1);if(Math.random()<.012+L*.006)R(pick(['topaz','ameth']),1);xp(2)}
  else if(o.k==='ore'){if(o.o==='gem'){R(pick(['topaz','ameth','sapph','emer','ruby',(a.mine||0)>25||Math.random()<.3?'diamond':'ameth',Math.random()<.04+L*.01?'prism':'topaz']),1);xp(14)}else{R(o.o,1+(Math.random()*3|0)+chm('ore')+(Math.random()<L*.15?1:0));xp({copperore:4,ironore:7,goldore:11,starore:18}[o.o])}if(Math.random()<.1)R('coal',1)}
  else if(o.k==='weed'){R('fiber',1+(Math.random()*2|0));if(Math.random()<.04)R('s_'+pick(Object.keys(CROP).filter(c=>CROP[c].s.includes(String(season()))&&!CROP[c].x)),1)}else if(o.k==='tuft'){if(Math.random()<.4)R('fiber',1)}
  else if(o.k==='pot'){if(o.sw){flag(roomOf(o).f);Snd.play('lit')}else if(Math.random()<.35){addGold(5+(a.lv||1)*4);text(x,y-8,'+'+(5+(a.lv||1)*4)+'g','#ffd76b')}else if(Math.random()<.2)R(pick(['coal','gel','bomb']),1)}
  if(mine&&(o.k==='rock'||o.k==='ore')&&Math.random()<.05&&!a.objs.some(q=>q.k==='down2')){const q={k:'down',x:o.x,y:o.y,k2:1};a.objs.push(q);plant(a,q);UI.hint('A way down!')}}
const roomOf=o=>G.area.rooms[o.rm];
/* what the Use button would do right now: [label, action, also-when-held] */
function actT(){const a=G.area,p=G.p,P=G.P;if(!a||G.dead||G.fade)return null;const v=FV[p.f],fx=p.x+v[0]*11,fy=p.y+v[1]*11;
  let b=null,bd=26;for(const n of G.npcs){if(n.a!==a.id||n.hid)continue;const d=hyp(n.x-fx,n.y-fy);if(d<bd){bd=d;b=n}}if(b)return['Talk to '+(NPC[b.id]?.n.replace(/^(Mayor|Professor|Old) /,'')||'them'),()=>talkTo(b),0,b];
  if(a.id==='farm'){bd=20;for(const n of herd()){const d=hyp(n.x-fx,n.y-fy);if(d<bd){bd=d;b=n}}if(b){const n=G.W.an[b.i];if(n)return[n.r?'Collect from '+n.n:'Pet '+n.n,()=>petAnimal(b.i),0,b]}}
  const h=held(),ht=it(h),[tx,ty]=front(),ux=p.x/TS|0,uy=(p.y+2)/TS|0,I=(x,y)=>y*a.w+x;
  let o=null;for(const[x,y]of[[tx,ty],[ux,uy],[tx+(v[1]?(p.x%TS<8?-1:1):0),ty+(v[0]?((p.y+2)%TS<8?-1:1):0)]]){if(x<0||y<0||x>=a.w||y>=a.h)continue;const q=a.at.get(I(x,y));if(q&&!(q.k==='put'&&PLACE[q.id]?.flat&&h!=='hoe')){const r=useObj(q);if(r){o=r;break}}}if(o)return o;
  const i=I(tx,ty),s=tilled(a,i);
  if(s){const C=CROP[s.c];if(C&&s.d>=C.d)return['Harvest '+C.n,()=>harvest(tx,ty),1];if(!s.c&&ht?.crop)return['Plant '+CROP[ht.crop].n,()=>sow(tx,ty,ht),1];if(!s.w)return['Water',()=>water(),1]}
  if(ht?.crop&&canTill(a,tx,ty))return['Till soil',()=>till(),1];
  if(h==='hoe'&&canTill(a,tx,ty)&&!s)return['Till soil',()=>till(),1];
  if(ht?.t==='place'){const e=canPut(a,ht,tx,ty);if(e===true)return['Put down '+ht.n,()=>putDown(a,ht,tx,ty),PLACE[ht.id].flat||h==='fence'];}
  for(const d of[13,26]){const[x,y]=front(d),t=tileOf(a,x,y);if((t===WATER||t===LAVA)&&!(a.dun||a.boss))return['Fish',()=>UI.fish(a.water),0]}
  if(ht?.eat)return[(ht.t==='food'&&!ht.eat[1]?'Drink ':'Eat ')+ht.n,()=>eat(h),0];if(h==='bomb')return['Throw bomb',()=>throwBomb(),0];return null}
function useObj(o){const a=G.area,W=G.W,P=G.P,h=held();
  if(NODE[o.k])return[NODE[o.k][1],()=>hitNode(o),1];
  switch(o.k){case'forage':return['Pick '+it(o.o).n,()=>{op('go',a.id,o.i,W.day+1);let n=1;if(Math.random()<tal('g5')*.2)n=2;give(o.o,n);stat('forage');xp(4+a.lv*2);Snd.play('grass')},1];
  case'dig':return['Dig',()=>{if(tired(2))return;swing('hoe');Snd.play('till');op('go',a.id,o.i,W.day+1);const A=ARTI[a.id]||[],m=A.filter(x=>!P.log[x]);if(m.length&&Math.random()<.3+luck()*.05)give(m[0]);else if(Math.random()<.12)give(pick(A.length?A:['clay']));else give(pick(['clay','clay','stone','coal',FORAGE[a.id]?.[0]||'clay']),1+(Math.random()*3|0));xp(6)},0];
  case'chest':{if(has(o.f))return null;if(o.need&&!has(o.need))return['Locked',()=>UI.hint('Clear the room to open this chest.'),0];return['Open chest',()=>openChest(o),0]}
  case'bld':return bldUse(o);case'bin':return['Sell things',()=>UI.show('bin'),0];case'mail':return[P.f.mail?'Mailbox':'Mailbox',()=>readMail(),0];case'grave':return['Nana\'s stone',()=>UI.dlg([['','"Here rests Odelia Wick, keeper of the light. She left it on for you."'],['',has('end')?'Someone has left a small lantern here. It is lit.':'The grass here is always a little warm.']]),0];
  case'way':return has(o.f)?['Travel',()=>UI.show('map',1),0]:['Light the waystone',()=>{flag(o.f);Snd.play('lit');burst(o.cx,o.cy-20,'#ffe07a',30);G.p.hp=mhp();UI.toast('Waystone lit','Touch any lit waystone to travel between them','a_lamp')},0];
  case'proj':return['See the plan',()=>UI.show('proj',o.id),0];case'board':return['Read the board',()=>UI.show('board'),0];case'well':return['Make a wish',()=>wishWell(),0];
  case'temple':return['Enter '+TEMPLE[a.bio],()=>{if(a.bio==='root'&&0)return;warp(o.to)},0];case'cavein':return['Go inside',()=>{if(o.to==='cinder'){if(!GATE.boots[0]())return UI.toast('Not yet',GATE.boots[1],'boots');return warp('cinder',4,54)}if(o.to==='gloom'&&!has('open.gloom'))return UI.dlg([['','The way down is choked with sleeping mushrooms. They breathe in. They breathe out. Nothing will move them yet.']]);warp('gloom',42,60)},0];
  case'minein':return['Enter the mine',()=>(val('mine')||0)>=5?UI.show('lift'):warp('m_1'),0];case'up':return['Climb out',()=>(a.mine>5?UI.show('lift'):warp('town',54,10)),0];
  case'down':return['Climb down',()=>{const n=a.mine+1;if([20,40,60].includes(n)&&!has('b.m'+n))warp('b_m'+n);else warp('m_'+n)},0];
  case'stairs':return['Leave',()=>leave(o),0];case'out':return['Go outside',()=>warp(o.to,o.tx,o.ty),0];case'bed':return hour()>=18||hour()<5||p2()?['Go to bed',()=>UI.ask('Go to sleep? The day will end and the game will save.','Sleep','Not yet',sleep),0]:['Nap in bed',()=>UI.ask('It is still light out. Sleep until tomorrow anyway?','Sleep','Not yet',sleep),0];
  case'stove':return['Cook',()=>o.on?UI.show('cook'):UI.hint('A kitchen would fit here. Make your farmhouse bigger first.'),0];case'sign':return['Read',()=>UI.dlg([['',o.txt]]),0];
  case'tree0':return treeUse();case'fire':return['Sit by the fire',()=>UI.dlg([['','You warm your hands. Somewhere across the water, an owl asks a question and answers it.']]),0];case'stall':return['Festival stall',()=>o.fest===1?UI.show('fest'):contest(),0];
  case'gate':{if(o.need==='key')return W.st['key_'+a.dun]||has(`c.${a.dun}.k`)?['Unlock',()=>{flag(o.f);Snd.play('door')},0]:['Locked',()=>UI.hint('It needs a key. Look in the side rooms.'),0];return['Sealed',()=>UI.hint('Something in this room is holding it shut.'),0]}
  case'bdoor':return has(`c.${a.dun}.bk`)?['Open the great door',()=>{Snd.play('door');warp(o.to)},0]:['Sealed',()=>UI.hint('Two empty sockets, shaped like a guardian\'s key.'),0];
  case'heal':return P.f['h'+a.id]===W.day?null:['Drink',()=>{P.f['h'+a.id]=W.day;G.p.hp=mhp();G.p.mp=mmp();G.p.en=Math.min(men(),G.p.en+60);Snd.play('heart');burst(o.cx,o.cy-14,'#7af0c0',24);UI.toast('You feel brand new','The spring refills tomorrow','')},0];
  case'torch':case'chime':case'lyre':case'statue':return puzzleUse(o);case'qo':return[o.q.l,()=>questObj(o),0];
  case'put':return putUse(o)}return null}
const p2=()=>false;
function leave(o){const a=G.area;if(o.to==='mine')return warp('town',54,10);if(a.boss){const t=AR['d_'+a.boss]||area('d_'+a.boss),m=t.rooms.find(m=>m.kind==='door');return warp('d_'+a.boss,m.X+9,m.Y+8)}const t=area(o.to).base.find(q=>q.k==='temple');warp(o.to,t.x+1,t.y+2)}
function bldUse(o){const n={house:['Go inside',()=>warp('home')],green:['Go inside',()=>warp('green')],coop:['Coop',()=>UI.show('herd','coop')],barn:['Barn',()=>UI.show('herd','barn')],stable:['Stable',()=>UI.dlg([['','Your gladestag tosses its head. '+(I.dev==='pad'?'Press the right stick or D-pad right':'Press '+UI.keyFor('ride'))+' outdoors to ride.']])],store:['Shop',()=>UI.show('shop','store')],forge:['Forge',()=>UI.show('forge')],inn:['Inn',()=>UI.show('shop','inn')],ranch:['Buy animals',()=>UI.show('shop','ranch')],archive:['Archive',()=>UI.show('museum')],townhall:['Town plans',()=>UI.show('plans')],hall:['Hall',()=>UI.show('shop',val('side')==='grove'?'grove':'guild')],obser:['Wish on a star',()=>starWish()],tock:['Knock',()=>UI.dlg([['','Something inside goes "ping", then "oh no".']])],fern:['Knock',()=>UI.dlg([['','The door is a living hedge. It rustles, politely.']])],guard:['Knock',()=>UI.dlg([['','A sign: "TRAINING. If you hear shouting, that is normal."']])]}[o.id];return n?[n[0],n[1],0]:['Knock',()=>UI.dlg([['',o.id==='cot1'?'Warm bread smells and muffled laughing. Not your party, but a nice one.':'"No thank you!" says a voice, before you ask anything.']]),0]}
const T_=n=>Math.max(0,n);
/* temple puzzles */
function puzzleUse(o){const a=G.area,m=roomOf(o);if(has(m.f))return null;const s=a.pz[m.i];const win=()=>{flag(m.f);xp(20*a.lv);Snd.play('lit')};
  if(o.k==='torch'){const L=s||[];if(L.includes(o.n))return null;return['Light it',()=>{const n=[...L,o.n],all=a.objs.filter(q=>q.k==='torch'&&q.rm===o.rm).length;if(o.n===L.length+1){op('pz',a.id,m.i,n);Snd.play('step',n.length*2);if(n.length===all)win()}else{op('pz',a.id,m.i,[]);Snd.play('fail');UI.hint('They all go out. Fewest stones first.')}},0]}
  if(o.k==='statue')return['Turn it',()=>{const n=(s||m.init).slice();n[o.n]=(n[o.n]+1)%4;op('pz',a.id,m.i,n);Snd.play('push');if(n.every(v=>v===m.goal))win()},0];
  if(o.k==='lyre')return['Listen',()=>{G.simon={m,i:0,t:.4,n:0};op('pz',a.id,m.i,[])},0];
  if(o.k==='chime')return['Ring it',()=>{if(G.simon)return;const n=[...(s||[]),o.n];o.sh=G.t+.35;Snd.play('step',o.n*4+4);if(m.seq[n.length-1]!==o.n){op('pz',a.id,m.i,[]);Snd.play('fail');UI.hint('Not quite. Listen to the lyre again.')}else{op('pz',a.id,m.i,n);if(n.length===m.seq.length)win()}},0]}
function plates(){const a=G.area,p=G.p,m=G.room;if(!m||m.pz!=='plate'||has(m.f))return;const i=(p.y/TS|0)*a.w+(p.x/TS|0),o=a.at.get(i);const k=o&&o.k==='plate'?o.n:-1;if(k!==G.onPlate){G.onPlate=k;if(k>=0){const s=(a.pz[m.i]||m.init).slice();for(const j of plateHit(k))s[j]^=1;op('pz',a.id,m.i,s);Snd.play('turn');if(s.every(v=>v)){flag(m.f);xp(20*a.lv);Snd.play('lit')}}}}
const LOOTT=[null,()=>[pick(['coal','clay','fiber']),4,pick(['copperore','ironore','bomb']),4],()=>[pick(['iron','gold','topaz','ameth']),2,pick(['tonic','mtonic','bomb']),2],()=>[pick(['gold','ruby','sapph','emer','starsteel']),2,pick(['tonic','mtonic']),3]];
function openChest(o){flag(o.f);Snd.play('chest');burst(o.cx,o.cy-6,'#ffe07a',20);const a=G.area,lv=a.lv||1;if(o.give==='key'){UI.got('Temple key','It fits the locked gate in this temple.','a_gear');xp(20*lv);return}if(o.give==='bkey'){UI.got('Guardian\'s key','The great door at the end will open for this.','c_ember');xp(30*lv);return}
  const L=(LOOTT[o.tier]||LOOTT[1])(),g=Math.round((40+lv*45)*o.tier*rand(.8,1.3));addGold(g);give(L[0],L[1],1);give(L[2],L[3],1);let t=[`${g} gold`,`${L[1]} ${it(L[0]).n}`,`${L[3]} ${it(L[2]).n}`],pic=L[0];xp(12*lv*o.tier);
  if(o.art){give(o.art,1,1);t.unshift(it(o.art).n);pic=o.art}
  /* secret chests and deep chests hold charms you don't have yet */const own=new Set(G.P.chs),C=['c_boot','c_fang','c_shell','c_star','c_clover','c_moon','c_miner','c_hook','c_thief','c_root','c_ember','c_frost'].filter(c=>!own.has(c));if(o.tier>1&&C.length&&(/\.s\d$/.test(o.f)||Math.random()<.35)){const c=pick(C);giveCharm(c,1);t.unshift(it(c).n);pic=c}
  UI.got('Treasure!',t.join(', ')+'.',pic)}
function giveCharm(c,q){const P=G.P;if(P.chs.includes(c)){addGold(400);return}P.chs.push(c);P.log[c]=1;if(P.ch.length<2)P.ch.push(c);if(!q)UI.got(it(c).n,it(c).d+' Wear it from the Gear page.',c)}

/* ---------- farming ---------- */
function till(){if(tired(2))return;swing('hoe');Snd.play('till');const a=G.area;for(const[x,y]of spread('hoe'))if(canTill(a,x,y)&&!tilled(a,y*a.w+x)){op('so',a.id,y*a.w+x,{w:a.id==='farm'&&/rain|storm/.test(G.W.wx)?1:0});burst(x*TS+8,y*TS+8,'#8a5a3a',4,30);if(Math.random()<.03)give('clay')}stat('till')}
function water(){if(tired(1.5))return;swing('can');Snd.play('water');const a=G.area;for(const[x,y]of spread('can')){const s=tilled(a,y*a.w+x);if(s&&!s.w){op('so',a.id,y*a.w+x,{...s,w:1});stat('water');for(let i=0;i<4;i++)part(x*TS+rand(2,14),y*TS+rand(0,8),{vy:30,l:.3,c:'#8ad8ff',z:2})}}}
function sow(x,y,t){const a=G.area,C=CROP[t.crop];if(a.id==='farm'&&!C.s.includes(String(season()))){UI.hint(`${C.n} only grows in ${[...C.s].map(q=>SEASON[q]).join(' and ')}.`);Snd.play('no');return}const s=tilled(a,y*a.w+x);if(!take(t.id))return;op('so',a.id,y*a.w+x,{...s,c:t.crop,d:0});Snd.play('plant');stat('plant');G.p.cd=.12}
function harvest(x,y){const a=G.area,i=y*a.w+x,s=tilled(a,i),C=CROP[s.c];let n=1;if(tal('g6')&&Math.random()<.125)n=3;else if(Math.random()<.05+luck()*.03)n=2;give(s.c,n);op('so',a.id,i,C.r?{...s,d:C.d-C.r}:{w:s.w});Snd.play('grass');xp(4+C.v/9);stat('harvest',n);stat('h_'+s.c,n);G.p.cd=.12;burst(x*TS+8,y*TS+4,IT[s.c].i[1],8,45)}
/* ---------- putting things down ---------- */
function canPut(a,t,x,y){const q=PLACE[t.id];if(!q)return false;const f=a.id==='farm'||a.id==='green',h=a.id==='home';if(q.in==='f'&&!f||q.in==='h'&&!h||q.in==='b'&&!f&&!h)return false;const i=y*a.w+x;if(x<1||y<1||x>=a.w-1||y>=a.h-1||a.sol[i]||a.at.has(i)||tilled(a,i)||SOLT[a.t[i]])return false;if(q.tree&&a.id!=='farm')return false;if((G.p.x/TS|0)===x&&((G.p.y+2)/TS|0)===y&&q.sol)return false;return true}
function putDown(a,t,x,y){if(!take(t.id))return;op('pu',a.id,y*a.w+x,{k:t.id,...(PLACE[t.id].tree?{d:0}:t.id==='hive'?{t:T24()}:{})});Snd.play('build');G.p.cd=.2;stat('put')}
function mstate(p){if(p.k==='hive')return season()===3?0:T24()-(p.t||0)>=72?2:1;return p.o?(T24()>=p.r?2:1):0}
function putUse(o){const a=G.area,p=o.p,q=PLACE[o.id],h=held(),i=o.y*a.w+o.x;const up=['Pick up '+it(o.id).n,()=>{op('pu',a.id,i,null);give(o.id);Snd.play('push')},0];
  if(q.tree){if(p.r>0)return['Pick fruit',()=>{const n=p.r;op('pu',a.id,i,{...p,r:0});give(q.tree,n);xp(20*n);Snd.play('grass')},0];return h==='hoe'&&(p.d||0)<10?up:null}
  if(o.id==='chest')return['Open storage',()=>UI.show('store',i),0];
  if(q.mach){const s=mstate(p);if(o.id==='hive'){if(s===2)return['Take honey',()=>{op('pu',a.id,i,{...p,t:T24()});give('honey');xp(12)},0];return h==='hoe'?up:['Bees at work',()=>UI.hint(season()===3?'The bees are asleep until spring.':'Honey in about '+Math.ceil((72-(T24()-p.t))/24)+' days.'),0]}
    if(s===2)return['Take '+it(p.o).n,()=>{const{o:out,q:n}=p;op('pu',a.id,i,{k:p.k});give(out,n||1);xp(6+it(out).v/40);stat('made')},0];if(s===1)return['Working',()=>UI.hint(it(p.o).n+' in about '+hrs(p.r-T24())+'.'),0];
    const m=machine(o.id,h);if(m&&inv(h)>=m.n&&(!m.coal||allOf('coal')>=1))return['Put in '+it(h).n,()=>load(i,o.id,h),0];return h==='hoe'?['Use '+it(o.id).n,()=>UI.show('mach',[i,o.id]),0]:['Use '+it(o.id).n,()=>UI.show('mach',[i,o.id]),0]}
  return h==='hoe'?up:null}
const hrs=h=>h<1?'an hour':h<24?Math.ceil(h)+' hours':Math.round(h/24*10)/10+' days';
function load(i,k,id){const m=machine(k,id),a=G.area;if(!m||allOf(id)<m.n||m.coal&&allOf('coal')<1)return false;spend({[id]:m.n});if(m.coal)spend({coal:1});op('pu',a.id,i,{k,o:m.o,q:m.q,r:T24()+m.h});Snd.play('build');return true}
function eat(id){const t=it(id);if(!t?.eat||!take(id))return;const p=G.p;p.hp=Math.min(mhp(),p.hp+t.eat[0]);p.en=Math.min(men(),p.en+t.eat[1]);if(t.buff){const[k,v,l]=t.buff;if(k==='mana')p.mp=mmp();else{G.buffs=G.buffs.filter(b=>b.k!==k);G.buffs.push({k,v,t:l,l})}}Snd.play('eat');burst(p.x,p.y-12,t.i[1],8,40);text(p.x,p.y-22,t.eat[0]?'+'+t.eat[0]+' health':'+'+t.eat[1]+' energy','#8affa0');p.cd=.4;stat('eat');hudSync()}
function snack(){/* best quick heal in the bag */const p=G.p;let b=null,bs=-1;const miss=mhp()-p.hp;for(const id in G.P.inv){const t=it(id);if(!t?.eat||t.t==='food'&&t.v>700)continue;const h=t.eat[0];if(h<=0)continue;const s=-Math.abs(h-Math.max(20,miss))-t.v*.05;if(b===null||s>bs){bs=s;b=id}}if(b&&(miss>1||p.en<men()-10))eat(b);else UI.hint(b?'You are not hungry.':'Nothing to eat in your bag.')}

/* ---------- animals ---------- */
let herdV=[];function herd(){const L=G.W.an;if(G.area?.id!=='farm')return[];if(herdV.length!==L.length)herdV=L.map((n,i)=>{const c=ANIM[n.k].b==='coop'?[36,14]:[46,15],q=nearFree(G.area,c[0]+(i*7%9)-4,c[1]+(i*5%6));return{i,x:q[0],y:q[1],hx:c[0]*TS,hy:c[1]*TS,tx:q[0],ty:q[1],t:rand(3),f:1}});return hour()<20.5&&hour()>=6&&!/storm/.test(G.W.wx)?herdV:[]}
function petAnimal(i){const n=G.W.an[i];if(!n)return;const d={...n};if(n.pet!==G.W.day){d.pet=G.W.day;const h=herdV[i];if(h)text(h.x,h.y-16,'♥','#ff7a9a');xp(3)}if(n.r){d.r=0;let c=1;if(Math.random()<tal('g4')*.2+(n.h||0)*.003)c=2;give(ANIM[n.k].o,c);xp(8);stat('animal')}Snd.play(ANIM[n.k].b==='barn'?'moo':'cluck');op('an',i,d)}

/* ---------- fighting ---------- */
const wdm=()=>{const t=G.P.ws[G.P.w]||0;return(WDMG[t]+G.P.lv*.5)*WEAP[G.P.w].m*(1+tal('b1')*.06+chm('atk')+buff('atk')+(has('fx.atk')?.08:0))};
const mdm=()=>(8+G.P.lv*1.7+(G.P.ws[G.P.w]||0)*2.2)*(1+tal('s2')*.08+chm('mag')+buff('magic'));
function attack(){const p=G.p,W=WEAP[G.P.w];if(p.cd>0||p.dash>0||UI.open())return;const a=aim();p.a=a;p.f=dirOf(a);p.cd=W.cd;p.sw=p.swL=Math.min(.26,W.cd*.8);p.cmb=p.cmb?0:1;p.tool=0;G.ride=0;Snd.play(W.n==='Hammer'?'swing3':'swing');
  if(W.shot){shoot({k:'arrow',x:p.x,y:p.y-4,a,v:300,own:'me',l:.75,d:wdm(),kb:W.kb,t:G.P.ws.bow||0});return}
  const cut=[];for(const f of G.foes){if(f.dead)continue;const r=FOE[f.k]?.[4]||f.r||8,d=hyp(f.x-p.x,f.y-p.y);if(d<W.r+r&&(d<12||Math.abs(angDiff(a,Math.atan2(f.y-p.y,f.x-p.x)))<W.arc+r/Math.max(d,8)*.6))cut.push(f)}for(const f of cut)strike(f,wdm(),a,W.kb,W.crit);
  /* grass, pots and weeds fall to any swing */const A=G.area;for(let i=0;i<5;i++){const q=a+(i-2)*W.arc*.4,x=(p.x+Math.cos(q)*W.r*.7)/TS|0,y=(p.y+Math.sin(q)*W.r*.7)/TS|0,o=A.at.get(y*A.w+x);if(o&&(o.k==='tuft'||o.k==='pot'||o.k==='weed'&&A.id!=='farm'))hitNode(o,1)}}
function aim(){const p=G.p;if(I.ax||I.ay)return Math.atan2(I.ay,I.ax);if(I.mouse){const w=R.toWorld(I.mpx,I.mpy);return Math.atan2(w[1]-p.y+4,w[0]-p.x)}/* lean toward the nearest foe in front */let b=null,bd=G.P.w==='bow'?150:46;const fa=Math.atan2(FV[p.f][1],FV[p.f][0]);for(const f of G.foes){if(f.dead)continue;const d=hyp(f.x-p.x,f.y-p.y),q=Math.atan2(f.y-p.y,f.x-p.x);if(d<bd&&Math.abs(angDiff(fa,q))<(d<34?2.4:1)){bd=d;b=q}}return b??fa}
const dirOf=a=>{const c=Math.cos(a),s=Math.sin(a);return Math.abs(c)>Math.abs(s)?(c>0?2:3):s>0?0:1};
function strike(f,d,a,kb,cr=0,o={}){let c=.05+tal('b3')*.06+cr,crit=Math.random()<c;if(G.p.dcr>G.t&&chm('dcrit')){crit=true;G.p.dcr=0}if(o.spell)crit=false;if(crit)d*=1.8;d*=rand(.9,1.1);if(!o.spell){if(Math.random()<chm('burn'))o.burn=1;if(Math.random()<chm('chill'))o.chill=1}hitFoe(f,d,a,kb,{crit,...o});if(crit&&tal('s6'))setTimeout(()=>{if(G.foes.includes(f)){hitFoe(f,mdm()*.9,a,0,{});G.fx.push({k:'bolt',x:f.x+30,y:f.y-120,x2:f.x,y2:f.y-6,t:0,l:.2,c:'#ffe680'});Snd.play('spark')}},120)}
function hitFoe(f,d,a,kb,o={}){if(f.dead||f.st===9)return;d=Math.max(1,Math.round(d));if(f.shield>0){d=Math.ceil(d*.15)}text(f.x+rand(-5,5),f.y-(f.boss?44:16),d,o.crit?'#ffd23c':'#ffffff');f.fl=.1;Snd.play(o.crit?'weak':'hit');burst(f.x,f.y-6,FOE[f.k]?.[5]||'#fff',4,60);if(o.crit)rumble(60,.4);if(isAuth())wound(f,d,a,kb,o);else Net.op('hit',G.area.id,f.id,d,+a.toFixed(2),kb,(o.burn?1:0)|(o.chill?2:0)|(o.hold?4:0))}
function wound(f,d,a,kb,o={}){if(f.dead)return;f.hp-=d;f.ag=1;if(!f.boss){const m=f.elder?.35:1;f.kx+=Math.cos(a)*kb*m;f.ky+=Math.sin(a)*kb*m;if(kb>100&&!f.elder){if(f.st===2)f.st=0}f.stun=Math.max(f.stun||0,o.hold?1.8:o.chill?1.4:.12);if(o.hold||o.chill)f.fz=G.t+(o.hold?1.8:1.4),f.fk=o.hold?1:2}else if(o.hold||o.chill){f.slow=G.t+1.6;f.fk=2}if(o.burn){f.bn=3;f.bd=Math.max(f.bd||0,d*.16)}if(f.hp<=0)slay(f)}
function slay(f){f.dead=1;G.foes=G.foes.filter(x=>x!==f);Net.op('die',G.area.id,f.id,f.k,Math.round(f.x),Math.round(f.y),f.ci??-1,(f.elder?1:0)|(f.boss?2:0),f.lv);fallen(f)}
/* everyone in the place shares in a win */
function fallen(f){const lv=f.lv||1,F=FOE[f.k],L=luck();burst(f.x,f.y-6,F?.[5]||'#b0a0ff',f.boss?70:16,f.boss?160:80);ring(f.x,f.y,f.boss?80:26,'#fff');Snd.play(f.boss?'boom':'die');if(f.boss){bossDown(f);return}if(f.ci>=0){const k=G.area.id,c=G.area.camps[f.ci];G.slain[k]=G.slain[k]||{};G.slain[k][f.ci]=(G.slain[k][f.ci]||0)+1;if(c)clearRoom()}
  stat('kill');stat('k_'+f.k);xp(FXP[lv]*(f.elder?6:1)*rand(.9,1.1));if(tal('b4'))G.p.hp=Math.min(mhp(),G.p.hp+tal('b4')*2);if(chm('leech'))G.p.hp=Math.min(mhp(),G.p.hp+chm('leech'));if(chm('gold')||Math.random()<.3){const g=Math.round((3+lv*4)*rand(.6,1.4));addGold(g);text(f.x,f.y-20,'+'+g+'g','#ffd76b')}
  if(Math.random()<.42+L*.07||f.elder)give(F[6],f.elder?4:1);if(Math.random()<.02+L*.008)give(pick(['tonic','mtonic','bomb']));if(f.elder){const k='eld.'+G.area.id;if(!G.P.f[k]&&!G.area.dun){G.P.f[k]=1;const C=['c_thief','c_ember','c_frost','c_star','c_shell','c_fang','c_moon'],i=Object.keys(BIO).indexOf(G.area.id);if(C[i])giveCharm(C[i])}give(pick(['iron','gold','topaz','ruby']),1)}hudSync()}
function hurtP(d,x,y,o={}){const p=G.p;if(p.inv>0||p.dash>0||G.dead>0||UI.busy()||G.fade)return;const D=DIFF[G.P.diff].d,red=1-Math.min(.75,[0,.1,.18,.26,.34,.42,.5][G.P.arm]+chm('def')+buff('def'));d=Math.max(1,Math.round(d*D*red*rand(.9,1.1)));p.hp-=d;p.inv=.8;const a=Math.atan2(p.y-y,p.x-x);p.kx=Math.cos(a)*150;p.ky=Math.sin(a)*150;G.shake=Math.min(6,2+d/12);Snd.play('hurt');rumble(160,.7);UI.hurt();text(p.x,p.y-22,'-'+d,'#ff7a8a');G.ride=0;stat('hurt',d);
  if(p.hp<=0){if(tal('b6')&&!G.P.f.not){G.P.f.not=1;p.hp=mhp()*.35;p.inv=2;UI.toast('Not today!','You stay on your feet','c_heart');Snd.play('lit');ring(p.x,p.y,60,'#ffe07a')}else faint()}hudSync()}
function faint(){const p=G.p;p.hp=0;G.dead=1.6;Snd.play('down');stat('faint');const a=G.area;UI.banner('You fainted','');setTimeout(()=>{if(!G.on)return;const cost=G.P.diff===0?0:Math.min(400,Math.round(G.P.gold*.08));addGold(-cost);const back=()=>{G.dead=0;p.hp=Math.round(mhp()*.6);p.inv=2;hudSync();UI.toast('Someone carried you to safety',cost?`You dropped ${cost} gold on the way`:'Nothing was lost','c_heart')};
    const go=(...w)=>{G.fade=1;G.fadeGo=()=>{warp(...w,true);back()}};if(a.boss){if(/^m/.test(a.boss))go('town',54,10);else{const m=area('d_'+a.boss).rooms.find(m=>m.kind==='door');go('d_'+a.boss,m.X+9,m.Y+8)}}else if(a.dun)go(a.id,...a.start);else if(a.mine)go('town',54,10);else if(has('way.'+a.id)){const w=a.base.find(b=>b.k==='way');go(a.id,w.x,w.y+1)}else go('farm',11,13)},1500)}
function throwBomb(){if(!take('bomb'))return;const p=G.p,a=aim();shoot({k:'bomb',x:p.x,y:p.y-4,a,v:120,own:'me',l:.55,d:0})}
function blast(x,y,mine){Snd.play('boom');G.shake=5;ring(x,y,42,'#ffd76b');burst(x,y,'#ff9a4c',30,130);if(!mine)return;for(const f of G.foes.slice())if(hyp(f.x-x,f.y-y)<46)hitFoe(f,30+G.P.lv*3.4,Math.atan2(f.y-y,f.x-x),200,{});const A=G.area,X=x/TS|0,Y=y/TS|0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const o=A.at.get((Y+j)*A.w+X+i);if(o&&['rock','ore','crack','pot','weed','stump'].includes(o.k)&&!(o.k==='ore'&&NEED[o.o]&&G.P.tool.pick<NEED[o.o][0]))hitNode(o,1,9)}}

/* ---------- magic ---------- */
const spm=k=>{const m=G.P.sm[k];return{d:m==='take'?1.6:1,c:m==='free'?.7:1,h:m==='free'?1:0}};
function cast(){const p=G.p,P=G.P,k=P.spc,S=SPELL[k];if(!S||!P.sp.includes(k)||p.ccd>0||p.dash>0||UI.open())return;const m=spm(k),c=S.mp*m.c,free=Math.random()<tal('s4')*.15;if(!free&&p.mp<c){Snd.play('no');UI.lowmp();return}if(!free)p.mp-=c;const a=aim();p.a=a;p.f=dirOf(a);p.ccd=S.cd;p.cast=.3;stat('cast');G.ride=0;if(m.h)p.hp=Math.min(mhp(),p.hp+3+P.lv*.3);spellGo(k,p.x,p.y,a,mdm()*S.m*m.d,true);Net.op('ca',G.area.id,k,Math.round(p.x),Math.round(p.y),+a.toFixed(2));hudSync()}
function spellGo(k,x,y,a,d,me){const C=SPELL[k].c,own=me?'me':'other',hit=(X,Y,r,kb,o)=>{if(me)for(const f of G.foes.slice()){const q=hyp(f.x-X,f.y-Y);if(q<r+(f.r||7))strike(f,d,Math.atan2(f.y-Y,f.x-X),kb,0,{spell:1,...o})}};
  if(k==='spark'){Snd.play('spark');shoot({k:'spark',x,y:y-4,a,v:260,own,l:.7,d,kb:70,sp:1})}
  else if(k==='vine'){Snd.play('push');for(let i=1;i<6;i++)later(i*.05,()=>{const X=x+Math.cos(a)*i*17,Y=y+Math.sin(a)*i*17;G.fx.push({k:'vine',x:X,y:Y,t:0,l:.8});burst(X,Y,'#7ad05a',5,40);hit(X,Y,15,10,{hold:1})})}
  else if(k==='tide'){Snd.play('splash');ring(x,y,64,C);ring(x,y,44,'#fff');burst(x,y,C,30,150);hit(x,y,62,260);if(me){const A=G.area,X=x/TS|0,Y=y/TS|0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const s=tilled(A,(Y+j)*A.w+X+i);if(s&&!s.w)op('so',A.id,(Y+j)*A.w+X+i,{...s,w:1})}}}
  else if(k==='spore'){Snd.play('gale');const X=x+Math.cos(a)*44,Y=y+Math.sin(a)*44;G.help.push({k:'cloud',x:X,y:Y,t:0,l:4,n:0,me,d})}
  else if(k==='sun'){Snd.play('flare');G.fx.push({k:'beam',x,y:y-5,a,r:210,t:0,l:.35,c:C});if(me)for(const f of G.foes.slice()){const q=hyp(f.x-x,f.y-y),z=Math.abs(angDiff(a,Math.atan2(f.y-y,f.x-x)));if(q<215&&Math.sin(Math.min(z,1.57))*q<13+(f.r||7)&&z<1.5)strike(f,d,a,130,0,{spell:1,burn:1})}}
  else if(k==='frost'){Snd.play('frost');ring(x,y,70,C);for(let i=0;i<26;i++){const q=i/26*TAU;part(x,y,{vx:Math.cos(q)*150,vy:Math.sin(q)*120,l:.45,c:i%2?'#fff':C,z:3})}hit(x,y,70,40,{chill:1})}
  else if(k==='flame'){for(let i=1;i<6;i++)later(i*.08,()=>{Snd.play('flame');const X=x+Math.cos(a)*i*24,Y=y+Math.sin(a)*i*24;G.fx.push({k:'pillar',x:X,y:Y,t:0,l:.5});hit(X,Y,18,90,{burn:1})})}
  else if(k==='treant'||k==='turret'){Snd.play('build');G.help=G.help.filter(h=>h.k!==k||h.me!==me);G.help.push({k,x:x+Math.cos(a)*22,y:y+Math.sin(a)*22,t:0,l:k==='treant'?16:20,n:0,me,d,f:0})}
  else if(k==='night'){Snd.play('boss');const X=x+Math.cos(a)*60,Y=y+Math.sin(a)*60;G.help.push({k:'hole',x:X,y:Y,t:0,l:1.3,me,d})}}
const TM=[];const later=(t,f)=>TM.push([G.t+t,f,G.area]);
function helpers(dt){for(const h of G.help){h.t+=dt;h.n-=dt;if(h.k==='cloud'){if(Math.random()<.6)part(h.x+rand(-26,26),h.y+rand(-18,18),{vy:-10,l:.9,c:pick(['#c08aff','#8a5ac8','#e0c0ff']),z:3});if(h.me&&h.n<=0){h.n=.45;for(const f of G.foes.slice())if(hyp(f.x-h.x,f.y-h.y)<36+(f.r||7))strike(f,h.d,rand(TAU),8,0,{spell:1})}}
    else if(h.k==='hole'){for(let i=0;i<2;i++){const a=rand(TAU);part(h.x+Math.cos(a)*50,h.y+Math.sin(a)*40,{vx:-Math.cos(a)*90,vy:-Math.sin(a)*70,l:.5,c:pick(['#8a7aff','#fff','#4a3aa0']),z:2})}if(isAuth())for(const f of G.foes)if(!f.boss&&hyp(f.x-h.x,f.y-h.y)<110){f.kx+=(h.x-f.x)*dt*9;f.ky+=(h.y-f.y)*dt*9}if(h.t>=h.l&&!h.dn){h.dn=1;ring(h.x,h.y,70,'#8a7aff');burst(h.x,h.y,'#b0a0ff',40,160);Snd.play('boom');if(h.me)for(const f of G.foes.slice())if(hyp(f.x-h.x,f.y-h.y)<64+(f.r||7))strike(f,h.d,Math.atan2(f.y-h.y,f.x-h.x),120,0,{spell:1})}}
    else{let b=null,bd=h.k==='turret'?150:120;for(const f of G.foes){const d=hyp(f.x-h.x,f.y-h.y);if(d<bd){bd=d;b=f}}h.mv=0;if(h.k==='turret'){if(b&&h.n<=0){h.n=.55;h.f=b.x>h.x?0:1;Snd.play('spark');shoot({k:'spark',x:h.x,y:h.y-8,a:Math.atan2(b.y-h.y,b.x-h.x),v:260,own:h.me?'me':'other',l:.6,d:h.d,kb:30,sp:1})}}else{const g=b||G.p,d=hyp(g.x-h.x,g.y-h.y);if(d>(b?16:40)){const q=Math.atan2(g.y-h.y,g.x-h.x);move(G.area,h,Math.cos(q)*62*dt,Math.sin(q)*62*dt);h.mv=1;h.f=Math.cos(q)>0?0:1}else if(b&&h.n<=0){h.n=.9;if(h.me)strike(b,h.d,Math.atan2(b.y-h.y,b.x-h.x),160,0,{spell:1});ring(b.x,b.y,20,'#8ad06a');G.shake=2}}}}
  G.help=G.help.filter(h=>h.t<h.l)}

/* ---------- things in flight ---------- */
function shoot(s){s.vx=Math.cos(s.a)*s.v;s.vy=Math.sin(s.a)*s.v;s.t=0;s.hit=new Set();G.shots.push(s);return s}
function shots(dt){for(const s of G.shots){s.t+=dt;if(s.hom&&G.p){const a=Math.atan2(G.p.y-s.y,G.p.x-s.x),c=Math.atan2(s.vy,s.vx),n=c+clamp(angDiff(c,a),-1.5*dt,1.5*dt);s.vx=Math.cos(n)*s.v;s.vy=Math.sin(n)*s.v}s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.k==='bomb'){if(s.t>=s.l){s.gone=1;blast(s.x,s.y,s.own==='me')}continue}if(s.k==='spark'&&Math.random()<.5)part(s.x,s.y,{l:.3,c:'#ffe07a',z:2});if(s.own==='me'){/* check the whole stretch it flew, and check foes before walls, so a shot at arm's length always lands */const dx=s.vx*dt,dy=s.vy*dt,q=dx*dx+dy*dy||1;for(const f of G.foes){if(f.dead||s.hit.has(f))continue;const u=clamp(((f.x-s.x+dx)*dx+(f.y-4-s.y+dy)*dy)/q,0,1);if(hyp(f.x-(s.x-dx+dx*u),f.y-4-(s.y-dy+dy*u))<(f.r||7)+5){s.hit.add(f);strike(f,s.d,s.a,s.kb||60,0,s.sp?{spell:1}:{});s.gone=1;break}}if(s.gone)continue}
    const wl=G.area.t[(s.y/TS|0)*G.area.w+(s.x/TS|0)];if(s.t>s.l||wl===WALL||wl===undefined||wl===VOID){s.gone=1;if(s.own!=='foe')burst(s.x,s.y,'#ffe9a0',3,30);continue}
    if(s.own==='foe'&&hyp(G.p.x-s.x,G.p.y-5-s.y)<(s.r||4)+5){if(G.p.dash<=0&&G.p.inv<=0){s.gone=1;hurtP(s.d,s.x-s.vx,s.y-s.vy)}}}G.shots=G.shots.filter(s=>!s.gone)}
/* warnings on the ground, then the hit */
function tele(x,y,r,t,d,c='#ff5a4a',o={}){G.tel.push({x,y,r,t:0,l:t,d,c,...o});if(isAuth()&&!o.net)Net.op('te',G.area.id,Math.round(x),Math.round(y),Math.round(r),+t.toFixed(2),Math.round(d),c,o.w?1:0,o.a?+o.a.toFixed(2):0,o.len||0)}
function tels(dt){for(const t of G.tel){t.t+=dt;if(t.t>=t.l){t.gone=1;const p=G.p;let in_;if(t.w){/* a line */const q=hyp(p.x-t.x,p.y-t.y),z=angDiff(t.a,Math.atan2(p.y-t.y,p.x-t.x));in_=Math.cos(z)*q>-6&&Math.cos(z)*q<t.len&&Math.abs(Math.sin(z)*q)<t.r;G.fx.push({k:'beam',x:t.x,y:t.y,a:t.a,r:t.len,t:0,l:.25,c:t.c})}else{in_=hyp(p.x-t.x,(p.y-t.y)*1.3)<t.r+2;burst(t.x,t.y,t.c,Math.min(26,t.r|0),t.r*3);ring(t.x,t.y,t.r,t.c)}if(in_)hurtP(t.d,t.x,t.y);if(t.r>14)G.shake=Math.max(G.shake,2);Snd.play(t.r>26?'boom':'die')}}G.tel=G.tel.filter(t=>!t.gone)}

/* ---------- the player, each frame ---------- */
function player(dt){const p=G.p,P=G.P,A=G.area;for(const k of['inv','cd','ccd','sw','tool','dcd','cast'])if(p[k]>0)p[k]-=dt;for(const b of G.buffs)b.t-=dt;if(G.buffs.some(b=>b.t<=0)){G.buffs=G.buffs.filter(b=>b.t>0);hudSync()}
  const rg=buff('regen');if(rg)p.hp=Math.min(mhp(),p.hp+rg*dt*1.2);p.mp=Math.min(mmp(),p.mp+dt*(1.1+tal('s3')*.7+chm('mreg')*1.4+P.lv*.03));
  if(G.dead>0){p.mov=0;return}if(UI.open()){p.mov=0;return}
  const H=I.hit;if(H.pause){H.pause=0;return UI.show('menu')}if(H.map){H.map=0;return UI.show('map')}if(H.bag){H.bag=0;return UI.show('bag')}if(H.craft){H.craft=0;return UI.show('craft')}if(H.quests){H.quests=0;return UI.show('quests')}
  const n=P.bar.length+1;if(H.prev)P.sel=(P.sel+n-1)%n;if(H.next)P.sel=(P.sel+1)%n;if(H.slot)P.sel=Math.min(n-1,H.slot-1);if(H.prev||H.next||H.slot){Snd.play('ui');G.selT=1.6;hudSync()}
  if(H.spell&&P.sp.length>1){P.spc=P.sp[(P.sp.indexOf(P.spc)+1)%P.sp.length];Snd.play('ui');UI.hint(SPELL[P.spc].n);hudSync()}if(H.weap){const w=Object.keys(P.ws);if(w.length>1){P.w=w[(w.indexOf(P.w)+1)%w.length];Snd.play('ui');UI.hint(TIER[P.ws[P.w]]+' '+WEAP[P.w].n);hudSync()}}
  if(H.snack)snack();if(H.ride){if(lvl('stable')&&(A.out||A.id==='town'||A.id==='farm')&&!A.dun){G.ride=G.ride?0:1;Snd.play('sail')}else UI.hint(lvl('stable')?'Your gladestag stays outdoors.':'Build a stable on your farm to ride.')}
  const act=H.act,atk=H.atk;let mx=I.mx,my=I.my;const onP=A.at.get((p.y/TS|0)*A.w+(p.x/TS|0));let sp=78*(1+chm('spd')+buff('spd')+(lvl('plaza')>1&&A.id==='town'?.15:0)+(A.t[(p.y/TS|0)*A.w+(p.x/TS|0)]===PATH||onP?.id==='path1'||onP?.id==='path2'?.07:0)+(A.id==='farm'||A.id==='town'?.12:0))*(G.ride?1.65:1);
  if(p.dash>0){p.dash-=dt;const s=250;if(move(A,p,p.dx*s*dt,p.dy*s*dt))p.dash=0;part(p.x,p.y+4,{l:.3,c:'#ffffff',z:2,a:.5});if(tal('b5'))for(const f of G.foes)if(hyp(f.x-p.x,f.y-p.y)<16+(f.r||7)&&p.dh&&!p.dh.has(f)){p.dh.add(f);strike(f,wdm()*.8,p.a,120)}p.mov=1;return}
  if(H.dash&&p.dcd<=0){let dx=mx,dy=my;if(!dx&&!dy){[dx,dy]=FV[p.f]}const m=hyp(dx,dy);p.dx=dx/m;p.dy=dy/m;p.dash=.19;p.dcd=.55;p.inv=Math.max(p.inv,.24);p.dh=new Set();p.dcr=G.t+1.2;Snd.play('dash');p.tool=0;return}
  const slow=p.tool>0?.12:p.sw>0?.5:1;mx*=sp*slow;my*=sp*slow;p.mov=hyp(mx,my)>4?1:0;if(p.mov){p.walk+=dt*(G.ride?11:8.5);if(!(p.sw>0)&&!(p.tool>0)){const a=Math.atan2(my,mx);if(Math.abs(Math.abs(mx)-Math.abs(my))>8)p.f=dirOf(a);p.a=a}}
  move(A,p,(mx+p.kx)*dt,(my+p.ky)*dt);p.kx*=Math.exp(-dt*9);p.ky*=Math.exp(-dt*9);if(boxHit(A,p.x,p.y)){const q=nearFree(A,p.x/TS|0,p.y/TS|0);if(!p.stk)p.stk=G.t;if(G.t-p.stk>.25){p.x=q[0];p.y=q[1];p.stk=0}}else p.stk=0;
  if(atk||I.atkHeld)attack();if(H.cast||I.keys.KeyK||I.hold.cast)cast();
  if((act||I.actHeld)&&p.cd<=0){const q=actT();if(q&&(act||q[2])){I.hit.act=0;q[1]()}else if(act&&!q&&A.id==='farm'&&held()!=='hoe')0}
  if(A.lv&&A.pal==='cinder'&&0)0;plates();exits();
  if(!A.boss&&G.t-(G.sfT||0)>1){G.sfT=G.t;if(!/^m_/.test(A.id))G.safe=[A.id,p.x/TS|0,p.y/TS|0]}}
/* repeating the shared clock, puzzles and so on */
function world(dt){const W=G.W,A=G.area;G.play+=dt;const paused=UI.open()&&!Net.on;if(!paused&&hostSide()&&!G.sleeping){const k=A.dun||A.boss||A.mine||A.inside?.45:1;W.min+=dt*1.36*(Net.on?1:k);if(W.min>=1560){W.min=1559;UI.toast('It is two in the morning','You fall asleep on your feet','');goSleep('late')}else if(W.min>1470&&!G.lateW){G.lateW=1;UI.toast('It is getting very late','You will drop where you stand at 2 AM','')}if(W.min<1400)G.lateW=0}
  if(Net.on&&Net.host&&G.p.bed&&[...Net.peers.values()].every(p=>p.bed))goSleep();
  if(G.simon){const s=G.simon;s.t-=dt;if(s.t<=0){if(s.i>=s.m.seq.length||s.m!==G.room){G.simon=null}else{const c=A.objs.find(o=>o.k==='chime'&&o.rm===s.m.i&&o.n===s.m.seq[s.i]);if(c){c.sh=G.t+.4;burst(c.cx,c.cy-10,'#fff',8,40)}Snd.play('step',s.m.seq[s.i]*4+4);s.i++;s.t=.62}}}
  const r=roomAt(A,G.p.x,G.p.y);if(r!==G.room){G.room=r;G.onPlate=-1}
  for(const q of TM)if(G.t>=q[0]){q[3]=1;if(q[2]===A)q[1]()}for(let i=TM.length-1;i>=0;i--)if(TM[i][3])TM.splice(i,1);
  const pt=G.pet,d=hyp(G.p.x-pt.x,G.p.y-pt.y);pt.mv=0;if(d>150){pt.x=G.p.x-8;pt.y=G.p.y}else if(d>26){const s=Math.min(1,(d-18)/30)*92;pt.x+=(G.p.x-pt.x)/d*s*dt;pt.y+=(G.p.y-pt.y)/d*s*dt;pt.f=G.p.x>pt.x?0:1;pt.mv=1}
  for(const h of herd()){h.t-=dt;if(h.t<=0){h.t=rand(2,6);const q=nearFree(A,(h.hx/TS|0)+(rand(-5,6)|0),(h.hy/TS|0)+(rand(0,6)|0));h.tx=q[0];h.ty=q[1]}const e=hyp(h.tx-h.x,h.ty-h.y);h.mv=0;if(e>3){h.mv=1;h.f=h.tx>h.x?0:1;h.x+=(h.tx-h.x)/e*16*dt;h.y+=(h.ty-h.y)/e*16*dt}}
  npcTick(dt)}
function fxs(dt){for(const f of G.fx){f.t+=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.g)f.vy+=f.g*dt}}G.fx=G.fx.filter(f=>f.t<f.l);for(const l of G.loots)l.t+=dt;G.loots=G.loots.filter(l=>l.t<2.2);G.shake=Math.max(0,G.shake-dt*14);if(G.selT>0)G.selT-=dt}
function frame(dt){I.dt=dt;pollInput(dt);if(!G.on){I.hit={};return}G.t+=dt;
  if(G.fadeGo){G.fv=Math.min(1,(G.fv||0)+dt*5);if(G.fv>=1){const f=G.fadeGo;G.fadeGo=null;try{f()}catch(e){console.error(e)}G.fade=0}}else if(G.fv>0)G.fv=Math.max(0,G.fv-dt*3.4);
  const hold=UI.open()&&!Net.on;if(!G.demo){player(dt);if(!hold){shots(dt);tels(dt);helpers(dt);foesTick(dt)}world(dt);if(G.t-(G.qt||0)>.4){G.qt=G.t;questTick()}if(G.t-(G.svt||0)>20){G.svt=G.t;Save.now()}}else{G.W.min=(G.W.min+dt*6)%1440}
  fxs(dt);Net.tick(dt);netPeers(dt);UI.tick(dt);hudSync();R.frame(dt);I.hit={}}
