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
 set('#fType','Microphone Accessory','change');T('groups',$$('#fSub optgroup').map(g=>g.label).join('|')==='Complete stands (pole, base and clip)|Stand parts|Mic clips|Power');
 set('#fSub','Complete Stand - Tripod','change');await wait(10);T('clip field shows',!$('#clipWrap').hidden);
 set('#fClip','Wireless','change');await wait(10);T('notes autofilled',$('#fDesc').value==='Complete stand: pole, base and wireless mic clip attached.');
 set('#fClip','Wired','change');await wait(10);T('notes switch',$('#fDesc').value==='Complete stand: pole, base and wired mic clip attached.');
 set('#fDesc','Complete stand: pole, base and wired mic clip attached. Black, Atlas');set('#fClip','Wireless','change');await wait(10);T('keeps extra notes',$('#fDesc').value==='Complete stand: pole, base and wireless mic clip attached. Black, Atlas');
 set('#fMake','Atlas');set('#fModel','MS-12C');$('#fNA').checked=true;$('#fNA').dispatchEvent(new w.Event('change'));set('#fCond',$('#fCond').options[1].value,'change');set('#fBld','AHSB');set('#fRoom','2008');pic('front');pic('back');pic('itemtag');set('#fAV','40');
 set('#fClip','','change');sub('#itemForm');await wait(100);T('clip required',/which mic clip/.test($('#toast').textContent));set('#fClip','Wired','change');await wait(10);sub('#itemForm');await wait(600);
 const it=files['data/inventory.json'].find(i=>i.model==='MS-12C');T('saved clip',it&&it.clip==='Wired'&&/wired mic clip/.test(it.description));
 open(it.id);T('page shows clip',/Mic clip\s*Wired clip/.test($('dl.kv').textContent));$('#itEdit').click();await wait(20);T('edit shows clip',!$('#clipWrap').hidden&&$('#fClip').value==='Wired');
 $('#clearForm').click();set('#fType','Microphone Accessory','change');set('#fSub','Round Base','change');await wait(10);T('parts no clip',$('#clipWrap').hidden);
 set('#tyQ','mic clip');T('search clip',$$('#tyR [data-su]').map(b=>b.dataset.su).slice(0,2).sort().join()==='Mic Clip - Wired,Mic Clip - Wireless');
 set('#tyQ','pole');T('search pole',$$('#tyR [data-su]').some(b=>b.dataset.su==='Stand Pole - Standup'));
 process.exit(0)})();