# 知海航图 · 开发交接

2026-12-04，工作目录为 `C:/Users/20714/Desktop/graduate`。这是一个让学生乘船探索职业岛的中文像素风网页，看山是陪伴玩家的白色大鼻子狗。

## 接手先看

- 当前是 Next.js 16.5 App Router、React 19、Tailwind CSS 3 与 Canvas。依赖齐全时运行 `npm run dev`，打开终端给出的网址。新检出可先运行 `npm ci`。生产预览依次运行 `npm run build` 和 `npm start`。当前配置使用 Next.js 服务端，旧会话的静态导出预览命令已经过时。
- 首页从 `app/page.jsx` 进入。沿 `game/Home.jsx → Gear.jsx → Sea.jsx → Island.jsx` 可以读完从海湾、选海、靠岸到登岛的主线。视觉样式集中在 `app/globals.css`，首页水面和港口分别由 `game/graphics/bay.js`、`ports.js` 绘制。
- 行业名、开放状态、罗盘关键词以 `game/industries.js` 为准。当前开放人工智能（`cs`）、硬科技（`semi`）和新能源（`energy`）；低空经济（`air`）与银发经济（`silver`）暂未开放。已退役的 `/sea/finance` 和三座旧岛不再提供；银发经济仍是未开放状态。职业能否登岛由 `game/catalog.js` 的 `hasExperience` 判断，目前要求职业配置含 `report`。
- 接口入口：`GET /api/industries` 是行业目录，`GET /api/careers/[careerId]?industryId=...` 是职业详情，`GET /api/career/[id]` 从 `game/generated/` 读取通用岛 JSON，`POST /api/npc-chat` 处理 NPC 自由问答。注意 `career` 和 `careers` 是两条不同路由。

## 已定的像素美术与交互

| 部位 | 用户已确认的效果 |
| --- | --- |
| 海湾首页 | 标题只留“未来五年，职业如何发展？”。清晨海湾作底图，看山和帆船为独立透明前景。海面有轻微波纹、船只轻浮，动态要能衬出海风，又不抢玩家注意。 |
| 道具栏 | 居中放罗盘、地图、望远镜三个纯图标。按钮为正方形、米色底板、深色硬边、四角金色铆钉，有轻微错位阴影。已移除没有入口的航海手记弹窗和图标。保留按钮的读屏名称。 |
| 道具提示 | 鼠标悬停或键盘聚焦才出现米色小气泡，尖角指向按钮；名称和短说明各一行。打开道具时收起提示，关闭弹窗后不要残留。 |
| 罗盘 | 按钮与弹窗使用同款罗盘。弹窗图标放大至 128 像素；表盘固定，指针绕中央铆钉转动。素材在 `public/航海道具/`，分别是罗盘原图、罗盘表盘、罗盘指针。调整尺寸时两层同比缩放。 |
| 地图 | 标题栏上下留白紧凑，地图保持比例，五条探索记录与地图同屏。窄高窗口记录在下，矮横屏可排到右侧。海域名称要与点击热区和记录一致。旧素材 `海域像素字.png` 已从前端移除。 |
| 海域页 | 标题直接从“当前海域”开始。点职业岛后先走航线靠岸，再读岸边来信。维护底图时一并核对码头位置、船的终点与点击区域。 |

## 本轮交接

- **运行与验收**：构建使用 `npm run build`。活跃页面只包括三片开放海域、九座新岛及其报告，未开放分类仍可在地图和罗盘看到。
- **岛上场景**：`game/Island.jsx` 直接通过 `public/llm-island-scene.html` 渲染九座通用岛，结合 `game/generated/` 与 `public/career-island-config.js`，不再探测经典岛。海域、岛、报告拆开按路由加载。
- **半导体工作体验**：数字 IC 设计、芯片验证和工艺整合的三个通用岛接入了动手任务，交互在 `public/chip-island-lab.js`，三岛的剧本可读 `previews/chip-islands-v2.md`。
- **一页纸报告**：`game/Report.jsx` 负责报告界面，可从职业岛内打开。大模型算法工程师报告的直达路径是 `/sea/cs/llm-algo/report`；新能源报告使用 `app/sea/energy/[careerId]/report/page.jsx` 的独立路由。大模型样板在 `game/career-samples.js`，课程数据在 `game/report-curriculum.js`。
- **报告交互**：课程区同一行摆放基础课和选中专业的浅蓝色特色课。接着是职业速写、不同的路线、行动清单、寄语正文和页尾操作。速写卡点击翻面，背面显示从业者做法与原文入口，答题在岛上。人物主页入口放在身份说明下方。清单面向高中生，任务呼应专业课程和岗位工作。
- **性能改动**：道具、职业速览、报告模块按需加载。海域只传职业速览所需字段；望远镜只加载当前镜头与邻近画面。首页背景、帆船和海图继续使用 WebP。


## 内容来源与验证边界

职业文案优先采用与该段内容直接对应的知乎原文，提炼标明作者并保留直达链接。个人面试经历、单个岗位要求要限定在作者描述的情境里。找不到旧台词的来源时，换成真实回答支持的内容。现有职业对话与来源展示可从 `game/career-dialogue.js`、`game/career-samples.js` 和 `game/shared.jsx` 读起。凭证不要写入前端或交接文档。

### NPC 自由问答

九座通用岛使用 `POST /api/npc-chat`；旧的 `POST /api/careers/[careerId]/dialogue` 也交给同一处理器。工作任务、手账名片和职业报告不走此接口。

服务端通过 `ZHIHU_ACCESS_SECRET` 在知乎账号的默认知识库内定位唯一的 `zhihu-island-samples.md`，只接受知识库 ID 和文档 ID 都匹配的检索片段。知乎检索成功但没有候选片段时，从项目内同名 Markdown 的当前职业章节选取候选原文。所有候选仍由知乎直答 API 挑选，再逐字校验后展示摘录及文件名。证据不足返回 `no_evidence`；缺少配置、文档不唯一、网络错误返回 `unavailable`，知乎限流单独返回 `rate_limited`，不会改用本地生成答案。实现见 `app/api/npc-chat/handler.js`、`game/zhihu-career-chat.mjs` 和 `game/zhihu-career-samples.mjs`，接入说明见 `NPC-知乎直答.md`。

本地逻辑回归：`node --test scripts/zhihu-career-chat.test.mjs`。在线验收应分别检查正常职业问题、无依据问题及服务限流。
