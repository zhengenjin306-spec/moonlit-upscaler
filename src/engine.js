// Halo = seven 3x3 layers. Use global neighbours for the bilinear base and alpha.
async function upscale(raw,w,h,progress=()=>{},strength=1,stop=()=>false,yieldUI=false){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||raw.length!==w*h*4||!Number.isFinite(strength))throw Error('输入像素不完整');
 const stride=Math.max(16,Math.min(h,Math.floor(145000/w))),len=w*4*Math.min(h,stride+14);
 let A=new Float32Array(len),B=new Float32Array(len),acc=new Float32Array(len),out=new Uint8ClampedArray(16*w*h);
 for(let top=0;top<h;top+=stride){
  if(stop())throw Error('已取消');
  const end=Math.min(h,top+stride),lo=Math.max(0,top-7),hi=Math.min(h,end+7),th=hi-lo;
  acc.fill(0);for(let i=0;i<th*w*4;i++)A[i]=raw[i+4*lo*w]/255;
  for(const layer of kernels){layer(A,B,acc,w,th);[A,B]=[B,A]}
  for(let y=2*top;y<2*end;y++)for(let x=0;x<2*w;x++){
   const i=x>>1,j=y>>1,u=Math.max(0,Math.min(w-1,i+(x%2?1:-1))),v=Math.max(0,Math.min(h-1,j+(y%2?1:-1)));
   const delta=acc[4*(w*(j-lo)+i)+x%2+2*(y%2)]*255*strength;
   const a=(j*w+i)*4,b=(j*w+u)*4,c=(v*w+i)*4,d=(v*w+u)*4,o=(y*w*2+x)*4;
   const alpha=9*raw[a+3]+3*raw[b+3]+3*raw[c+3]+raw[d+3];out[o+3]=Math.round(alpha/16);
   for(let q=0;q<3;q++){
    const value=alpha===4080?(9*raw[a+q]+3*raw[b+q]+3*raw[c+q]+raw[d+q])/16:
      alpha?(9*raw[a+q]*raw[a+3]+3*raw[b+q]*raw[b+3]+3*raw[c+q]*raw[c+3]+raw[d+q]*raw[d+3])/alpha:0;
    out[o+q]=Math.round(value+delta*alpha/4080);
   }
  }
  progress(end/h);if(yieldUI)await new Promise(r=>setTimeout(r,0));
 }
 return out;
}
function workerEntry(){self.onmessage=async({data})=>{try{const pixels=await upscale(data.pixels,data.w,data.h,p=>self.postMessage({p}),data.strength);self.postMessage({pixels},[pixels.buffer])}catch(e){self.postMessage({error:e.message})}}}
