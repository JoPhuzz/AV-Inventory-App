const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
 {id:'m2',type:'Microphone',make:'Shure',model:'ULXD2',serial:'X2',building:'AHSB',room:'2008',kitId:'K1',pulled:{at:Date.now()-9*864e5,by:'JM',reason:'Lent to 2201'},condition:'Good',photos:ph,createdAt:1},
 {id:'z1',type:'Speaker',make:'JBL',model:'Z',serial:'Z1',building:'Fitz',room:'100',condition:'Good',photos:ph,createdAt:1},{id:'u1',type:'Speaker',make:'JBL',model:'U1',serial:'U1',building:'NAC',room:'Storage Room, 2nd Floor',condition:'Good',photos:ph,createdAt:1},{id:'c1',type:'Cable',subtype:'XLR',make:'Generic',length:'25',lengthUnit:'ft',qty:3,building:'AHSB',room:'2202',condition:'Good',photos:ph,createdAt:1}]};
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
(async()=>{await wait(1900);$('[data-tab=input]').click();
 const opts=()=>[...$('#fBld').options].map(o=>o.textContent);
 T('form building is a select',$('#fBld').tagName==='SELECT'&&opts().includes('AHSB')&&opts().includes('+ Add building…'));
 T('typo building shown as waiting',opts().some(o=>/Fitz \(new, waiting/.test(o)));
 set('#fBld','__add','change');await wait(10);T('add swaps to text box',$('#fBld').tagName==='INPUT'&&$('#fBld').value===''&&d.activeElement===$('#fBld'));
 set('#fBld','Bioscience 3');set('#fRoom','120');T('hint new building',/New building/.test($('#roomHint').textContent));
 set('#fType','Speaker','change');set('#fMake','QSC');set('#fModel','K8');set('#fSerial','Q8');set('#fCond',$('#fCond').options[1].value,'change');pic('front');pic('back');pic('itemtag');sub('#itemForm');await wait(700);
 const q=files['data/inventory.json'].find(i=>i.model==='K8');T('saved typed building',q&&q.building==='Bioscience 3');
 T('form back to select',$('#fBld').tagName==='SELECT'&&opts().some(o=>/Bioscience 3 \(new/.test(o)));
 set('#fBld','__add','change');await wait(10);$('[data-bpick]').click();T('pick from list returns',$('#fBld').tagName==='SELECT');
 set('#fBld','__add','change');set('#fBld','ahsb');set('#fRoom','2008');set('#fType','Speaker','change');set('#fMake','QSC');set('#fModel','K10');set('#fSerial','Q10');set('#fCond',$('#fCond').options[1].value,'change');pic('front');pic('back');pic('itemtag');sub('#itemForm');await wait(700);
 T('typed existing name matched',files['data/inventory.json'].find(i=>i.model==='K10').building==='AHSB');
 open(q.id);T('item page flag',/waiting for admin review/.test($('dl.kv').textContent));d.querySelector('#ov').hidden=true;
 $('[data-tab=checks]').click();await wait(50);const ab=$('[data-f=ab]');T('weekly checks building is select',!ab||ab.tagName==='SELECT');
 $('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);T('attention new buildings',/2 new buildings to review/.test($('#admAtt').textContent));
 $('.admt[data-adm=rooms]').click();await wait(50);T('review section',/New buildings waiting for review\s*2/.test($('#ovBody').textContent));
 const row=n=>$$('[data-ba]').findIndex(x=>x.closest('.ar').querySelector('b').textContent===n);
 $$('[data-ba]')[row('Bioscience 3')].click();await wait(400);T('approved saved',(files['data/buildings.json']||[]).some(x=>x.name==='Bioscience 3'&&x.by==='SG'));
 T('approved gone from review',/New buildings waiting for review\s*1/.test($('#ovBody').textContent));
 $$('[data-bm]')[0].click();await wait(20);T('move confirm',$('#ovTitle').textContent==='Move items'&&$('#mbGo').disabled);
 set('#mbTo','ED2N','change');T('move label',$('#mbGo').textContent==='Move 1 item to ED2N');$('#mbGo').click();await wait(500);
 const z=files['data/inventory.json'].find(i=>i.id==='z1');T('moved building, room kept',z.building==='ED2N'&&z.room==='100'&&z.history.at(-1).changes[0].from==='Fitz');
 T('review empty',!/New buildings waiting/.test($('#ovBody').textContent));
 $('[data-tab=input]').click();T('approved in plain list',opts().includes('Bioscience 3'));
 // rooms form: admin adds a room in a brand-new building
 $('#adminBtn').click();await wait(50);$('.admt[data-adm=rooms]').click();await wait(50);set('#rmB','__add','change');await wait(10);T('rooms form add',$('#rmB').tagName==='INPUT');
 set('#rmB','Krugman');set('#rmN','301');$('#rmF').dispatchEvent(new w.Event('submit',{cancelable:true}));await wait(400);T('room in new building',files['data/rooms.json'].some(r=>r.bld==='Krugman'&&r.num==='301'));
 $('[data-tab=input]').click();T('room building now in list',opts().includes('Krugman'));
 process.exit(0)})();
