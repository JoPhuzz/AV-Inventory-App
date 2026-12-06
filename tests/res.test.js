const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/roles.json':{features:{reservations:['SG','JM']}},'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
 {id:'m2',type:'Microphone',make:'Shure',model:'ULXD2',serial:'X2',building:'AHSB',room:'2008',kitId:'K1',pulled:{at:Date.now()-9*864e5,by:'JM',reason:'Lent to 2201'},condition:'Good',photos:ph,createdAt:1},
 {id:'z1',type:'Speaker',make:'JBL',model:'Z',serial:'Z1',building:'Fitz',room:'100',condition:'Good',photos:ph,createdAt:1},{id:'W1',type:'T.V.',make:'LG',model:'55',serial:'W1',avTag:'000009',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1,weekly:{id:'conf-1',cat:'Confidence Monitors',name:'55" Confidence Monitor 1',order:1}},{id:'A1',type:'Speaker',make:'QSC',model:'K8',serial:'Q1',avTag:'000001',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},{id:'A2',type:'Speaker',make:'QSC',model:'K8',serial:'Q2',avTag:'000002',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},{id:'A3',type:'Mixer',make:'Yamaha',model:'MG10',serial:'Y3',avTag:'000003',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},{id:'A4',type:'Mixer',make:'Yamaha',model:'MG12',serial:'Y4',avTag:'000004',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},{id:'u1',type:'Speaker',make:'JBL',model:'U1',serial:'U1',building:'NAC',room:'Storage Room, 2nd Floor',condition:'Good',photos:ph,createdAt:1},{id:'c1',type:'Cable',subtype:'XLR',make:'Generic',length:'25',lengthUnit:'ft',qty:3,building:'AHSB',room:'2202',condition:'Good',photos:ph,createdAt:1}]};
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
(async()=>{await wait(1900);
 $('[data-tab=res]').click();await wait(30);T('tab',/No reservations yet/.test($('#resList').textContent));
 $('#resNew').click();await wait(30);T('form',$('#ovTitle').textContent==='New reservation');
 set('#rsNo','12345');sub('#rsF');await wait(20);T('needs 6 digits',/6-digit/.test($('#rsMsg').textContent));
 set('#rsNo','123456');set('#rsEv','Grand Rounds');const now=Date.now(),li=ms=>{const d=new Date(ms);return new Date(ms-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
 set('#rsPu',li(now+864e5));set('#rsDue',li(now+3*864e5));set('#rsSB','AHSB','change');set('#rsSR','2008');set('#rsSN','Blue bin');set('#rsUB','AHSB','change');set('#rsUR','2201');
 sub('#rsF');await wait(600);const R=()=>files['data/reservations.json'],r0=()=>R()[0];T('created',R().length===1&&r0().no==='123456'&&r0().status==='reserved'&&r0().by==='SG');
 await wait(50);T('scan add opened',/Add gear to #123456/.test($('#ovTitle').textContent));
 const H=t=>w.__msHandle(t);H('AVINV-ASSET:000001');await wait(500);T('added',/Added/.test($('#msMsg').textContent)&&r0().items.includes('A1'));
 H('AVINV-ASSET:000009');await wait(500);T('added weekly',r0().items.includes('W1'));
 $('#msDone').click();await wait(30);T('back on res',/Reservation #123456/.test($('#ovTitle').textContent)&&/Tagged gear \(2\)/.test($('#ovBody').textContent));
 d.querySelector('#ov').hidden=true;
 // second reservation conflict
 $('#resNew').click();await wait(30);set('#rsNo','654321');set('#rsEv','Retreat');set('#rsK','loan','change');set('#rsWho','Pharmacy');set('#rsPu',li(now+2*864e5));set('#rsDue',li(now+4*864e5));sub('#rsF');await wait(600);
 w.__msHandle('AVINV-ASSET:000001');await wait(500);T('conflict warns',/already reserved for #123456/.test($('#msMsg').textContent)&&!!$('#msAny'));
 $('#msAny').click();await wait(500);T('add anyway',R().find(x=>x.no==='654321').items.includes('A1'));$('#msDone').click();await wait(20);d.querySelector('#ov').hidden=true;
 // inventory flag + nearest + weekly badge
 $('[data-tab=inventory]').click();await wait(20);T('item flag',/Reserved #123456/.test($('.item[data-id=A1]').textContent));
 $('[data-tab=checks]').click();await wait(30);const row=$('.ck-row[data-id="conf-1"]');T('weekly badge',/Reserved for #123456 · Grand Rounds/.test(row.textContent));
 row.querySelector('[data-act=resOut]').click();await wait(20);const r2=$('.ck-row[data-id="conf-1"]');console.log(r2.textContent.replace(/\s+/g,' ').slice(0,300));
 T('weekly filled',/Staged/i.test(r2.textContent)&&r2.querySelector('[data-f=res]').value==='123456');
 // pickup, overdue, return
 $('[data-tab=res]').click();await wait(20);$('[data-res]').click();await wait(30);$('#rsPU').click();await wait(500);T('out',r0().status==='out'&&r0().pickedBy==='SG');
 $('#rsRet').click();await wait(30);w.__msHandle('AVINV-ASSET:000001');await wait(500);console.log('MSG',$('#msMsg').textContent);T('one back',/1 to go/.test($('#msMsg').textContent));
 $('#msDone').click();await wait(30);$('#rsAll').click();await wait(500);T('closed',r0().status==='returned');
 // overdue on the other
 const rn=w.Date.now;w.Date.now=()=>rn()+5*864e5;$('[data-tab=res]').click();w.renderRes();await wait(20);console.log($('#resCount').textContent);T('overdue',/1 overdue/.test($('#resCount').textContent)&&/Overdue/.test($('#resList').textContent));$('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);T('admin card',/1 reservation overdue/.test($('#admAtt').textContent));
 process.exit(0)})();