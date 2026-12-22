'use strict';
/* ---------- online co-op ----------
   Each player sends a small message about 12 times a second. Part of it is "right now" (where I am, what foes are doing) and only the newest matters.
   The rest is a numbered list of changes that must not get lost: they are repeated until every friend says they have them. */
const Net={on:false,host:false,join:false,code:'',id:'me',tr:null,peers:new Map(),q:[],n:0,acc:0,room:null,tried:false,lobby:[],snap:{},
  visiting(){return this.on&&!this.host},
  async claudeRoom(){if(this.room||this.tried)return this.room;try{this.room=window.claude?.use?await claude.use('room'):null}catch{}this.tried=true;
    if(this.room)try{this.room.onPeers(c=>{this.lobby=c.peers.filter(p=>!p.sameTab&&p.presence?.open&&typeof p.presence.open.c==='string').map(p=>({c:p.presence.open.c.slice(0,4),n:String(p.presence.open.n||'Someone').slice(0,12)}));UI.refresh('coop')},()=>{this.room=null})}catch{}return this.room},
  announce(o){try{this.room?.presence({open:o?{c:this.code,n:G.P.n}:null})?.catch?.(()=>{})}catch{}},
  async open(code,host){this.close();const h=(id,o)=>this.recv(id,o),bye=id=>this.gone(id);let tr;if(location.hash==='#local')tr=TrLocal(code,h,bye);else if(await this.claudeRoom())tr=await TrClaude(this.room,code,h,bye);else throw new Error('Co-op needs the game to be open in Claude, signed in.');
    this.tr=tr;this.id=tr.id;this.peers.clear();this.q=[];this.n=0;this.snap={};this.on=true;this.host=host;this.join=!host;this.code=code;if(host)this.announce(1)},
  close(){if(!this.on)return;this.announce(null);try{this.tr.close()}catch{}this.on=this.host=this.join=false;this.tr=null;this.peers.clear();this.q=[]},
  /* the numbered list */
  op(...e){if(this.on&&!this.join)this.q.push([++this.n,...e])},
  world(why){if(!this.on||!this.host)return;const s=JSON.stringify(G.W),k=++this.wn||(this.wn=1),m=Math.ceil(s.length/1700);for(let i=0;i<m;i++)this.op('ws',k,i,m,s.slice(i*1700,i*1700+1700),why??'')},
  gone(id){const p=this.peers.get(id);if(!p)return;this.peers.delete(id);UI.toast(p.n+' went home','');hudSync(true);if(p.h&&!this.host)this.lost()},
  lost(){UI.home('Your friend\'s farm closed','You are back on your own, with everything you were carrying.')},
  recv(id,o){if(!this.on||!o||typeof o!=='object'||!Array.isArray(o.p))return;let p=this.peers.get(id);const nw=!p,now=performance.now();if(nw){if(this.peers.size>=3)return;p={id,got:-1,ack:0,x:+o.p[0]||0,y:+o.p[1]||0,walk:0,kx:0};this.peers.set(id,p)}
    p.t=now;p.n=String(o.n||'Friend').slice(0,12);p.h=!!o.h;p.z=String(o.z||'').slice(0,12);p.L=(Array.isArray(o.l)?o.l:[]).slice(0,9).map(v=>v|0);while(p.L.length<9)p.L.push(0);const a=o.p.map(v=>+v||0);[p.tx,p.ty,p.f,p.mov,p.hp,p.mhp,p.sw,p.a,p.wi,p.wt,p.ride]=a;p.f=clamp(p.f|0,0,3);p.wt=clamp(p.wt|0,0,7);p.w=Object.keys(WEAP)[p.wi|0]||'sword';p.bed=!!o.b;if(hyp(p.tx-p.x,p.ty-p.y)>120){p.x=p.tx;p.y=p.ty}
    if(p.h&&!this.host&&!this.join){G.W.min=clamp(+o.m||G.W.min,0,1600)}
    if(o.k&&typeof o.k==='object'){const v=+o.k[this.id];if(v>p.ack)p.ack=v}
    if(nw){UI.toast(p.n+' is here','');Snd.play('rev');hudSync(true);if(this.host)this.world('')}
    if(p.got<0){/* start from wherever their list begins now */p.got=+o.s||0}
    for(const e of Array.isArray(o.r)?o.r:[])if(Array.isArray(e)&&e[0]===p.got+1){p.got=e[0];try{netOp(e.slice(1),p)}catch(x){console.warn('bad message',x)}}
    if(!this.join&&Array.isArray(o.e)&&p.z===G.area?.id&&!isAuth())netFoes(o.e,p)},
  tick(dt){if(!this.on)return;this.acc+=dt;if(this.acc<.08)return;this.acc=0;const now=performance.now(),p=G.p,P=G.P;for(const[id,q]of this.peers)if(now-q.t>15000)this.gone(id);if(!this.on)return;
    /* forget what everyone has */let lo=this.n;for(const q of this.peers.values())lo=Math.min(lo,q.ack);if(this.peers.size)while(this.q.length&&this.q[0][0]<=lo)this.q.shift();else this.q=[];
    const o={n:P.n,h:this.host?1:0,z:this.join?'':G.area.id,l:P.L,p:[Math.round(p.x*10)/10,Math.round(p.y*10)/10,p.f,p.mov|0,Math.max(0,Math.ceil(p.hp)),mhp(),p.sw>0?1:0,+p.a.toFixed(2),Object.keys(WEAP).indexOf(P.w),P.ws[P.w]||0,G.ride?1:0],b:p.bed?1:0,m:this.host?Math.round(G.W.min*10)/10:0,s:this.q.length?this.q[0][0]-1:this.n,k:{},r:[],e:null};for(const q of this.peers.values())if(q.got>=0)o.k[q.id]=q.got;
    if(!this.join&&isAuth()&&[...this.peers.values()].some(q=>q.z===o.z)){const Q=[...this.peers.values()].filter(q=>q.z===o.z),dn=f=>f.boss?-1:Math.min(...Q.map(q=>hyp(q.x-f.x,q.y-f.y)));o.e=G.foes.map(f=>[dn(f),f]).sort((a,b)=>a[0]-b[0]).slice(0,24).map(([,f])=>f).map(f=>[f.id,f.boss?-1:FKEYS.indexOf(f.k),Math.round(f.x),Math.round(f.y),Math.ceil(f.hp),Math.ceil(f.mhp),f.st,+(f.a||0).toFixed(1),Math.round(f.z||0),(f.elder?1:0)|(f.fz>G.t?2:0)|(f.dg?4:0),f.ci,f.rm,Math.round(f.dm),f.lv])}
    let len=JSON.stringify(o).length;for(const e of this.q){const l=JSON.stringify(e).length+1;if(len+l>3700&&o.r.length)break;o.r.push(e);len+=l;if(len>3700)break}
    this.tr.send(o)}};
