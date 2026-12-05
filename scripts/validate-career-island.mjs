// 校验 game/generated/*.json 是否符合 public/llm-island-scene.html 的实际读取约定。
// 用法：node scripts/validate-career-island.mjs [careerId ...]
import fs from "node:fs";
import path from "node:path";

const ANIM = new Set(["desk_typing", "coffee_chill", "pace_think", "phone_urgent", "focus_inspect", "alert_ping", "notebook_jot", "tea_sip"]);
// chip_lab 由 public/chip-island-lab.js 的 renderChipLab 实现（半导体三岛在用）
const GAMES = new Set(["evidence_pair", "priority_pick", "slider_tune", "progress_run", "chip_lab", "capacity_trial", "poster_compare", "poster_edit", "energy_lab"]);
// 场景页里写死内容、不看 miniGameConfig 的模板，新增岛屿不应再使用
const LEGACY = new Set(["pm_board", "pm_wireframe", "pm_stamp", "design_color", "design_pixel", "design_feedback", "ai_eval", "ai_gpu", "ai_paper"]);
const BANNED = /chunk|metadata|MVP|waitlist|泛化|召回|标注|rubric|badcase|pass\^?@?k|SFT|微调|转化率|带走了|精髓|治标不治本/i;

const genDir = path.join(process.cwd(), "game", "generated");
const requested = process.argv.slice(2);
const files = (requested.length ? requested.map((id) => id + ".json") : fs.readdirSync(genDir))
  .filter((name) => name.endsWith(".json"))
  .sort();

let failures = 0;
const bad = (id, message) => {
  console.log(`  ✗ [${id}] ${message}`);
  failures++;
};
// 与既有岛惯例冲突、仅供参考的提示，不计入失败
const warn = (id, message) => console.log(`  · [${id}] ${message}`);

