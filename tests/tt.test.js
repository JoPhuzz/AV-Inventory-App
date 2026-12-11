const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/roles.json':{features:{scanroom:['SG'],scantag:['SG'],movesome:['SG']}},'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'CR',type:'Power Distribution',subtype:'Cord Reel',make:'Woods',model:'R100',serialNA:true,noAvTag:true,noAvTagReason:'Tag later',qty:3,outlets:'4',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},{id:'LV',type:'Microphone',subtype:'Lav',make:'Shure',model:'WL93',serialNA:true,noAvTag:true,noAvTagReason:'Too small',qty:5,building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
 {id:'m2',type:'Microphone',make:'Shure',model:'ULXD2',serial:'X2',building:'AHSB',room:'2008',kitId:'K1',pulled:{at:Date.now()-9*864e5,by:'JM',reason:'Lent to 2201'},condition:'Good',photos:ph,createdAt:1},
 {id:'z1',type:'Speaker',make:'JBL',model:'Z',serial:'Z1',building:'Fitz',room:'100',condition:'Good',photos:ph,createdAt:1},{id:'LV',type:'Microphone',subtype:'Lav - 4 pin (TA4F)',make:'Shure',model:'WL185',serialNA:true,noAvTag:true,qty:6,building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},{id:'XL',type:'Cable',subtype:'XLR',make:'',model:'',length:25,qty:12,building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},{id:'RM',type:'Remote',subtype:'Projector Remote',make:'Epson',model:'R1',serialNA:true,building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:Date.now()-3*864e5,createdBy:'JM'},{id:'A1',type:'Speaker',make:'QSC',model:'K8',serial:'Q1',avTag:'000001',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},{id:'A2',type:'Speaker',make:'QSC',model:'K8',serial:'Q2',avTag:'000002',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},{id:'A3',type:'Mixer',make:'Yamaha',model:'MG10',serial:'Y3',avTag:'000003',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},{id:'A4',type:'Mixer',make:'Yamaha',model:'MG12',serial:'Y4',avTag:'000004',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},{id:'u1',type:'Speaker',make:'JBL',model:'U1',serial:'U1',building:'NAC',room:'Storage Room, 2nd Floor',condition:'Good',photos:ph,createdAt:1},{id:'c1',type:'Cable',subtype:'XLR',make:'Generic',length:'25',lengthUnit:'ft',qty:3,building:'AHSB',room:'2202',condition:'Good',photos:ph,createdAt:1}]};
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
(async()=>{await wait(1900);const inv=()=>files['data/inventory.json'],g=id=>inv().find(i=>i.id===id);
 $('[data-tab=inventory]').click();await wait(20);$('#fNT').click();await wait(50);
 const ids=()=>$$('.item[data-id]').map(e=>e.dataset.id);T('filter',ids().includes('CR')&&ids().includes('LV'));
 T('summary',/Tag later.*1 line · 3 units/.test($('.ntsum').textContent)&&/Too small/.test($('.ntsum').textContent));
 T('cable group',/Cable/.test($('.ntsum').textContent)||!files['data/inventory.json'].some(i=>i.type==='Cable'));T('not tagged yet group',/Not tagged yet/.test($('.ntsum').textContent)&&!ids().includes('A1'));
 $$('[data-ntw]').find(b=>/Tag later/.test(b.textContent)).click();await wait(30);T('reason filter',ids().join()==='CR');
 // admin card
 $('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);T('admin card',/3 items waiting for AV tags/.test($('#admAtt').textContent));T('not tagged yet line',/\d+ items? not tagged yet/.test($('#admAtt').textContent));{const nb=$('#admAtt [data-adm=notTagged]');T('not tagged opens filter',!!nb);if(nb){nb.click();await wait(60);T('filter shows Not tagged yet',/Not tagged yet/.test($('#invList').textContent)&&!$('#invList').textContent.includes('Cord Reel'));const ar=$('[data-ntw=""]');if(ar){ar.click();await wait(40)}}}closeOvX=$('#ovClose');if(closeOvX)closeOvX.click();
 // tag them
 open('CR');await wait(30);$('#itTagThem').click();await wait(30);T('tag screen',/3/.test($('#ttLeft').textContent));
 set('#ttAV','000501');sub('#ttF');await wait(700);T('one tagged',g('CR').qty===2&&inv().some(i=>i.avTag==='000501'&&i.subtype==='Cord Reel'&&!i.noAvTag&&i.outlets==='4'&&i.photos));
 set('#ttAV','000501');sub('#ttF');await wait(100);T('dup tag blocked',/already on/.test($('#ttMsg').textContent));
 set('#ttAV','000502');sub('#ttF');await wait(700);set('#ttAV','000503');sub('#ttF');await wait(700);
 T('all tagged',g('CR').retired&&g('CR').retired.reason==='All tagged'&&inv().filter(i=>/^00050/.test(i.avTag||'')).length===3&&/All tagged/.test($('#ttDone').textContent));
 // form tag later button
 $('[data-tab=input]').click();await wait(10);if(!$('#fNoAV').checked)$('#fNoAV').click();const sl=$('#fNoAVSel');sl.value='Tag later';sl.dispatchEvent(new w.Event('change',{bubbles:true}));T('dropdown sets reason',$('#fNoAVWhy').value==='Tag later'&&$('#fNoAVWhy').hidden);
 sl.value='__other';sl.dispatchEvent(new w.Event('change',{bubbles:true}));T('other shows box',!$('#fNoAVWhy').hidden);
 $('[data-tab=inventory]').click();await wait(10);if($('#fNT').checked)$('#fNT').click();await wait(30);open('LV');await wait(30);$('#itEdit').click();await wait(60);T('edit syncs dropdown',$('#fNoAVSel').value==='Too small');
 process.exit(0)})();
