const S=require('../sim.js');const [,,sd='1',P='12',R='12',K='.6',CASH='0']=process.argv;const rs={rng:+sd*77},rnd=()=>S.rand(rs);let seed=+sd*1e6,bad=0;
const E=S.ECON;if(process.env.PAY)[E.win,E.step]=process.env.PAY.split(',').map(Number);const byId=S.byId;const T={m:0,lost:0,lostR:0,cards:0,rounds:0,ends:{},pity:0},st=S.RIVALS.map(()=>[0,0]),reach=[],clear=[],size=[];
function game(a,b,sk,rk,hp){const s=S.create({seed:seed++,a,b,hpB:hp});let k=0;while(!s.over&&k++<80){S.step(s,[S.think(s,0,sk,rnd),S.think(s,1,rk,rnd)]);const i=S.invariants(s);if(i.length){bad++;if(bad<4)console.log(i)}}T.rounds+=k;if(!s.over)bad++;if(s.why=='cards')T.cards++;return s}
function build(own){const n={};for(const i in own)if(byId[i].ink!='B')n[byId[i].ink]=(n[byId[i].ink]||0)+Math.min(3,own[i])*({C:1,U:1.5,R:2.5})[byId[i].r];const best=Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);const v=i=>({C:0,U:1.2,R:3})[byId[i].r]+(best.includes(byId[i].ink)?1.5:0)+(byId[i].ink=='B'?.8:0);return Object.entries(own).flatMap(([i,k])=>Array(Math.min(3,k)).fill(i)).sort((a,b)=>v(b)-v(a)).slice(0,15)}
for(let p=0;p<+P;p++){const own={};S.starter(rnd).forEach(i=>own[i]=1);let bank=0,first=0,vol=0;const add=()=>S.pack(rnd).forEach(c=>own[c]=(own[c]||0)+1);
for(let run=0;run<+R;run++){let coins=0,stage=0,end='';
 while(!end){while((stage==0||E.packsMidRun)&&bank>=E.price){bank-=E.price;add();for(const i in own)while(own[i]>3){own[i]--;bank+=E.shred[byId[i].r]}}
  if(S.usable(own)<15){end='short';break}
  if(+CASH&&stage>=+CASH&&S.usable(own)<15+2.2*(7-stage)){end='cash';break}
  const r=S.RIVALS[stage],s=game(build(own),S.rivalDeck(r,vol),+K,r.skill,r.hp+4*vol);T.m++;for(const i of s.p[0].torn){own[i]--;T.lost++;if(byId[i].r=='R')T.lostR++}for(const i in own)if(own[i]<1)delete own[i];
  if(s.over=='draw')continue;st[stage][s.over=='a'?0:1]++;
  if(s.over=='b'){end='lost';coins=0;break}coins+=S.purse(stage,vol);stage++;if(stage==7){end='clear';if(!first)first=run+1}}
 bank+=coins;T.ends[end]=(T.ends[end]||0)+1;(reach[run]=reach[run]||[]).push(stage);
 if(S.usable(own)<15){T.pity++;for(let i=0;i<E.pity;i++)add();while(S.usable(own)<15)add()}
 (size[run]=size[run]||[]).push(S.usable(own))}
clear.push(first||'-')}
const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
console.log('skill',K,'cash out from',CASH,'pay',E.win+'+'+E.step,'bad',bad,'rounds',(T.rounds/T.m).toFixed(1),'cards lost/match',(T.lost/T.m).toFixed(2),'rares',(T.lostR/T.m).toFixed(2),'decided by cards',T.cards,'of',T.m,'ends',JSON.stringify(T.ends),'pity',T.pity,'\nwin%',st.map(([w,l],i)=>S.RIVALS[i].id+':'+(100*w/(w+l)|0)+'('+(w+l)+')').join(' '),'\navg rivals beaten by run',reach.map(av).join(' '),'\ncollection',size.map(av).join(' '),'\nfirst clear on run',clear.join(' '));
