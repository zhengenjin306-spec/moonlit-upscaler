"""Batch processor for the Moonlit JS engine. Requires Python, Pillow and Node.js."""
import argparse,shutil,subprocess,sys,time
from pathlib import Path
from PIL import Image,ImageOps

def main():
 p=argparse.ArgumentParser(description='月光超分 · 本机 PNG 批处理')
 p.add_argument('images',nargs='+',type=Path);p.add_argument('--long',type=int,default=0,choices=[0,2560,3840]);p.add_argument('--strength',type=int,default=100);p.add_argument('--out',type=Path,default=Path('月光输出'));a=p.parse_args()
 if not 0<=a.strength<=100:p.error('strength 取值为 0–100')
 node=shutil.which('node');engine=Path(__file__).resolve().with_name('engine.cjs')
 if not node or not engine.exists():p.error('需要 Node.js 及随附的 engine.cjs')
 a.out.mkdir(parents=True,exist_ok=True);failed=0
 for src in a.images:
  try:
   t=time.monotonic()
   with Image.open(src) as im:
    if im.width*im.height>5000000 or max(im.size)>4096:raise ValueError('输入过大，建议先缩小至 500 万像素以内，单边不超过 4096')
    pic=ImageOps.exif_transpose(im).convert('RGBA')
   w,h=pic.size
   cmd="const f=require(process.argv[1]);f(require('fs').readFileSync(0),+process.argv[2],+process.argv[3],undefined,+process.argv[4]/100).then(x=>process.stdout.write(Buffer.from(x.buffer)))"
   data=subprocess.run([node,'-e',cmd,str(engine),str(w),str(h),str(a.strength)],input=pic.tobytes(),stdout=subprocess.PIPE,check=True).stdout
   out=Image.frombytes('RGBA',(2*w,2*h),data)
   if a.long:out=out.resize(tuple(max(1,round(n*a.long/max(w,h))) for n in (w,h)),Image.Resampling.LANCZOS)
   if out.getextrema()[3]==(255,255):out=out.convert('RGB')
   stem=f'{src.stem}-月光-{out.width}x{out.height}';dest=a.out/(stem+'.png');n=1
   while dest.exists():n+=1;dest=a.out/(stem+f'-{n}.png')
   with dest.open('xb') as handle:out.save(handle,'PNG',compress_level=3)
   print(dest,round(time.monotonic()-t,2),'秒',flush=True)
  except Exception as e:failed+=1;print(src,e,file=sys.stderr)
 return int(failed>0)
if __name__=='__main__':sys.exit(main())
