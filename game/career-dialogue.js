const topics = {
  evaluation: /评测|测评|测验|评估|题库|考题|考卷|试卷|习题|试题|题目|一道题|审题|筛题|测试集|opencompass|c[-\s]?eval|cmmlu|跑分|日志|supergpqa|基准测试|偏科|学科|分项|分类成绩|科目分数|总分|复审/u,
  tuning: /微调|调参|调优|全参|全量|qwen|训练损失|两条曲线|lora|学习率|训练集/u,
  lora: /lora|低秩|少量参数/u,
  overfit: /过拟合|背题|死记|记住.{0,6}(?:答案|训练|旧题)|(?:训练|练得).{0,8}(?:更准|越来越好|越来越熟).{0,24}(?:变差|更差|答差|没见过|新题)|训练.{0,6}不错.{0,12}新题/u,
  validation: /验证(?:集|数据|损失|曲线)|eval\s*loss|没见过|没练过|新样本|新题|陌生样本|留出|泛化/u,
  team: /团队|分工|算法组|数据组|平时.{0,5}(?:做|负责)|谁负责|资源怎么分/u,
  "data-quality": /训练数据.{0,6}(?:质量|错误|弄错)|数据质量|脏数据|数据清洗|样本被?截断|说.{0,2}一半|话.{0,2}说不完|中途停答|回答.{0,5}突然停/u,
  edge: /端侧|终端|云端|本地部署|手机.{0,5}(?:跑|运行)|设备.{0,5}(?:跑|运行)/u,
  reward: /奖励规则|奖励模型|后训练|zony|打分规则|奖励信号/u,
  image: /joyai|京东|图像|图片|改图|修图|ai\s*痕迹|画面|空间编辑|scott|sam/u,
  internship: /实习|在读|中科院|自动化所|雇用新人/u,
  senior: /社招|安克|算法专家|专家岗/u,
  study: /课程|课表|基础课|必修|选修|自学|怎么学|学习路线|这门课|该学什么|要学什么|大[一二三四]/u,
  degree: /本科学历|本科能|本科生|学历|硕士|硕博|博士|研究生|学位|读研/u,
  math: /数学|数理|高数|线代|线性代数|概率|微积分|统计|矩阵|向量/u,
};

const facets = {
  origin: /(?:题|样本|数据|语料).{0,5}(?:出处|来源|哪来的|从哪|哪里找)|(?:从哪|哪儿|哪里).{0,5}(?:找题|题目|数据|样本)|用了什么数据|用什么数据|用的.{0,4}数据|(?:用[了的]?|选[了的]?)(?:哪些|哪套|哪几套|什么).{0,3}(?:数据|题目|题库|题)|数据集|搜集|收集/u,
  quality: /复核|复审|审题|筛查|质检|核验|标注|可疑|查错|报错|排错|warning|error|题.{0,8}(?:歧义|靠谱|出错)|检查题目|谁来把关/u,
  coverage: /偏科|覆盖|学科|领域|类别|分项|长尾|少见|冷门|弱项|短板|盲区|测什么|哪一科|总分/u,
  leakage: /泄露|污染|见过原题|原题重合|答案重复|记住原题|记过答案/u,
  method: /(?:怎么|咋)(?:做|弄|着手|实现|操作|处理|设计|判断|解决|开展|开展的|来的)|如何|流程|过程|步骤|从何入手|具体|展开|说[说下]|详细|举个例子/u,
  reason: /为什么|原因|缘由|为什么会|怎么回事|何以|依据/u,
  result: /结果|效果|成果|表现|涨了|降了|最后结果|最后怎么样|最终表现|有效吗|出来了什么/u,
  quantity: /几[题道张个]|多少[题道张个项]|题量|题数|规模|数量|总共|一共|覆盖多广/u,
  comparison: /区别|差别|差异|对照|相比|比较|对比|分别|到哪一步不同/u,
  diagnosis: /看出|识别|判断是否|判断是不是|怎么看|排查|定位错误|识别信号/u,
  remedy: /怎么(?:防止|避免|改善|缓解|修|救|办|改)|如何(?:防止|避免|缓解|补救)|补救|还能怎么处理|早停|停训|加数据|降低学习率|补数据/u,
  parameters: /参数|配置|批大小|batch|学习率|什么型号/u,
  hardware: /显卡|算力|资源|硬件|集群|显存|4090|2080|几张卡/u,
  latency: /响应|延迟|耗时|速度|及时|慢|快多少|实时/u,
  degree: /学历|本科|硕士|博士|硕博|研究生|学位|读研|学历门槛/u,
  major: /专业|科班|转行|背景/u,
  skills: /技能|基础|项目|能力|准备|英文论文|python|pytorch|会什么/u,
  duration: /多久|多长时间|周期|期限|几个月|每周|每星期|一周几天|至少几天|到岗|线下出勤/u,
  location: /办公地|工作地|在哪(?:工作|上班)|哪座城市|哪儿办公|在北京吗/u,
  curriculum: /选修|必修|课程|上什么课|学哪些课/u,
  future: /前景|趋势|未来|研究方向/u,
};

