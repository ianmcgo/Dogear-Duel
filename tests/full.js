const {chromium}=require('playwright'),A=require('assert');
const [,,W='1280',H='800',tag='f',sec='80']=process.argv;
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:+W,height:+H}});
if(process.env.FLAT)await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:g.call(this,k,...a)}});
p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.split('\n')[1]));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,200)));
const s=n=>p.screenshot({path:`/tmp/f_${tag}_${n}.jpg`,type:'jpeg',quality:80}),S=()=>p.evaluate(()=>__qa.save()),n=o=>Object.values(o).reduce((a,b)=>a+b,0);
await p.goto('http://localhost:8123/');await p.waitForFunction(()=>window.__qa);await p.evaluate(()=>{__qa.save().seen=true});
await p.click('[data-begin]');await p.click('[data-go=rivals]');await p.click('[data-duel=pim]');
let rounds=0,shots=0,reloaded=false,won=false,before=await S();const t0=Date.now();
while(Date.now()-t0<+sec*1000){
 const q=await p.evaluate(()=>({...__qa.state(),m:!!document.querySelector('.res')}));if(q.m){won=true;break}
 if(q.busy===false){
  if(rounds===2&&!reloaded){reloaded=true;const a=await S();await p.reload();await p.waitForFunction(()=>window.__qa);A.deepEqual((await S()).own,a.own);await p.click('[data-begin]');await p.click('[data-go=resume]');continue}
  const own=n((await S()).own);await p.evaluate(f=>__qa.arena.setSpeed(f?1:12),shots<1);await p.keyboard.press(String(1+rounds%3));await p.keyboard.press('Enter');rounds++;
  const a=await S(),torn=own-n(a.own);A(torn===0||torn===1);A(a.decks.every(d=>d.every(i=>d.filter(x=>x===i).length<=a.own[i])));
  if(shots<1){const g=await p.waitForSelector('.shr',{timeout:14000}).catch(()=>0);if(g){shots++;for(let i=0;i<4;i++){await p.waitForTimeout(150);await s('shred'+i)}}await p.evaluate(()=>__qa.arena.setSpeed(12))}
 }
 await p.waitForTimeout(60)}
await p.waitForTimeout(1500);await s('res');const v=await S();if(won)A(!await p.$('.dlg [data-go=shop]'));
console.log(tag,won?'finished':'NOT FINISHED','rounds',rounds,'cards',n(before.own),'->',n(v.own),'stage',v.stage,'run',v.run,'bank',v.bank,'free',v.free,'live',v.live,'duel',v.duel);await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
