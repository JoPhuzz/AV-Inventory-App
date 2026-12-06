const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
 {id:'m3',type:'Speaker',make:'JBL',model:'EON',serial:'S3',building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'K1',type:'Kit / Road Case',kitName:'Anchor Kit 1',contents:[{what:'Mic clip',qty:4}],building:'AHSB',room:'2008',condition:'Good',photos:ph,createdAt:1},
 {id:'m1',type:'Microphone',make:'Shure',model:'SM58',serial:'X1',avTag:'000012',cuTag:true,assetTag:'12345',building:'AHSB',room:'2201',condition:'Good',photos:ph,createdAt:1},
 {id:'m2',type:'Microphone',make:'Shure',model:'ULXD2',serial:'X2',building:'AHSB',room:'2008',kitId:'K1',condition:'Good',photos:ph,createdAt:1},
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
(async()=>{await wait(1800);
 T('audit tab hidden',$('#audTab').hidden);
 $('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);$('[data-adm=audit]').click();await wait(200);sub('#auF');await wait(400);
 T('audit started',files['data/audits.json'].length===1&&!$('#audTab').hidden&&$('#v-audit').classList.contains('on'));
 set('#audRoom','ahsb|2008','change');const ids=[...d.querySelectorAll('#audList [data-open]')].map(x=>x.dataset.open);T('room list K1,m3 not m2',ids.includes('K1')&&ids.includes('m3')&&!ids.includes('m2'));
 $('#audList [data-mk=place][data-id=m3]').click();await wait(300);T('m3 place',files['data/audits.json'][0].marks.m3.st==='place');
 $('#audScan').click();await wait(100);set('#asK','av','change');set('#asN','12');sub('#asF');await wait(100);T('elsewhere prompt',$('#asRes').textContent.includes('listed in AHSB · 2201'));
 $('#fhMove').click();await wait(600);const mm=files['data/audits.json'][0].marks.m1;T('m1 elsewhere moved',mm.st==='elsewhere'&&mm.moved&&item('m1').room==='2008');
 set('#asK','cu','change');set('#asN','0012345');sub('#asF');await wait(100);T('cu matched, already checked',$('#asRes').textContent.includes('already checked'));
 set('#asN','999');sub('#asF');await wait(100);T('unknown cu',$('#asRes').textContent.includes("CU 999 isn't in the inventory"));$('#asSkip').click();
 // kit scanned by typed AV? K1 has no tag; close and use room view
 $('#ovClose')?$('#ovClose').click():null;d.querySelector('#ov').hidden=true;
 $('[data-tab=audit]').click();$('#audList [data-mk=kit][data-id=K1]').click();await wait(50);$('[data-ks=missing][data-id=m2]').click();$('[data-cd="-1"]').click();$('#kcDone').click();await wait(800);
 const A=files['data/audits.json'][0];T('kit check marks',A.marks.K1.st==='place'&&A.marks.m2.st==='missing'&&A.kits.K1.lines[0].found===3&&item('K1').contents[0].qty===3);
 T('missing stat',/Missing\s*1/.test($('#audStats').textContent));
 // search find
 set('#audQ','generic xlr');console.log('FIND:',$('#audFind').innerHTML.slice(0,200),'|',$('#audQ').value);T('search finds cable',$('#audFind').textContent.includes('Generic'));
 // exports
 $('#adminBtn').click();await wait(50);$('[data-adm=audit]').click();await wait(200);$('[data-ex=finance]').click();await wait(300);const fin=await rd(blobs[blobs.length-1]);
 T('finance only CU items',fin.split('\r\n').length===2&&fin.includes('12345')&&fin.includes('Found elsewhere (moved)'));
 $('#auCU').checked=false;$('[data-ex=finance]').click();await wait(300);const fa=await rd(blobs[blobs.length-1]);const rows=fa.split('\r\n');T('finance all, CU first',rows.length===6&&rows[1].includes('12345'));$('#auCU').checked=true;
 $('[data-ex=full]').click();await wait(300);const full=await rd(blobs[blobs.length-1]);T('full has counted + not audited',full.includes('Counted in kit')&&full.includes('Short 1')&&full.includes('Not audited'));
 $('#auEnd').click();$('#auYes').click();await wait(600);const C=files['data/audits.json'][0];T('finished',C.closedAt&&C.snap.length===5&&C.summary.missing===1&&$('#audTab').hidden);
 T('past list',$('#ovBody').textContent.includes('Past audits')&&!!$('[data-px]'));
 // retire
 d.querySelector('#ov').hidden=true;open('c1');$('#itRet').click();await wait(50);set('#rtR','Lost','change');sub('#rtF');await wait(400);
 T('retired',item('c1').retired&&item('c1').retired.reason==='Lost');$('[data-tab=inventory]').click();T('hidden in list',!$('.item[data-id=c1]')&&$('#fRTn').textContent==='1');
 $('#fRT').click();T('retired chip shows',!!$('.item[data-id=c1]'));$('.item[data-id=c1]').click();$('#itBack').click();await wait(400);T('brought back',!item('c1').retired);
 T('field gone',!$('#fCk')&&!d.querySelector('[data-inv]'));
 process.exit(0)})();