const genericFollowUp = /^(?:(?:那|那么|这|这个|他们|它|刚才说的|这一步)?(?:具体|大概|详细|简单)?(?:是)?(?:要)?(?:怎么|咋|如何|怎样)(?:做|弄|操作|实现|处理|开展)(?:的)?|(?:能|可以|请你)?(?:再|接着)?(?:具体|大概|详细|简单)?(?:说说|说一下|讲讲|展开讲讲|展开|举个例子|举例)(?:一点|点|具体点|细节)?|(?:具体)?(?:有什么步骤|是什么流程|原文怎么说|为什么))(?:呢|吗|呀|啊)?$/u;
const answerFacets = new Set(["origin", "quality", "coverage", "leakage", "quantity", "diagnosis", "remedy", "parameters", "hardware", "latency", "degree", "major", "skills", "duration", "location", "curriculum", "future"]);
const stopWords = new Set("请问 什么 怎么 如何 具体 是不是 能不能 能否 一下 你们 他们 这个 那个 以上 刚才 前面 原文 资料 问题 有哪些 现在 时候 有没有 多少 哪些 哪个 一个 哪一 是否 所以 请教 介绍 讲讲 可以 详细 做法 回答 是什么 最后 然后 接着".split(" "));
const namedReferences = [
  /supergpqa|seed|豆包/u, /面壁|曾国洋/u, /joyai|京东|zony|scott|\bsam\b/u, /中科院|自动化所/u, /安克/u,
  /opencompass/u, /c[-\s]?eval/u, /cmmlu/u, /gsm8k|gsm\s*8k/u, /lotuspeak/u, /alpaca_gpt4_zh/u, /qwen\s*2-1\.5b/u, /llama[\s-]*2/u,
];
const segmenter = new Intl.Segmenter("zh", { granularity: "word" });

function languageSignals(text) {
  const normalized = text.normalize("NFKC").toLowerCase();
  const words = new Set();
  for (const { segment, isWordLike } of segmenter.segment(normalized)) {
    if (isWordLike && segment.length > 1 && !stopWords.has(segment)) words.add(segment);
  }
  const matchConcepts = (group) => Object.keys(group).filter((key) => group[key].test(normalized));
  return { normalized, words, topics: matchConcepts(topics), facets: matchConcepts(facets) };
}

function rankEvidence(question, evidence, context) {
  const hasSubject = question.topics.length > 0;
  const substantive = question.facets.filter((key) => answerFacets.has(key));
  const matches = [];

  for (const item of evidence) {
    const covered = item.concepts.filter((key) => question.topics.includes(key));
    const focus = item.concepts.filter((key) => question.facets.includes(key));
    const precise = focus.filter((key) => answerFacets.has(key));
    const words = languageSignals(item.text).words;
    const repeated = [...question.words].filter((word) => words.has(word));
    if (substantive.length && precise.length === 0) continue;
    if (hasSubject && covered.length === 0 && repeated.length < 2) continue;
    if (!hasSubject && repeated.length < 2 && (!context || !focus.length)) continue;

    const extra = item.concepts.filter((key) => answerFacets.has(key) && !precise.includes(key)).length;
    const score = covered.length * 5 + precise.length * 6 + focus.length * 2
      + Math.min(5, repeated.length) * 1.25 - extra * 0.3 + (item.id === context?.id ? 0.5 : 0);
    matches.push({ item, covered, precise, score });
  }

  return matches.sort((a, b) => b.score - a.score);
}

export function findSourcedAnswer(text, passages, history, caseSource, defaultTopic) {
  const question = languageSignals(text);
  const requested = namedReferences.filter((pattern) => pattern.test(question.normalized));
  if (requested.some((pattern) => !passages.some(({ source, text: evidence }) =>
    pattern.test((source.title + " " + source.author + " " + evidence).toLowerCase())
  ))) return null;
  if (/工资|薪[资酬]|月薪|年薪|收入|待遇|加班|作息|裁员|股票|奖金|社保|面试(?:流程|几轮)|住宿|(?:现在|目前).{0,6}(?:还招|招满|还在招)|报名截止|什么时候截止|何时截止|宿舍/u.test(question.normalized)) return null;

  const last = history.findLast((message) => message.passageId && message.caseSource === caseSource);
  const context = passages.find((item) => item.id === last?.passageId)
    ?? passages.find((item) => item.source.url === caseSource)
    ?? passages.find((item) => item.topic === defaultTopic);
  const refersBack = /^(?:(?:请问|那|那么|想知道|我想知道|想听听)\s*)?(?:那|这个|这次|这组|这批|刚才|他们|它|上述|前面|说的|刚提的)/u.test(question.normalized);
  const shorthand = genericFollowUp.test(question.normalized.replace(/[\s\p{P}]+/gu, ""));
  const useContext = context && question.topics.length === 0 && (refersBack || shorthand);
  const pool = useContext ? passages.filter((item) => item.topic === context.topic) : passages;
  const plainFollowUp = useContext && shorthand && question.facets.every((facet) => facet === "method");
  if (plainFollowUp) return { id: context.id, answer: context.text, sources: [context.source] };
  const matches = rankEvidence(question, pool, useContext ? context : null);
  const best = matches[0];
  if (!best) return null;

  const additional = matches.slice(1).find(({ item, covered, precise, score }) =>
    score >= best.score * 0.55 &&
    (item.topic !== best.item.topic || item.source.url !== best.item.source.url) &&
    (covered.some((key) => !best.covered.includes(key)) ||
      precise.some((key) => !best.precise.includes(key))),
  );
  const selected = additional ? [best.item, additional.item] : [best.item];
  const sources = [...new Map(selected.map(({ source }) => [source.url, source])).values()];
  return { id: best.item.id, answer: selected.map((item) => item.text).join("\n\n"), sources };
}
