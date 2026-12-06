const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/check-status.json':{'conf-1':{assetId:'conf-1',state:'home',initials:'JM',at:1796400000000,loggedAt:1796400000000,method:'manual'}},'data/weekly-checks.json':[],'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'L1',type:'Computer',building:'Fitz',room:'',description:'Laptop 1',condition:'Good',photos:{},createdAt:1,needsDetails:true,weekly:{id:'laptop-1',cat:'Laptops',name:'Laptop 1',home:'Laptop locker 1, Fitzsimons Building',homeLabel:'Home',order:1}},{id:'T1',type:'T.V.',building:'AHSB',room:'2008',condition:'Good',photos:{},createdAt:1,weekly:{id:'conf-1',cat:'Confidence Monitors',name:'55" Confidence Monitor 1',home:'AHSB, AV Storage Room #2008',homeLabel:'Home',order:2}},{id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
 {id:'m2',type:'Microphone',make:'Shure',model:'ULXD2',serial:'X2',building:'AHSB',room:'2008',kitId:'K1',pulled:{at:Date.now()-9*864e5,by:'JM',reason:'Lent to 2201'},condition:'Good',photos:ph,createdAt:1},
 {id:'z1',type:'Speaker',make:'JBL',model:'Z',serial:'Z1',building:'Fitz',room:'100',condition:'Good',photos:ph,createdAt:1},{id:'u1',type:'Speaker',make:'JBL',model:'U1',serial:'U1',building:'NAC',room:'Storage Room, 2nd Floor',condition:'Good',photos:ph,createdAt:1},{id:'c1',type:'Cable',subtype:'XLR',make:'Generic',length:'25',lengthUnit:'ft',qty:3,building:'AHSB',room:'2202',condition:'Good',photos:ph,createdAt:1}]};
const blobs=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://jophuzz.github.io/AV-Inventory-App/',beforeParse(w){
 w.localStorage.setItem('avinv.gh',JSON.stringify({token:'t'}));w.localStorage.setItem('avinv.me','"SG"');Object.defineProperty(w,'crypto',{value:wc});
 w.fetch=async(u,o={})=>{const p=decodeURIComponent((u.split('/contents/')[1]||'').split('?')[0]);if(o.method==='PUT'){if(!p.startsWith('photos/'))files[p]=JSON.parse(Buffer.from(JSON.parse(o.body).content,'base64').toString());return{ok:true,status:200,json:async()=>({})}}
  if(p.startsWith('photos/'))return{ok:true,status:200,json:async()=>({sha:'p'}),blob:async()=>new w.Blob(['x'])};
  if(p in files)return{ok:true,status:200,json:async()=>({sha:'s',content:Buffer.from(JSON.stringify(files[p])).toString('base64')})};return{ok:false,status:404,text:async()=>''}};
 w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.IntersectionObserver=class{observe(){}};w.scrollTo=()=>{};w.matchMedia=()=>({matches:false});w.URL.createObjectURL=b=>{blobs.push(b);return 'blob:x'};w.URL.revokeObjectURL=()=>{};
 w.qrcode=()=>({addData(){},make(){},createSvgTag:()=>'<svg></svg>'});}});
const w=dom.window,d=w.document,$=q=>d.querySelector(q),$$=q=>[...d.querySelectorAll(q)];w.addEventListener('error',e=>console.log('ERR',e.message));const wait=t=>new Promise(r=>setTimeout(r,t));
const set=(id,v,ev='input')=>{const e=$(id);e.value=v;e.dispatchEvent(new w.Event(ev,{bubbles:true}))};
const sub=f=>$(f).dispatchEvent(new w.Event('submit',{cancelable:true}));
const pic=slot=>{const i=$(`#shots input[data-slot=${slot}]`);Object.defineProperty(i,'files',{value:[new w.File(['x'],'a.jpg')]});i.dispatchEvent(new w.Event('change',{bubbles:true}))};
const item=id=>files['data/inventory.json'].find(x=>x.id===id);const open=id=>{$('[data-tab=inventory]').click();$(`.item[data-id=${id}]`).click()};
const rd=b=>new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(b)});
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
(async()=>{await wait(1900);$('[data-tab=checks]').click();await wait(50);
 const ids=$$('#checks .ck-row').map(r=>r.dataset.id);console.log(ids.join(','));T('list from inventory',ids.join(',')==='laptop-1,conf-1');
 T('groups',/Laptops/.test($('#checks').textContent)&&/Confidence Monitors/.test($('#checks').textContent));
 $('.ck-row[data-id="conf-1"] [data-act=inv]').click();await wait(30);T('inventory link',$('#ovTitle').textContent.length>0&&/On the weekly checks as/.test($('#ovBody').textContent)&&/Last check: Home/.test($('#ovBody').textContent));
 d.querySelector('#ov').hidden=true;
 // report a problem on conf-1 and submit
 const row=()=>$('.ck-row[data-id="conf-1"]');row().querySelector('[data-act=mine]').click();await wait(10);row().querySelector('[data-act=home]').click();await wait(10);row().querySelector('[data-act=pOpen]').click();await wait(10);
 row().querySelector('[data-act=pCond]').click();await wait(10);const ta=row().querySelector('.probf textarea');ta.value='No picture';ta.dispatchEvent(new w.Event('input',{bubbles:true}));await wait(10);
 $('#completeBtn').click();await wait(900);const t1=files['data/inventory.json'].find(i=>i.id==='T1');console.log(t1.condition,t1.issue,JSON.stringify(t1.history&&t1.history.at(-1)));
 T('fed into item',/repair|Out of service/i.test(t1.condition)&&t1.issue==='No picture'&&/Weekly check by SG/.test(t1.history.at(-1).changes[0].note));
 T('logged',files['data/weekly-checks.json'].length===1);
 // admin puts m1 on weekly checks
 open('m1');await wait(20);T('not on note',/Not on the weekly checks/.test($('#ovBody').textContent));$('#wkEdit').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);
 T('edit screen',$('#ovTitle').textContent==='Weekly check');$('#wkOn').checked=true;$('#wkOn').dispatchEvent(new w.Event('change'));set('#wkC','__new','change');set('#wkCN','Mics');set('#wkN','Podium Mic');sub('#wkF');await wait(500);
 const m1=files['data/inventory.json'].find(i=>i.id==='m1');T('saved weekly',m1.weekly&&m1.weekly.id==='wk-m1'&&m1.weekly.cat==='Mics'&&m1.weekly.home==='AHSB, Classroom P12-2201');
 T('back on item',/On the weekly checks as Podium Mic/.test($('#ovBody').textContent));d.querySelector('#ov').hidden=true;
 $('[data-tab=checks]').click();await wait(30);T('appears on checks',$$('#checks .ck-row').some(r=>r.dataset.id==='wk-m1'));
 open('m1');await wait(20);$('#wkEdit').click();await wait(30);$('#wkOn').checked=false;$('#wkOn').dispatchEvent(new w.Event('change'));sub('#wkF');await wait(500);
 T('removed',!files['data/inventory.json'].find(i=>i.id==='m1').weekly);d.querySelector('#ov').hidden=true;$('[data-tab=checks]').click();await wait(30);T('gone from checks',!$$('#checks .ck-row').some(r=>r.dataset.id==='wk-m1'));
 T('cache',JSON.parse(w.localStorage.getItem('avinv.wkCache')).length===2);process.exit(0)})();
