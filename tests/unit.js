const S=require('../sim.js'),A=require('assert');const rs={rng:3},rnd=()=>S.rand(rs);
const n={C:0,U:0,R:0};S.CARDS.forEach(c=>n[c.r]++);console.log(n);
let r=0,N=40000;for(let i=0;i<N;i++){const p=S.pack(rnd);A(p.length==3&&p[0]!=p[1]&&S.byId[p[0]].r=='C'&&S.byId[p[1]].r=='C'&&S.byId[p[2]].r!='C');if(S.byId[p[2]].r=='R')r++}
console.log('rare share',(r/N).toFixed(3));A(Math.abs(r/N-.2)<.01);
for(let i=0;i<200;i++){const d=S.starter(rnd);A(new Set(d).size==15&&d.every(x=>S.byId[x].r=='C'))}
for(const R of S.RIVALS)for(let v=0;v<8;v++){const d=S.rivalDeck(R,v);A(d.length==15,R.id);A(d.every(x=>S.byId[x]&&d.filter(y=>y==x).length<=3),R.id+v)}
{const d=[...'abc'].flatMap(()=>['frog1','moth1','owl1','cran1','snai3']);const s=S.create({seed:2,a:d,b:d});s.p[0].hand=['frog1','moth1','frog1','owl1'];S.resolve(s,[{id:'frog1',at:2},{id:s.p[1].hand[0]}]);A.deepEqual(s.p[0].hand,['frog1','moth1','owl1'])}
{const d=S.starter(rnd);let ties=0,torn=0;for(let g=0;g<300;g++){const s=S.create({seed:g,a:d,b:S.starter(rnd)});while(!s.over){const n=s.p.map(p=>p.torn.length),log=S.step(s,[S.think(s,0,.5,rnd),S.think(s,1,.5,rnd)]),e=log.find(x=>x.k==='shred'),took=[0,0];
for(const x of log){if(x.k==='strike')took[1-x.who]+=x.dmg;if(x.k==='hurt'&&['self','jab'].includes(x.why))took[x.who]+=x.n}
const E2=log.filter(x=>x.k==='shred').map(x=>x.who),D=log.find(x=>x.k==='dice');if(took[0]===took[1]){A(D);D.rolls.forEach((a,i)=>{A.equal(a.length,S.dice(D.ids[i]));A(a.every(q=>q>=1&&q<=6));A.equal(E2.includes(i),!a.some(q=>q>=4))});ties++}else{A(!D);A.deepEqual(E2,[took[0]>took[1]?0:1]);torn++}
s.p.forEach((p,i)=>A.equal(p.torn.length-n[i],E2.includes(i)?1:0));A.deepEqual(S.invariants(s),[])}}console.log('clashes: shredded',torn,'even',ties)}
{const s=S.create({seed:1,a:S.starter(rnd),b:S.starter(rnd)});s.p[0].hand=['owl1'];s.p[0].deck=[];s.p[0].used=[];s.p[1].hand=['tusk1','tusk1','tusk1','tusk1'];s.p[0].hp=24;s.p[0].hand=['moth2'];S.step(s,[{id:'moth2'},{id:'tusk1'}]);if(s.p[0].torn.length){A.equal(s.over,'b');A.equal(s.why,'cards');A(s.p[0].hp>0);console.log('out of cards loses at',s.p[0].hp,'HP')}else throw Error('expected a shredded card')}
{const seen={};let n=0;for(const c of S.CARDS)for(let k=0;k<400;k++){let id=c.id,z=c;for(let j=0;j<4;j++){const kind=rnd()<.5?'stat':'skill',opts=S.choices(id,kind).flat(),to=S.upgrade(id,kind,rnd);if(!opts.length){A.equal(to,null);continue}
A(opts.includes(to));A(S.known(to));const a=S.byId[id],b=S.byId[to];A.equal(b.up.n,(a.up?.n||0)+1);A(b.up.n<=S.ECON.ups&&b.p<=6&&b.s<=6);A.equal(S.base(to),c.id);A(b.fx.filter(f=>f.added).length<=1);
const d=(b.p-a.p)+(b.s-a.s)+[...b.z].filter((x,i)=>x!==a.z[i]).length+(b.fx.length-a.fx.length);A.equal(d,1);S.text(b).forEach(t=>A(!/undefined|own/.test(t.body),t.body));id=to;seen[to]=1;n++}}
console.log('upgrades',n,'different versions',Object.keys(seen).length);
for(const bad of ['frog1-','frog1-bbbb','frog1-sb','frog1-1','frog1-22','frog1-9','frog1-Z','frog1-AB','snai1-b','x1-b','frog1-b-b','owl1-ss','constructor','__proto__',5,null])A(!S.known(bad),String(bad));
for(const [id,name] of [['owl1-b','Silent Pass of Power'],['frog1-bbs','Hop In of Power 2 and Speed'],['frog1-s02','Hop In of Guard 2 and Speed'],['frog1-bs0','Hop In of Power, Speed and Guard'],['stag1-bs'.replace('stag1','crab1'),'Snip of Power and Speed'],['owl1-bbA','Silent Pass of Power 2 and Feeding']]){A(S.known(id),id);A.equal(S.byId[id].n,name)}
A.equal(S.usable({frog1:2,'frog1-b':2,owl1:1}),4);
const ids=Object.keys(seen);for(let g=0;g<400;g++){const mk=()=>{const d=[];while(d.length<15){const i=ids[rnd()*ids.length|0];if(d.filter(x=>S.base(x)===S.base(i)).length<3)d.push(i)}return d};const s=S.create({seed:g,a:mk(),b:mk()});let k=0;while(!s.over&&k++<80){S.step(s,[S.think(s,0,.6,rnd),S.think(s,1,.6,rnd)]);A.deepEqual(S.invariants(s),[])}A(s.over)}}
A.equal(require('../version.json').version,+require('fs').readFileSync(__dirname+'/../game.js','utf8').match(/const VERSION = (\d+)/)[1]);{const g=require('fs').readFileSync(__dirname+'/../game.js','utf8');A.equal(+g.match(/const NEWS = \[\s*\{ v: (\d+)/)[1],require('../version.json').version)}console.log('unit ok');
{const c=[0,0,0,0],N=200000;for(let i=0;i<N;i++){const p=S.pack(rnd),q=S.polish(p,rnd);c[q.filter(x=>S.byId[x].shiny).length]++;if(i<2000)q.forEach((x,k)=>{A.equal(S.base(x),p[k]);const a=S.byId[x],b=S.byId[p[k]];A.deepEqual([a.n,a.p,a.s,a.z,a.fx,a.up],[b.n,b.p,b.s,b.z,b.fx,b.up])})}
console.log('shiny per pack',c.map(x=>(x/N*100).toFixed(2)+'%').join(' '));[.64,.25,.1,.01].forEach((w,i)=>A(Math.abs(c[i]/N-w)<.005));
for(const i of ['frog1-z','frog1-zbbs'])A(S.known(i),i);for(const i of ['frog1-zz','frog1-bz','frog1-z-'])A(!S.known(i),i);
let id='frog1-z';for(let k=0;k<3;k++){id=S.upgrade(id,'stat',rnd);A(S.byId[id].shiny&&S.byId[id].up.n===k+1)}A.equal(S.upgrade(id,'stat',rnd),null);A.equal(S.byId['frog1-zbbs'].n,'Hop In of Power 2 and Speed')}
console.log('shiny ok');
{S.known('frog1-z');S.known('cran3-z');A.deepEqual(['frog1','frog1-z','frog1-zb'].map(i=>(S.known(i),S.dice(i))),[1,2,2]);A.deepEqual(S.CARDS.map(c=>S.dice(c.id)-({C:1,U:2,R:3})[c.r]).filter(Boolean),[]);console.log('dice ok')}
{const K=Object.keys(S.INKS);A.equal(K.length,8);for(const a of K){A(K.includes(S.INKS[a].beats));A.equal(S.factor(a,a),1);let up=0;for(const b of K){const f=S.factor(a,b),g=S.factor(b,a);if(f===2)up++;if(!('LD'.includes(a)&&'LD'.includes(b)))A.equal(f*g,1)}A.equal(up,1);const n={C:0,U:0,R:0};S.CARDS.filter(c=>c.ink===a).forEach(c=>n[c.r]++);A.equal(n.C+n.U+n.R,25);A(n.R>1&&n.U>2)}
for(const [a,b] of ['TE','EH','HW','WG','GZ','ZT','LD','DL'])A.equal(S.factor(a,b),2);
const hit=(a,b,z=[])=>{const s=S.create({seed:3,a:Array(15).fill(a),b:Array(15).fill(b)});s.p.forEach(p=>{p.hp=p.max=99});s.p[0].ink=z;return S.resolve(s,[{id:a,at:0,burst:!!z.length},{id:b,at:0}]).find(e=>e.k==='strike'&&e.who===0)};
let e=hit('owl1','crow1');A.equal(e.x,2);A.equal(e.dmg,2*e.rows.reduce((n,r)=>n+(r?r.n:0),0));e=hit('moth1','tusk2');A.equal(e.x,.5);A.equal(e.dmg,Math.ceil(e.rows.reduce((n,r)=>n+(r?r.n:0),0)/2));A.equal(hit('goos2','golm1').x,1);A.equal(hit('goos2','golm2').x,2);A.equal(hit('hart3','moth1',['L','L','L']).x,2);
for(const c of S.CARDS)S.text(c).forEach(t=>A(!/undefined/.test(t.body+t.lead),c.id));console.log('elements ok')}
{const B=[...'abc'].flatMap(()=>['stum5','angl5','para5','tin4','moth2']),play=(a,b,o={})=>{const s=S.create({seed:5,a:B,b:B});s.p[0].hand[0]=a;s.p[1].hand[0]=b;s.p[0].ink=[...'HTZEDDDD'];if(o.torn)s.p[0].torn=o.torn;if(o.hp)s.p[0].hp=o.hp;return{s,L:S.resolve(s,[{id:a,burst:!!o.b,at:0},{id:b,at:0}])}};
let r=play('stum5','ram3',{b:1});A(r.L.some(e=>e.k==='kept'&&e.who===0));A(!r.L.some(e=>e.k==='shred'&&e.who===0));A(r.s.p[0].used.includes('stum5'));
r=play('angl5','tusk2',{b:1});A(r.L.some(e=>e.k==='buff'&&e.who===0&&e.what==='bite'&&e.n===1));
r=play('para5','tusk2',{b:1});A(r.L.some(e=>e.k==='form'&&e.z==='GGGG'));A.equal(r.s.p[0].hp,r.s.p[0].max);
r=play('tin4','tusk2',{torn:['a','b','c','d','e']});A(r.L.some(e=>e.k==='buff'&&e.what==='bite'&&e.n===2));console.log('new abilities ok')}

{A.equal(S.RIVALS.length,21);const seen=new Set;for(let l=0;l<S.LEVELS;l++)A.equal(S.foes(l).length,3);for(let i=0;i<300;i++){const r=S.route(rnd);A.equal(r.length,7);r.forEach((id,l)=>{A.equal(S.RIVALS.find(x=>x.id===id).lv,l);seen.add(id)})}A.equal(seen.size,21);A(S.RIVALS.every(r=>S.CARDS.some(c=>c.c===r.c)));console.log('rivals ok')}
{const seen={run:{},solo:{}};for(const m of ['run','solo'])for(let i=0;i<4000;i++){const d={...S.dungeon(m,rnd),at:[]};A.equal(d.rooms.length,4);while(d.at.length<4){const o=S.doors(d);A(o.length>=1&&o.every(c=>c>=0&&c<3));const c=o[Math.floor(rnd()*o.length)],k=d.rooms[d.at.length][c];seen[m][k]=(seen[m][k]||0)+1;d.at.push(c)}A.equal(S.doors(d).length,0)}
const part=(m,ks)=>[...ks].reduce((n,k)=>n+seen[m][k],0)/16000;A(part('solo','csk')>part('run','csk')+.05);A(part('solo','ghx')>part('run','ghx')+.05);
for(let l=0;l<7;l++){A(S.reward(l,0,'solo')<S.reward(l,0,'run'));A(S.reward(l,0,'run',true)<S.reward(l,0,'run'));for(const k of 'csgh')for(const m of ['run','solo'])for(let i=0;i<50;i++)A(S.loot(k,l,m,rnd)>=1)}console.log('dungeons ok')}
{const cn={R:0,n:0};for(const k of Object.keys(S.INKS))for(const n of [1,2,3])for(let i=0;i<700;i++){const p=S.pack(rnd,k,n);A.equal(p.length,3);A.equal(new Set(p).size,3);A(p.filter(x=>S.byId[x].ink===k).length>=n);A.deepEqual(p.slice(0,2).map(x=>S.byId[x].r),['C','C']);A('UR'.includes(S.byId[p[2]].r));cn.n++;if(S.byId[p[2]].r==='R')cn.R++}A(Math.abs(cn.R/cn.n-.2)<.02);console.log('element packs ok')}
