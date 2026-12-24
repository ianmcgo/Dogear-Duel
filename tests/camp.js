const S=require('../sim.js');const [,,sd='1',P='12',R='12',K='.6']=process.argv;const rs={rng:+sd*77},rnd=()=>S.rand(rs);let seed=+sd*1e6,bad=0;
const E=S.ECON;if(process.env.PAY)[E.win,E.step]=process.env.PAY.split(',').map(Number);if(process.env.MID)E.packsMidRun=true;const HP=+(process.env.HP||0),SK=+(process.env.SK||1);const byId=S.byId,SKL=process.env.SKL&&JSON.parse(process.env.SKL);const T={tie:0,clash:0,tieLost:0,m:0,lost:0,lostR:0,cards:0,rounds:0,ends:{},pity:0,ups:0,upl:0},st=S.RIVALS.map(()=>[0,0]),reach=[],clear=[],size=[];
function game(a,b,sk,rk,hp,hpA){const s=S.create({seed:seed++,a,b,hpA,hpB:hp});let k=0;while(!s.over&&k++<80){const L=S.step(s,[S.think(s,0,sk,rnd),S.think(s,1,rk,rnd)]);T.clash++;if(L.some(e=>e.k==='dice')){T.tie++;if(L.some(e=>e.k==='shred'&&e.who===0))T.tieLost++}const i=S.invariants(s);if(i.length){bad++;if(bad<4)console.log(i)}}T.rounds+=k;if(!s.over)bad++;if(s.round>=14)T.tear=(T.tear||0)+1;(T.rl=T.rl||{})[hpA]=(T.rl[hpA]||[0,0]).map((x,i)=>x+(i?1:k));if(s.why=='cards')T.cards++;return s}
function build(own){const n={};for(const i in own)if(byId[i].ink!='B')n[byId[i].ink]=(n[byId[i].ink]||0)+Math.min(3,own[i])*({C:1,U:1.5,R:2.5})[byId[i].r];const best=Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);const v=i=>({C:0,U:1.2,R:3})[byId[i].r]+(byId[i].up?.n||0)+(best.includes(byId[i].ink)?1.5:0)+(byId[i].ink=='B'?.8:0);return Object.entries(own).flatMap(([i,k])=>Array(Math.min(3,k)).fill(i)).sort((a,b)=>v(b)-v(a)).reduce((d,i)=>d.length<15&&d.filter(x=>S.base(x)==S.base(i)).length<3?[...d,i]:d,[])}
const RES=process.env.RES||'3',UPS=process.env.UPS!=='0',KEEP=+(process.env.KEEP||22);
function craft(own,w){for(const i in own){const o=S.owned(own)[i]||0;if(!i.includes('-')&&o>3){const n=Math.min(own[i],o-3);own[i]-=n;w.s+=n*E.scrap[byId[i].r];if(own[i]<1)delete own[i]}}
 if(!UPS)return;while(S.usable(own)>KEEP){const i=Object.keys(own).filter(i=>!i.includes('-')&&S.owned(own)[i]>1&&!build(own).includes(i)).sort((a,b)=>E.scrap[byId[a].r]-E.scrap[byId[b].r])[0];if(!i)break;if(--own[i]<1)delete own[i];w.s+=E.scrap[byId[i].r]}
 for(;;){const kind=w.s>=5&&rnd()<.5?'skill':w.s>=3?'stat':'';if(!kind)break;const d=build(own).filter(i=>S.choices(i,kind).length);if(!d.length)break;const i=d[Math.floor(rnd()*Math.min(6,d.length))],to=S.upgrade(i,kind,rnd);w.s-=E[kind];if(--own[i]<1)delete own[i];own[to]=(own[to]||0)+1;T.ups++}}
