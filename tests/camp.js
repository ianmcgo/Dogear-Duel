const S=require('../sim.js');const [,,sd='1',P='12',R='12',K='.6',CASH='0']=process.argv;const rs={rng:+sd*77},rnd=()=>S.rand(rs);let seed=+sd*1e6,bad=0;
const E=S.ECON;if(process.env.PAY)[E.win,E.step]=process.env.PAY.split(',').map(Number);const byId=S.byId;const T={tie:0,clash:0,tieLost:0,m:0,lost:0,lostR:0,cards:0,rounds:0,ends:{},pity:0,ups:0,upl:0},st=S.RIVALS.map(()=>[0,0]),reach=[],clear=[],size=[];
function game(a,b,sk,rk,hp){const s=S.create({seed:seed++,a,b,hpB:hp});let k=0;while(!s.over&&k++<80){const L=S.step(s,[S.think(s,0,sk,rnd),S.think(s,1,rk,rnd)]);T.clash++;if(L.some(e=>e.k==='dice')){T.tie++;if(L.some(e=>e.k==='shred'&&e.who===0))T.tieLost++}const i=S.invariants(s);if(i.length){bad++;if(bad<4)console.log(i)}}T.rounds+=k;if(!s.over)bad++;if(s.why=='cards')T.cards++;return s}
function build(own){const n={};for(const i in own)if(byId[i].ink!='B')n[byId[i].ink]=(n[byId[i].ink]||0)+Math.min(3,own[i])*({C:1,U:1.5,R:2.5})[byId[i].r];const best=Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);const v=i=>({C:0,U:1.2,R:3})[byId[i].r]+(byId[i].up?.n||0)+(best.includes(byId[i].ink)?1.5:0)+(byId[i].ink=='B'?.8:0);return Object.entries(own).flatMap(([i,k])=>Array(Math.min(3,k)).fill(i)).sort((a,b)=>v(b)-v(a)).reduce((d,i)=>d.length<15&&d.filter(x=>S.base(x)==S.base(i)).length<3?[...d,i]:d,[])}
const RES=process.env.RES||'3',UPS=process.env.UPS!=='0',KEEP=+(process.env.KEEP||22);
function craft(own,w){for(const i in own){const o=S.owned(own)[i]||0;if(!i.includes('-')&&o>3){const n=Math.min(own[i],o-3);own[i]-=n;w.s+=n*E.scrap[byId[i].r];if(own[i]<1)delete own[i]}}
 if(!UPS)return;while(S.usable(own)>KEEP){const i=Object.keys(own).filter(i=>!i.includes('-')&&S.owned(own)[i]>1&&!build(own).includes(i)).sort((a,b)=>E.scrap[byId[a].r]-E.scrap[byId[b].r])[0];if(!i)break;if(--own[i]<1)delete own[i];w.s+=E.scrap[byId[i].r]}
 for(;;){const kind=w.s>=5&&rnd()<.5?'skill':w.s>=3?'stat':'';if(!kind)break;const d=build(own).filter(i=>S.choices(i,kind).length);if(!d.length)break;const i=d[Math.floor(rnd()*Math.min(6,d.length))],to=S.upgrade(i,kind,rnd);w.s-=E[kind];if(--own[i]<1)delete own[i];own[to]=(own[to]||0)+1;T.ups++}}
for(let p=0;p<+P;p++){const own={};S.starter(rnd).forEach(i=>own[i]=1);const w={s:0};let bank=0,first=0,vol=0,box=0;const add=()=>S.polish(S.pack(rnd),rnd).forEach(c=>own[c]=(own[c]||0)+1);
for(let run=0;run<+R;run++){let coins=0,stage=0,end='',deck=null,hold=[];const dc=i=>deck.filter(x=>S.base(x)==S.base(i)).length,cnt=(a,i)=>a.filter(x=>x==i).length;
 const price=()=>box?E.slot+E.slotStep*(box-E.boxSize):E.box;while(box<+RES&&bank>=price()){bank-=price();box=box?box+1:E.boxSize}
 while(!end){while((stage==0||E.packsMidRun)&&bank>=E.price){bank-=E.price;add()}if(!deck)craft(own,w);
  if(S.usable(own)<15){end='short';break}
  if(+CASH&&stage>=+CASH&&S.usable(own)<15+2.2*(7-stage)){end='cash';break}
  if(!deck){deck=build(own);if(deck.length<15)throw Error('deck');const left={...own};for(const i of deck)if(--left[i]<1)delete left[i];hold=box?build(left).slice(0,box):[]}
  while(deck.length<15){const h=hold.findIndex(i=>dc(i)<3);if(h>=0){deck.push(...hold.splice(h,1));T.picked=(T.picked||0)+1;continue}const pool=Object.keys(own).flatMap(i=>dc(i)<3?Array(Math.max(0,own[i]-cnt(deck,i)-cnt(hold,i))).fill(i):[]);if(!pool.length)throw Error('pool');deck.push(pool[Math.floor(rnd()*pool.length)]);T.random=(T.random||0)+1}
  const r=S.RIVALS[stage],s=game(deck.slice(),S.rivalDeck(r,vol),+K,r.skill,r.hp+4*vol);T.m++;for(const i of s.p[0].torn){own[i]--;deck.splice(deck.lastIndexOf(i),1);T.lost++;if(byId[i].up)T.upl++;if(byId[i].r=='R')T.lostR++}for(const i in own)if(own[i]<1)delete own[i];
  if(s.over=='draw')continue;st[stage][s.over=='a'?0:1]++;
  if(s.over=='b'){end='lost';coins=0;break}coins+=S.purse(stage,vol);stage++;if(stage==7){end='clear';if(!first)first=run+1}}
 bank+=coins;T.ends[end]=(T.ends[end]||0)+1;(reach[run]=reach[run]||[]).push(stage);
 if(S.usable(own)<15){T.pity++;for(let i=0;i<E.pity;i++)add();while(S.usable(own)<15)add()}
 (size[run]=size[run]||[]).push(S.usable(own))}
clear.push(first||'-')}
const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
console.log('reserve',RES,'picked',T.picked||0,'random',T.random||0,'skill',K,'cash out from',CASH,'pay',E.win+'+'+E.step,'bad',bad,'rounds',(T.rounds/T.m).toFixed(1),'ties',(100*T.tie/T.clash).toFixed(1)+'%','lost to dice/match',(T.tieLost/T.m).toFixed(2),'cards lost/match',(T.lost/T.m).toFixed(2),'rares',(T.lostR/T.m).toFixed(2),'decided by cards',T.cards,'of',T.m,'ends',JSON.stringify(T.ends),'pity',T.pity,'upgrades',T.ups,'upgraded cards lost',T.upl,'\nwin%',st.map(([w,l],i)=>S.RIVALS[i].id+':'+(100*w/(w+l)|0)+'('+(w+l)+')').join(' '),'\navg rivals beaten by run',reach.map(av).join(' '),'\ncollection',size.map(av).join(' '),'\nfirst clear on run',clear.join(' '));
