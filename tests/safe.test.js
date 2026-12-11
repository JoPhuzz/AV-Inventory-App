const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const H10=Array.from({length:10},(_,i)=>({at:Date.now()-1e6+i,by:'JM',changes:[{f:'Description',from:'a'+i,to:'b'+i}]}));
const files={'data/rooms.json':[],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/check-status.json':{},'data/weekly-checks.json':[],'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},
 'data/audits.json':[{id:'a1',name:'2026 audit',startedAt:1,startedBy:'JM',marks:{},kits:{}}],
 'data/inventory.json':[
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',description:'old',condition:'Good',photos:ph,createdAt:1,updatedAt:1,history:[]},
 {id:'h1',type:'Speaker',make:'JBL',model:'Z',serial:'Z1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1,updatedAt:1,history:H10},
 {id:'T1',type:'T.V.',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1,weekly:{id:'conf-1',cat:'Confidence Monitors',name:'Monitor 1',home:'AHSB, AV Storage Room #2008',homeLabel:'Home',order:1}}]};
const raw={};let gets={},failStatus=0,online=true;const sha=p=>nc.createHash('sha1').update(JSON.stringify(files[p])).digest('hex');
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://jophuzz.github.io/AV-Inventory-App/',beforeParse(w){
 w.localStorage.setItem('avinv.gh',JSON.stringify({token:'t'}));w.localStorage.setItem('avinv.me','"SG"');w.localStorage.setItem('avinv.test','1');Object.defineProperty(w,'crypto',{value:wc});
 Object.defineProperty(w.navigator,'onLine',{get:()=>online});
 w.fetch=async(u,o={})=>{const p=decodeURIComponent((u.split('/contents/')[1]||'').split('?')[0]);
  if(!online)throw new TypeError('Failed to fetch');
  if(o.method==='PUT'){const b=JSON.parse(o.body);if(p==='data/check-status.json'&&failStatus){failStatus--;return{ok:false,status:500,json:async()=>({})}}
   if(!p.startsWith('photos/')){if(p in files&&b.sha!==sha(p))return{ok:false,status:409,json:async()=>({})};const t=Buffer.from(b.content,'base64').toString();raw[p]=t;files[p]=JSON.parse(t)}
   return{ok:true,status:200,json:async()=>({content:{sha:p in files?sha(p):'x'}})}}
  gets[p]=(gets[p]||0)+1;
  if(p.startsWith('photos/'))return{ok:true,status:200,json:async()=>({sha:'p'}),blob:async()=>new w.Blob(['x'])};
  if(p in files)return{ok:true,status:200,json:async()=>({sha:sha(p),content:Buffer.from(JSON.stringify(files[p])).toString('base64')})};return{ok:false,status:404,text:async()=>''}};
 w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.IntersectionObserver=class{observe(){}};w.scrollTo=()=>{};w.matchMedia=()=>({matches:false});w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};
 w.qrcode=()=>({addData(){},make(){},createSvgTag:()=>'<svg></svg>'});}});
