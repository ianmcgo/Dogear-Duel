const {chromium}=require('playwright'),A=require('assert');const [,,W='384',H='650',tag='u']=process.argv;
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+W,height:+H},hasTouch:true,isMobile:+W<800});let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});
const s=async n=>{await p.screenshot({path:`/tmp/${tag}_${n}.jpg`,type:'jpeg',quality:85})},ready=()=>p.waitForFunction(()=>__qa.state().busy===false,null,{timeout:60000});
const box=()=>p.evaluate(()=>['#w0','#w1'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]}));
await p.goto('http://localhost:8123/');await p.waitForFunction(()=>window.__qa);
await p.evaluate(()=>{const v=__qa.save();v.set.music=v.set.sfx=0;v.seen=true;v.wins=9;v.live=true;v.stage=1;v.best=1;for(const c of Sim.CARDS)if(v.decks[0].length<20&&!v.own[c.id]){v.own[c.id]=1;v.decks[0].push(c.id)}__qa.arena.setSpeed(3)});
await p.click('[data-begin]');await p.click('.menu [data-go=rivals]');await p.click('[data-duel]:not([disabled])');A(await p.$('.mn.off'));await ready();await p.waitForTimeout(700);
A(!await p.$('.mn.off'));A.equal(await p.$('.rd'),null);const size=await box();A.deepEqual(size[0],size[1]);
const v=await p.evaluate(()=>{const d=__qa.save().duel.s;return d.p.map(x=>[x.roll,x.shown.length,x.hand.length])});A.equal((await p.$$('.rhand .fc')).length,v[1][1]);A.equal((await p.$$('.rhand .bk')).length,v[1][2]);A.equal((await p.$$('.hand .ear')).length,v[0][1]);await s('pick');
await p.click('.rhand .fc');await p.waitForTimeout(250);await s('peek');await p.click('[data-close]');
await p.evaluate(()=>{const d=__qa.save().duel.s;d.p[0].st={bleed:3,sag:1};d.p[1].st={bleed:2,sag:1,slow:1,open:2};d.p[0].hp=7;for(const x of d.p){x.hand[0]='snai3';}});
await p.click('.hand .card >> nth=0');await s('sel');
await p.evaluate(()=>{const t=Sim.think;Sim.think=q=>{for(const x of q.p){x.st={};x.hp=Math.max(x.hp,14);x.hand=x.hand.map(()=>'tusk1')}Sim.think=t;return {id:'tusk1',at:0}};__qa.arena.setSpeed(8)});await p.click('[data-play]');await p.waitForTimeout(200);await ready();await p.waitForTimeout(500);
await p.evaluate(()=>{Sim.RULES.safe=7;__qa.arena.setSpeed(1)});await p.click('.hand .card >> nth=0');
await p.click('[data-play]');await p.waitForSelector('.round');A(await p.$('.mn.off'));await s('round');
await p.waitForSelector('.dice.safe,.dice.lost',{timeout:90000}).then(async()=>{await p.waitForTimeout(200);await s('dice')},()=>{throw Error('no dice')});
await p.waitForTimeout(700);await s('shred');await p.evaluate(()=>{Sim.RULES.safe=4;__qa.arena.setSpeed(6)});await p.waitForFunction(()=>__qa.state().busy===false||document.querySelector('.res'),null,{timeout:60000});
if(!await p.$('.res')){await p.evaluate(()=>{const d=__qa.save().duel.s;d.p[0].st={bleed:9,sag:1};d.p[1].st={bleed:9,sag:1,slow:1,ward:2};for(const x of d.p){x.max=99;x.hp=60}});await p.click('.hand .card >> nth=0');await p.click('[data-play]');await ready();await p.waitForTimeout(600);await s('status');A.deepEqual(await box(),size,'boxes changed size')}
A.equal(bad,0);console.log(tag,'duel ok',size.join(' '));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,600));process.exit(1)});
