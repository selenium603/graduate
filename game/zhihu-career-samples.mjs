import { readFile } from "node:fs/promises";
import path from "node:path";

const samplePath = path.join(process.cwd(), "corpus", "zhihu-island-samples.md");
const clean = (value) => value.replace(/\s+/gu, " ").trim();
const themes = [
  [/薪资|薪酬|待遇|工资|月薪|年薪|收入|多少钱/u, /薪资|薪酬|待遇|工资|月薪|年薪|校招|\d+\s*[kK万]/u],
  [/加班|工时|几点下班|工作强度|作息/u, /加班|工时|下班|工作强度|双休|作息|排班|值班/u],
  [/门槛|入行|学历|专业|面试|怎么学|技能/u, /门槛|入行|学历|专业|面试|技能|能力|要求/u],
  [/日常|平时|做什么|干什么|职责|工作内容|负责什么/u, /日常工作|主要负责|工作内容|职责|工作流程|工作流|用户研究|原型|负责/u],
  [/前景|发展|就业|怎么样|怎样|如何/u, /前景|发展|就业|岗位|要求|职责|负责/u],
];

function topicWindows(paragraph) {
  if (paragraph.length <= 660) return [paragraph];
  const windows = [];
  const sentences = paragraph.match(/[^。！？!?；;]+[。！？!?；;]*|[。！？!?；;]+/gu) ?? [];
  for (let start = 0; start < sentences.length;) {
    let end = start + 1;
    let window = sentences[start];
    while (end < sentences.length && window.length + sentences[end].length <= 660) {
      window += sentences[end++];
    }
    if (window.length <= 660) windows.push(window.trim());
    start = end;
  }
  return windows;
}

export function selectCareerSamples(markdown, { careerId, careerName = "", question, previousQuestion = "" }) {
  if (!/^[a-z0-9-]+$/u.test(careerId ?? "")) return [];
  const lines = markdown.split(/\r?\n/u);
  const section = /^## .*（([a-z0-9-]+)）\s*$/u;
  const start = lines.findIndex((line) => section.exec(line)?.[1] === careerId);
  if (start < 0) return [];
  const end = lines.findIndex((line, index) => index > start && section.test(line));
  let entry = -1;
  let inExcerpt = false;
  const entries = [];
  for (const line of lines.slice(start + 1, end < 0 ? undefined : end)) {
    if (/^### .+ · \d+ · /u.test(line)) {
      entry += 1;
      entries[entry] = [];
      inExcerpt = false;
    } else if (line.trim() === "原文摘录") {
      inExcerpt = true;
    } else if (inExcerpt && entry >= 0 && line.trim()) {
      entries[entry].push(...topicWindows(clean(line)).filter((text) => text.length >= 15));
    }
  }
  const query = clean(question).toLowerCase();
  const useContext = /^(那|这个|还有|它|具体|为什么|比如|能举例)/u.test(query);
  const relevantText = useContext ? query + " " + clean(previousQuestion).toLowerCase() : query;
  const topic = themes.find(([trigger]) => trigger.test(query)) ??
    (useContext ? themes.find(([trigger]) => trigger.test(relevantText)) : undefined);
  const terms = [...new Set(relevantText.match(/[a-z][a-z0-9+#.-]+|[\p{Script=Han}]{2}/gu) ?? [])];
  const daily = /日常|平时|做什么|干什么|职责|工作内容|负责什么/u.test(query);
  const role = clean(careerName).toLowerCase().replace(/\s+/gu, "");
  const scored = entries.flatMap((paragraphs, source) => paragraphs.map((text) => {
    const lower = text.toLowerCase();
    let score = terms.reduce((sum, term) => sum + (lower.includes(term) ? 2 : 0), 0);
    if (topic?.[1].test(text)) score += 10;
    if (daily && role && lower.replace(/\s+/gu, "").includes(role)) score += 9;
    if (careerId === "power-electronics") {
      if (/测试仪器|哪些图/u.test(query)) {
        if (/电子原理图|电气原理图|PCB图|示波器|功率分析仪/u.test(text)) score += 24;
      }
      if (/逆变器/u.test(query) && /调试|现场|出差/u.test(query)) {
        if (/(?:逆变器|储能柜)/u.test(text) && /调试|现场|出差/u.test(text)) score += 18;
        if (/调试储能柜子、逆变器|电站跑现场/u.test(text)) score += 10;
      }
    }
    if (daily && careerId === "bms-algorithm") {
      if (/BMS\s*(?:应用层|上层|算法|电池管理)|电池管理系统/iu.test(text)) score += 4;
      if (/荷电状态|健康状态|状态估计|电池建模|热失控预警|\b(?:SOC|SOH|SOX|SOP)\b/iu.test(text)) score += 7;
      if (/做底层|BMS测试|热管理工程师|电池系统工程师|材料制备工程师|电芯制造端/iu.test(text) &&
          !/BMS\s*算法工程师[:：]/iu.test(text)) score -= 12;
    }
    if (/如果.{0,18}日常工作|校招|应届|主要负责/u.test(text) && topic?.[1].test(text)) score += 3;
    if (/课程|训练营|学员|点击下方|免费领取/u.test(text)) score -= 4;
    return { text, source, score };
  })).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score);
  const perSource = new Map();
  const selected = new Set();
  for (const { text, source } of scored) {
    if ((perSource.get(source) ?? 0) >= 2 || selected.has(text)) continue;
    perSource.set(source, (perSource.get(source) ?? 0) + 1);
    selected.add(text);
    if (selected.size === (daily && careerId === "bms-algorithm" ? 3 : 6)) break;
  }
  return [...selected];
}

export async function readCareerSamples(input) {
  if (!input.careerId) return [];
  try {
    return selectCareerSamples(await readFile(samplePath, "utf8"), input);
  } catch {
    return [];
  }
}
