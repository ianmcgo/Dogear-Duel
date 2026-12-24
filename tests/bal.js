const S=require('../sim.js');const N=+process.argv[2]||1500;
let seed=1;const rs={rng:99};const rnd=()=>S.rand(rs);
for(const r of S.RIVALS){if(new Set(r.deck).size!==15||r.deck.some(i=>!S.byId[i]))console.log('BAD DECK',r.id,r.deck.length)}
if(new Set(S.STARTER).size!==15||[...S.STARTER,...S.STARTER_EXTRA].some(i=>!S.byId[i]))console.log('BAD STARTER');
const w={},n={},bu={};let rounds=0,dr=0,bad=0,hist={};
function game(a,b,sa,sb,o={}){const s=S.create({seed:seed++,a,b,...o});let k=0;while(!s.over&&k++<60){const pk=[S.think(s,0,sa,rnd),S.think(s,1,sb,rnd)];pk.forEach(p=>{if(p.burst)bu[p.id]=(bu[p.id]||0)+1});S.step(s,pk);const i=S.invariants(s);if(i.length){bad++;if(bad<5)console.log(i)}}if(!s.over)bad++;s.k=k;return s}
const all=S.CARDS.map(c=>c.id);
for(let g=0;g<N;g++){const d=[0,1].map(()=>S.shuffle(rs,all.slice()).slice(0,15));const s=game(...d,.8,.8);rounds+=s.k;hist[s.k]=(hist[s.k]||0)+1;if(s.over=='draw')dr++;d.forEach((x,i)=>x.forEach(c=>{n[c]=(n[c]||0)+1;if(s.over==(i?'b':'a'))w[c]=(w[c]||0)+1}))}
console.log('bad',bad,'avg rounds',rounds/N,'draws',dr/N,JSON.stringify(hist));
console.log(all.map(c=>[c,+(w[c]/n[c]*100).toFixed(0),bu[c]||0]).sort((a,b)=>b[1]-a[1]).map(x=>x.join(':')).join(' '));
for(const r of S.RIVALS){let o={};for(const sk of [.3,.8]){let x=0;for(let g=0;g<150;g++)if(game(S.STARTER,r.deck,sk,r.skill,{hpB:r.hp||24}).over=='a')x++;o['starter@'+sk]=(x/1.5).toFixed(0)}console.log(r.id,o)}
for(const [u,v] of [[1,0],[1,.5]]){let x=0;for(let g=0;g<200;g++)if(game(S.STARTER,S.STARTER,u,v).over=='a')x++;console.log('skill',u,v,x/2)}