for (const file of files) {
  const careerId = file.replace(/\.json$/u, "");
  let data;
  try {
    data = JSON.parse(fs.readFileSync(path.join(genDir, file), "utf8"));
  } catch (error) {
    bad(careerId, "JSON 解析失败：" + error.message);
    continue;
  }
  console.log("====", careerId, "|", data.careerName ?? "(缺 careerName)");
  if (data.careerId !== careerId) bad(careerId, "careerId 与文件名不一致");
  if (!Array.isArray(data.npcs) || !data.npcs.length || data.npcs.length > 3) {
    bad(careerId, `npcs 应为 1-3 位，实际 ${data.npcs?.length}`);
    continue;
  }
  if (String(data.npcs.map((npc) => npc.slotIdx)) !== data.npcs.map((_, i) => i).join(",")) {
    bad(careerId, "slotIdx 必须按顺序从 0 连续编号");
  }
  const names = data.npcs.map((npc) => npc.name).filter(Boolean);
  if (new Set(names).size !== names.length) bad(careerId, "NPC 名字重复：" + names.join("、"));
  // 半导体三岛本来就让领路人同时出场，这里只提示
  if (data.welcome?.[0] && names.includes(data.welcome[0])) warn(careerId, "领路人与某位 NPC 同名：" + data.welcome[0]);
  if (data.telescopeWhispers && data.telescopeWhispers.length !== 3) bad(careerId, "telescopeWhispers 应为 3 条");

  // 三段换着花样更有意思，但 chip_lab 一类靠 activity 区分，同类型是正常的
  const types = data.npcs.map((npc) => npc.workTheater?.miniGameType).filter(Boolean);
  if (new Set(types).size !== types.length && !types.every((type) => type === "chip_lab" || type === "energy_lab")) {
    warn(careerId, "有重复的 miniGameType：" + types.join("/"));
  }

  for (const npc of data.npcs) {
    const tag = `slot${npc.slotIdx} ${npc.name ?? "?"}`;
    const w = npc.workTheater ?? {};
    const c = w.miniGameConfig ?? {};
    // id 会拼进 DOM id 和 onclick 字符串，下划线或连字符都可以
    if (!/^[a-z0-9_-]+$/u.test(npc.id ?? "")) bad(careerId, `${tag} id 只能用小写英文、数字、下划线或连字符`);
    if (!npc.bio) bad(careerId, `${tag} 缺 bio`);
    // bio 是岗位描述，不该写成状态句或「领路人+岗位」
    if (npc.bio && /[，。！？]$/u.test(npc.bio)) bad(careerId, `${tag} bio 疑似状态句：${npc.bio}`);
    if ([...(npc.badge ?? "")].length > 6) bad(careerId, `${tag} badge 超 6 字：${npc.badge}`);
    if (!ANIM.has(npc.animPreset)) bad(careerId, `${tag} animPreset 非法：${npc.animPreset}`);
    if (!Array.isArray(npc.ambientChatter)) bad(careerId, `${tag} 缺 ambientChatter`);
    if (!npc.flipCard?.complaint || !npc.flipCard?.glimmer) bad(careerId, `${tag} flipCard 不完整`);
    if (!w.group || !Array.isArray(w.messages) || !w.messages.length) bad(careerId, `${tag} workTheater 缺 group 或 messages`);
    for (const message of w.messages ?? []) {
      if (!message.sender || !message.text) bad(careerId, `${tag} messages 条目缺 sender/text`);
    }
    if (!w.truth) bad(careerId, `${tag} 缺 truth`);
    if (!Array.isArray(w.choices) || w.choices.length !== 2) bad(careerId, `${tag} choices 必须 2 个`);
    for (const choice of w.choices ?? []) {
      if (!choice.label || !choice.reply) bad(careerId, `${tag} choice 缺 label/reply`);
      if (!choice.reaction?.sender || !choice.reaction?.text) bad(careerId, `${tag} choice.reaction 不完整`);
    }
    if (LEGACY.has(w.miniGameType)) bad(careerId, `${tag} 使用了写死不读配置的旧模板：${w.miniGameType}`);
    else if (w.miniGameType && !GAMES.has(w.miniGameType)) bad(careerId, `${tag} miniGameType 不被场景页支持：${w.miniGameType}`);

    if (w.miniGameType === "energy_lab") {
      const filled = (text) => typeof text === "string" && Boolean(text.trim());
      const pairs = (rows, width) => Array.isArray(rows) && rows.length >= 2
        && rows.every((row) => Array.isArray(row) && row.length === width && row.every(filled));
      const index = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
      if (c.foldRecords !== undefined && (c.foldRecords !== true || c.mode !== "assign" || c.rows?.length !== 2)) {
        bad(careerId, `${tag} 翻卡任务应先看两份记录再填表`);
      }
      if (!filled(c.title) || !filled(c.prompt)) bad(careerId, `${tag} energy_lab 缺标题或提示`);
      if (c.mode === "mark") {
        if (!pairs(c.rows, 2) || !pairs(c.options, 2) || !index(c.answer, 0, (c.options?.length ?? 0) - 1)) {
          bad(careerId, `${tag} 标记任务缺记录、选项或有效答案`);
        }
      } else if (c.mode === "assign") {
        const validFields = Array.isArray(c.fields) && c.fields.length === 2 && c.fields.every((field, i) => {
          if (!Array.isArray(field) || !field.every(filled) || !field.length) return false;
          const options = field.length > 1 ? field.slice(1) : c.options;
          return Array.isArray(options) && options.length >= 2 && options.every(filled)
            && new Set(options).size === options.length && index(c.answer?.[i], 1, options.length);
        });
        if (!pairs(c.rows, 2) || !validFields || !filled(c.retry) || !filled(c.success)) {
          bad(careerId, `${tag} 填表任务缺有效字段、答案或反馈`);
        }
      } else if (c.mode === "scan") {
        if (!pairs(c.frames, 3) || !index(c.answer, 1, (c.frames?.length ?? 0) - 1) || !filled(c.retry) || !filled(c.success)) {
          bad(careerId, `${tag} 时间标尺任务缺有效记录、答案或反馈`);
        }
      } else bad(careerId, `${tag} 未知 energy_lab 模式`);
    }
    if (w.miniGameType === "capacity_trial") {
      const { min, max, initial, arrivals, memoryLimit } = c;
      if (![min, max, initial, arrivals, memoryLimit].every(Number.isInteger)
        || !(0 < min && min < max && min <= initial && initial <= max && 0 < arrivals && memoryLimit <= 100)) {
        bad(careerId, `${tag} capacity_trial 的滑块范围、请求数或显存上限不合法`);
      } else if (Math.max(min, arrivals) > max || 36 + 3 * Math.max(min, arrivals) > memoryLimit) {
        // 与 renderCapacityTrial 使用同一模拟公式，确保至少有一个可达成的解。
        bad(careerId, `${tag} capacity_trial 无法同时满足队列及显存要求`);
      }
    }
    if (w.miniGameType === "evidence_pair") {
      const items = c.items ?? [];
      if (items.length < 2 || items.length > 3) bad(careerId, `${tag} evidence_pair 的 items 应为 2-3 个`);
      for (const item of items) {
        if (!item.label || !item.text) bad(careerId, `${tag} evidence_pair 条目缺 label/text`);
      }
      // 两张卡若指向同一原因，翻开后选项就没有取舍
      const texts = items.map((item) => item.text ?? "");
      if (texts.length === 2 && texts.every((text) => /旧|过期|没更新/u.test(text))) {
        bad(careerId, `${tag} 两张卡都在说「资料过期」，缺少对比价值`);
      }
    }
    if (w.miniGameType === "priority_pick") {
      const items = c.items ?? [];
      if (items.length !== 3) bad(careerId, `${tag} priority_pick 的 items 应为 3 个`);
      if (items.filter((item) => item.correct === true).length !== 1) bad(careerId, `${tag} priority_pick 必须恰好 1 项 correct`);
      for (const item of items) if (!item.label || !item.feedback) bad(careerId, `${tag} priority_pick 条目缺 label/feedback`);
      if (!c.prompt) bad(careerId, `${tag} priority_pick 缺 prompt`);
    }
    if (w.miniGameType === "slider_tune") {
      const s = c.slider ?? {};
      for (const key of ["label", "min", "max", "initial", "targetMax", "successText"]) {
        if (s[key] === undefined) bad(careerId, `${tag} slider 缺 ${key}`);
      }
      if (!(s.min < s.targetMax && s.targetMax < s.initial && s.initial <= s.max)) {
        bad(careerId, `${tag} slider 必须满足 min < targetMax < initial <= max（实际 ${s.min}/${s.targetMax}/${s.initial}/${s.max}）`);
      }
      if (!c.prompt) bad(careerId, `${tag} slider_tune 缺 prompt`);
      for (const choice of w.choices ?? []) {
        if (/调大|增大|提高到|加大|往上调|调高/u.test(choice.label ?? "")) {
          bad(careerId, `${tag} 滑块机制是往下调，选项不能是调大：${choice.label}`);
        }
      }
    }
    if (w.miniGameType === "progress_run" && !/\d/u.test(c.successText ?? "")) {
      bad(careerId, `${tag} progress_run 的 successText 应含具体数字`);
    }
    // 玩笑项会让取舍失真
    for (const choice of w.choices ?? []) {
      if (/没吃饱|喂点数据|玄学|看运气|随便挑/u.test(choice.label ?? "")) {
        bad(careerId, `${tag} 选项像玩笑，不构成真实取舍：${choice.label}`);
      }
    }
    // ragKnowledge 是知乎原文摘录，保留原始术语，不参与岛上文案的用词检查
    const { ragKnowledge, ...islandCopy } = npc;
    const hit = JSON.stringify(islandCopy).match(BANNED);
    if (hit) bad(careerId, `${tag} 命中应回避的术语：${hit[0]}`);
  }
}

console.log(failures ? `\n共 ${failures} 项问题` : "\n全部通过");
process.exitCode = failures ? 1 : 0;
