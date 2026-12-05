# 《知海航图》全岛通用 NPC 动作、交互文本与知乎数据接入实操手册

> **给开发者与 AI 编程助手（Cursor / Antigravity）的说明**：
> 本手册定义了《知海航图》全岛通用职业模板的**文件定位、JSON 改造方法、NPC 随机动作配置、交互文本规范、知乎后端接口对接代码规范**以及**语料清洗合规标准**。后续新增职业岛或调整 NPC 表现时，请严格按本手册执行，**禁止修改主线未改造页面（`ClassicIsland`、`Home.jsx`、`Sea.jsx`、`Voyage.jsx`、`Report.jsx`、`Gear.jsx`）**。

---

## 1. 模块文件地图与运行链路

本模块采用 **「全岛通用场景 + JSON 数据驱动 + 无感降级」** 架构，涉及的核心文件只有以下 6 个：

| 文件路径 | 职责说明 | 改动频率 |
| :--- | :--- | :--- |
| `game/generated/<occId>.json` | **各职业岛的唯一数据源**（存放 NPC 动作、对话、微剧场、RAG 语料） | **高频**（新增职业/改文案只改这里） |
| `scripts/generate-career.mjs` | 原生 Node 18+ 数据清洗脚本（将知乎原始语料转为标准 JSON） | **低频**（批量扩充新岛时运行） |
| `app/api/career/[id]/route.js` | `GET /api/career/[id]` 关卡配置接口（当前读本地 JSON，预留后端转发） | **一次性**（接入后端时切换） |
| `app/api/npc-chat/route.js` | `POST /api/npc-chat` 自由对话接口（预留后端转发，未配置返回 `fallback`） | **一次性**（接入后端时切换） |
| `game/Island.jsx` | 总入口分流器（有接口数据进 `CareerIsland`，404 则自动降级 `ClassicIsland`） | **只读**（无需改动） |
| `public/llm-island-scene.html` | 全岛通用场景渲染器与状态机（异步读 `/api/career/${career}` 渲染页面） | **只读**（仅改视觉规范时动） |

---

## 2. 如何使用与修改：NPC 随机动作（`animPreset`）

### 2.1 在哪里改？
打开对应职业的配置文件 `game/generated/<occId>.json`（如 `game/generated/llm-algo.json`），找到 `"npcs"` 数组下的每个 NPC 对象，修改其 **`"animPreset"`** 和 **`"ambientChatter"`** 字段即可生效，**无需修改任何 HTML/JS 代码**。

### 2.2 视觉设计红线（AI 改样式必读）
* **禁止人物本体旋转或高频晃动**：严禁对 NPC 人物图片添加 `rotate` 或高频上下抽搐 CSS 动画。人物本体必须保持静止稳重，仅通过身旁的像素状态微粒与定时碎碎念气泡体现活态感。
* **统一描边**：所有状态微粒与气泡均使用深炭灰描边（`#263238`），禁止纯黑描边。

### 2.3 八种随机动作枚举与配置示例

在 JSON 中将 `"animPreset"` 设为以下 8 个合法字符串之一。NPC 人物本体保持静止，动作仅通过身旁的像素微粒提示：

| `animPreset` 枚举值 | 页面实际视觉表现 | 适用职业与时段场景 |
| :--- | :--- | :--- |
| `"desk_typing"` | 身旁显示键盘与省略号（`⌨️ ...`） | 写代码、写 PRD、改模型、做表 |
| `"coffee_chill"` | 身旁显示咖啡提示（`☕ ~`） | 午休、喝咖啡、日常复盘 |
| `"pace_think"` | 身旁显示灵感提示（`💡 ...`） | 构思架构、排查疑难 Bug、做决策 |
| `"phone_urgent"` | 身旁显示手机提示（`📱 !`） | 线上故障救场、客户紧急催促 |
| `"focus_inspect"` | 身旁显示放大镜提示（`🔍 ...`） | 看 Badcase、审核合同/代码/数据 |
| `"notebook_jot"` | 身旁显示记笔记提示（`📝 ...`） | 记录样本、整理实验结论 |
| `"tea_sip"` | 身旁显示饮茶提示（`🍵 ~`） | 短暂休息、复盘间隙 |
| `"alert_ping"` | 身旁显示轻量提醒（`🔔 !`） | 线上告警、紧急事项提醒 |

**配置示例（片段）**：
```json
{
  "id": "noon_npc",
  "slot": "noon",
  "name": "林工",
  "role": "算力平台研发",
  "badge": "卡又炸了！",
  "animPreset": "phone_urgent",
  "ambientChatter": [
    "谁把集群显存全占满了？",
    "先保核心推理服务，训练任务降级..."
  ]
}