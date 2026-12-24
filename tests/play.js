const {chromium}=require('playwright');
const [,,W='1280',H='800',tag='d',rounds='2']=process.argv;
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:+W,height:+H}});
p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.split('\n')[1]));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|GL Driver/.test(m.text())&&console.log(m.type(),m.text().slice(0,200)));p.on('response',r=>r.status()>399&&console.log(r.status(),r.url()));p.on('requestfailed',r=>console.log('FAIL',r.url().slice(0,90)));
const s=n=>p.screenshot({path:`/tmp/s_${tag}_${n}.jpg`,type:'jpeg',quality:80});
await p.goto('http://localhost:8123/');await p.waitForFunction(()=>window.__qa);await p.waitForTimeout(3500);await s('title');
await p.click('[data-go=rivals]');await p.waitForTimeout(500);await s('rivals');
await p.click('[data-duel=pim]');await p.waitForTimeout(500);await s('how');
await p.click('.dlg [data-duel]');
for(let r=0;r<+rounds;r++){await p.waitForFunction(()=>__qa.state().busy===false,null,{timeout:60000});await p.waitForTimeout(400);
await p.click('.hand .card:nth-child('+(r%4+1)+')');await p.waitForTimeout(350);await s('pick'+r);await p.click('[data-play]');
for(let i=0;i<4;i++){await p.waitForTimeout(1500);if(r<2)await s('r'+r+'_'+i)}}
console.log(JSON.stringify(await p.evaluate(()=>({...__qa.state(),snd:__qa.Sound.state(),st:__qa.arena.stats?.(),sw:document.documentElement.scrollWidth}))));
await b.close()})()
