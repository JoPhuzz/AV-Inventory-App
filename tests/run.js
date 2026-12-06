// Runs every *.test.js in this folder against ../index.html (jsdom, no browser needed).
// Usage:  cd tests && npm install && npm test        (or: node run.js wk res)
// A test that fails is run once more, since a few rely on timing.
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path');
const only=process.argv.slice(2);
const files=fs.readdirSync(__dirname).filter(f=>f.endsWith('.test.js')&&(!only.length||only.some(o=>f.startsWith(o+'.')))).sort();
let pass=0,fail=0;const bad=[];
const run=f=>{const r=spawnSync(process.execPath,[path.join(__dirname,f)],{encoding:'utf8',timeout:120000,cwd:__dirname});const out=(r.stdout||'')+(r.stderr||'');
  return{p:(out.match(/^PASS /gm)||[]).length,f:(out.match(/^FAIL /gm)||[]).length+(/(TypeError|ReferenceError|SyntaxError)/.test(out)?1:0),out}};
for(const f of files){let r=run(f);if(r.f)r=run(f);pass+=r.p;fail+=r.f;
  console.log(`${r.f?'✗':'✓'} ${f.replace('.test.js','').padEnd(10)} ${r.p} passed${r.f?', '+r.f+' failed':''}`);
  if(r.f){bad.push(f);console.log(r.out.split('\n').filter(l=>/^FAIL|Error/.test(l)).slice(0,6).map(l=>'    '+l).join('\n'))}}
console.log(`\n${files.length} files · ${pass} checks passed · ${fail} failed`);process.exit(fail?1:0);
