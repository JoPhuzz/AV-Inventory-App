const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'o1',type:'Other',subtype:'Projector cart',make:'',makeNA:true,model:'',modelNA:true,description:'Rolling cart',serial:'',serialNA:true,building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},{id:'o2',type:'Microphone Accessory',subtype:'Mic clips',make:'Shure',model:'A25D',serialNA:true,building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},{id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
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
(async()=>{await wait(1800);$('[data-tab=input]').click();const types=TT=>{const o=[];TT.forEach(t=>{set('#fType',t,'change');if(!$('#subWrap').hidden&&!$('#fSub').hidden&&[...$('#fSub').options].some(x=>x.value==='__new'))o.push(t)});return o};
 const allT=[...$('#fType').options].map(o=>o.value).filter(Boolean);T('no add-your-own anywhere',types(allT).length===0);
 set('#fType','Microphone Accessory','change');T('legacy custom hidden from list',![...$('#fSub').options].some(o=>o.value==='Mic clips'));
 set('#fType','Other','change');T('other is free text',$('#fSub').hidden&&!$('#subNewWrap').hidden&&$('#subLab').textContent==='What is it?');
 set('#fSubNew','body pack');await wait(30);T('other suggests real type',!$('#subDup').hidden&&/Bodypack Transmitter/.test($('#subDup').textContent));
 set('#tyQ','flux capacitor');T('no-match offers Other',!!$('#tyOther'));await wait(5);$('#tyOther').click();await wait(10);T('Other prefilled',$('#fType').value==='Other'&&$('#fSubNew').value==='flux capacitor');
 open('o2');$('#itEdit').click();await wait(20);T('legacy custom still editable',$('#fSub').value==='Mic clips');d.querySelector('#ov').hidden=true;
 $('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);T('tile badge',/Review “Other” Items\s*2/.test($('.admt[data-adm=subs]').textContent)&&/2 Other items to sort/.test($('.attc[data-adm=subs]').textContent));
 $('[data-adm=subs]').click();await wait(100);const rows=$$('.ar .grow b').map(b=>b.textContent);T('Other first',rows[0]==='Projector cart');
 const i=0;const sel=$$('[data-mg]')[i];sel.value=[...sel.options].find(o=>o.textContent==='Event Supplies'||o.value==='Event Supplies\u0001Cart / Dolly').value;$$('[data-mgo]')[i].click();await wait(500);
 const o1=files['data/inventory.json'].find(x=>x.id==='o1');T('moved out of Other',o1.type==='Event Supplies'&&o1.subtype==='Cart / Dolly'&&JSON.stringify(o1.history).includes('Sorted into'));
 process.exit(0)})();