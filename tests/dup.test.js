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
const kinds=t=>{set('#fType',t,'change');return[...$('#fSub').options].map(o=>o.value).filter(Boolean)};
const top=q=>{set('#tyQ',q);return $$('#tyR [data-ty]').map(b=>b.dataset.ty+' › '+b.dataset.su)};
(async()=>{await wait(1800);$('[data-tab=input]').click();
 const rg=kinds('Rack Gear');console.log('rack:',rg.join(', '));
 T('rack trimmed',!['Video Switcher','Scaler','Distribution Amplifier','Rack Mixer','Assistive Listening Transmitter (rack)','Rack PDU / Power Strip'].some(k=>rg.includes(k)));
 T('rack hint',$('#subHint').textContent.includes('only comes racked'));
 T('DA one kind',kinds('Video Accessory').includes('Distribution Amplifier'));
 T('ALS one kind',kinds('Wireless').includes('ALS Transmitter')&&!kinds('Wireless').includes('ALS Transmitter (portable)'));
 T('PDU kind',kinds('Power Distribution').includes('Rack PDU'));
 T('event hint',(kinds('Event Supplies'),$('#subHint').textContent.includes('Kit / Road Case')));
 T('mount hint',(kinds('Mounting Hardware'),$('#subHint').textContent.includes('Projector Accessory')));
 T('kit hint',d.getElementById('kitNameWrap').textContent.includes('Event Supplies'));
 for(const[q,want]of[['distribution amp','Video Accessory › Distribution Amplifier'],['pdu','Power Distribution › Rack PDU'],['scaler','Video Accessory › Receiver / Scaler'],['als transmitter','Wireless › ALS Transmitter'],['dante','Audio Interface › Dante / Network Audio Interface']]){const r=top(q);T(q+' → '+r[0],r[0]===want)}
 for(const q of ['switcher','rack mixer']){const r=$$('#tyR [data-ty]');set('#tyQ',q);const b=$$('#tyR [data-ty]').map(b=>b.dataset.ty+'|'+b.dataset.su);T(q+' → '+b[0],/^(Video Switcher|Mixer)\|/.test(b[0]||''))}
 process.exit(0)})();
