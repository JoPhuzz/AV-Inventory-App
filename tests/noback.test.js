const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/roles.json':{features:{scanroom:['SG'],scantag:['SG'],movesome:['SG']}},'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'C9',type:'Cable',subtype:'USB-A',make:'Amazon',length:'6',lengthUnit:'ft',serialNA:true,noAvTag:true,qty:2,building:'AHSB',room:'2008',condition:'Good',needsDetails:true,needsEndB:true,photos:ph,createdAt:1},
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
const fill=async(serial)=>{set('#fType','Speaker','change');await wait(20);set('#fMake','QSC');set('#fModel','AD-S6T');set('#fSerial',serial);set('#fBld','AHSB','change');set('#fRoom','2201');set('#fCond',$$('#fCond option')[1].value,'change');set('#fAV','000777');await wait(20)};
(async()=>{await wait(1900);$('[data-tab=input]').click();await wait(30);
 await fill('NB1');T('box shown',!$('#noBackW').hidden);T('reason hidden at first',$('#noBackWhyW').hidden);
 pic('front');pic('itemtag');await wait(30);sub('#itemForm');await wait(300);T('back still required',/back photo/.test(d.body.textContent)&&!files['data/inventory.json'].some(x=>x.serial==='NB1'));
 $('#fNoBack').click();await wait(30);T('reason shows',!$('#noBackWhyW').hidden);T('back tile disappears',!$('#shots input[data-slot=back]')&&!/Back/.test($('#shots').textContent));
 sub('#itemForm');await wait(300);T('reason required',/why there's no back photo/.test(d.body.textContent)&&!files['data/inventory.json'].some(x=>x.serial==='NB1'));
 set('#fNoBackSel','Wall / ceiling mounted','change');sub('#itemForm');await wait(500);
 const it=files['data/inventory.json'].find(x=>x.serial==='NB1');T('saved with reason',it&&it.noBack==='Wall / ceiling mounted');
 open(it.id);await wait(200);T('item view',/No back photo[^]*Wall \/ ceiling mounted/.test(d.body.textContent));
 $('[data-tab=inventory]').click();set('#q','no back photo');await wait(300);T('search',$$('.item[data-id]').length===1);
 // auto-tick from mounted no-tag reason
 $('[data-tab=input]').click();await wait(30);await fill('NB2');set('#fAV','');if(!$('#fNoAV').checked)$('#fNoAV').click();await wait(20);set('#fNoAVSel','Mounted / hard to reach','change');await wait(30);
 T('auto-ticked',$('#fNoBack').checked&&!$('#noBackWhyW').hidden);
 $('#fNoBack').click();await wait(30);T('untick brings back tile',!!$('#shots input[data-slot=back]'));
 pic('back');await wait(40);T('back photo hides box',$('#noBackW').hidden);
 T('tips collapsed',!$('details.ptips').open&&$$('details.ptips li').length===7);T('checkboxes grouped',!!$('.pchk #fNoTag')&&!!$('.pchk #fNoBack')&&!!$('.pchk #fSerDiff'));
 process.exit(0)})();
