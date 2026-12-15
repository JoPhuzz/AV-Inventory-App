const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/roles.json':{features:{scanroom:['SG'],scantag:['SG'],movesome:['SG']}},'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[{id:'RX1',type:'Slide Advancer',subtype:'USB Receiver only',make:'Kensington',model:'K72336',serial:'A1646B000031',description:'USB receiver + 4 GB memory only. Presenter not found yet.',orphan:true,noAvTag:true,noAvTagReason:'Too small',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1}]};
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
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
(async()=>{await wait(1900);
 $('[data-tab=inventory]').click();set('#q','K72336');await wait(300);T('receiver named plainly',/Kensington K72336 USB receiver \(slide advancer\)/.test($('#invList').textContent));
 set('#q','missing other half');await wait(300);T('search finds loose parts',$$('.item[data-id]').length===1);
 $('[data-tab=input]').click();await wait(20);set('#fType','Slide Advancer','change');await wait(20);
 T('slide advancer kinds',[...$('#fSub').options].map(o=>o.value).filter(Boolean).join()==='Presenter (clicker),USB Receiver only');
 set('#fSub','Presenter (clicker)','change');set('#fMake','Kensington');set('#fModel','K72336US');set('#fSerial','PRES123');set('#fDesc','Wireless presenter with laser');set('#fBld','AHSB','change');set('#fRoom','2008');set('#fCond',$$('#fCond option')[1].value,'change');
 if(!$('#fNoAV').checked)$('#fNoAV').click();set('#fNoAVWhy','Tag later');await wait(50);
 for(const k of ['front','back','itemtag']){const i=$(`input[data-slot="${k}"]`);if(!i)continue;Object.defineProperty(i,'files',{configurable:true,value:[new w.File(['x'],'p.jpg',{type:'image/jpeg'})]});i.dispatchEvent(new w.Event('change',{bubbles:true}));await wait(30)}
 sub('#itemForm');await wait(1500);
 T('asks to pair',/Is this its other half/.test(d.getElementById('ovTitle')?d.getElementById('ovTitle').textContent:d.body.textContent)&&!!$('#prYes'));
 if($('#prYes')){$('#prYes').click();await wait(800)}
 const inv=files['data/inventory.json'],rx=inv.find(x=>x.id==='RX1'),pr=inv.find(x=>x.id!=='RX1');
 T('both paired',rx&&pr&&!rx.orphan&&rx.pairWith===pr.id&&pr.pairWith==='RX1');
 T('history notes',rx.history.some(e=>e.changes.some(c=>c.f==='Paired'))&&pr.history.some(e=>e.changes.some(c=>c.f==='Paired')));
 process.exit(0)})();
