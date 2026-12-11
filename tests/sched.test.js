const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/check-status.json':{'laptop-1':{assetId:'laptop-1',state:'home',initials:'JM',at:Date.now()-20*864e5,loggedAt:Date.now()-20*864e5,method:'manual'},'conf-1':{assetId:'conf-1',state:'home',initials:'JM',at:Date.now(),loggedAt:Date.now(),method:'manual'}},'data/weekly-checks.json':[],'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'L1',type:'Computer',building:'Fitz',room:'',description:'Laptop 1',condition:'Good',photos:{},createdAt:1,needsDetails:true,weekly:{id:'laptop-1',cat:'Laptops',name:'Laptop 1',home:'Laptop locker 1, Fitzsimons Building',homeLabel:'Home',order:1}},{id:'T1',type:'T.V.',building:'AHSB',room:'2008',condition:'Good',photos:{},createdAt:1,weekly:{id:'conf-1',cat:'Confidence Monitors',name:'55" Confidence Monitor 1',home:'AHSB, AV Storage Room #2008',homeLabel:'Home',order:2}},{id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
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
const sub=f=>$(f).dispatchEvent(new w.Event('submit',{cancelable:true}));
const pic=slot=>{const i=$(`#shots input[data-slot=${slot}]`);Object.defineProperty(i,'files',{value:[new w.File(['x'],'a.jpg')]});i.dispatchEvent(new w.Event('change',{bubbles:true}))};
const item=id=>files['data/inventory.json'].find(x=>x.id===id);const open=id=>{$('[data-tab=inventory]').click();$(`.item[data-id=${id}]`).click()};
const rd=b=>new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(b)});
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
const D=(y,m,dd,hh=12)=>new Date(y,m-1,dd,hh).getTime(),day=t=>new Date(t).toDateString().slice(0,10);
(async()=>{await wait(1900);
 let x=w.winOf([5],D(2026,12,10));T('weekly Fri on Thu: Sat→Fri',day(x.start)==='Sat Dec 05'&&day(x.due)==='Fri Dec 11'&&!x.today);
 x=w.winOf([3,5],D(2026,12,10));T('Wed+Fri on Thu: Thu→Fri',day(x.start)==='Thu Dec 10'&&day(x.due)==='Fri Dec 11');
 x=w.winOf([3,5],D(2026,12,9));T('Wed+Fri on Wed: Sat→Wed today',day(x.start)==='Sat Dec 05'&&day(x.due)==='Wed Dec 09'&&x.today);
 x=w.winOf([5],D(2026,12,12));T('weekly Fri on Sat: new window',day(x.start)==='Sat Dec 12'&&day(x.due)==='Fri Dec 18');
 $('[data-tab=checks]').click();await wait(40);
 T('laptop overdue',/Overdue/.test($('.ck-row[data-id="laptop-1"] .wkt').textContent)&&$('.ck-row[data-id="laptop-1"] .wkt').classList.contains('late'));
 T('summary overdue',/1 overdue/.test($('#ckWeek').textContent));
 T('last line overdue',/Overdue\. Not checked this week/.test($('.ck-row[data-id="laptop-1"] .last').textContent));
 $('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);
 $('.admt[data-adm=sched]').click();await wait(50);
 T('default weekly fri',$$('.schc').length===1&&$$('.schc input[data-sd]:checked').map(i=>i.value).join()==='5');
 $('#schAdd').click();await wait(20);T('added twice a week',$$('.schc').length===2&&$$('.schc')[1].querySelectorAll('input:checked').length===2);
 set('[data-sg="Laptops"]',$$('[data-sg="Laptops"] option')[2].value,'change');await wait(20);
 T('count shows',/1 check use this/.test($$('.schc')[1].textContent));
 const u=$$('.schc')[1].querySelector('input[value="3"]');u.checked=false;u.dispatchEvent(new w.Event('change'));await wait(20);
 const v=$$('.schc')[1].querySelector('input[value="5"]');v.checked=false;v.dispatchEvent(new w.Event('change'));await wait(20);
 $('#schGo').click();await wait(50);T('needs a day',/Tick at least one day/.test($('#schMsg').textContent));
 const a=$$('.schc')[1].querySelector('input[value="3"]');a.checked=true;a.dispatchEvent(new w.Event('change'));
 const b=$$('.schc')[1].querySelector('input[value="5"]');b.checked=true;b.dispatchEvent(new w.Event('change'));await wait(20);
 $('#schGo').click();await wait(700);
 const R=files['data/roles.json']||{};T('saved roles',R.sched&&R.sched.list.length===2&&R.sched.g.Laptops===R.sched.list[1].id&&R.sched.list[1].days.join()==='3,5');
 T('kept other roles',!!R&&'sched' in R);
 $('[data-tab=checks]').click();await wait(40);T('laptop on new schedule',/Not checked since /.test($('.ck-row[data-id="laptop-1"] .last').textContent));
 $('[data-tab=checks]').click();await wait(40);
 const t=$('.ck-row[data-id="conf-1"] .wkt').textContent;T('weekly row still this week',t==='✓ This week');
 process.exit(0)})();
