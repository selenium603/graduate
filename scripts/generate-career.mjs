#!/usr/bin/env node
/**
 * 根据知乎原始语料 JSON 调用大模型生成标准职业岛关卡 JSON。
 * 用法：
 *   node scripts/generate-career.mjs <occId> <rawCorpusJsonPath>
 * 环境变量：
 *   OPENAI_API_KEY   必填，大模型 API Key
 *   OPENAI_BASE_URL  可选，默认 https://api.openai.com/v1
 *   OPENAI_MODEL     可选，默认 gpt-4o-mini
 */
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const [, , occId, corpusPath] = process.argv;

if (!occId || !corpusPath) {
  console.error("用法: node scripts/generate-career.mjs <occId> <rawCorpusJsonPath>");
  process.exit(1);
}

const useOpenRouter = process.argv.includes("--openrouter");
const keyName = useOpenRouter ? "OPENROUTER_API_KEY" : "OPENAI_API_KEY";
const apiKey = process.env[keyName]?.trim();
if (!apiKey) {
  console.error(`缺少环境变量 ${keyName}`);
  process.exit(1);
}

const baseUrl = useOpenRouter ? "https://openrouter.ai/api/v1" : (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
const model = useOpenRouter
  ? process.env.OPENROUTER_MODEL?.trim() || "deepseek/deepseek-v4-flash"
  : process.env.OPENAI_MODEL || "gpt-4o-mini";

const SYSTEM_PROMPT = `你是一个职业探索游戏关卡策划。请根据给定的知乎原始语料 JSON，生成标准职业岛关卡 JSON。
严格输出合法 JSON 对象，字段结构如下：
{
  "careerId": "<occId>",
  "careerName": "职业中文名",
  "telescopeWhispers": ["望远镜远景低语1", "望远镜远景低语2", "望远镜远景低语3"],
  "npcs": [
    {
      "id": "唯一ID",
      "slotIdx": 0,
      "name": "人物昵称",
      "bio": "头衔与方向",
      "badge": "不超过5个字的角标",
      "animPreset": "desk_typing | coffee_chill | pace_think | phone_urgent | focus_inspect | notebook_jot | tea_sip | alert_ping",
      "ambientChatter": ["日常冒泡碎碎念1", "日常冒泡碎碎念2"],
      "flipCard": {
        "complaint": "真实吐槽（一句）",
        "glimmer": "真实成就瞬间（一句）"
      },
      "workTheater": {
        "group": "企微群名称",
        "messages": [{ "sender": "发送人", "text": "群消息内容" }],
        "miniGameType": "progress_run | priority_pick | slider_tune",
        "miniGameConfig": {
          "prompt": "微剧场操作引导",
          "actionLabel": "按钮文案（progress_run 用）",
          "items": [{ "label": "选项", "correct": true, "feedback": "反馈" }],
          "slider": { "label": "滑块标签", "min": 1, "max": 64, "initial": 32, "targetMax": 16, "unit": "", "successText": "成功文案" }
        },
        "choices": [
          { "label": "A. 选项", "reply": "我的回复", "reaction": { "sender": "同事", "text": "同事反应" } },
          { "label": "B. 选项", "reply": "我的回复", "reaction": { "sender": "同事", "text": "同事反应" } }
        ],
        "truth": "职业真相手账卡总结"
      },
      "ragKnowledge": [
        { "keys": ["关键词1", "关键词2"], "answer": "基于语料的真实回答", "cite": "来源说明" }
      ]
    }
  ]
}
要求：
1. npcs 固定 3 位，分别对应早（slotIdx: 0）、中（slotIdx: 1）、晚（slotIdx: 2）。
2. badge 长度严格 <= 5 个字。
3. animPreset 仅限上述 8 种枚举之一；人物本体保持静止，仅使用身旁的像素微粒提示，不得添加旋转或高频晃动。
4. workTheater.miniGameType 仅限 "progress_run" | "priority_pick" | "slider_tune" 之一。
5. 所有事实与细节须贴合输入语料，严禁编造虚构薪资或数据。`;

async function main() {
  const rawCorpus = await fs.readFile(path.resolve(corpusPath), "utf8");
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `目标职业 ID: ${occId}\n\n知乎原始语料：\n${rawCorpus}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`大模型请求失败 (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("大模型未返回有效内容");
  }

  const parsed = JSON.parse(content);
  parsed.careerId = parsed.careerId || occId;

  const outDir = path.resolve(process.cwd(), "game", "generated");
  await fs.mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, `${occId}.json`);
  await fs.writeFile(outPath, JSON.stringify(parsed, null, 2) + "\n", "utf8");
  console.log(`已生成关卡 JSON: ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
