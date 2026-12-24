const {chromium}=require('playwright'),A=require('assert');const [,,W='384',H='650',tag='t']=process.argv;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:+W,height:+H}});p.on('pageerror',e=>{console.log('ERR',e.stack.slice(0,400));process.exitCode=1});
if(process.env.FLAT)await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:g.call(this,k,...a)}});
const s=async n=>{await p.waitForTimeout(400);await p.screenshot({path:`/tmp/${tag}_${n}.jpg`,type:'jpeg',quality:85})},ready=()=>p.waitForFunction(()=>__qa.state().busy===false,null,{timeout:40000});
const sv=()=>p.evaluate(()=>{const {seen,set,...x}=__qa.save();return JSON.stringify(x)});
await p.goto('http://localhost:8123/');await p.waitForFunction(()=>window.__qa);await p.evaluate(()=>{const s=__qa.save();s.set.music=s.set.sfx=0;__qa.arena.setSpeed(5)});const was=await sv();
await p.click('[data-begin]');A.equal(await p.textContent('.dlg h2'),'New here?');await s('offer');await p.click('[data-tut]');
for(let k=0;k<3;k++){await ready();A.equal(await p.evaluate(()=>__qa.state().tut),k);A.equal((await p.$$('.hand .card:not([disabled])')).length,1);await s('a'+k);
const over=await p.evaluate(()=>{const e=document.querySelector('.say').getBoundingClientRect(),h=document.querySelector('.hand').getBoundingClientRect(),r=document.querySelector('.rhand').getBoundingClientRect();return [e.top-r.bottom,h.top-e.bottom,innerHeight-document.querySelector('.foot').getBoundingClientRect().bottom].map(Math.round)});console.log('gaps',over.join(' '));
await p.keyboard.press('1');await p.click('.hand .card:not([disabled])');await s('b'+k);if(k===2){A(await p.isDisabled('[data-play=""]'));await p.keyboard.press('Enter')}await p.click(k===2?'[data-play=burst]':'[data-play]')}
await p.waitForSelector('.res',{timeout:40000});await s('end');A.equal(await sv(),was,'the tutorial changed the save');A.equal(await p.evaluate(()=>__qa.state().over),'a');
await p.click('.res [data-go=title]');A.equal(await sv(),was);await p.click('[data-go=set]');await p.click('[data-go=how]');await s('how');await p.click('[data-tut]');await ready();await p.click('[data-skip]');A.equal(await p.evaluate(()=>__qa.state().screen),'title');A.equal(await sv(),was);
await p.reload();await p.waitForFunction(()=>window.__qa);await p.click('[data-begin]');A(!await p.$('.dlg'));console.log(tag,'tutorial ok');await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)});
