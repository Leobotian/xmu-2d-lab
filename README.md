# XMU 2D LAB · 厦门大学二维材料晶圆集成实验室

[访问官网](https://xmu-2d-lab.witty-rose-0427.chatgpt.site/) · [三维联动演示](https://xmu-2d-lab.witty-rose-0427.chatgpt.site/original-lab.html) · [课题组视频](https://xmu-2d-lab.witty-rose-0427.chatgpt.site/#/film)

**官网第 12 版** · 本仓库根目录包含当前源码。保留的 `xmu-2d-lab-v5.zip` 是历史版本。

## 三维实验室

打开全景，点击「启动演示」即可观看机械臂与传送带转运样品。再次点击可暂停或继续。机械臂联动使用原始工位。若移动过设备，请先备份自己的布局，再用原始文件打开演示。

- `web/lab-tour.html` 保留上传的联动演示原件，含模型、照片、布局编辑器和演示程序。浏览器需要支持 WebGL 2。
- `tour-embed.mjs` 在构建时适配官网嵌入窗口，按布局工具栏的展开状态调整高度。独立打开可保存本机布局。访客调整不会改写官网。
- 站点采用 Worker、D1 和 R2。仓库包含网站、后台、迁移文件和默认媒体，线上数据库、管理员凭据与后台另行上传的文件不在源码中。独立部署需配置自己的站点标识、存储及身份认证。

## 检查与预览

请先下载完整仓库。课题组视频以 `media/group-film.mp4.001` 和 `media/group-film.mp4.002` 两个分卷保存。首次构建或生成预览时会自动合并并校验原片，无需手动拼接。单独还原视频可运行 `node media/restore.mjs`。

使用 Node.js 22.14 或兼容版本，无需安装依赖。在项目目录执行以下命令。

```sh
node build.mjs
node --experimental-sqlite test.mjs
node preview.mjs
```

最后一条命令生成 dist/preview.html，只读预览可以在本地浏览器打开。若要预览管理端，在本机运行 `node --experimental-sqlite test.mjs --preview`，访问 http://127.0.0.1:8261/admin 。此测试服务只供本机使用，采用模拟身份、内存数据库与测试管理员 ID `admin`，关闭进程后数据清空。生产环境仍使用原站的登录与管理员校验，仅部署构建产物和托管配置。

## 内容和来源

- 人员依据 [物理学系团队](https://team.xmu.edu.cn/botianlab/zh_CN/td/1160058/list/index.htm) 和 [材料学院团队](https://team.xmu.edu.cn/junzhulab/zh_CN/td/1160392/list/index.htm) 在 2026 年 12 月 18 日可查的名录。学院标签表示所在团队，学生个人页未列出的在读年级不推算。
- 两个新增研究方向分别对应材料学院官网的 2058、2059 页面。配图为晶畴拼接和片上集成的概念图。
- [实验设备](https://team.xmu.edu.cn/junzhulab/zh_CN/img/1163801/list/index.htm) 共 23 项。新增人员照片及设备照片已打包在 web/assets/jun/ 下，图集保留厦大原图入口。可在管理端上传替换。
- [论文成果](https://team.xmu.edu.cn/junzhulab/zh_CN/lwcg/1160399/list/index.htm) 共 9 篇，其中 8 篇与原站相同。新增 Carbon 174, 24–35 (2021)，DOI 10.1016/j.carbon.2020.11.084。Advanced Science 9(21), 2201324 的两种题名保留原站记录。
- web/content.js 管理初始数据，worker/index.js 在读取旧数据时合并新增记录，保留管理员编辑。新版本发布保存后不会重新加入已主动移除的项目。

## 视频与访问统计

- 首页与第二屏是独立的整屏区块，沿用网站纵向模糊过渡。首次下滑露出约三分之一时自动对齐并静音以 2 倍速播放 web/assets/elements.mp4。继续下滑无需等待播放结束。返回时展示原片最后一帧 web/assets/reel-end.webp。每次重新加载网页可再次触发。下方课题组视频独立控制，默认正常速度。
- 课题组视频默认播放《AI 驱动的二维材料自主实验室》，约 84 秒。media/group-film.mp4 保留原始文件供测试和离线预览使用。生产站点从 R2 的 `films/7f863892-766b-42c6-9fd2-20bf86ac90ab.mp4` 读取原片。在新环境部署时，需先将文件放入新存储桶的同名位置，内容类型为 video/mp4。
- 网站管理中的「课题组视频」可以替换独立播放器内容并编辑标题和说明，发布后生效。文件存放在 R2，支持 MP4 与 WebM，单文件上限 50 MB。更换播放器影片不修改滚动素材。
- 2026 年 12 月 18 日 23:47 读取的两站累计访问量分别为 21,576 和 22,361。合计起点为 43,937。旧站未公布当月统计，月访问量按新站上线后的实际访问统计。
- 统计以北京时间划分自然月。每次加载网站文档计一次，站内切换栏目、管理预览和本地 HTML 预览均不增加线上次数。统计表只保存月份和次数。
- 新增两个研究方向的设备配图已替换为概念图，设备实拍仍在实验室图集。