const MODE=process.env.MODE||'run',Q={rooms:{},coin:0,lostc:0,dun:0,duels:0,cards0:0,cards1:0,packs:0,soloWin:0};
for(let p=0;p<+P;p++){const own={};S.starter(rnd).forEach(i=>own[i]=1);const w={s:0},m0=T.m;let bank=0,first=0,vol=0,box=0,best=0;const add=()=>S.polish(S.pack(rnd),rnd).forEach(c=>own[c]=(own[c]||0)+1),gain=n=>{bank+=n;Q.coin+=n};
for(let run=0;run<+R;run++){let stage=0,end='',deck=null,hold=[],solo=MODE=='solo'||MODE=='mix'&&run%2==1;const mode=solo?'solo':'run';
 const dc=i=>deck.filter(x=>S.base(x)==S.base(i)).length,cnt=(a,i)=>a.filter(x=>x==i).length,price=()=>box?E.slot+E.slotStep*(box-E.boxSize):E.box;
 while(box<+RES&&bank>=price()){bank-=price();box=box?box+1:E.boxSize}while(bank>=E.price){bank-=E.price;Q.packs++;add()}craft(own,w);
 if(solo){const L=process.env.L;stage=L?Math.min(+L,best):best;while(stage&&S.usable(own)<S.need(stage)+3)stage--}
 deck=build(own);if(deck.length<15)throw Error('deck');const left={...own};for(const i of deck)if(--left[i]<1)delete left[i];hold=box?build(left).slice(0,box):[];
 const fill=N=>{while(deck.length<N){const h=hold.findIndex(i=>dc(i)<3);if(h>=0){deck.push(...hold.splice(h,1));T.picked=(T.picked||0)+1;continue}const pool=Object.keys(own).flatMap(i=>dc(i)<3?Array(Math.max(0,own[i]-cnt(deck,i)-cnt(hold,i))).fill(i):[]);if(!pool.length)return;deck.push(pool[Math.floor(rnd()*pool.length)]);T.random=(T.random||0)+1}};
 const lose=i=>{own[i]--;if(own[i]<1)delete own[i];deck.splice(deck.lastIndexOf(i),1);T.lost++;if(byId[i].up)T.upl++;if(byId[i].r=='R')T.lostR++};
 const V=solo?0:vol,fight=(r,mid)=>{for(;;){fill(S.need(stage));if(!deck.length)return 'short';const s=game(deck.slice(),S.rivalDeck(r,V),+K,SKL?SKL[r.lv]:S.wits(r,V)*SK,S.life(r.lv)+HP,S.life(r.lv));T.m++;for(const i of s.p[0].torn)lose(i);if(s.over=='draw')continue;st[S.RIVALS.indexOf(r)][s.over=='a'?0:1]++;if(s.over=='b')return 'lost';gain(S.reward(stage,V,mode,mid));return ''}};
 while(!end){const N=S.need(stage);if(S.usable(own)<N){end='short';break}fill(N);if(deck.length<N){end='short';break}
  const d={...S.dungeon(mode,rnd),at:[]},F=S.foes(stage),boss=F[Math.floor(rnd()*3)];let fought=0;Q.dun++;
  for(let i=0;i<S.DUN.rows&&!end;i++){const o=S.doors(d),x=o[Math.floor(rnd()*o.length)];let k=d.rooms[i][x];d.at.push(x);if(k=='f'&&fought)k='e';Q.rooms[k]=(Q.rooms[k]||0)+1;
   if(k=='c')gain(S.loot('c',stage,mode,rnd));else if(k=='s')w.s+=S.loot('s',stage,mode,rnd);
   else if(k=='k'){const c=S.polish(S.pack(rnd),rnd).sort((a,b)=>'CUR'.indexOf(byId[b].r)-'CUR'.indexOf(byId[a].r))[0];own[c]=(own[c]||0)+1;if(deck.length<N&&dc(c)<3)deck.push(c)}
   else if(k=='g'){const n=Math.min(bank,S.loot('g',stage,mode,rnd));bank-=n;Q.lostc+=n}else if(k=='h')w.s-=Math.min(w.s,S.loot('h',stage,mode,rnd));
   else if(k=='x'&&deck.length>1)lose(S.shuffle(rs,deck.slice()).slice(0,3).sort((a,b)=>'CUR'.indexOf(byId[a].r)-'CUR'.indexOf(byId[b].r))[0]);
   else if(k=='f'){fought=1;Q.duels++;const g=F.filter(r=>r!=boss);end=fight(g[Math.floor(rnd()*2)],1)}}
  if(end)break;Q.duels++;end=fight(boss,0);if(end)break;stage++;best=Math.max(best,Math.min(S.LEVELS-1,stage));if(solo){end='solo';Q.soloWin++;if(stage==S.LEVELS&&!first)first=run+1}else if(stage==S.LEVELS){end='clear';if(!first){first=run+1;T.fm=(T.fm||[]).concat(T.m-m0)}vol++}}
 if(end=='lost'&&!solo)vol=0;
 T.ends[end]=(T.ends[end]||0)+1;(reach[run]=reach[run]||[]).push(stage);
 if(S.usable(own)<15){T.pity++;for(let i=0;i<E.pity;i++)add();while(S.usable(own)<15)add()}
 (size[run]=size[run]||[]).push(S.usable(own))}
clear.push(first||'-')}
const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
console.log('reserve',RES,'picked',T.picked||0,'random',T.random||0,'skill',K,'pay',E.win+'+'+E.step,'bad',bad,'rounds',(T.rounds/T.m).toFixed(1),'ties',(100*T.tie/T.clash).toFixed(1)+'%','lost to dice/match',(T.tieLost/T.m).toFixed(2),'cards lost/match',(T.lost/T.m).toFixed(2),'rares',(T.lostR/T.m).toFixed(2),'decided by cards',T.cards,'of',T.m,'ends',JSON.stringify(T.ends),'pity',T.pity,'upgrades',T.ups,'upgraded cards lost',T.upl,'\nwin%',st.map(([w,l],i)=>S.RIVALS[i].id+':'+(100*w/(w+l)|0)+'('+(w+l)+')').join(' '),'\navg rivals beaten by run',reach.map(av).join(' '),'\ncollection',size.map(av).join(' '),'\nfirst clear on run',clear.join(' '),'after duels',T.fm?T.fm.sort((a,b)=>a-b).join(' '):'-','\nshare of runs that beat every level',((T.ends.clear||0)/(P*R)*100).toFixed(1)+'%');

console.log('mode',MODE,'rooms',JSON.stringify(Q.rooms),'dungeons',Q.dun,'duels/dungeon',(Q.duels/Q.dun).toFixed(2),'coins won/duel',(Q.coin/Q.duels).toFixed(1),'lost to traps/duel',(Q.lostc/Q.duels).toFixed(1),'packs/duel',(Q.packs/Q.duels).toFixed(2));
console.log('rounds by player HP',Object.entries(T.rl).map(([h,[k,n]])=>h+':'+(k/n).toFixed(1)).join(' '),'duels that reached the tearing pages',T.tear||0);
