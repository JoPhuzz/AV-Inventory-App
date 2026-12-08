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
const sub=f=>{if(f==='#itemForm'){const a=$('#fAV');if(a&&!a.value&&!a.disabled&&!$('#fNoAV').checked&&$('#fType').value!=='Cable'){w.__avn=(w.__avn||900100)+1;a.value=String(w.__avn)}}return $(f).dispatchEvent(new w.Event('submit',{cancelable:true}))};
const pic=slot=>{const i=$(`#shots input[data-slot=${slot}]`);Object.defineProperty(i,'files',{value:[new w.File(['x'],'a.jpg')]});i.dispatchEvent(new w.Event('change',{bubbles:true}))};
const item=id=>files['data/inventory.json'].find(x=>x.id===id);const open=id=>{$('[data-tab=inventory]').click();$(`.item[data-id=${id}]`).click()};
const rd=b=>new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(b)});
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
(async()=>{await wait(1800);$('[data-tab=input]').click();
 const base=()=>{set('#fType','Microphone','change');set('#fSub','Lav - 4 pin (TA4F)','change');set('#fMake','Shure');set('#fModel','WL185');$('#fNA').checked=true;$('#fNA').dispatchEvent(new w.Event('change'));set('#fCond',$('#fCond').options[1].value,'change');set('#fBld','AHSB');set('#fRoom','2008');pic('front');pic('back');pic('itemtag')};
 base();T('qty hidden before no-tag',$('#qtyWrap').hidden);$('#fNoAV').checked=true;$('#fNoAV').dispatchEvent(new w.Event('change'));await wait(10);set('#fNoAVWhy','Too small');
 T('qty shown for untagged no-serial',!$('#qtyWrap').hidden&&/No serial number and no tag/.test($('#qtyLbl').textContent));set('#fQty','8');
 sub('#itemForm');await wait(600);const lav=files['data/inventory.json'].find(i=>i.model==='WL185');T('saved counted x8',lav&&lav.qty===8);
 $('[data-tab=inventory]').click();T('list x8',$(`.item[data-id="${lav.id}"]`).textContent.includes('×8'));
 $('[data-tab=input]').click();base();$('#fNoAV').checked=true;$('#fNoAV').dispatchEvent(new w.Event('change'));await wait(10);set('#fNoAVWhy','Too small');set('#fQty','2');await wait(300);
 T('dup points to count',!$('#dupMsg').hidden&&/8 of these/.test($('#dupWhat').textContent));sub('#itemForm');await wait(200);T('blocked',files['data/inventory.json'].filter(i=>i.model==='WL185').length===1);
 open(lav.id);T('count box on page',!!$('#xQF'));T('no log-another for counted',!$('#itDup'));set('#xQ','6');sub('#xQF');await wait(400);T('count updated',files['data/inventory.json'].find(i=>i.id===lav.id).qty===6);
 // tagged identical no-serial
 d.querySelector('#ov').hidden=true;$('[data-tab=input]').click();$('#clearForm').click();set('#fType','Speaker','change');set('#fMake','JBL');set('#fModel','C1');$('#fNA').checked=true;$('#fNA').dispatchEvent(new w.Event('change'));set('#fCond',$('#fCond').options[1].value,'change');set('#fBld','AHSB');set('#fRoom','2008');pic('front');pic('back');pic('itemtag');set('#fAV','31');
 T('no qty for tagged',$('#qtyWrap').hidden);sub('#itemForm');await wait(600);const s1=files['data/inventory.json'].find(i=>i.model==='C1');T('saved',!!s1);
 open(s1.id);$('#itDup').click();T('copied form',$('#fModel').value==='C1'&&$('#fAV').value===''&&$('#saveBtn').textContent==='Save item');pic('front');pic('back');pic('itemtag');set('#fAV','32');sub('#itemForm');await wait(600);
 T('second identical saved',files['data/inventory.json'].filter(i=>i.model==='C1').length===2);
 $('[data-tab=input]').click();$('#clearForm').click();set('#fType','Speaker','change');set('#fMake','JBL');set('#fModel','C1');$('#fNA').checked=true;$('#fNA').dispatchEvent(new w.Event('change'));set('#fCond',$('#fCond').options[1].value,'change');set('#fBld','AHSB');set('#fRoom','2008');pic('front');pic('back');pic('itemtag');
 $('#itemForm').dispatchEvent(new w.Event('submit',{cancelable:true}));await wait(400);T('asks first',$('#ovTitle').textContent==='Already logged here?');$('#dsSep').click();await wait(400);T('then needs a tag or reason',/AV tag \(or tick Can't be tagged\)/.test($('#toast').textContent));T('nothing saved',files['data/inventory.json'].filter(i=>i.model==='C1').length===2);
 d.querySelector('#ov').hidden=true;$('[data-tab=inventory]').click();const g=$('details.igrp');T('grouped row',!!g&&/×2/.test(g.querySelector('summary').textContent)&&g.querySelectorAll('.igl .item').length===2);console.log(g&&g.querySelector('summary').textContent.replace(/\s+/g,' '));
 g.querySelector('.igl .item').click();T('member opens',/JBL C1/.test($('#ovTitle').textContent));
 process.exit(0)})();