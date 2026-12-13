const fs=require('node:fs'),crypto=require('node:crypto');process.chdir(__dirname);require('./build.cjs');
const text=name=>fs.readFileSync(name,'utf8');const page=text('月光超分.html')
.replace("img-src blob: data:; connect-src 'none'", "img-src 'self' blob: data:; manifest-src 'self'; connect-src 'self'")
.replace('worker-src blob:',"worker-src 'self' blob:")
.replace('<title>',`<link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icon-192.png"><link rel="apple-touch-icon" href="./icon-180.png"><title>`)
.replace('<em>●　离线 · 本机处理</em></header>',`<em id="offline">●　正在准备离线资源</em></header>`)
.replace('<footer>',`<div class="line"><button id="install" class="plain">添加到桌面</button><a style="color:#c7bafb;font-size:13px" href="https://github.com/zhengenjin306-spec/moonlit-upscaler" target="_blank" rel="noopener noreferrer">项目主页 ↗</a></div><div class="pad sub" id="guide" hidden>请在系统浏览器打开本页，等到顶部显示「已可离线使用」。安卓：Chrome 菜单 → 安装应用或添加到主屏幕。iOS：Safari → 分享 → 添加到主屏幕。若浏览器没有此选项，可从项目主页下载单文件版。</div><footer>`)
.replace('</script>',()=>`\n;${text('src/install.js')}</script>`);
fs.writeFileSync('docs/index.html',page);fs.writeFileSync('docs/.nojekyll','');
const hash=crypto.createHash('sha256');for(const path of ['docs/index.html','docs/manifest.webmanifest','docs/icon-180.png','docs/icon-192.png','docs/icon-512.png','src/sw-template.js'])hash.update(fs.readFileSync(path));fs.writeFileSync('docs/sw.js',text('src/sw-template.js').replace('BUILD_ID',hash.digest('hex').slice(0,16)));