const w=dom.window,d=w.document,$=q=>d.querySelector(q),$$=q=>[...d.querySelectorAll(q)];w.addEventListener('error',e=>console.log('ERR',e.message));const wait=t=>new Promise(r=>setTimeout(r,t));
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);const g=id=>files['data/inventory.json'].find(x=>x.id===id);const A=()=>w.__avt;const E=x=>(new Function('A','return '+x.replace(/\b(S|OB|AUD)\./g,'A.$1.').replace(/\b(saveRecs|upd|markMany|openItem|closeOv|obFlush|renderChecks)\(/g,'A.$1(').replace(/\bS\.status=/,'A.S.status=')))(A());
const toastT=()=>($('#toast')||{}).textContent||'';
(async()=>{await wait(1900);
 // #4 sha cache: a save right after load needs no download
 gets={};E(`saveRecs([upd(S.items.find(x=>x.id==='m1'),{model:'SM58-LC'},[{f:'Model',from:'SM58',to:'SM58-LC'}])],'t')`);await wait(300);
 T('save skips the download',!gets['data/inventory.json']&&g('m1').model==='SM58-LC');
 T('one item per line',/^\[\n\{"id":"m1"/.test(raw['data/inventory.json'])&&raw['data/inventory.json'].split('\n').length===5);
 // #3 another tech changes the room; this phone changes the description (from its older copy)
 files['data/inventory.json']=files['data/inventory.json'].map(x=>x.id==='m1'?{...x,room:'9999',updatedBy:'JM',updatedAt:Date.now()}:x);
 gets={};await E(`saveRecs([upd(S.items.find(x=>x.id==='m1'),{description:'new desc'},[{f:'Description',from:'old',to:'new desc'}])],'t')`);await wait(300);
 T('stale copy re-read',gets['data/inventory.json']===1);
 T('both changes kept',g('m1').room==='9999'&&g('m1').description==='new desc'&&g('m1').model==='SM58-LC');
 T('no clash note',!g('m1').history.some(e=>e.changes[0].f==='Same field changed twice'));
 // same field changed by both
 files['data/inventory.json']=files['data/inventory.json'].map(x=>x.id==='m1'?{...x,description:'JM wrote this',updatedBy:'JM',updatedAt:Date.now()}:x);
 await E(`saveRecs([upd(S.items.find(x=>x.id==='m1'),{description:'SG wrote this'},[{f:'Description',from:'new desc',to:'SG wrote this'}])],'t')`);await wait(300);
 T('same field: latest kept',g('m1').description==='SG wrote this');
 T('same field: history note',g('m1').history.some(e=>e.changes[0].f==='Same field changed twice'&&/Description/.test(e.changes[0].note)&&/JM/.test(e.changes[0].note)));
 T('same field: toast',/JM also changed Description/.test(toastT()));
 // #4 history cap and archive
 await E(`saveRecs([upd(S.items.find(x=>x.id==='h1'),{model:'Z2'},[{f:'Model',from:'Z',to:'Z2'}])],'t')`);await wait(500);
 const y=new Date().getFullYear(),Y=y;
 T('history capped at 8',g('h1').history.length===8&&g('h1').histOld===3&&g('h1').history.slice(-1)[0].changes[0].f==='Model');
 T('older history archived',(files[`data/history-archive/${Y}.json`]||[]).length===3&&files[`data/history-archive/${Y}.json`][0].item==='h1');
 E(`openItem('h1')`);await wait(50);const ob=$('[data-oldh]');T('older button',!!ob&&/Show 3 older changes/.test(ob.textContent));
 if(ob){ob.click();await wait(300);T('older loaded',$$('.oldh .he').length===3)}
 E('closeOv()');
 // #2 checks: status write fails once, then retry → one log
 $('[data-tab=checks]').click();await wait(30);$('.ck-row[data-id="conf-1"] [data-act=mine]').click();await wait(20);$('.ck-row[data-id="conf-1"] [data-act=home]').click();await wait(20);
 failStatus=1;$('#completeBtn').click();await wait(400);T('first try: status failed',!files['data/check-status.json']['conf-1']&&files['data/weekly-checks.json'].length===1);
 $('#completeBtn').click();await wait(400);T('retry: no duplicate log',files['data/weekly-checks.json'].length===1&&!!files['data/check-status.json']['conf-1']);
 // #1 offline checks
 files['data/check-status.json']={};A().S.status={};E('renderChecks()');await wait(20);
 $('.ck-row[data-id="conf-1"] [data-act=mine]').click();await wait(20);$('.ck-row[data-id="conf-1"] [data-act=home]').click();await wait(20);
 online=false;$('#completeBtn').click();await wait(300);
 T('offline: queued',E('OB.q.length')===1&&E("OB.q[0].kind")==='checks'&&files['data/weekly-checks.json'].length===1);
 T('offline: toast',/saved on this phone/.test(toastT()));T('offline: shows done locally',/✓/.test($('.ck-row[data-id="conf-1"] .wkt').textContent));
 // offline audit scan
 const ok=await E(`markMany([['m1','place',{how:'scan'}]],'Audit: m1')`);T('offline audit: ok',ok===true&&E('OB.q.length')===2&&E("AUD.cur.marks.m1.st")==='place');
 T('obBar shows',/2 saves waiting/.test(($('#obBar')||{}).textContent||''));
 online=true;await E('obFlush(true)');await wait(300);
 T('flushed: checks',files['data/weekly-checks.json'].length===2&&!!files['data/check-status.json']['conf-1']);
 T('flushed: audit',files['data/audits.json'][0].marks.m1&&files['data/audits.json'][0].marks.m1.by==='SG');
 T('queue empty',E('OB.q.length')===0);
 // offline item edit with a field changed by someone else meanwhile
 online=false;await E(`saveRecs([upd(S.items.find(x=>x.id==='m1'),{serial:'X1-B'},[{f:'Serial #',from:'X1',to:'X1-B'}])],'t')`);
 files['data/inventory.json']=files['data/inventory.json'].map(x=>x.id==='m1'?{...x,room:'1111',updatedBy:'JM',updatedAt:Date.now()}:x);
 online=true;await E('obFlush(true)');await wait(300);
 T('offline edit merged',g('m1').serial==='X1-B'&&g('m1').room==='1111');
 process.exit(0)})();
