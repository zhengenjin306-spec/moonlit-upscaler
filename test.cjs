// UI logic smoke test with a mock DOM (not a browser rendering test).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/月光超分.html','utf8'),js=html.split('<script>')[1].split('</script>')[0];
function element(){return {classList:{toggle(){},add(){},remove(){}},append(){},replaceChildren(){},setAttribute(){},children:[],clientWidth:320,clientHeight:220,getContext:()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),getImageData:()=>({data:new Uint8ClampedArray(8*8*4).fill(255)})},{get:(o,k)=>o[k]||(()=>{})}),toBlob:cb=>cb(new Blob(['test']))}}
const ids=Object.fromEntries([...html.matchAll(/id="([\w-]+)"/g)].map(m=>[m[1],element()]));ids.strength.value='100';ids.compare.value='50';
const ctx=vm.createContext({document:{getElementById:k=>ids[k],createElement:element},devicePixelRatio:1,window:{addEventListener(){}},Image:class{naturalWidth=8;naturalHeight=8;async decode(){}},ImageData:class{},Blob,URL,TextEncoder,performance,setTimeout,assert,console});
vm.runInContext(js,ctx);const worker=vm.runInContext('workerSource',ctx);
(async()=>{
 const src=new Uint8ClampedArray(37*71*4).fill(255);src.fill(0,0,148);let result;const self={postMessage:q=>{if(q.pixels)result=q.pixels}};vm.runInNewContext(worker,{self});await self.onmessage({data:{pixels:src,w:37,h:71,strength:1}});assert.equal(result.length,src.length*4);assert.equal(result[3],0);assert.equal(result.at(-1),255);
 const archive=await vm.runInContext(`(async()=>{const f=new Blob(['x'],{type:'image/png'});f.name='测试.png';await add([f,f]);await run();assert.equal(jobs.filter(j=>j.blob).length,2);assert.equal($('save').hidden,false);assert.equal($('zip').hidden,false);const z=await bundle(jobs);$('clear').onclick();assert.equal(jobs.length,0);return z})()`,ctx);
 if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(await archive.arrayBuffer()));console.log('PASS: standalone script, worker, alpha, fallback, queue, clear, ZIP');
})().catch(e=>{console.error(e.message,e.stack?.slice(-500));process.exitCode=1});
