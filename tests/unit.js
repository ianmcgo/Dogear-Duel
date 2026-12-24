const S=require('../sim.js'),A=require('assert');const rs={rng:3},rnd=()=>S.rand(rs);
const n={C:0,U:0,R:0};S.CARDS.forEach(c=>n[c.r]++);console.log(n);
let r=0,N=40000;for(let i=0;i<N;i++){const p=S.pack(rnd);A(p.length==3&&p[0]!=p[1]&&S.byId[p[0]].r=='C'&&S.byId[p[1]].r=='C'&&S.byId[p[2]].r!='C');if(S.byId[p[2]].r=='R')r++}
console.log('rare share',(r/N).toFixed(3));A(Math.abs(r/N-.2)<.01);
for(let i=0;i<200;i++){const d=S.starter(rnd);A(new Set(d).size==15&&d.every(x=>S.byId[x].r=='C'))}
for(const R of S.RIVALS)for(let v=0;v<8;v++){const d=S.rivalDeck(R,v);A(d.length==15,R.id);A(d.every(x=>S.byId[x]&&d.filter(y=>y==x).length<=3),R.id+v)}
{const d=[...'abc'].flatMap(()=>['frog1','moth1','owl1','cran1','snai3']);const s=S.create({seed:2,a:d,b:d});s.p[0].hand=['frog1','moth1','frog1','owl1'];S.resolve(s,[{id:'frog1',at:2},{id:s.p[1].hand[0]}]);A.deepEqual(s.p[0].hand,['frog1','moth1','owl1'])}
{const d=S.starter(rnd);let ties=0,torn=0;for(let g=0;g<300;g++){const s=S.create({seed:g,a:d,b:S.starter(rnd)});while(!s.over){const n=s.p.map(p=>p.torn.length),log=S.step(s,[S.think(s,0,.5,rnd),S.think(s,1,.5,rnd)]),e=log.find(x=>x.k==='shred'),took=[0,0];
for(const x of log){if(x.k==='strike')took[1-x.who]+=x.dmg;if(x.k==='hurt'&&['self','jab'].includes(x.why))took[x.who]+=x.n}
if(took[0]===took[1]){A(!e);ties++}else{A.equal(e.who,took[0]>took[1]?0:1);torn++}
s.p.forEach((p,i)=>A.equal(p.torn.length-n[i],e&&e.who===i?1:0));A.deepEqual(S.invariants(s),[])}}console.log('clashes: shredded',torn,'even',ties)}
{const s=S.create({seed:1,a:S.starter(rnd),b:S.starter(rnd)});s.p[0].hand=['owl1'];s.p[0].deck=[];s.p[0].used=[];s.p[1].hand=['tusk1','tusk1','tusk1','tusk1'];s.p[0].hp=24;s.p[0].hand=['moth2'];S.step(s,[{id:'moth2'},{id:'tusk1'}]);if(s.p[0].torn.length){A.equal(s.over,'b');A.equal(s.why,'cards');A(s.p[0].hp>0);console.log('out of cards loses at',s.p[0].hp,'HP')}else throw Error('expected a shredded card')}
A.equal(require('../version.json').version,+require('fs').readFileSync(__dirname+'/../game.js','utf8').match(/const VERSION = (\d+)/)[1]);console.log('unit ok');
