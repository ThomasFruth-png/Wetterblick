const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),cp=require('node:child_process');
const root=path.join(__dirname,'..','custom_components','wetterblick');
const front=path.join(root,'frontend');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
assert.equal(manifest.domain,'wetterblick');
assert.match(fs.readFileSync(path.join(root,'const.py'),'utf8'),new RegExp('/wetterblick-assets/'+manifest.version.replaceAll('.','\\.')));
const seen=new Set(),pending=['panel.js','skymedia.js'];
while(pending.length){
 const f=pending.pop();if(seen.has(f))continue;
 seen.add(f);assert.ok(fs.existsSync(path.join(front,f)),f+' missing');
 if(!f.endsWith('.js'))continue;
 const contents=fs.readFileSync(path.join(front,f),'utf8');
 const res=cp.spawnSync(process.execPath,['--input-type=module','--check'],{input:contents,encoding:'utf8'});
 assert.equal(res.status,0,f+': '+res.stderr);
 for(const m of contents.matchAll(/\.\/([a-zA-Z0-9._-]+\.(?:js|webp|png|svg|jpg|json|css))\b/g))pending.push(m[1]);
}
const panel=fs.readFileSync(path.join(front,'panel.js'),'utf8');
const fn=panel.slice(panel.indexOf('function stationIsOffline('),panel.indexOf('function measurement('));
const isOffline=vm.runInNewContext(fn+';stationIsOffline',{toMillis:v=>Date.parse(v)});
const now=Date.now(),state=age=>({connection:{connected:true},states:{'sensor.sample':{state:new Date(now-age).toISOString()}}});
const rows=new Map([['temperature',{status:'ok'}]]);
assert.equal(isOffline(state(119999),'sensor.sample',rows,now),false);
assert.equal(isOffline(state(120001),'sensor.sample',rows,now),true);
assert.equal(isOffline({...state(10),connection:{connected:false}},'sensor.sample',rows,now),true);
assert.equal(isOffline(state(0),null,rows,now),false);
assert.equal(isOffline(state(0),null,new Map([['temperature',{status:'stale'}]]),now),true);
assert.ok(panel.includes('id="maintenance-banner"')&&panel.includes('stationOffline:this.stationOffline===true'));
console.log('PASS: '+seen.size+' frontend files/assets, JS syntax, version, maintenance threshold and recovery logic');
