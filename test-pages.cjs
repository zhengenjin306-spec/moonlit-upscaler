const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');process.chdir(__dirname);
const root='https://example.org/moonlit-upscaler/',events={},stored=new Map(),deleted=[];
const self={registration:{scope:root},clients:{claim(){}},skipWaiting(){},addEventListener:(type,fn)=>events[type]=fn};
const caches={open:async()=>({async addAll(list){for(const r of list){assert(r.url.startsWith(root));stored.set(r.url,fs.readFileSync('docs/'+r.url.slice(root.length))) }},match:async u=>stored.get(u)}),keys:async()=>['other-app','moonlit:'+root+':old'],delete:async k=>deleted.push(k)};
const page=fs.readFileSync('docs/index.html','utf8');new vm.Script(page.split('<script>')[1].split('</script>')[0]);assert(page.includes("worker-src 'self' blob:"));assert(page.includes("register('./sw.js'"));assert.equal(JSON.parse(fs.readFileSync('docs/manifest.webmanifest')).start_url,'./');
vm.runInNewContext(fs.readFileSync('docs/sw.js','utf8'),{URL,Request,caches,self,fetch(){throw Error('offline')}});
async function fire(event,url){let task;events[event]({request:url?new Request(url):null,respondWith:p=>task=p,waitUntil:p=>task=p});return task}
(async()=>{await fire('install');await fire('activate');assert.equal(stored.size,5);assert.deepEqual(deleted,['moonlit:'+root+':old']);assert.equal((await fire('fetch',root+'?via=app')).toString(),page);assert.equal(await fire('fetch',root+'private.png'),undefined);console.log('PASS PWA script, app manifest, offline entry, scoped cache')})().catch(e=>{console.error(e);process.exitCode=1});
