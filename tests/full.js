const {chromium}=require('playwright');
const [,,W='1280',H='800',tag='f',riv='pim',sec='70']=process.argv;
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:+W,height:+H}});
p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.split('\n')[1]));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,200)));
const s=n=>p.screenshot({path:`/tmp/f_${tag}_${n}.jpg`,type:'jpeg',quality:80});
await p.goto('http://localhost:8123/');await p.waitForFunction(()=>window.__qa);
await p.evaluate(()=>{const s=__qa.save();s.seen=true;s.all=true;__qa.arena.setSpeed(12)});
await p.click('[data-go=deck]');await p.waitForTimeout(2500);await s('deck');
if(tag=='f'){await p.click('.list button');await p.click('[data-auto]');console.log('deck',await p.evaluate(()=>__qa.save().decks[0].length));await p.click('[data-clear]');await p.click('[data-go=rivals]');await p.click('[data-duel=pim]');await p.waitForTimeout(200);console.log('incomplete deck toast:',await p.textContent('.toast'));await p.click('[data-auto]');}
await p.click('[data-go=rivals]');await p.waitForTimeout(1200);await s('rivals');await p.click(`[data-duel=${riv}]`);
if(process.argv[7])await p.waitForFunction(()=>__qa.state().busy===false),await p.evaluate(()=>{const s=__qa.save().duel.s;s.p[0].ink.push(...'ETHDETHD');s.p[1].hp=9;s.p[0].st={bleed:2,rally:1,daze:0};delete s.p[0].st.daze;s.p[0].deck.push(s.p[0].hand.pop());const d=s.p[0].deck,i=d.findIndex(x=>Sim.burstOf(Sim.byId[x]));if(i>=0)s.p[0].hand.unshift(...d.splice(i,1));else s.p[0].hand.push(d.pop())});
const t0=Date.now();let n=0,bst=0,resumed=false,won=false;
while(Date.now()-t0<+sec*1000){const st=await p.evaluate(()=>({...__qa.state(),m:!!document.querySelector('.res')}));
if(st.m){won=true;break}
if(st.busy===false){
 if(n===2&&tag=='f'&&!resumed){resumed=true;await p.reload();await p.waitForFunction(()=>window.__qa);await p.evaluate(()=>__qa.arena.setSpeed(12));await p.click('[data-go=resume]');console.log('resumed at',JSON.stringify(await p.evaluate(()=>__qa.state())));continue}
 const k=n==0?1:1+Math.floor(Math.random()*4);await p.keyboard.press(String(k));
 const can=await p.$('[data-play=burst]:not([disabled])');if(can){bst++;if(bst==1){await p.waitForTimeout(150);await s('burst')}await can.click()}else await p.keyboard.press('Enter');n++;
 if(n==4){await p.waitForTimeout(500);await s('mid')}}
await p.waitForTimeout(60)}
await p.waitForTimeout(1500);await s('res');console.log(tag,riv,won?'finished':'NOT FINISHED','rounds',n,'bursts',bst,JSON.stringify(await p.evaluate(()=>{const s=__qa.save();return{...__qa.state(),owned:s.owned.length,duel:s.duel,beat:s.beat,l:s.losses,st:__qa.arena.stats(),sw:document.documentElement.scrollWidth}})));
await b.close()})()
