# 红果短剧 BGM 放映厅

一个可以直接在浏览器里打开的短剧氛围 BGM 播放页。

**在线预览：** https://kitjay-github.github.io/hongguo-bgm-player/

页面内置 6 段真实音频 BGM，对应不同短剧名场面：

- 霸总出场 — 「Rynos Theme」
- 甜宠心动 — 「Carefree」
- 虐恋回忆 — 「Heartbreaking」
- 复仇逆袭 — 「Volatile Reaction」
- 悬疑反转 — 「River of Io」
- 热血燃点 — 「Take the Lead」

## 功能

- 点击场景卡片播放 / 暂停 / 切换 BGM
- 原生音频播放，支持循环、进度拖动、音量与静音
- 唱片式实时频谱可视化
- 支持导入本地音乐（MP3 / WAV / M4A / FLAC 等），循环播放
- 键盘快捷键：`Space` 播放暂停，`←` `→` 切换场景，`M` 静音
- 桌面与移动端自适应

## 运行

无需安装依赖，直接用浏览器打开 `index.html` 即可。

也可以在当前目录启动一个本地静态服务器：

```bash
python -m http.server 8000
```

然后访问 `http://localhost:8000/`。

## 文件结构

```
.
├── audio/           # 6 段内置 BGM（MP3）
├── index.html       # 页面结构
├── styles.css       # 视觉样式与响应式布局
├── app.js           # 播放控制、频谱可视化与交互
├── CREDITS.md       # 完整音乐署名与许可
└── README.md
```

## 分类 BGM 试听台（本地试听）

页面另外提供 [本地分类试听台](audition.html)，按以下五个分类准备好音频槽位：

- **精英对决** — LALALA FUNK、FEVER PITCH
- **压迫感 / 反派气场** — ARCONJO、HEMIAN、DESTROY(毁灭)、囚笼、RED ALERT
- **抒情 / 温情时刻** — 阿苏拉则、RISE、天空之城、穿越时空的思念、风居住的街道、River Flows in You
- **哀伤 / 诀别场景** — CALL OF SILENCE、诀别书、若梦、只要平凡
- **TONY老师 / “小奶狗”出场** — Stay with me

该页面不包含这些曲目的音频文件。它只提供本地文件槽位：点击槽位选择你自己电脑里的音频，即可试听；文件不会上传，也不会写入仓库。支持批量载入、播放/暂停、进度、循环和音量控制。

在线地址：https://kitjay-github.github.io/hongguo-bgm-player/audition.html

## 音乐授权

内置 BGM 均来自 [Kevin MacLeod](https://incompetech.com/) 的免费授权曲库，采用 [Creative Commons Attribution 4.0（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/) 许可，可免费使用。音频未做修改，页面与 [CREDITS.md](CREDITS.md) 已按许可要求署名。

> 说明：这些音乐是“免费授权”，不是“无版权”。CC BY 4.0 要求在使用时保留作者、曲名、来源和许可信息。

本项目不包含任何红果短剧平台的原声 BGM。若需要播放其他音乐，可通过页面右上角导入合法获取的本地音频，文件只在浏览器本地播放，不会上传。

## 部署

- Gitee 源码：https://gitee.com/kitjay/hongguo-bgm-player
- GitHub 源码 / GitHub Pages：https://github.com/KitJay-Github/hongguo-bgm-player
