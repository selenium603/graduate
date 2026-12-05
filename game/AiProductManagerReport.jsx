"use client";

import { getCareerReportDesign } from "./career-report-design";
import LlmExplorationReport from "./LlmExplorationReport";
import { useVoyage } from "./Voyage";

const hiring = {
  title: "美团 · AI 搜索产品经理",
  url: "https://zhaopin.meituan.com/web/position/detail?highlightType=social&jobUnionId=4742762668",
};
const growth = {
  title: "OpenAI · ChatGPT Business 产品经理",
  url: "https://openai.com/careers/product-manager-chatgpt-business-growth-san-francisco/",
};
const discovery = {
  title: "Google People + AI 指南 · 用户需求与成功标准",
  url: "https://pair.withgoogle.com/guidebook-v2/chapter/user-needs/",
};
const evaluation = {
  title: "OpenAI · 评测实践指南",
  url: "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
};
const careerGuide = {
  title: "AI 产品经理的岗位分类、核心能力与入行指南",
  url: "https://zhuanlan.zhihu.com/p/2096527127365662154",
};
const courseSources = [
  { title: "重庆师范大学 · 软件工程专业培养方案", url: "https://jxxy.cqnu.edu.cn/info/1984/8438.htm" },
];
const postcardDesign = getCareerReportDesign("cs", "ai-product-manager");
const details = {
  englishName: postcardDesign.englishName,
  art: postcardDesign.art,
  artAlt: "AI 产品经理在海边工作台查看产品原型",
  islandLabel: postcardDesign.islandLabel,
  postcardDesign,
  dutiesHint: "从发现需求、验证原型，到定验收标准和上线复盘，看看这个岗位实际要做哪些事。",
  abilityBasis: "结合公开岗位说明和工作实例，按功能值不值得做、能不能交付、上线后怎样改进来排序。搜索、审核等岗位的侧重点会有所不同。",
  notes: [
    { id: "needs", title: "关于需求", label: "USER NEEDS", text: "有人说想要一个更聪明的助手。先请他拿出上一次没做完的任务，看看他在哪一步卡住了。" },
    { id: "wrong-answers", title: "关于错例", label: "EVAL NOTES", text: "助手给错了报名日期。先问它依据哪一则通知，再想想用户应不应该在答案旁边看到原文。" },
    { id: "handoff", title: "关于交接", label: "HANDOFF", text: "当资料里找不到答案时，给用户一个下一步。比如提醒他去问活动负责人，并告诉他该问哪件事。" },
  ],
  foundation: [
    ["程序设计", "用简单脚本做一个问答原型，让同学试用并记录卡住的步骤。"],
    ["数据结构与算法", "按主题和有效期整理通知，比较不同查找规则能否定位到正确原文。"],
    ["线性代数", "理解为什么用向量比较问句和资料的相似度，以及名称相似时可能找错哪一条。"],
    ["概率论与数理统计", "按问题类型抽样检查答案，避免被特别容易答对的题拉高总分。"],
  ],
};
const abilities = [
  { title: "用户洞察与需求取舍", stars: 5, description: "让用户演示原来的做法，记录哪一步最费时间或最容易错，判断先解决哪个问题。" },
  { title: "评测设计与验收", stars: 5, description: "把常见问题、资料缺失和高风险情形放进测试，提前约定什么算答对、何时必须人工复核。" },
  { title: "产品流程与原型", stars: 4.5, description: "画出用户从提问到完成任务的流程，用小原型试出哪里要展示依据、哪里该让用户接手。" },
  { title: "上线数据分析与迭代", stars: 4.5, description: "上线后按问题类型跟踪使用率、任务完成率和人工接手情况，找出最影响使用的问题，再验证改动有没有效果。" },
  { title: "跨团队协作与交付", stars: 4, description: "和研发、设计及业务一起确认功能边界、验收标准和上线后谁负责处理异常。" },
];

export default function AiProductManagerReport({ sea, occ }) {
  const { checks, setChecks } = useVoyage();
  const [translation, contract, knowledgeBase] = occ.quests;
  const report = {
    ...occ.report,
    abilities,
    abilitySources: [hiring, discovery, evaluation, careerGuide],
    duties: [
      {
        title: "发现需求与选择场景",
        summary: "观察用户怎样完成任务，比较现有流程、规则和 AI 分别能解决哪一步。",
        example: "韩玉洁在百度翻译的复盘里提到，拍照识物上线初期使用不多。用户打开翻译应用，通常是为了完成眼前的翻译。团队结合实际用法，尝试调整识别结果的呈现方式。",
        sources: [translation.source, discovery, careerGuide],
      },
      {
        title: "设计原型与人工复核流程",
        summary: "画出用户操作步骤，明确 AI 能做到哪一步、什么时候由人接手。",
        example: "在跨境电商的合同初审案例里，AI 可以先筛出需要关注的条款，法务仍做最终复核。这个分工可以画成一条流程，再用几份样本验证法务能不能快速找到 AI 标记的原文。",
        sources: [contract.source, discovery],
      },
      {
        title: "定评测标准与验收",
        summary: "收集常见、边界和高风险样本，和业务方约定上线前要达到什么标准。",
        example: "公开的合同评测案例里，作者准备了二十多份样本，包括日常采购、模糊扫描件和曾发生纠纷的条款。法务和业务一起看 AI 建议有多少被采纳、漏掉了什么，以及初审节省了多少时间。",
        sources: [contract.source, evaluation],
      },
      {
        title: "跟踪使用效果与复盘错例",
        summary: "分类型看哪些问题常答错，找出原因，改完再用同一组问题比较效果。",
        example: "产品经理紫轩阁复盘了一个根据资料回答问题的助手。遇到专有名词答错时，先核对系统有没有找到对应文档，再检查答案有没有用对原文。调整后，用同一批题验证效果。",
        sources: [knowledgeBase.source, growth],
      },
    ],
    courseSources,
  };
  const checked = checks[occ.id] ?? [];

  function toggle(index) {
    setChecks(prev => {
      const current = prev[occ.id] ?? [];
      return {
        ...prev,
        [occ.id]: current.includes(index) ? current.filter(item => item !== index) : [...current, index],
      };
    });
  }

  return <LlmExplorationReport sea={sea} occ={{ ...occ, report }} details={details} actionProgress={{ checked, toggle }} />;
}
