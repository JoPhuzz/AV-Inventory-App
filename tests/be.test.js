const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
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
(async()=>{await wait(1900);$('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);$('.admt[data-adm=rooms]').click();await wait(50);
 const be=n=>$$('[data-be]').find(x=>x.dataset.be===n);
 be('AHSB').click();await wait(20);T('edit screen',$('#ovTitle').textContent==='Edit building'&&$('#beC').value==='P12');
 set('#beA','NAC');sub('#beF');await wait(50);T('clash blocked',/NAC is already/.test($('#beMsg').textContent));
 set('#beA','AHS');T('rename warning',!$('#beRen').hidden&&/items/.test($('#beRen').textContent));set('#beFu','Health Sciences');sub('#beF');await wait(900);
 const bl=files['data/buildings.json'];T('blds',bl.some(x=>x.name==='AHS'&&x.num==='P12'&&x.full==='Health Sciences'&&!x.removed)&&bl.some(x=>x.name==='AHSB'&&x.removed));
 const it=files['data/inventory.json'];T('items renamed',!it.some(i=>i.building==='AHSB')&&it.filter(i=>i.building==='AHS').length>0&&it.find(i=>i.building==='AHS').history.at(-1).changes[0].from==='AHSB');
 T('rooms renamed',files['data/rooms.json'].every(r=>r.bld!=='AHSB')&&files['data/rooms.json'].some(r=>r.bld==='AHS'));
 T('back on rooms',/^Rooms/.test($('#ovTitle').textContent)&&!!be('AHS')&&!be('AHSB'));
 $('#ovBack').click();await wait(30);T('back goes to dashboard',/Admin|Dashboard/.test($('#ovTitle').textContent)||!!$('#admAtt'));
 d.querySelector('#ov').hidden=true;$('[data-tab=input]').click();const o=[...$('#fBld').options].map(x=>x.value);T('dropdown',o.includes('AHS')&&!o.includes('AHSB'));
 $('#adminBtn').click();await wait(50);$('.admt[data-adm=rooms]').click();await wait(50);be('NAC').click();await wait(20);set('#beC','m24');sub('#beF');await wait(400);T('number only',files['data/buildings.json'].some(x=>x.name==='NAC'&&x.num==='M24'));
 process.exit(0)})();
