const {chromium}=require('playwright'),A=require('assert');
(async()=>{const b=await chromium.launch({channel:'chrome'});let bad=0;
const only=process.argv[2]&&process.argv[2].split(',').map(Number);
for(const [w,h] of [[384,650],[360,560],[320,480],[412,760],[640,340],[844,390],[1280,800]].filter(x=>!only||only.includes(x[0]))){const p=await b.newPage({viewport:{width:w,height:h}});
await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:g.call(this,k,...a)}});
await p.goto('http://localhost:8123/');await p.waitForFunction(()=>window.__qa);await p.evaluate(()=>{const s=__qa.save();s.bank=1234;s.scraps=123;s.set.music=0});await p.waitForTimeout(500);await p.screenshot({path:`/tmp/v_${w}_front.jpg`,type:'jpeg'});await p.click('[data-begin]');
await p.click('.menu [data-go=shop]');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/v_${w}_shop.jpg`,type:'jpeg',quality:85});
const out=()=>p.evaluate(()=>{const H=innerHeight,W=innerWidth,bad=[];for(const e of document.querySelectorAll('.hd>*,.mach,.offer,.buy')){const r=e.getBoundingClientRect();if(r.bottom>H+1||r.right>W+1||r.left<-1||(r.height<20&&e.tagName!=='H2'))bad.push(e.className+' '+[r.left,r.top,r.right,r.bottom].map(Math.round))}
const k=[...document.querySelectorAll('.hd.one>*')].map(e=>e.getBoundingClientRect());if(Math.max(...k.map(r=>r.top))>Math.min(...k.map(r=>r.bottom)))bad.push('header wraps');const t=document.querySelector('.hd h2');if(t.scrollWidth>t.clientWidth+1)bad.push('title cut '+t.scrollWidth+'>'+t.clientWidth);return bad});
let o=await out();await p.click('.hd [data-go=title]');await p.click('.menu [data-go=deck]');await p.waitForTimeout(200);await p.screenshot({path:`/tmp/v_${w}_deck.jpg`,type:'jpeg',quality:85});o=o.concat((await out()));await p.click('.hd [data-go=title]');await p.click('.menu [data-go=dex]');o=o.concat(await out());await p.click('.hd [data-go=title]');await p.click('.menu [data-go=deck]');
if([360,1280].includes(w)){const t=await p.evaluate(()=>{const g=document.querySelector('.grid'),own=g.querySelector('.own'),bad=[];const s=__qa.save();const ids=[];for(const c of Sim.CARDS){for(const a of ['s','b'])for(const e of Sim.choices(Sim.known(c.id+'-'+a)?c.id+'-'+a:c.id,'stat').flat()){Sim.known(e);for(const k of Sim.choices(e,'skill')){Sim.known(k);ids.push(k)}}}
for(let n=0;n<ids.length;n+=250){s.own=Object.fromEntries(ids.slice(n,n+250).map(i=>[i,1]));document.querySelector('#f-up').click();
for(const k of document.querySelectorAll('.grid .stock')){const d=k.scrollHeight-k.clientHeight,c=k.querySelector('.pic'),z=c.offsetHeight/parseFloat(getComputedStyle(c).fontSize);if(d>1||Math.abs(z-7.7)>.15)bad.push(k.closest('.card').dataset.id+' '+d+' picture '+z.toFixed(1))}}
return [ids.length,bad.length,bad.sort((a,b)=>b.split(' ')[1]-a.split(' ')[1]).slice(0,12)]});console.log(w,'upgraded cards drawn',t[0],'overflowing',t[1],t[2].join(', '));bad+=t[1]}
console.log(w+'x'+h,o.join(' | ')||'fits');bad+=o.length;await p.close()}
await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
