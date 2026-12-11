// Runs sw.js in a sandbox with fake caches and network to check offline behavior.
const vm=require('vm'),fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
const T=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
const store={};let online=true,fetched=[];
const mkRes=(body,ok=true)=>({ok,status:ok?200:500,body,clone(){return mkRes(body,ok)}});
const caches={async open(n){store[n]=store[n]||new Map();const m=store[n];return{async put(k,r){m.set(typeof k==='string'?k:k.url,r)},async match(k){return m.get(typeof k==='string'?k:k.url)},async addAll(l){for(const u of l)m.set(new URL(u,SCOPE).href,mkRes('shell:'+u))},async add(r){m.set(r.url,mkRes('lib:'+r.url))}}},
 async match(k){for(const m of Object.values(store)){const r=m.get(typeof k==='string'?new URL(k,SCOPE).href:k.url);if(r)return r}},async keys(){return Object.keys(store)},async delete(n){delete store[n];return true}};
const SCOPE='https://jophuzz.github.io/AV-Inventory-App/';const L={};
const self={addEventListener:(t,f)=>L[t]=f,skipWaiting(){},clients:{claim:async()=>{}},registration:{scope:SCOPE}};
const ctx={self,caches,location:new URL(SCOPE),URL,setTimeout,clearTimeout,Promise,Request:class{constructor(u,o){this.url=u;this.method='GET';Object.assign(this,o||{})}},
 fetch:async r=>{fetched.push(r.url||r);if(!online)throw new TypeError('Failed to fetch');return mkRes('net:'+(r.url||r))}};
vm.createContext(ctx);vm.runInContext(src,ctx);
const ev=(req)=>new Promise(ok=>{let got=null;L.fetch({request:req,respondWith:p=>{got=p}});ok(got)});
(async()=>{let wt=[];L.install({waitUntil:p=>wt.push(p)});await Promise.all(wt);wt=[];L.activate({waitUntil:p=>wt.push(p)});await Promise.all(wt);
 T('shell cached',store['avinv-app-v1']&&store['avinv-app-v1'].has(SCOPE));T('libs cached',store['avinv-lib-v1'].size===3);
 const nav={url:SCOPE+'?u=1',method:'GET',mode:'navigate'};
 let r=await (await ev(nav));T('online page from network',r.body==='net:'+SCOPE+'?u=1');
 online=false;r=await (await ev(nav));T('offline page from cache',r&&/^net:|^shell:/.test(r.body));
 fetched=[];r=await (await ev({url:'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js',method:'GET',mode:'cors'}));T('lib offline from cache',r&&/jsQR/.test(r.body)&&!fetched.length);
 online=true;const dr={url:'https://api.github.com/repos/JoPhuzz/AV-Inventory-System/contents/data/inventory.json?ref=main',method:'GET',mode:'cors'};
 r=await (await ev(dr));T('data online',r.body.startsWith('net:'));
 online=false;r=await (await ev(dr));T('data offline from last copy',r&&r.body.startsWith('net:'));
 let none=await ev({url:'https://api.github.com/repos/x/y/contents/photos/a.jpg?ref=main',method:'GET'});T('photos not cached',none===null);
 none=await ev({url:SCOPE,method:'PUT'});T('saves pass through',none===null);
 await new Promise(ok=>L.message({data:'forget-data',waitUntil:p=>p.then(ok)}));T('forget clears data',!store['avinv-data-v1']);
 process.exit(0)})();