const FKEYS=Object.keys(FOE);
function netPeers(dt){for(const p of Net.peers.values()){p.x+=(p.tx-p.x)*Math.min(1,dt*12);p.y+=(p.ty-p.y)*Math.min(1,dt*12);if(p.mov)p.walk+=dt*8.5;if(p.sw)p.swt=Math.min(.26,(p.swt||0)+dt);else p.swt=0}}
function netFoes(L,p){const seen=new Set();for(const e of L.slice(0,30)){if(!Array.isArray(e))continue;const[id,k,x,y,hp,mh,st,a,z,b,ci,rm,dm,lv]=e.map(v=>+v||0);if(Net.dead?.has(id))continue;const K=k<0?bossKey():FKEYS[k];if(!K)continue;seen.add(id);let f=G.foes.find(f=>f.id===id);if(!f){f=k<0?{id,k:K,boss:1,r:BOSS[K].r,x,y,kx:0,ky:0,fl:0,t:9,ph:1}:{...mkFoe(K,x,y,clamp(lv,1,8),{elder:b&1}),id};G.foes.push(f)}if(hyp(f.x-x,f.y-y)>90){f.x=x;f.y=y}Object.assign(f,{nx:x,ny:y,hp:Math.max(.1,hp),mhp:mh||1,st,a,z,ci,rm,dm:clamp(dm,0,90),lv:clamp(lv,1,8),dg:b&4});if(b&2){f.fz=G.t+.3;f.fk=2}}G.foes=G.foes.filter(f=>seen.has(f.id))}
const bossKey=()=>{const b=G.area?.boss;return b?BKEY[b]||BIO[b]?.boss:null};
const okId=a=>typeof a==='string'&&/^(farm|town|home|green|wood|coast|gloom|dune|frost|cinder|root|[dbm]_\w{1,8})$/.test(a);
/* what friends tell us: world changes, hits, shots, spells */
function netOp(e,p){const[k,...a]=e,here=a[0]===G.area?.id;if(Net.join&&k!=='ws')return;switch(k){
  case'ws':{if(!p.h||Net.host)return;const[n,i,m,s,why]=a;const S=Net.snap;if(S.n!==n){S.n=n;S.p=[]}S.p[i]=String(s);if(S.p.filter(x=>x!==undefined).length<m)return;const W=JSON.parse(S.p.join(''));Net.snap={};if(!W||!W.F||!W.pr)return;UI.arrive(W,p,String(why??''));return}
  case'so':case'pu':case'go':if(okId(a[0])&&Number.isInteger(+a[1]))OPS[k](a[0],a[1],a[2]);return;
  case'f':if(typeof a[0]==='string'&&a[0].length<30)OPS.f(a[0],a[1]);return;
  case'pj':if(PROJ[a[0]])OPS.pj(a[0],+a[1]||0,a[2]&&typeof a[2]==='object'?a[2]:{},a[3]);return;
  case'st':if(it(String(a[0])))OPS.st(a[0],+a[1]||0);return;
  case'an':if(a[1]===null||a[1]===undefined||ANIM[a[1].k])OPS.an(a[0]|0,a[1]);return;
  case'pz':if(okId(a[0])&&Array.isArray(a[2]))OPS.pz(a[0],a[1]|0,a[2].map(v=>v|0));return;
  case'gi':if(a[0]===Net.id){if(it(String(a[1]))){give(String(a[1]),clamp(a[2]|0,1,999));UI.toast('A gift from '+p.n,it(a[1]).n+' x'+(a[2]|0),a[1])}}return;
  case'hit':if(here&&isAuth()){const f=G.foes.find(f=>f.id===a[1]);if(f){f.fl=.1;wound(f,clamp(+a[2]||0,0,2000),+a[3]||0,clamp(+a[4]||0,0,300),{burn:a[5]&1,chill:a[5]&2,hold:a[5]&4})}}return;
  case'die':if(here){const D=Net.dead||(Net.dead=new Set());D.add(a[1]);setTimeout(()=>D.delete(a[1]),6000);const f=G.foes.find(f=>f.id===a[1]);G.foes=G.foes.filter(x=>x!==f);const K=a[6]&2?bossKey():FOE[a[2]]?a[2]:null;if(K)fallen({k:K,x:+a[3]||0,y:+a[4]||0,ci:a[5]|0,elder:a[6]&1,boss:a[6]&2,lv:clamp(a[7]|0,1,8)})}return;
  case'sh':if(here&&!isAuth())shoot({k:'orb',x:+a[1]||0,y:+a[2]||0,a:+a[3]||0,v:clamp(+a[4]||0,0,300),own:'foe',l:clamp(+a[5]||1,0,6),d:clamp(+a[6]||0,0,90),r:clamp(+a[7]||4,2,9),c:col(a[8]),hom:a[9]});return;
  case'te':if(here&&!isAuth())tele(+a[1]||0,+a[2]||0,clamp(+a[3]||0,2,80),clamp(+a[4]||.5,.1,3),clamp(+a[5]||0,0,120),col(a[6]),{net:1,...(a[7]?{w:1,a:+a[8]||0,len:clamp(+a[9]||0,0,400)}:{})});return;
  case'ca':if(here&&SPELL[a[1]])spellGo(a[1],+a[2]||0,+a[3]||0,+a[4]||0,0,false);return;
  case'hi':if(here){text(p.x,p.y-30,'!','#ffe07a');Snd.play('chime')}return}}
const col=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#ffffff';
async function TrClaude(room,code,h,bye){const r=await room.join('lroot-'+code.toLowerCase());let id='me'+Math.random();const me=r.peers().find(p=>p.sameTab);if(me)id=me.peer;r.onPeers(c=>{for(const p of c.joined.concat(c.updated))if(!p.sameTab&&p.presence?.p)h(p.peer,p.presence);for(const p of c.left)bye(p.peer)},()=>Net.on&&(Net.host?(Net.close(),UI.toast('The connection dropped','Open your farm again from Co-op')):Net.lost()));return{id,send(o){r.presence(o).catch(()=>{})},close(){r.leave().catch(()=>{})}}}
/* two tabs of one browser, for trying it out */
function TrLocal(code,h,bye){const b=new BroadcastChannel('lroot-'+code),id='t'+Math.random().toString(36).slice(2,8);b.onmessage=e=>e.data.bye?bye(e.data.id):h(e.data.id,e.data.o);return{id,send(o){b.postMessage({id,o:JSON.parse(JSON.stringify(o))})},close(){b.postMessage({id,bye:1});b.close()}}}
