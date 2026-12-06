const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/roles.json':{features:{scanroom:['SG'],scantag:['SG'],movesome:['SG']}},'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
 {id:'m2',type:'Microphone',make:'Shure',model:'ULXD2',serial:'X2',building:'AHSB',room:'2008',kitId:'K1',pulled:{at:Date.now()-9*864e5,by:'JM',reason:'Lent to 2201'},condition:'Good',photos:ph,createdAt:1},
 {id:'z1',type:'Speaker',make:'JBL',model:'Z',serial:'Z1',building:'Fitz',room:'100',condition:'Good',photos:ph,createdAt:1},{id:'A1',type:'Speaker',make:'QSC',model:'K8',serial:'Q1',avTag:'000001',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},{id:'A2',type:'Speaker',make:'QSC',model:'K8',serial:'Q2',avTag:'000002',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},{id:'A3',type:'Mixer',make:'Yamaha',model:'MG10',serial:'Y3',avTag:'000003',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},{id:'A4',type:'Mixer',make:'Yamaha',model:'MG12',serial:'Y4',avTag:'000004',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},{id:'u1',type:'Speaker',make:'JBL',model:'U1',serial:'U1',building:'NAC',room:'Storage Room, 2nd Floor',condition:'Good',photos:ph,createdAt:1},{id:'c1',type:'Cable',subtype:'XLR',make:'Generic',length:'25',lengthUnit:'ft',qty:3,building:'AHSB',room:'2202',condition:'Good',photos:ph,createdAt:1}]};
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
(async()=>{await wait(1900);const H=t=>w.__mvHandle(t);
 $('#mvScan').click();await wait(80);T('opens',$('#ovTitle').textContent==='Scan a room'&&/room code/.test($('#mvRoom').textContent));
 H('AVINV-ASSET:000001');T('needs room first',/Scan the room code before/.test($('#mvMsg').textContent));
 H('AVINV-ROOM:ahsb-2008');await wait(10);T('room set',/AHSB · AV Storage Room P12-2008/.test($('#mvRoom').textContent));
 H('AVINV-ASSET:000001');await wait(10);T('home ok',/Home ✓/.test($('#mvMsg').textContent));
 H('AVINV-ASSET:000002');await wait(10);T('out of place prompt',/belongs in/.test($('#mvMsg').textContent)&&$$('[data-mv]').length===3);
 H('AVINV-ASSET:000003');T('busy ignores',/belongs in/.test($('#mvMsg').textContent)&&/K8/.test($('#mvMsg').textContent));
 $('[data-mv=here]').click();await wait(10);T('logged here',/Out of place/.test($('#mvMsg').textContent));
 H('AVINV-ASSET:000003');await wait(10);$('[data-mv=take]').click();
 H('AVINV-ASSET:000004');await wait(10);$('[data-mv=new]').click();await wait(10);set('#mvWhy','Lives here now');$('#mvAsk').click();await wait(10);
 T('3 in a row forces room',/3 items in a row/.test($('#mvMsg').textContent)&&/room code/.test($('#mvRoom').textContent));
 await wait(1800);const inv=()=>files['data/inventory.json'],g=id=>inv().find(i=>i.id===id);
 console.log(JSON.stringify({A1:g('A1').seen,A2:[g('A2').building,g('A2').room,g('A2').home],A3:[g('A3').room,g('A3').home],A4:[g('A4').room,g('A4').home,g('A4').homeReq&&g('A4').homeReq.reason]}));
 T('saved: A1 seen',g('A1').seen&&g('A1').seen.r==='2008'&&!g('A1').home);
 T('saved: A2 out of place',g('A2').room==='2008'&&g('A2').home.r==='2201');
 T('saved: A3 untouched',g('A3').room==='2201'&&!g('A3').home);
 T('saved: A4 request',g('A4').room==='2008'&&g('A4').homeReq.reason==='Lives here now');
 // back home scan
 H('AVINV-ROOM:ahsb-2201');await wait(10);H('AVINV-ASSET:000002');await wait(10);T('back home',/back from/.test($('#mvMsg').textContent));
 $('#mvDone').click();await wait(900);T('A2 home again',g('A2').room==='2201'&&!g('A2').home);
 // admin card
 $('[data-tab=inventory]').click();await wait(20);
 $('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);T('attention',/1 item out of place/.test($('#admAtt').textContent));
 $$('#admAtt [data-adm=oop], #admAtt button').find(x=>/out of place/.test(x.textContent)).click();await wait(50);
 T('oop screen',$('#ovTitle').textContent==='Items out of place'&&/Lives here now/.test($('#ovBody').textContent));
 $('[data-oh]').click();await wait(500);T('home moved',!g('A4').home&&g('A4').room==='2008'&&!g('A4').homeReq);
 // expiry
 d.querySelector('#ov').hidden=true;$('#mvScan').click();await wait(50);H('AVINV-ROOM:ahsb-2008');const rn=w.Date.now;w.Date.now=()=>rn()+4*60e3;H('AVINV-ASSET:000001');T('room expires',/Scan the room code before/.test($('#mvMsg').textContent));process.exit(0)})();
