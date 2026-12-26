// Runs index.html in simulated devices that share a fake cloud database. Touches no real data.
// Usage: npm install && npx playwright install chromium && npm test
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert');
(async()=>{const b=await chromium.launch();const store={};let offline=false,deny=false,writes=0;const errs=[];
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
async function dev(n,seed){const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.setDefaultTimeout(3000);
p.on('pageerror',e=>errs.push(n+': '+e.message));
await p.exposeFunction('_get',k=>{if(offline)throw Error('off');return deny?null:store[k]??null});
await p.exposeFunction('_set',(k,v)=>{if(offline)throw Error('off');if(deny)return 'invalid_argument';writes++;store[k]=v;return ''});
await p.addInitScript(seed=>{if(seed&&!localStorage.heb101)localStorage.heb101=JSON.stringify(seed);
const snap=v=>({exists:!!v,data:()=>v||undefined,metadata:{fromCache:false}});
const doc=k=>({get:async()=>snap(await _get(k)),set:async v=>{const e=await _set(k,v);if(e)throw{code:e}},onSnapshot:f=>{let l='';setInterval(async()=>{if(window.asleep)return;try{const v=await _get(k),j=JSON.stringify(v);if(j!=l){l=j;f(snap(v))}}catch(e){}},200)}});
window.claude={use:async n=>n=='db'?{doc}:null}},seed);
await p.route('**/*',r=>r.request().url()=='https://x.test/'?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
await p.goto('https://x.test/');await p.waitForTimeout(500);return p}
const vis=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{value:h,configurable:true});window.asleep=h;document.dispatchEvent(new Event('visibilitychange'))},h);
const S=p=>p.evaluate(()=>JSON.parse(localStorage.heb101)),W=ms=>new Promise(r=>setTimeout(r,ms)),M='progress/main';
let ok=0;const t=(m,f)=>{try{f();ok++;console.log('ok  ',m)}catch(e){console.log('FAIL',m,e.message.split('\n')[0]);process.exitCode=1}};
store[M]={c:{},d:{"1:w0_0":0},o:{cu:false},u:0,v4:1,w:{}};
const mac=await dev('mac',{w:{'1:ima':{b:2,t:100}},d:{'1:let':1},c:{},o:{cu:true,vow:true,dir:'mix',snd:'dev'},u:0,v4:1}),ph=await dev('phone');
await W(1800);
t('old saved progress loads and reaches cloud',()=>assert(store[M].w['1:ima'].b==2&&store[M].d['1:let']==1));
let sp=await S(ph);t('phone picks it up live',()=>assert(sp.d['1:let']==1));
await vis(mac,true);await ph.click('[data-ck="1"]');await ph.click('[data-ck="2"]');await W(1700);
await vis(mac,false);await vis(mac,true);await W(600);
t('stale Mac tab does not overwrite phone',()=>assert(Object.values(store[M].d).filter(Boolean).length==3));
await vis(mac,false);await W(400);let sm=await S(mac);sp=await S(ph);t('Mac catches up on return',()=>assert.deepEqual(sm.d,sp.d));
await ph.click('[data-ck="1"]');await W(2200);sm=await S(mac);sp=await S(ph);t('uncheck sticks on both',()=>assert(Object.values(sm.d).filter(Boolean).length==2&&Object.values(sp.d).filter(Boolean).length==2));
t('device settings stay per device',()=>assert(sm.o.cu===true&&sp.o.cu===false));
offline=true;await ph.click('[data-ck="3"]');await mac.click('[data-ck="4"]');await W(1600);offline=false;await vis(ph,false);await vis(mac,false);await W(4500);
sm=await S(mac);sp=await S(ph);t('offline edits on both devices merge',()=>assert(Object.values(sm.d).filter(Boolean).length==4&&JSON.stringify(Object.entries(sm.d).sort())==JSON.stringify(Object.entries(sp.d).sort())));
const w0=writes;await W(3000);t('no write loop when idle',()=>assert.equal(writes,w0));
// chapter moves on Mac while the phone is mid-lesson
await ph.click('.now [data-s]');await mac.click('[data-u="5"]');await W(2000);const ti=await ph.textContent('.abar');

await ph.click('[data-a=rep]');await ph.fill('#rt','This answer is wrong <b>');await ph.click('[data-a=rsend]');await W(400);
let R=Object.entries(store).filter(([k])=>k.includes('/reports/'));t('report saved with context',()=>{assert.equal(R.length,1);assert(R[0][1].chapter=='Unit 1'&&R[0][1].text.includes('wrong')&&R[0][1].item)});
offline=true;await ph.click('[data-a=rep]');await ph.fill('#rt','offline one');await ph.click('[data-a=rsend]');await W(300);offline=false;await vis(ph,false);await W(500);
t('offline report sends later',()=>assert.equal(Object.keys(store).filter(k=>k.includes('/reports/')).length,2));
await ph.click('[data-a=exit]');await W(200);await ph.click('[data-a=set]');await ph.click('[data-a=rep]');await ph.click('.scrim',{position:{x:100,y:60}});const hid=await ph.isHidden('#sheet');t('tap outside closes sheet',()=>assert(hid));
// run every step of every chapter: opens and each report sheet renders
const n=await ph.evaluate(async()=>{let n=0;const q=s=>document.querySelector(s);for(let u=0;u<16;u++){q(`[data-u="${u}"]`).click();const k=document.querySelectorAll('.srow').length;for(let i=0;i<k;i++){q(`.list [data-s="${i}"]`).click();q('[data-a=rep]').click();if(!q('#rt'))throw Error('no sheet');q('[data-a=sheetx]').click();q('[data-a=exit]').click();n++}}return n});
console.log('steps opened:',n);
// complete a grammar step guided
await ph.evaluate(()=>{document.querySelector('[data-u="0"]').click()});await ph.evaluate(()=>{const r=[...document.querySelectorAll('.srow')].find(x=>/Grammar/.test(x.textContent));r.querySelector('[data-s]').click()});
for(let i=0;i<9&&await ph.$('[data-a=fwd]');i++)await ph.click('[data-a=fwd]');await ph.click('[data-a=cont]');await W(1800);
t('finishing a lesson saves with a timestamp',()=>assert(Object.keys(store[M].dt).some(k=>/^1:g/.test(k)&&store[M].d[k]==1)));
deny=true;const v=await dev('visitor');await v.click('[data-ck="0"]');await W(1700);const vt=await v.evaluate(()=>[document.querySelector('#toast').hidden,document.documentElement.classList.contains('own')]);
t('other visitors: no error, no report button',()=>assert.deepEqual(vt,[true,false]));
t('no script errors',()=>assert.deepEqual(errs,[]));await b.close()})().catch(e=>{console.error(e);process.exit(1)});
