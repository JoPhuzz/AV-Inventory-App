const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const LEG=(()=>{const m=html.match(/const A=\(id[\s\S]*?const LEGACY_CHECKS=\[[\s\S]*?\n\];/)[0];return new Function(m+';return LEGACY_CHECKS')()})();
const WK=LEG.map((a,i)=>({id:'w'+i,type:'Lectern',building:a.sub||'Fitz',room:'',condition:'Good',photos:{},createdAt:1,weekly:{id:a.id,cat:a.cat,name:a.name,home:a.home,homeLabel:a.homeLabel,detail:a.detail,order:i}}));
const files={'data/check-status.json':{'pav-1':{state:'home',at:Date.now()-9*864e5,initials:'JM'},'lect-ahsb-seal':{state:'home',at:Date.now(),initials:'JM'},'lect-ahsb-1203':{state:'out',at:Date.now(),initials:'SG',reason:'inuse',res:'123456'},'lect-ahsb-1204':{state:'home',at:Date.now(),initials:'JM',problem:{cond:'Usable, needs repair',issue:'wobbly'}},'lect-ed2n-1':{state:'home',at:Date.now(),initials:'JM',problem:{cond:'Out of service',issue:'snapped'}}},'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[...WK,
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
const sub=f=>$(f).dispatchEvent(new w.Event('submit',{cancelable:true}));
const pic=slot=>{const i=$(`#shots input[data-slot=${slot}]`);Object.defineProperty(i,'files',{value:[new w.File(['x'],'a.jpg')]});i.dispatchEvent(new w.Event('change',{bubbles:true}))};
const item=id=>files['data/inventory.json'].find(x=>x.id===id);const open=id=>{$('[data-tab=inventory]').click();$(`.item[data-id=${id}]`).click()};
const rd=b=>new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(b)});
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
(async()=>{await wait(1800);const vis=()=>$$('#checks .ck-row').filter(r=>!r.hidden).map(r=>r.dataset.id);
 const all=vis().length;T('all shown',all>10);
 $('[data-cq="not home"]').click();T('not home',JSON.stringify(vis())==='["lect-ahsb-1203"]'&&$('[data-cq="not home"]').classList.contains('on'));
 $('[data-cq="home"]').click();T('home',vis().length===3&&!vis().includes('lect-ahsb-1203'));T('last week home not counted',!vis().includes('pav-1'));
 $('[data-cq="needs repair"]').click();T('repair',JSON.stringify(vis())==='["lect-ahsb-1204"]');
 $('[data-cq="broken"]').click();T('broken',JSON.stringify(vis())==='["lect-ed2n-1"]');
 $('[data-cq="broken"]').click();T('toggle off',vis().length===all);
 set('#ckQ','laptop');T('text',vis().length>0&&vis().every(i=>i.startsWith('laptop')));
 set('#ckQ','zzzz');T('none msg',!$('#ckNone').hidden&&$$('#checks section.cat').every(x=>x.hidden));
 set('#ckQ','');$$('[data-cg=loc]')[0].click();$('[data-cq="not home"]').click();T('by location works',JSON.stringify(vis())==='["lect-ahsb-1203"]');
 set('#ckQ','');$('[data-cq="broken"]').click();T('all off when filtered',!$('[data-cq=""]').classList.contains('on'));$('[data-cq=""]').click();T('all items resets',vis().length===all&&$('#ckQ').value===''&&$('[data-cq=""]').classList.contains('on'));
 {const r=$('.ck-row[data-id="pav-1"] .last');T('last week shows not checked',r&&/Not checked this week/.test(r.textContent)&&/Last seen/.test(r.textContent));const r2=$('.ck-row[data-id="lect-ahsb-seal"] .last');T('this week shows checked',r2&&/Checked this week/.test(r2.textContent))}
 process.exit(0)})();