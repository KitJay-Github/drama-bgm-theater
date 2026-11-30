# 短剧 BGM 放映厅

一个带短剧氛围视觉的静态 BGM 播放站。

**在线主页：** https://kitjay-github.github.io/drama-bgm-theater/

主页是「曲风放映厅」：顶部一排 **8 个按钮**——7 个曲目按钮对应七首内置曲目，外加 1 个停止按钮。点哪个按钮就播放哪首；**每首只循环播放前 30 秒**，播放时顶部主题区与整页背景会一起切换到该曲目的曲风（主题大字、竖排英文、氛围文案、强调色、背景图）。

| 曲目 | 曲风 | 主题词 | 原曲时长 |
| --- | --- | --- | --- |
| DESTROY（毁灭） | 史诗压迫 · EPIC OPPRESSION | 毁灭 | 02:14 |
| 囚笼 | 暗黑悬疑 · DARK SUSPENSE | 囚笼 | 01:13 |
| RED ALERT | 电子警戒 · ELECTRO ALERT | 警戒 | 00:14 |
| 审判时刻 | 仪式审判 · RITUAL JUDGMENT | 审判 | 02:14 |
| 结算画面 | 街机结算 · ARCADE RESULT | 结算 | 01:55 |
| Life Goes On | 温柔生活 · SLICE OF LIGHT | 继续 | 02:41 |
| Life Struggle | 雨夜逆袭 · RAINY ANTHEM | 挣扎 | 04:48 |

## 主页功能

- 顶部曲目按钮条：7 个曲目按钮 + 1 个停止按钮。再次点击当前曲目按钮可暂停 / 继续；停止按钮会把进度归零并回到待机状态。
- **每首只循环播放前 30 秒**（不足 30 秒的曲目整首循环）；进度条、时间与卡片时长都按 30 秒预览计算。
- 切歌时整页主题同步切换：顶部大字水印、曲风标签、舞台封面、氛围文案、强调色、全屏背景图都会变化。
- 播放 / 暂停、上一首 / 下一首、进度拖动、音量与静音，设置保存在浏览器本地。
- 响应式：宽屏 8 个按钮排成一行，中屏 4×2，手机 2×4；手机端还有底部迷你播放器（含进度、播放、下一首），并适配刘海屏安全区。
- 键盘：`空格` 播放 / 暂停，`←` `→` 切歌，`M` 静音。
- 支持系统媒体面板（锁屏 / 键盘媒体键）显示当前曲目并控制播放。

## 免费授权 BGM 页面

**在线地址：** https://kitjay-github.github.io/drama-bgm-theater/free-bgm.html

独立页面中保留了 6 段可公开托管、可直接播放的 CC BY 4.0 免费授权 BGM（Kevin MacLeod）：

- 霸总出场 — Rynos Theme
- 甜宠心动 — Carefree
- 虐恋回忆 — Heartbreaking
- 复仇逆袭 — Volatile Reaction
- 悬疑反转 — River of Io
- 热血燃点 — Take the Lead

该页面支持播放、暂停、切歌、进度拖动、音量与静音，并支持导入本地音乐。

## 运行

无需安装依赖。推荐用本地静态服务器打开（`file://` 下部分浏览器会限制 WebAudio 音量控制）：

```bash
python -m http.server 8000
```

然后访问 `http://localhost:8000/`。

## 文件结构

```
.
├── audio/               # 内置曲目（7 首）＋ 免费授权 BGM（6 首）
├── assets/genres/       # 每套曲风的背景图（-bg）与卡片缩略图（-thumb）
├── index.html           # 主页：曲风放映厅
├── theater.css          # 曲风舞台、卡片、迷你播放器与响应式
├── theater.js           # 播放控制、30 秒循环、主题切换、进度 / 音量
├── free-bgm.html        # 免费授权 BGM 页面
├── styles.css           # 公共骨架样式（顶栏 / 页脚 / 氛围层）
├── app.js               # 免费授权 BGM 页面播放逻辑
├── audition.html        # 旧试听台地址，自动跳转到主页
├── CREDITS.md           # 免费授权 BGM 完整署名与许可
└── README.md
```

## 音频与素材说明

主页的 7 首曲目来自本机素材（原目录 `E:\Download`），已拷贝进仓库并重命名为英文文件名：

| 仓库文件 | 原始文件 |
| --- | --- |
| `audio/destroy.mp3` | DESTROY毁灭.mp3 |
| `audio/cage.mp3` | 囚笼.mp3 |
| `audio/red-alert.mp3` | RED ALERT.mp3 |
| `audio/judgment.mp3` | 审判时刻.mp3 |
| `audio/settlement.mp3` | 结算画面.mp3 |
| `audio/life-goes-on.mp3` | Life Goes On.mp3 |
| `audio/life-struggle.mp3` | Life Struggle.mp3 |

这些音频**不是** CC 授权素材，仅作为本仓库内的学习演示使用，请勿商用或公开分发。

`assets/genres/` 下的 7 套背景图与缩略图是按曲风风格程序化生成的抽象画面，不含任何第三方图片素材。

## 免责声明

本项目为个人学习与技术练习作品，所有曲目版权归原作者及版权方所有；页面仅循环播放每首曲目的前 30 秒，仅供学习交流，请勿用于商业用途。如有侵权，请通过 [GitHub Issues](https://github.com/KitJay-Github/drama-bgm-theater/issues) 联系删除，我们会在看到后尽快处理。

`free-bgm.html` 中的免费授权 BGM 不在此免责范围内，其授权信息见 [CREDITS.md](CREDITS.md)。

## 音乐授权

`free-bgm.html` 中的 BGM 均来自 [Kevin MacLeod](https://incompetech.com/)，采用 [Creative Commons Attribution 4.0（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/) 许可，音频未做修改。页面与 [CREDITS.md](CREDITS.md) 已按许可要求署名。

> 说明：这些音乐是“免费授权”，不是“无版权”。CC BY 4.0 要求保留作者、曲名、来源和许可信息。

本项目不包含任何第三方平台的原声 BGM；页面不收集、不上传任何用户数据。

## 部署

- GitHub 源码 / GitHub Pages：https://github.com/KitJay-Github/drama-bgm-theater
- Gitee 镜像需按同一名称另行创建（本仓库不再内置 Gitee 链接）
