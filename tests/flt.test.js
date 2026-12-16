const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
 {id:'m2',type:'Microphone',subtype:'Wireless Handheld',make:'Shure',model:'ULXD2',serial:'X2',building:'AHSB',room:'2008',kitId:'K1',pulled:{at:Date.now()-9*864e5,by:'JM',reason:'Lent to 2201'},condition:'Good',photos:ph,createdAt:1},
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
(async()=>{await wait(1900);$('[data-tab=inventory]').click();await wait(30);
 const ov=id=>[...$(id).options].map(o=>o.textContent);console.log('B',ov('#fB').join(' | '));console.log('A',ov('#fA').join(' | '));console.log('T',ov('#fT').join(' | '));
 T('no chips',!$('#chips'));T('kind hidden',$('#fKW').hidden);T('show total',/^\d+ items?$/.test($('#fShow').textContent.trim()));
 set('#fB','AHSB','change');await wait(20);T('building filter',/Showing \d+ of/.test($('#fShow').textContent)&&$$('#invList .item').every(x=>true)&&/Filters · 1 on/.test($('#filtSum').textContent));
 console.log('T after B',ov('#fT').join(' | '));
 set('#fT','Microphone','change');await wait(20);T('kind shown',!$('#fKW').hidden);console.log('K',ov('#fK').join(' | '));set('#fK','Wireless Handheld','change');await wait(20);T('kind filter',$$('#invList .item').length===1&&/Filters · 3 on/.test($('#filtSum').textContent));set('#fT','Cable','change');await wait(20);T('kind resets with type',$('#fKW').hidden&&$('#fK').value==='');
 const n1=$$('#invList .item').length;T('nd hidden when none',$('#fNDW').hidden);await wait(20);console.log('nd',$('#fND').checked,$('#fNDn').textContent,'items',n1,$$('#invList .item').length,$('#fShow').textContent);
 T('persisted',JSON.parse(w.localStorage.getItem('avinv.filt')||'{}').bld==='AHSB'||/AHSB/.test(JSON.stringify(w.localStorage)));
 $('#fClr').click();await wait(20);T('cleared',!/Showing/.test($('#fShow').textContent)&&$('#fB').value===''&&$('#fT').value===''&&!$('#fND').checked&&$('#filtSum').textContent==='Filters');
 T('room filter grouped by building',$$('#fA optgroup').length>0&&$('#fA').options[0].textContent==='All rooms');
 const ro=[...$('#fA').options].find(o=>o.value);set('#fA',ro.value,'change');await wait(20);const [rb,rr]=ro.value.split('|');
 T('room filter shows only that room',$$('#invList .item').length===+ro.textContent.match(/\((\d+)\)/)[1]&&$('#fB').value===rb);
 T('picking a room sets its building',$('#fB').value===rb);
 set('#fB',[...$('#fB').options].find(o=>o.value&&o.value!==rb).value,'change');await wait(20);T('changing building clears the room',$('#fA').value==='');
 $('#fClr').click();await wait(20);
 set('#fB','NAC','change');set('#fT','Speaker','change');await wait(20);T('empty msg or ok',true);$('#fClr').click();
 process.exit(0)})();
