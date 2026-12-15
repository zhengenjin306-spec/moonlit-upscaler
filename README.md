# 🌙 Moonlit · 月光超分

**让每一张喜欢的画面，都值得被看得更清楚。**

[直接使用](https://zhengenjin306-spec.github.io/moonlit-upscaler/) · [下载离线版](https://github.com/zhengenjin306-spec/moonlit-upscaler/releases/tag/v0.1.0) · [使用说明](./使用说明.md) · [反馈问题](https://github.com/zhengenjin306-spec/moonlit-upscaler/issues)

起因很简单：一张喜欢的壁纸在 27 英寸显示器上有点糊。我们试着在安卓手机上用 JavaScript 跑了一次 Anime4K，把第一次的超分实验做成了这个小工具。

## 线条增强，差别在哪？

月光在你的设备上用 Anime4K 把插画放大到 2 倍。下面是同一张星夜插画的两次实际输出：左边关闭线条增强，右边开到 100%。两边都截取相同位置，再等比放大 3 倍展示像素细节。

![树梢和山脊局部对比：左侧双线性放大，右侧叠加 Anime4K 增强](./images/compare.png)

想自己试试？下载[示例原图（320 × 192）](./images/night.png)，也可以查看[完整 2× 输出（640 × 384）](./images/night-2x.png)。如果边缘出现明显光晕，试着降低增强强度。

## 先试一张

![操作示意：选择图片、设置放大尺寸、滑动对比、保存 PNG 或批量 ZIP](./images/workflow.png)

1. 在系统浏览器打开 [月光超分](https://zhengenjin306-spec.github.io/moonlit-upscaler/)，点击「用星夜样图试试」，或选择自己的 PNG、JPEG、WebP。
2. 选择 2×、长边 2560 或 3840，按需调节线条增强。处理后拖动滑块，对比左右画面。
3. 保存 PNG，或将多张结果一次打包成 ZIP。刷新、关闭页面前请先保存。

**不需要登录，不上传图片。** 首次打开网页要从 GitHub Pages 加载程序和模型，正常访问会向托管方发送网页请求。照片解码、推理、导出全部在使用者设备上执行。没有统计脚本、远程推理接口或云端相册。

## 网页、离线版还是安卓安装包？

![四种使用方式：网页、PWA、单文件 HTML 和安卓 APK](./images/formats.png)

[打开网页版](https://zhengenjin306-spec.github.io/moonlit-upscaler/) · [下载安卓 APK 或单文件 HTML](https://github.com/zhengenjin306-spec/moonlit-upscaler/releases/tag/v0.1.0)

等顶部显示「已可离线使用」，在支持 PWA 的浏览器菜单中选择安装或添加到主屏幕。iPhone 请使用 Safari 的分享菜单。清理网站数据后需要重新联网加载。也可以从发行版下载单文件 HTML，用浏览器直接打开，无需安装 DSH、Python 或 Node.js。

## 技术与限制

- Anime4K v3.2 Upscale CNN ×2 M，JavaScript CPU 推理。构建时将 GLSL 系数转换成静态函数；推理时用 Web Worker，环境不支持时逐条带让出主线程。
- 7 层 3×3 特征卷积与末端 1×1 融合，条带边界各多计算 7 行，最后将灰度残差叠加至双线性放大结果。透明度分开插值。
- **模型原生输出为 2×**。固定长边档在推理后再缩放，不是原生 4K 重绘。适合静态动漫和插画；照片、文字和强压缩图片可能出现伪细节。动图只处理静态帧。
- 单张输入不超过 500 万像素、单边不超过 4096；输出不超过 2000 万像素。低内存手机建议一次处理一张，处理期间保持前台。

## 开发

使用 Node.js 24 测试，无需 npm install。仓库根目录运行：

```sh
node pages.cjs          # 生成网页、PWA 缓存脚本、离线 HTML 和推理内核
node test.cjs           # 模拟 DOM、Worker 和 ZIP 测试
node test-pages.cjs     # 模拟离线安装、缓存命中与路径隔离
```

GitHub Pages 从 main 的 docs 目录发布。Python 命令行批处理仅需另装 Pillow，见[使用说明](./使用说明.md)。

## 致谢

本项目是独立的非官方 JavaScript 移植，使用 [bloc97/Anime4K](https://github.com/bloc97/Anime4K) 的 [CNN ×2 M 着色器与权重](./src/Anime4K_Upscale_CNN_x2_M.glsl)。Copyright © 2019–2021 bloc97。原作者 MIT 许可全文保留在着色器、生成内核及网页内。感谢原作者让这次手机端实验成为可能。
