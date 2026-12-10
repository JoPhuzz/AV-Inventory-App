const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/roles.json':{features:{scanroom:['SG'],scantag:['SG'],movesome:['SG'],editblank:['SG']}},'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'P1',type:'Speaker',make:'QSC',model:'',serial:'',description:'',building:'AHSB',room:'2008',condition:'Good',photos:ph,needsDetails:true,createdAt:1},{id:'P2',type:'Speaker',make:'JBL',model:'EON',serial:'J1',avTag:'000777',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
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
(async()=>{await wait(1900);const g=id=>files['data/inventory.json'].find(i=>i.id===id);
 open('P1');await wait(30);T('label',$('#itEdit').textContent==='Fill in details');$('#itEdit').click();await wait(200);
 T('make locked',$('#fMake').disabled&&$('#fType').disabled);T('model open',!$('#fModel').disabled);T('condition open',!$('#fCond').disabled);T('bar',!!$('#blBar'));
 set('#fModel','K10');set('#fSerial','Q99');$('#fAV').disabled||set('#fAV','000555');sub('#itemForm');await wait(800);
 T('filled saved',g('P1').model==='K10'&&g('P1').make==='QSC');
 const ed=g('P1').history.find(e=>e.undo);T('undo snapshot',ed&&'model' in ed.undo&&!ed.undo.model);if(!ed)console.log(JSON.stringify(g('P1').history));
 open('P1');await wait(30);T('no undo for edit-blank',!$('[data-undo]'));T('tech: no retire',!$('#itRet'));T('tech: no admin link',$('#adminBtn').hidden&&$('#admTop').hidden);T('tech: no change tag',(()=>{const t=$('#xTag');return!t||/Link/.test(t.textContent)})());T('no weekly link for edit-blank',!$('#wkEdit'));
 // admin undo
 $('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);$('#ovClose')&&$('#ovClose').click();
 open('P1');await wait(30);T('edit label admin',$('#itEdit').textContent==='Edit');T('weekly link for admin',!!$('#wkEdit'));T('admin: retire',!!$('#itRet'));const u=$('[data-undo]');T('undo button',!!u);u.click();await wait(100);T('confirm screen',$('#ovTitle').textContent==='Undo this change?');$('#unGo').click();await wait(900);
 T('undone',g('P1').model===''&&g('P1').history.some(e=>e.undone)&&g('P1').history.slice(-1)[0].changes[0].f==='Undo');
 // count change via the quick field, then undo (JM-style editall via admin open)
 const C=files['data/inventory.json'];C.push({id:'Q1',type:'Adapter',subtype:'BNC T-adapter: F to 2× M',serialNA:true,noAvTag:true,noAvTagReason:'Too small',qty:1,building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1});
 $('#refreshBtn')&&$('#refreshBtn').click();await wait(900);open('Q1');await wait(40);const q=$('#xQ');if(q){set('#xQ','2');sub('#xQF');await wait(800)}
 T('count changed',g('Q1').qty===2&&g('Q1').history.slice(-1)[0].undo&&g('Q1').history.slice(-1)[0].undo.qty===1);
 open('Q1');await wait(40);const u2=$('[data-undo]');T('undo offered on count',!!u2);if(u2){u2.click();await wait(100);$('#unGo').click();await wait(900)}T('count undone',g('Q1').qty===1);
 process.exit(0)})();
