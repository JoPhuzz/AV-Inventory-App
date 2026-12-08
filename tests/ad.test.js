const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/roles.json':{features:{scanroom:['SG'],scantag:['SG'],movesome:['SG']}},'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'A1',type:'Wireless',subtype:'Antenna - Whip',make:'Shure',model:'UA8-470-542',serial:'',serialNA:true,building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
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
(async()=>{await wait(1900);const inv=()=>files['data/inventory.json'];
 const sel=(id,v)=>{const e=$(id);e.value=v;e.dispatchEvent(new w.Event('change',{bubbles:true}))};
 $('[data-tab=input]').click();await wait(10);
 $('#tyQ').value='dongle';$('#tyQ').dispatchEvent(new w.Event('input',{bubbles:true}));await wait(50);T('search finds Adapter',/Adapter/.test($('#tyR').textContent.slice(0,40)));
 sel('#fType','Adapter');await wait(10);T('widget shown, kind hidden',!$('#adWrap').hidden&&$('#subWrap').hidden);
 sel('#adFrom','USB-C / Thunderbolt');sel('#adTo','HDMI');T('name',/USB-C M to HDMI F adapter/.test($('#adName').textContent));
 if(!$('#fMakeNA').checked)$('#fMakeNA').click();if(!$('#fModelNA').checked)$('#fModelNA').click();if(!$('#fNA').checked)$('#fNA').click();
 if(!$('#fNoAV').checked)$('#fNoAV').click();set('#fNoAVWhy','Too small');await wait(10);set('#fQty','5');
 set('#fBld','AHSB','change');set('#fRoom','2008');sel('#fCond','Good');await wait(20);
 for(const k of $$('#shots input[data-slot]').map(i=>i.dataset.slot)){pic(k);await wait(30)}
 sub('#itemForm');await wait(1200);let a=inv().find(i=>i.type==='Adapter');T('saved',a&&a.subtype==='USB-C M to HDMI F'&&a.qty===5&&a.adFrom==='USB-C / Thunderbolt');if(!a)console.log($('#toast').textContent);
 // hub
 sel('#fType','Adapter');await wait(10);sel('#adFrom','USB-C / Thunderbolt');sel('#adTo','Multiport hub');T('outs shown',!$('#adOutW').hidden);
 const o=(k,v)=>{const i=$(`#adOuts [data-out="${k}"]`);i.value=v;i.dispatchEvent(new w.Event('input',{bubbles:true}))};o('HDMI','1');o('USB-A','2');o('Ethernet','1');
 T('hub name',/USB-C hub: HDMI, 2× USB-A, Ethernet/.test($('#adName').textContent));
 // same 5 again -> flag
 sel('#fType','Adapter');await wait(10);sel('#adTo','HDMI');set('#fBld','AHSB','change');set('#fRoom','2008');await wait(400);T('dup flag',!$('#dupMsg').hidden);
 // edit restores
 $('[data-tab=inventory]').click();await wait(20);const b=$(`.item[data-id=${a.id}]`);T('list name',/USB-C M to HDMI F adapter/.test(b.textContent));b.click();await wait(20);$('#itEdit').click();await wait(50);T('edit fills ends',$('#adFrom').value==='USB-C / Thunderbolt'&&$('#adTo').value==='HDMI');
 $('#cancelEdit').click();await wait(10);sel('#fType','Adapter');await wait(10);sel('#adFrom','XLR');sel('#adFromG','F');sel('#adTo','XLR');sel('#adToG','F');T('coupler name',/XLR F to XLR F adapter/.test($('#adName').textContent));
 sel('#fType','Audio Accessory');await wait(10);T('old list gone',![...$('#fSub').options].some(o=>/XLR Adapter/.test(o.value)));
 $('#clearForm').click();await wait(10);sel('#fType','Adapter');await wait(10);sel('#adFrom','SDI / BNC');$('#adSplit').click();await wait(10);
 T('split row',!$('#adTo2Row').hidden&&$('#adSplitK').value==='T'&&$('#adTo').value==='SDI / BNC'&&$('#adTo2').value==='SDI / BNC');
 T('T name',/BNC T-adapter: M to 2× F/.test($('#adName').textContent));
 sel('#fType','Adapter');sel('#adFrom','3.5 mm audio');sel('#adTo','RCA');sel('#adToG','M');sel('#adTo2','RCA');sel('#adTo2G','M');sel('#adSplitK','Y');T('Y name',/3.5 mm audio Y-splitter: M to 2× RCA M/.test($('#adName').textContent));
 process.exit(0)})();
