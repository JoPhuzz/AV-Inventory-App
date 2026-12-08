const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
 {id:'m2',type:'Microphone',make:'Shure',model:'ULXD2',serial:'X2',building:'AHSB',room:'2008',kitId:'K1',pulled:{at:Date.now()-9*864e5,by:'JM',reason:'Lent to 2201'},condition:'Good',photos:ph,createdAt:1},
 {id:'c1',type:'Cable',subtype:'XLR',make:'Generic',length:'25',lengthUnit:'ft',qty:3,building:'AHSB',room:'2202',condition:'Good',photos:ph,createdAt:1}]};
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
(async()=>{await wait(1800);$('[data-tab=input]').click();
 const st=()=>({na:$('#fNA').checked,ser:$('#fSerial').disabled,noav:$('#fNoAV').checked,why:$('#fNoAVWhy').value,qty:!$('#qtyWrap').hidden});
 set('#fType','Microphone Accessory','change');set('#fSub','Complete Stand - Tripod','change');await wait(300);let x=st();T('stand defaults',x.na&&x.ser&&x.noav&&/Interchangeable/.test(x.why)&&x.qty);
 $('#clearForm').click();set('#fType','Microphone Accessory','change');set('#fSub','Mic Clip - Wireless','change');await wait(300);x=st();T('clip defaults',x.na&&x.noav&&x.why==='Too small'&&x.qty);
 $('#clearForm').click();set('#fType','Microphone','change');set('#fSub','Lav - 3 pin (TA3F)','change');await wait(300);x=st();T('lav defaults',x.na&&x.noav&&x.why==='Too small'&&x.qty);
 $('#clearForm').click();set('#fType','Microphone','change');set('#fSub','Wireless Handheld','change');await wait(300);x=st();T('handheld untouched',!x.na&&!x.noav);
 $('#clearForm').click();set('#fType','Microphone','change');set('#fSerial','ABC123');set('#fSub','Lav - 4 pin (TA4F)','change');await wait(300);x=st();T('typed serial kept',!x.na&&$('#fSerial').value==='ABC123'&&x.noav&&!x.qty);
 $('#clearForm').click();set('#fType','Microphone Accessory','change');set('#fSub','Round Base','change');await wait(300);$('#fNoAV').checked=false;$('#fNoAV').dispatchEvent(new w.Event('change'));await wait(10);T('can untick',!$('#fNoAV').checked&&$('#qtyWrap').hidden);
 set('#tyQ','lav');$$('#tyR [data-ty]')[0].click();await wait(300);x=st();T('via type search',x.na&&x.noav);
 process.exit(0)})();