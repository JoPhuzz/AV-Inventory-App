const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/rooms.json':[{id:'r1',bld:'AHSB',num:'2008',type:'storage',name:''},{id:'r2',bld:'AHSB',num:'2201',type:'class',name:''}],'data/buildings.json':[{name:'AHSB',num:'P12'}],'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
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
const sub=f=>$(f).dispatchEvent(new w.Event('submit',{cancelable:true}));
const pic=slot=>{const i=$(`#shots input[data-slot=${slot}]`);Object.defineProperty(i,'files',{value:[new w.File(['x'],'a.jpg')]});i.dispatchEvent(new w.Event('change',{bubbles:true}))};
const item=id=>files['data/inventory.json'].find(x=>x.id===id);const open=id=>{$('[data-tab=inventory]').click();$(`.item[data-id=${id}]`).click()};
const rd=b=>new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(b)});
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
(async()=>{await wait(1900);
 T('link shown',!!$('#bugBtn'));
 $('[data-tab=inventory]').click();$('#bugBtn').click();await wait(50);
 T('form opens',!!$('#bgF'));T('area defaults to tab',$('#bgA').value==='Inventory');
 sub('#bgF');await wait(30);T('needs text',$('#bgMsg').textContent.includes('Describe'));
 const fi=$('#bgFile');Object.defineProperty(fi,'files',{configurable:true,value:[new w.File(['x'],'a.jpg'),new w.File(['y'],'b.jpg'),new w.File(['z'],'c.jpg'),new w.File(['q'],'d.jpg')]});fi.dispatchEvent(new w.Event('change'));await wait(30);
 T('max 3 pics',$$('#bgPics img').length===3&&$('#bgAdd').hidden);
 $('[data-bgx="0"]').click();await wait(20);T('remove pic',$$('#bgPics img').length===2&&!$('#bgAdd').hidden);
 set('#bgT','Save button spins forever');set('#bgD','Adding a cable');sub('#bgF');await wait(1500);
 const l=files['data/bugs.json']||[];T('saved',l.length===1&&l[0].text==='Save button spins forever'&&l[0].doing==='Adding a cable'&&l[0].pics.length===2&&l[0].pics[0].startsWith('photos/bugs/')&&l[0].status==='open'&&l[0].by&&l[0].ua&&l[0].scr);
 T('overlay closed',$('#ov').hidden);
 $('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);
 T('admin label count',/1 bug/.test($('#admTop').textContent)&&!$('#admTop').hidden);
 T('tile badge',/Bug reports.*1/.test($('.admt[data-adm=bugs]').textContent));
 T('attention chip',[...$$('.attc')].some(x=>/1 open bug report/.test(x.textContent)));
 $('.admt[data-adm=bugs]').click();await wait(300);
 T('list shows report',d.getElementById('ovBody').textContent.includes('Save button spins forever'));
 T('screens shown',$$('img[data-bgsrc]').length===2);
 $('[data-bgn]').value='Fixed in v2';$('[data-bgfix]').click();await wait(400);
 T('marked fixed',files['data/bugs.json'][0].status==='fixed'&&files['data/bugs.json'][0].note==='Fixed in v2');
 T('open list empty',d.getElementById('ovBody').textContent.includes('No open bug reports'));
 T('label cleared',$('#admTop').textContent==='Admin dashboard');
 $('[data-bgs=fixed]').click();await wait(30);T('fixed tab',!!$('[data-bgfix]')&&$('[data-bgfix]').textContent==='Reopen');
 process.exit(0)})();
