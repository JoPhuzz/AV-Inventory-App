const {JSDOM}=require('jsdom');const fs=require('fs');const wc=require('crypto').webcrypto;const nc=require('crypto');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace(/<script src[^>]*><\/script>/g,'');
const salt=nc.randomBytes(16).toString('base64');const hash=nc.pbkdf2Sync('password1',Buffer.from(salt,'base64'),1000,32,'sha256').toString('base64');
const ph={front:{path:'p'},back:{path:'p'},itemtag:{path:'p'}};
const files={'data/team.json':['JM','SG'],'data/admin.json':{salt,iter:1000,hash},'data/inventory.json':[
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
const sub=f=>{if(f==='#itemForm'){const a=$('#fAV');if(a&&!a.value&&!a.disabled&&!$('#fNoAV').checked&&$('#fType').value!=='Cable'){w.__avn=(w.__avn||900100)+1;a.value=String(w.__avn)}}return $(f).dispatchEvent(new w.Event('submit',{cancelable:true}))};
const pic=slot=>{const i=$(`#shots input[data-slot=${slot}]`);Object.defineProperty(i,'files',{value:[new w.File(['x'],'a.jpg')]});i.dispatchEvent(new w.Event('change',{bubbles:true}))};
const item=id=>files['data/inventory.json'].find(x=>x.id===id);const open=id=>{$('[data-tab=inventory]').click();$(`.item[data-id=${id}]`).click()};
const rd=b=>new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(b)});
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
(async()=>{await wait(1800);$('[data-tab=inventory]').click();
 T('kit row summary',$('.item[data-id=K1]').textContent.includes('1 tracked item'));
 T('attention chip counts late pull',$('#fATn').textContent==='1');
 T('late pull flag',$('.item[data-id=m2]').textContent.includes('Out of kit 9d'));
 open('K1');T('kit page lists m2',$('#itExtra').textContent.includes('ULXD2'));
 $('#kAdd').click();T('picker shows m1 not kit',!!$('[data-pk=m1]')&&!$('[data-pk=K1]')&&!$('[data-pk=c1]'));$('[data-pk=m1]').click();await wait(300);
 T('m1 in kit, moved',item('m1').kitId==='K1'&&item('m1').room==='2008');T('kit history Added',JSON.stringify(item('K1').history).includes('Added'));
 set('#kcW','25 ft XLR cable');set('#kcN','4');sub('#kcF');T('save shown',!$('#kcS').hidden);$$('#kcL [data-d="-1"]')[0].click();$('#kcGo').click();await wait(300);
 T('counts saved',JSON.stringify(item('K1').contents)==='[{"what":"25 ft XLR cable","qty":3}]');
 open('m1');$('#xPull').click();set('#xPR','Room 2201');sub('#xPF');await wait(300);T('pulled',item('m1').pulled&&item('m1').pulled.reason==='Room 2201');
 open('m1');$('#xRet').click();await wait(300);T('returned',!item('m1').pulled&&JSON.stringify(item('m1').history).includes('Returned to Anchor Kit 1'));
 open('m1');$('#xTag').click();await wait(50);set('#tsN','12');sub('#tsF');await wait(300);T('linked tag',item('m1').avTag==='000012');
 open('m2');$('#xTag').click();await wait(50);set('#tsN','AV 000012');sub('#tsF');await wait(100);T('tag in use blocked',$('#ovTitle').textContent==='Tag already in use');
 T('tech: no move button',!$('#tuMv')&&/ask an admin/.test($('#ovBody').textContent));$('#tuNo').click();await wait(20);$('#adminBtn').click();await wait(50);set('#agPw','password1');sub('#agF');await wait(900);$('#ovClose')&&$('#ovClose').click();
 open('m2');await wait(30);$('#xTag').click();await wait(30);set('#tsN','AV 000012');sub('#tsF');await wait(200);$('#tuMv').click();await wait(800);T('tag moved by admin',item('m2').avTag==='000012'&&item('m1').avTag==='');
 $('#invScan').click();await wait(50);set('#tsN','12');sub('#tsF');await wait(50);T('scan opens item',$('#ovTitle').textContent==='Shure ULXD2');
 $('#invScan').click();await wait(50);set('#tsN','77');sub('#tsF');await wait(50);T('unknown tag offer',$('#ovTitle').textContent==='AV 000077');$('#unNew').click();T('form prefilled',$('#fAV').value==='000077');
 // cable dup
 set('#fType','Cable','change');set('#adFrom','XLR','change');set('#fLen','25');set('#fBld','AHSB');set('#fRoom','2202');await wait(400);
 T('cable dup msg',!$('#dupMsg').hidden&&$('#dupWhat').textContent.includes('3 of these'));T('no tag field for cable',$('#avWrap').hidden&&!$('#qtyWrap').hidden);
 // new item in kit
 $('#clearForm').click();set('#fType','Speaker','change');T('kit select shown',!$('#kitSelWrap').hidden);set('#fKit','K1','change');T('loc hidden',$('#locGrid').hidden&&$('#kitLocNote').textContent.includes('2008'));
 set('#fMake','JBL');set('#fModel','EON');set('#fSerial','S9');set('#fCond',$('#fCond').options[1].value,'change');set('#fAV','5');pic('front');pic('back');pic('itemtag');
 sub('#itemForm');await wait(600);const sp=files['data/inventory.json'].find(x=>x.make==='JBL');T('saved into kit',sp&&sp.kitId==='K1'&&sp.room==='2008'&&sp.avTag==='000005');console.log($('#toast').textContent);
 // kit edit location moves members
 open('K1');$('#itEdit').click();T('kit name field',!$('#kitNameWrap').hidden&&$('#fKitName').value==='Anchor Kit 1'&&$('#kitSelWrap').hidden);set('#fRoom','2202');sub('#itemForm');await wait(800);
 T('members moved',['m1','m2'].every(i=>item(i).room==='2202')&&sp&&item(sp.id).room==='2202');T('kit kept contents',item('K1').contents&&item('K1').contents.length===1);
 // new kit requires name
 $('#clearForm').click();set('#fType','Kit / Road Case','change');set('#fCond',$('#fCond').options[1].value,'change');sub('#itemForm');await wait(100);T('kit name required, no make/serial',/kit \/ case name/.test($('#toast').textContent)&&!/serial|make/.test($('#toast').textContent));
 // tags sheet
 $('#adminBtn').click();await wait(50);$('[data-adm=tags]').click();await wait(200);T('next shown',$('#ovBody').textContent.includes('AV 000001'));$('#tgGo').click();await wait(400);
 T('reserved',files['data/tags.json'].next===51);const sheet=await rd(blobs[blobs.length-1]);T('sheet',sheet.includes('AV 000050')&&sheet.includes('AV 000001'));
 // export
 $('#adminBtn').click();await wait(50);$('[data-adm=export]').click();await wait(50);$('#eAll').click();$('#eGo').click();await wait(300);const csv=await rd(blobs[blobs.length-1]);
 T('export kit column & counted rows',csv.includes('Counted in kit')&&csv.includes('Anchor Kit 1 (the case)')&&csv.includes('"AV 000012"'));console.log(csv.split('\r\n')[0]);
 process.exit(0)})();
