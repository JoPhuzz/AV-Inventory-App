const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
 {id:'m2',type:'Microphone',make:'Shure',model:'ULXD2',serial:'X2',building:'AHSB',room:'2008',kitId:'K1',pulled:{at:Date.now()-9*864e5,by:'JM',reason:'Lent to 2201'},condition:'Good',photos:ph,createdAt:1},
 {id:'u1',type:'Speaker',make:'JBL',model:'U1',serial:'U1',building:'NAC',room:'Storage Room, 2nd Floor',condition:'Good',photos:ph,createdAt:1},{id:'c1',type:'Cable',subtype:'XLR',make:'Generic',length:'25',lengthUnit:'ft',qty:3,building:'AHSB',room:'2202',condition:'Good',photos:ph,createdAt:1}]};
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
const sub=f=>{if(f==='#itemForm'){const a=$('#fAV');if(a&&!a.value&&!a.disabled&&!$('#fNoAV').checked&&$('#fType').value!=='Cable'){w.__avn=(w.__avn||900100)+1;a.value=String(w.__avn)}}return $(f).dispatchEvent(new w.Event('submit',{cancelable:true}))};
const pic=slot=>{const i=$(`#shots input[data-slot=${slot}]`);Object.defineProperty(i,'files',{value:[new w.File(['x'],'a.jpg')]});i.dispatchEvent(new w.Event('change',{bubbles:true}))};
const item=id=>files['data/inventory.json'].find(x=>x.id===id);const open=id=>{$('[data-tab=inventory]').click();$(`.item[data-id=${id}]`).click()};
const rd=b=>new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(b)});
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
(async()=>{await wait(1900);$('[data-tab=inventory]').click();
 T('room filter lists rooms',[...$('#fA').options].some(o=>o.value.includes('|')));
 $('[data-view=loc],[data-v=loc]')&&$('[data-view=loc],[data-v=loc]').click();
 const html=$('#invList').textContent;console.log('LOC',html.slice(0,300).replace(/\s+/g,' '));
 open('m2');T('item page room name',/AV Storage Room 2008 \(AV Storage\)/.test($('dl.kv').textContent));d.querySelector('#ov').hidden=true;
 $('[data-tab=input]').click();set('#fBld','AHSB');set('#fRoom','2008');T('hint match',/AV Storage Room 2008/.test($('#roomHint').textContent));
 set('#fRoom','9999');T('hint unlisted',/Not on the room list/.test($('#roomHint').textContent));
 set('#fRoom','#2008');set('#fType','Speaker','change');set('#fMake','QSC');set('#fModel','K8');set('#fSerial','Q8');set('#fCond',$('#fCond').options[1].value,'change');pic('front');pic('back');pic('itemtag');sub('#itemForm');await wait(600);
 const q=files['data/inventory.json'].find(i=>i.model==='K8');T('saved clean number',q&&q.room==='2008'&&q.building==='AHSB');
 $('[data-tab=inventory]').click();{const ko=[...$('#fA').options].find(o=>o.value&&$$('#invList .item').length&&o.value.endsWith('|'+String(q.room).replace(/^#/,'').toUpperCase()));T('pick a room',!!ko);if(ko){set('#fA',ko.value,'change');await wait(20);T('room filter: only that room',!!$(`.item[data-id="${q.id}"]`)&&!$('.item[data-id=u1]'))}}set('#fB','','change');set('#fA','','change');
 $('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);T('needs attention unlisted',/unlisted room/.test($('#admAtt').textContent));
 $('.admt[data-adm=rooms]').click();await wait(50);T('rooms back',$('#ovBack').textContent==='‹ Dashboard');T('in use listed',/NAC · Storage Room, 2nd Floor/.test($('#ovBody').textContent));
 // move NAC entry into an existing room, via the confirm screen
 const i0=$$('[data-um]').findIndex(x=>x.closest('.ar').textContent.includes('NAC'));T('explainer shown',/Items stay where they are/.test($('#ovBody').textContent)&&/This changes where the items are/.test($('#ovBody').textContent));
 $$('[data-um]')[i0].click();await wait(20);T('confirm screen',$('#ovTitle').textContent==='Move items'&&$('#mvGo').disabled&&$('#ovBack').textContent==='‹ Rooms');
 $('#mvNo').click();await wait(20);T('cancel returns',/^Rooms/.test($('#ovTitle').textContent)&&files['data/inventory.json'].find(i=>i.id==='u1').room!=='2008');
 $$('[data-um]')[i0].click();await wait(20);set('#mvTo','r1','change');T('button names target',/Move 1 item to AV Storage Room 2008/.test($('#mvGo').textContent));$('#mvGo').click();await wait(500);
 const u=files['data/inventory.json'].find(i=>i.id==='u1');T('pointed',u.building==='AHSB'&&u.room==='2008');
 // add a named room
 set('#rmB','ED2N');set('#rmN','2101');set('#rmT','event','change');set('#rmM','Shore Family Forum');sub('#rmF');await wait(400);T('room added',files['data/rooms.json'].some(r=>r.name==='Shore Family Forum'&&r.type==='event'));
 // edit room number moves items
 const e1=$$('[data-re]').find(x=>x.closest('.ar').textContent.includes('Classroom'));e1.click();await wait(20);set('#rmN','2202');sub('#rmF');await wait(600);T('renumber moves items',files['data/inventory.json'].find(i=>i.id==='m1').room==='2202');
 process.exit(0)})();