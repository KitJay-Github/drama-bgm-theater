# 红果短剧 BGM 放映厅

一个带短剧氛围视觉的静态 BGM 播放站。

**在线主页：** https://kitjay-github.github.io/hongguo-bgm-player/

主页面是「压迫感 / 反派气场」主题的 **30 秒循环试听台**：

- ARCONJO
- HEMIAN
- DESTROY(毁灭)
- 囚笼
- RED ALERT

每首曲目只播放前 30 秒并循环。点击槽位选择你自己电脑里的音频文件即可试听；文件不会上传，也不会写入仓库。切换曲目时，播放器里的应景大字、英文竖排、氛围文案和配色会随之变化。

> 由于版权原因，主页面不内置这些商业/同人曲目的音频文件，只提供本地文件槽位。

## 免费授权 BGM 页面

**在线地址：** https://kitjay-github.github.io/hongguo-bgm-player/free-bgm.html

独立页面中保留了 6 段可公开托管、可直接播放的 CC BY 4.0 免费授权 BGM：

- 霸总出场 — Rynos Theme
- 甜宠心动 — Carefree
- 虐恋回忆 — Heartbreaking
- 复仇逆袭 — Volatile Reaction
- 悬疑反转 — River of Io
- 热血燃点 — Take the Lead

该页面支持点击播放、暂停、切歌、进度拖动、音量与静音，并支持导入本地音乐。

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
├── audio/           # 免费授权 BGM（MP3）
├── index.html       # 主页面：压迫感 30 秒循环试听
├── free-bgm.html    # 免费授权 BGM 页面
├── audition.css     # 主页面视觉与应景文本背景
├── audition.js      # 主页面本地槽位、30 秒循环与播放控制
├── styles.css       # 公共样式
├── app.js           # 免费授权 BGM 页面播放逻辑
├── audition.html    # 旧试听台地址，自动跳转到主页面
├── CREDITS.md       # 免费授权 BGM 完整署名与许可
└── README.md
```

## 音乐授权

`free-bgm.html` 中的 BGM 均来自 [Kevin MacLeod](https://incompetech.com/)，采用 [Creative Commons Attribution 4.0（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/) 许可，音频未做修改。页面与 [CREDITS.md](CREDITS.md) 已按许可要求署名。

> 说明：这些音乐是“免费授权”，不是“无版权”。CC BY 4.0 要求保留作者、曲名、来源和许可信息。

本项目不包含任何红果短剧平台的原声 BGM；用户导入的本地音频只在自己的浏览器中播放。

## 部署

- Gitee 源码：https://gitee.com/kitjay/hongguo-bgm-player
- GitHub 源码 / GitHub Pages：https://github.com/KitJay-Github/hongguo-bgm-player
