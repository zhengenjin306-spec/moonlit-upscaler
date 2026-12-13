// Compile the bundled Anime4K shader into static JavaScript. No eval at runtime.
const fs=require('node:fs'),path=require('node:path');process.chdir(__dirname);
const read=f=>fs.readFileSync('src/'+f,'utf8');const shader=read('Anime4K_Upscale_CNN_x2_M.glsl');
if(require('crypto').createHash('sha256').update(shader).digest('hex')!=='716e02098a68f0d648761f2b96b4dd139e1cb09b174bb369fca3aa34328fff7e')throw Error('Unexpected model');
const layers=shader.split('//!DESC').slice(1,9).map(l=>({bias:l.match(/result \+= vec4\(([^)]+)\)/)[1].split(',').map(Number),m:[...l.matchAll(/mat4\(([^)]+)\) \* g(?:o)?_(\d+)(?:\(([-.\d]+), ([-.\d]+)\))?/g)].map(([,v,q,x,y])=>({co:v.split(',').map(Number),q:+q,x:+x||0,y:+y||0}))}));
const last=layers.pop();if(last.m.length!==14)throw Error();
const kernels=layers.map(({m,bias},k)=>{
 if(m.length!==(k?18:9))throw Error();let src='function k'+k+'(A,B,acc,w,h){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;let a=0,b=0,c=0,d=0,v;';
 function add(mat,p){for(let j=0;j<4;j++){src+=`v=${k||p==='B'?`Math.max(0,${mat.q%2?'-':''}`:''}${p}[i+${j}${p==='A'?'+off':''}]${k||p==='B'?')':''};`;for(let r=0;r<4;r++)src+='abcd'[r]+=`+=v*(${mat.co[j*4+r]});`}}
 for(const mat of m){src+=`{const off=4*((x+(${mat.x})<0||x+(${mat.x})>=w?0:${mat.x})+(y+(${mat.y})<0||y+(${mat.y})>=h?0:${mat.y}*w));`;add(mat,'A');src+='}'}
 for(let r=0;r<4;r++)src+=`B[i+${r}]=${'abcd'[r]}+(${bias[r]});`;
 src+='a=b=c=d=0;';for(const mat of last.m.slice(k*2,k*2+2))add(mat,'B');for(let r=0;r<4;r++)src+=`acc[i+${r}]+=${'abcd'[r]}+(${k?0:last.bias[r]});`;
 return src+'}}';
});
const code=shader.split('//!DESC')[0]+'\nconst kernels=['+kernels.join(',\n')+'];\n'+read('engine.js');
fs.writeFileSync('engine.cjs',code+'\nmodule.exports=upscale;');
if(!process.argv.includes('--engine'))fs.writeFileSync('月光超分.html',read('ui.html').replace('/*ENGINE*/',()=>code).replace('/*APP*/',()=>read('app.js').replace("'MODEL_LICENSE'",JSON.stringify(shader.split('//!DESC')[0].replaceAll('// ','' )+'\nhttps://github.com/bloc97/Anime4K'))));
