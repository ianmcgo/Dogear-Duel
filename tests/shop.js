const {chromium}=require('playwright');
const [,,W='1280',H='800',tag='d']=process.argv,A=require('assert');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+W,height:+H}});
if(process.env.FLAT)await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:g.call(this,k,...a)}});
p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.split('\n')[1]));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,200)));
const s=n=>p.screenshot({path:`/tmp/p_${tag}_${n}.jpg`,type:'jpeg',quality:80}),S=()=>p.evaluate(()=>__qa.save());
await p.addInitScript(()=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('dogear.v1',JSON.stringify({v:1,owned:['frog1'],decks:[[],[],[]],set:{music:0,sfx:0,speed:2.6,calm:false}}))}});
await p.goto('http://localhost:8123/');await p.waitForFunction(()=>window.__qa);await p.waitForTimeout(1200);await s('notice');
let v=await S();A.equal(Object.keys(v.own).length,15);A.equal(v.bank,0);A.equal(v.set.speed,2.6);A(await p.evaluate(()=>!!localStorage.getItem('dogear.v1')));
await p.click('[data-close]');await s('title');
await p.click('[data-go=shop]');A(await p.isDisabled('#buy'));await p.evaluate(()=>{__qa.save().bank=300;__qa.arena.setSpeed(1)});
const menu=async g=>{await p.click('.hd [data-go=title]');await p.click(`.menu [data-go=${g}]`)};
A.deepEqual(await p.$$eval('.hd button',b=>b.map(x=>x.textContent)),['Main menu']);A(!await p.$('.risk'));await menu('deck');A.deepEqual(await p.$$eval('.hd button',b=>b.map(x=>x.textContent)),['Main menu']);await menu('shop');await p.waitForTimeout(300);await s('shop');
await p.click('#buy');await p.waitForTimeout(400);await s('pay');await p.waitForTimeout(600);await s('drop');await p.waitForSelector('.bigpack');await p.waitForTimeout(300);await s('pack');
v=await S();A.equal(v.bank,290);A.equal(Object.values(v.own).reduce((a,b)=>a+b),18);
await p.keyboard.press('Escape');A(await p.$('.bigpack'));
await p.click('.bigpack');await p.waitForSelector('.pulls');await p.waitForTimeout(700);await s('down');
await p.click('[data-turn="0"]');await p.waitForTimeout(350);await p.click('[data-turn=all]');await p.waitForSelector('[data-more]');await p.waitForTimeout(500);await s('up');
await p.evaluate(()=>__qa.arena.setSpeed(20));let rare=false;
for(let i=0;i<12;i++){await p.click('[data-more]');await p.waitForSelector('.bigpack');await p.click('.rip .menu [data-rip]');await p.waitForSelector('[data-turn=all]');await p.click('[data-turn=all]');await p.waitForSelector('[data-more]');if(!rare&&await p.$('.g-R')){rare=true;await p.waitForTimeout(400);await s('rare')}}
v=await S();A.equal(v.bank,300-130);A.equal(Object.values(v.own).reduce((a,b)=>a+b),15+39);
await p.click('.dlg .menu [data-go=shop]');await p.waitForTimeout(200);await s('shop2');
await menu('deck');await p.waitForTimeout(500);await s('deck');
await p.evaluate(()=>{const s=__qa.save();s.own.frog1=5;s.own.moth1=2});await p.click('[data-filt=dup]');await p.click('[data-clear]');
for(let i=0;i<3;i++)await p.click('#p-frog1');A(await p.isDisabled('#p-frog1'));await p.click('#g-frog1');A.match(await p.textContent('.toast'),/up to 3/);
v=await S();A.equal(v.decks[0].filter(x=>x=='frog1').length,3);
const c0=v.bank;await p.click('#s-frog1');v=await S();A.equal(v.own.frog1,4);A.equal(v.bank,c0+1);
await p.click('#c-frog1');v=await S();A.equal(v.decks[0].length,2);await p.click('#over');v=await S();A(Object.values(v.own).every(n=>n<=3));
await p.click('[data-auto]');v=await S();A.equal(v.decks[0].length,15);for(const x of v.decks[0])A(v.decks[0].filter(y=>y==x).length<=Math.min(3,v.own[x]));
await p.click('[data-filt=dup]');await p.waitForTimeout(400);await s('dup');
const snap=JSON.stringify(await S());await p.reload();await p.waitForFunction(()=>window.__qa);A.equal(JSON.stringify(await S()),snap);A(!await p.$('.dlg'));
await p.evaluate(()=>{const s=__qa.save();s.seen=true;s.live=true;s.stage=3;s.run=59});await p.click('.menu [data-go=shop]');A(await p.isDisabled('#buy'));await s('shut');await p.click('.hd [data-go=title]');await p.click('.menu [data-go=rivals]');await p.waitForTimeout(400);await s('rivals');
await p.click('[data-cash]');await p.waitForTimeout(300);await s('cash');v=await S();A.equal(v.run,0);A.equal(v.stage,0);A(!v.live);
await p.evaluate(()=>{const s=__qa.save();s.own={frog1:3,owl1:3,cat1:2};s.bank=0;s.run=4;s.live=true;s.stage=2;s.decks=[[],[],[]]});await p.click('.dlg [data-go=title]');await p.click('.menu [data-go=rivals]');await p.waitForTimeout(300);await s('short');v=await S();A.equal(v.free,5);A.equal(v.bank,4);A.equal(v.stage,0);
await p.click('.dlg [data-go=title]');await p.waitForTimeout(300);await s('free');await p.click('.menu [data-go=shop]');for(let i=0;i<5;i++){await p.click(i?'[data-more]':'#buy');await p.waitForSelector('.bigpack');await p.click('.rip .menu [data-rip]');await p.waitForSelector('[data-turn=all]');await p.click('[data-turn=all]');await p.waitForSelector('.menu [data-go=shop]')}
v=await S();A.equal(v.free,0);A.equal(v.bank,4);A.equal(Object.values(v.own).reduce((a,b)=>a+b),23);
await p.click('.dlg .menu [data-go=shop]');await p.click('.hd [data-go=title]');
A.deepEqual(await p.$$eval('.links a',a=>a.map(x=>[x.textContent,x.href,x.target])),[['Website','https://ianmcgo.github.io/website/','_blank'],['Patreon','https://www.patreon.com/cw/ianmcg','_blank']]);
const fs=require('fs'),f=`/tmp/save_${tag}.json`,load=async x=>{const c=p.waitForEvent('filechooser');await p.click('[data-import]');await (await c).setFiles({name:'s.json',mimeType:'application/json',buffer:Buffer.from(typeof x==='string'?x:JSON.stringify(x))})};
await p.click('.menu [data-go=set]');await p.waitForTimeout(300);await s('set');const dl=p.waitForEvent('download');await p.click('[data-export]');await (await dl).saveAs(f);const file=JSON.parse(fs.readFileSync(f)),saved=await S();A.deepEqual(file.save,saved);
for(const bad of ['nope','{}','[]','null',{...file,game:'x'},{...file,save:{...file.save,own:{'<img src=x>':1}}},{...file,save:{...file.save,own:{constructor:1}}},{...file,save:{...file.save,v:9}}]){await load(bad);await p.waitForFunction(()=>/isn't a Dogear/.test(document.querySelector('.toast')?.textContent));A.deepEqual(await S(),saved);await p.evaluate(()=>document.querySelector('.toast').remove())}
await p.evaluate(()=>{const s=__qa.save();s.bank=999;s.own={frog1:1}});await load(file);await p.waitForSelector('[data-load]');await p.waitForTimeout(300);await s('load');await p.click('[data-close]');A.equal((await S()).bank,999);
await p.click('.menu [data-go=set]');const odd=structuredClone(file);odd.save.bank=-5;odd.save.stage='<b>';odd.save.duel={r:'pim',s:{}};odd.save.live=true;odd.save.decks=[['frog1','frog1','frog1','frog1'],null];await load(odd);await p.click('[data-load]');v=await S();A.equal(v.bank,0);A.equal(v.stage,0);A.equal(v.duel,null);A(v.decks[0].length<=3);
await p.click('.menu [data-go=set]');await load(file);await p.click('[data-load]');A.deepEqual(await S(),saved);
A(!await p.$('.fresh'));await p.route('**/version.json*',r=>r.fulfill({json:{version:99}}));await p.reload();await p.waitForSelector('[data-refresh]');await p.waitForTimeout(500);await s('new');A.deepEqual(await S(),saved);await p.unroute('**/version.json*');await Promise.all([p.waitForNavigation(),p.click('[data-refresh]')]);await p.waitForFunction(()=>window.__qa);await p.waitForTimeout(400);A(!await p.$('.fresh'));A.deepEqual(await S(),saved);
console.log(tag,'ok','sw',await p.evaluate(()=>document.documentElement.scrollWidth));await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
