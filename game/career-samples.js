const seed = {
  title: "285 学科全覆盖！豆包大模型团队开源基准测试集 SuperGPQA",
  author: "字节跳动 Seed",
  date: "2025-03-04",
  url: "https://zhuanlan.zhihu.com/p/27838025689",
  excerpt: "轻工业、农业、服务科学等长尾学科",
};

const interview = {
  title: "专访面壁智能CTO曾国洋：「Her」成为现实，还有几道坎",
  author: "36氪 · 曾国洋访谈",
  date: "2026-07-13",
  url: "https://zhuanlan.zhihu.com/p/2060063395760625453",
  excerpt: "模型架构、训练方法以及数据",
};

const evaluationArticle = {
  title: "使用OpenCompass做大模型评测",
  author: "世界是我改变的",
  date: "2023-11-29",
  url: "https://zhuanlan.zhihu.com/p/669291064",
  excerpt: "我评测的是llama2和qwen的模型",
};

const experiment = {
  title: "LLaMA-Factory有监督(full/lora)微调Qwen2-1.5B",
  author: "lotuspeak",
  date: "2024-09-17",
  url: "https://zhuanlan.zhihu.com/p/720430813",
  excerpt: "本文记录全量/lora微调1.5B模型的过程",
};

const internship = {
  title: "大厂AI抢人大战，从实习生开始",
  author: "量子位 · 京东团队实习生访谈",
  date: "2026-04-22",
  url: "https://zhuanlan.zhihu.com/p/2030298815782178926",
  excerpt: "独立设计出整套奖励规则",
};

const hiring = {
  title: "社招 | 安克创新招聘CV算法工程师，图像/视频处理、大模型方向",
  author: "我爱计算机视觉 · 招聘转载",
  date: "2024-01-24",
  url: "https://zhuanlan.zhihu.com/p/679473648",
  excerpt: "岗位二、大模型算法专家",
};

const future = {
  title: "年度AI人物 | 对话曾国洋：要在虚拟与现实的边界造模型",
  author: "华商韬略 · 曾国洋访谈",
  date: "2026-07-20",
  url: "https://zhuanlan.zhihu.com/p/2062492370978054478",
  excerpt: "未来，面壁智能将继续深耕端侧",
};

const internshipRecruiting = {
  title: "【实习】【中科院自动化所】大模型算法实习生招聘",
  author: "庸俗唯物主义者 · 知乎招聘帖",
  date: "2026-11-24",
  url: "https://zhuanlan.zhihu.com/p/2108574626376951002",
  excerpt: "硕士、博士研究生优先，欢迎优秀本科生",
};

const curriculum = {
  title: "人工智能专业要学什么？",
  author: "KingULight",
  date: "2021-07-11",
  url: "https://www.zhihu.com/question/468990185/answer/1991213721",
  excerpt: "专业核心课：认知科学导论、知识工程、机器学习",
};

const foundation = {
  title: "人工智能的细分方向及学习路线，看这一篇就够了",
  author: "原文作者：程序锅",
  date: "2025-10-15",
  url: "https://zhuanlan.zhihu.com/p/1938981107581280917",
  excerpt: "学习LLM有哪些前置要求？",
};

const evaluationDialogue = [
  {
    id: "opencompass-workflow", topic: "evaluation", source: evaluationArticle,
    concepts: ["evaluation", "method", "result"],
    text: "这篇记录用 OpenCompass 评测 Llama 2 和 Qwen。作者先准备评测数据和配置文件，再修改模型配置、指定模型和数据集，运行评测后查看汇总表、分项结果和运行日志。",
  },
  {
    id: "opencompass-benchmarks", topic: "evaluation", source: evaluationArticle,
    concepts: ["evaluation", "origin", "method", "coverage"],
    text: "作者的配置选用了 C-Eval 和 CMMLU。文章示例在配置里指定模型和评测集，也展示了怎样同时加入多套数据集。",
  },
  {
    id: "opencompass-results", topic: "evaluation", source: evaluationArticle,
    concepts: ["evaluation", "coverage", "result", "quantity"],
    text: "示例的评测表按题目类别列出成绩。比如 Qwen-7B-Base 在 CMMLU 的农学类别是 59.17，艺术类别是 90.62；这些分项能看出同一个模型在不同领域的表现。",
  },
  {
    id: "opencompass-debug", topic: "evaluation", source: evaluationArticle,
    concepts: ["evaluation", "quality", "method", "diagnosis"],
    text: "这篇记录提醒，个别评测任务出错时整个程序仍可能继续运行。可以先看终端输出中的 WARNING 和 ERROR，再沿终端提示的路径打开日志，定位具体失败的任务。",
  },
  {
    id: "opencompass-output", topic: "evaluation", source: evaluationArticle,
    concepts: ["evaluation", "result", "method", "parameters"],
    text: "作者在输出目录里保留了每次运行的配置、日志、逐题预测、分项成绩和汇总。要复查某次结果，可以找到那次运行的配置，再对照预测和结果文件。",
  },
  {
    id: "opencompass-aggregate", topic: "evaluation", source: evaluationArticle,
    concepts: ["evaluation", "coverage", "reason", "comparison", "result"],
    text: "作者根据自己的评测需求写脚本求平均分，把 PPL 和生成式（Gen）结果分开统计。文章的做法是用 PPL 看基座模型，用生成式评测看监督微调后的模型。",
  },
];

const tuningDialogue = [
  {
    id: "tuning-overview", topic: "tuning", source: experiment,
    concepts: ["tuning", "overfit", "validation", "lora", "method", "comparison", "result"],
    text: "lotuspeak 先对 Qwen2-1.5B 做全量微调，同时记录训练损失和验证损失。两条曲线后来往反方向走，作者再试 LoRA；这次两项损失都在下降。文章提醒，两组训练参数略有差异。",
  },
  {
    id: "tuning-curves", topic: "tuning", source: experiment,
    concepts: ["tuning", "overfit", "validation", "diagnosis", "reason", "result"],
    text: "全量微调时，训练损失下降，验证损失却持续升高。模型越来越适应训练样本，在留出的样本上却表现更差，这就是作者判断过拟合的依据。看曲线时要把训练和验证结果放在一起。",
  },
  {
    id: "tuning-remedies", topic: "tuning", source: experiment,
    concepts: ["tuning", "overfit", "validation", "remedy", "lora", "method"],
    text: "原文给了几种缓解过拟合的办法：降低学习率、增加数据量、验证损失开始上升时提前停训，以及改试 LoRA。作者在文章里实际展示的是全量微调和 LoRA 的曲线。",
  },
  {
    id: "tuning-data", topic: "tuning", source: experiment,
    concepts: ["tuning", "lora", "origin", "comparison", "parameters"],
    text: "这次对照用的是 Qwen2-1.5B。作者选择 LoRA 时继续用了 alpaca_gpt4_zh 数据集，并说明具体训练参数和全量微调略有差异。这个案例能说明当次曲线怎么变，复现实验时还应核对参数设置。",
  },
  {
    id: "tuning-resources", topic: "tuning", source: experiment,
    concepts: ["tuning", "hardware", "parameters", "reason", "quantity"],
    text: "作者选择 1.5B 模型，是因为手头只有一张 4090 和三张 2080 Ti。文中记录了全量微调时批大小过小出现异常的情况，作者在自己的显存条件下使用了批大小 4。",
  },
];

const hiringReport = {
  title: "平均月薪4.5万，AI领域超6万：脉脉在重新定义“人才”",
  author: "DoNews · 转述脉脉高聘人才智库",
  date: "2025-12-23",
  url: "https://zhuanlan.zhihu.com/p/1986854010746065381",
  excerpt: "在脉脉 2025 年 1–10 月的平台样本中，大模型算法新发岗位增幅为 248.65%。",
};

const modelTrainingRecruiting = {
  title: "阿里实习生招聘帖：大模型训练/微调/推理/评测/压缩/Agent开发",
  author: "MNN团队",
  date: "2026-03-16",
  url: "https://zhuanlan.zhihu.com/p/2016908720899122818",
  excerpt: "团队招聘列出持续预训练、指令微调和对齐，以及评测与失败样例分析。",
};

const evaluationRecruiting = {
  title: "上海人工智能实验室大模型中心 | 全球招聘",
  author: "OpenMMLab",
  date: "2024-11-08",
  url: "https://zhuanlan.zhihu.com/p/5750208811",
  excerpt: "OpenCompass 评测工程师参与评测集迭代、执行与结果分析。",
};

const onDeviceRecruiting = {
  title: "阿里淘天招聘-研究型实习生-算法工程师-端侧LLM加速&语音大模型加速方向",
  author: "王云峰",
  date: "2026-01-09",
  url: "https://zhuanlan.zhihu.com/p/1992988337833785047",
  excerpt: "岗位涉及后训练、压缩、量化与解码加速，面向手机和眼镜等设备。",
};

const llmMath = {
  title: "大模型中的数学",
  author: "大白话LLM",
  date: "2026-08-09",
  url: "https://zhuanlan.zhihu.com/p/2069849469122770691",
  excerpt: "词元映射为向量，序列中的向量排成矩阵。",
};

const trainingMath = {
  title: "【深度学习数学基础 14】多元微分与矩阵微积分",
  author: "tomsheep",
  date: "2025-04-04",
  url: "https://zhuanlan.zhihu.com/p/1891572146502887164",
  excerpt: "梯度描述损失随各参数的变化，训练时用它指导权重更新。",
};

const modelSelection = {
  title: "《动手学深度学习》笔记（模型选择与过拟合欠拟合权重衰减）（六）",
  author: "FightingChiken",
  date: "2025-02-14",
  url: "https://zhuanlan.zhihu.com/p/23723597941",
  excerpt: "文章区分训练误差和模型在新数据上的泛化误差。",
};

const reproducibleEvaluation = {
  title: "LLM Training Lab15：怎样评测模型好坏——基准选择、数据污染与可复现的评测流程",
  author: "鬼马行天Mark",
  date: "2026-09-28",
  url: "https://zhuanlan.zhihu.com/p/2087906737382863274",
  excerpt: "复现实验需要记录代码、数据、模型检查点、运行环境与采样设置。",
};

export const llmCareer = {
  id: "llm-algo",
  funTitle: "实验派架构师",
  name: "大模型算法工程师",
  islandPos: { x: 0.52, y: 0.62 },
  ruinStyle: "citadel",
  letterCredit: "—— 知乎原文摘录",
  shortIntro: "大模型的结构设计、训练、微调、推理框架的优化",
  trend5y: "曾国洋：未来，面壁智能将继续深耕端侧。",
  obs: "SuperGPQA：将轻工业、农业、服务科学等长尾学科纳入其中。",
  conclusion: "如何在压缩模型尺寸的同时，却不显著减损智能，是技术难题，也是工程难题。",
  sources: [evaluationArticle, hiring, seed, interview, future],
  quests: [
    {
      period: "🌅 上午 · 查盲区",
      x: 0.20, y: 0.56,
      memento: { icon: "🧪", name: "分学科评测表" },
      scenario: "你打开 OpenCompass 的评测报告，发现同一个模型在不同学科上的分数差得不少。想弄清低分从哪来，你会先做什么？",
      sketch: { scene: "OpenCompass 的评测报告里，同一个模型在不同学科上的得分相差很大。", practice: "作者展开 CMMLU 分项表，对照 Qwen-7B-Base 的农学和艺术成绩：一项是 59.17 分，另一项是 90.62 分。分开看，才知道总分掩盖了哪些薄弱项。" },
      choices: [
        { label: "A. 展开分项成绩，找出模型的薄弱学科", reply: "分项表能看出同一个模型在哪些学科答得好、哪些学科还有差距。原文用 C-Eval 和 CMMLU 做评测，并列出了各学科的结果。" },
        { label: "B. 先查运行日志，确认评测有没有报错", reply: "原文提醒，有任务报错时，评测程序仍可能继续跑。顺着终端里 WARNING 或 ERROR 提示的路径，就能找到具体的出错日志。" },
      ],
      joy: "打开分项表，Qwen-7B-Base 在 CMMLU 农学上得了 59.17 分，在艺术上得了 90.62 分。两项放在一起，模型的薄弱学科就看得更清楚了。",
      source: evaluationArticle,
    },
    {
      period: "☀️ 下午 · 看曲线",
      x: 0.48, y: 0.48,
      memento: { icon: "⚡", name: "微调对照图" },
      scenario: "你跑了一轮 Qwen2-1.5B 的全量微调。训练损失一直在降，验证损失却一步步升高。看到两条曲线朝相反方向走，你会怎么处理？",
      sketch: { scene: "Qwen2-1.5B 全量微调时，训练损失持续下降，验证损失却逐步升高。", practice: "作者沿用同一份数据改跑 LoRA，把两轮损失曲线放在一起比较。这次 LoRA 的验证损失也下降了，两轮训练参数略有差异。" },
      choices: [
        { label: "A. 看到验证损失升高就提前停训", reply: "训练样本上的表现还在变好，没参与训练的样本上已经在变差。作者把这当作过拟合的信号，并把早停列为一种处理办法。" },
        { label: "B. 用同一份数据再跑一轮 LoRA 做对照", reply: "作者实际试了这条路。LoRA 这轮沿用了 alpaca_gpt4_zh 数据集，两轮的微调参数略有差异，读曲线时也要把参数一起看。" },
      ],
      joy: "换成 LoRA 后，这次实验的验证损失也呈下降趋势。把两轮曲线摆在一起，就能看到全量微调那轮出现了什么问题，以及改用 LoRA 后曲线怎么变。",
      source: experiment,
    },
    {
      period: "🌇 傍晚 · 定规则",
      x: 0.76, y: 0.58,
      memento: { icon: "📋", name: "图像编辑奖励规则" },
      scenario: "你在调一个图像编辑模型。图能按要求改出来，画面却还有明显的 AI 痕迹。手边没有成熟可用的开源奖励模型，你会从哪里入手？",
      sketch: { scene: "图像编辑模型已经能按要求修改图片，但生成结果仍有明显的 AI 痕迹。", practice: "Zony 与同事讨论画面哪里不自然。在缺少合适开源奖励模型的情况下，他为图像真实感设计奖励规则，用于模型后训练。" },
      choices: [
        { label: "A. 先和相关同事对齐画面哪里不够真实", reply: "量子位的访谈提到，Zony 为了改善图像真实感，和多方沟通、一起探索解决办法。这里的难点是先说清楚画面哪里看着不自然。" },
        { label: "B. 把画面的真实感落到一套奖励规则里", reply: "原文记录了这一步。面对开源奖励模型的缺口，Zony 为图像真实感的问题独立设计了一套奖励规则，用于模型后训练。" },
      ],
      joy: "实习期间，Zony 独立承担了 JoyAI-Image-Edit 的后训练研发。他把画面里说不清的 AI 痕迹变成了可处理的训练问题，参与的模型后来公开发布。",
      source: internship,
    },
  ],
  npcs: [
    {
      id: "evaluation-guide", name: "评测员 · 任务导览", author: evaluationArticle.author, x: 0.34, y: 0.64, shirt: "#5E6B8A", hair: "#2C3E32",
      tags: ["知乎作者", "OpenCompass 实测"],
      sourceOnly: true,
      defaultTopic: "evaluation",
      dialogueEvidence: evaluationDialogue,
      greeting: "可以问这篇 OpenCompass 评测记录里的数据集、分项结果，或者跑分报错时要到哪里查。",
      quickAsks: ["用了哪些评测数据？", "跑分报错要查哪里？", "怎么看分项结果？"],
    },
    {
      id: "training-guide", name: "算法同事 · 任务导览", author: experiment.author, x: 0.64, y: 0.64, shirt: "#4E744B", hair: "#3B2F2F",
      tags: ["知乎作者", "全量微调与 LoRA"],
      sourceOnly: true,
      defaultTopic: "tuning",
      dialogueEvidence: tuningDialogue,
      greeting: "这里收录了 Qwen2-1.5B 的微调实验。可以问用的是什么数据、为什么会过拟合，或者两次实验的曲线有什么变化。",
      quickAsks: ["全量微调遇到了什么问题？", "LoRA 那组用了什么数据？", "试了哪些办法缓解过拟合？"],
    },
  ],
  summary: "大模型算法工程师负责设计、训练和微调模型。以安克创新的招聘为例，岗位还会优化推理框架，推动模型在端侧落地。",
  threshold: "中科院自动化所实习案例：硕博优先，欢迎优秀本科生，要求熟练使用 Python 和 PyTorch。\n安克创新算法专家社招案例：硕士以上学历，博士为佳。",
  thresholdSources: [internshipRecruiting, hiring],
  report: {
    abilities: [
      {
        "title": "大模型原理与训练",
        "weight": 95,
        "description": "理解 Transformer 的基本结构，能比较预训练、指令微调和后训练方案，判断模型为什么变好或变差。"
      },
      {
        "title": "Python 与深度学习框架",
        "weight": 90,
        "description": "用 Python 和 PyTorch 等框架处理样本、跑训练和检查日志，把实验写成可复现的流程。"
      },
      {
        "title": "模型评测与错例分析",
        "weight": 90,
        "description": "按任务设计评测集和指标，比较不同版本，找到总分掩盖的错误。"
      },
      {
        "title": "数据筛选与对照实验",
        "weight": 85,
        "description": "检查训练样本质量，记录数据版本和实验参数；一次尽量只改一项，分清差异从哪来。"
      },
      {
        "title": "推理优化与部署",
        "weight": 80,
        "description": "对比延迟、吞吐、显存和回答质量。对以推理优化为主的岗位，这项会更重要。"
      }
    ],
    abilitySources: [
      {
        "title": "百度校招 · 大模型算法工程师",
        "url": "https://talent.baidu.com/jobs/detail/GRADUATE/ab5ec82f-a8be-4b4a-8e6f-5debc34ea804"
      },
      {
        "title": "数字政通校招 · 大模型研发工程师",
        "url": "https://egova.zhiye.com/campus/detail?jobAdId=2ce22d1c-cdc3-4874-82df-18081807b641"
      }
    ],
    duties: [
      {
        title: "模型训练与微调",
        summary: "筛选训练样本，比较全量微调、LoRA 等方案，用训练和验证结果判断改动是否有效。",
        example: "原报告的 Qwen2-1.5B 实验中，全量微调的训练损失下降，验证损失却上升；用同一份数据跑 LoRA 后，验证损失也下降了。两轮参数略有差异，不能只凭这一对曲线断定哪种方法普遍更好。",
        sources: [modelTrainingRecruiting, experiment],
      },
      {
        title: "模型评测与错例分析",
        summary: "按任务或学科拆开看表现，检查错例和运行日志，找出总分掩盖的问题。",
        example: "原报告收录的 OpenCompass 评测中，Qwen-7B-Base 在 CMMLU 农学和艺术分项分别得了 59.17 和 90.62 分。",
        sources: [evaluationRecruiting, evaluationArticle],
      },
      {
        title: "模型后训练与行为改进",
        summary: "把不符合要求的输出归类，明确希望模型如何改进，再把判断转成训练能使用的规则。",
        example: "图像编辑案例中，Zony 和同事先梳理画面不自然的地方，再为图像真实感设计奖励规则，用于模型后训练。",
        sources: [internship],
      },
      {
        title: "推理优化与部署",
        summary: "测响应速度、显存或内存占用和高峰吞吐，比较压缩或量化前后的质量，判断模型能否满足线上或端侧要求。",
        example: "原报告的端侧方向案例包括面向手机和眼镜的模型压缩、量化与解码加速。部署时不能只看更快或更省内存，还要看回答质量是否下降。",
        sources: [onDeviceRecruiting, future],
      },
    ],
    people: [
      {
        name: "刘聪NLP", initials: "刘", role: "算法架构师 · 知乎作者",
        profileUrl: "https://www.zhihu.com/people/LiuCongNLP",
        title: "从问答系统到开源微调",
        background: "他的项目从具体的语言任务入手：用文章生成新闻标题，让问答系统从材料里找到回答。",
        turning: "在 ChatGLM-Finetuning 中，他把任务迁移到 ChatGLM 系列模型，并公开了冻结参数、LoRA 和全量微调等训练方式。",
        work: "他在个人主页介绍自己是南京一家创业公司的首席算法架构师，也在知乎记录微调实践。读者可以对照文章和代码复现实验。",
        lesson: "选定一个具体任务，再比较微调方式。任务相同，才容易看出更换训练方法带来了什么。",
        links: [
          ["阅读知乎原文", "https://zhuanlan.zhihu.com/p/620885226"],
          ["查看开源项目", "https://github.com/liucongg/ChatGLM-Finetuning"],
        ],
      },
      {
        name: "Zony", initials: "Z", role: "图像模型后训练 · 量子位受访者",
        title: "在实习中接手图像编辑模型",
        background: "中科大硕士生 Zony 加入京东探索研究院的多模态团队，参与 JoyAI-Image-Edit 研发。",
        turning: "模型能按指令改图，结果却有明显的 AI 痕迹。他与同事一起梳理画面失真的地方，把改善真实感定为后训练目标。",
        work: "受访时，他已经独立承担这部分后训练工作。在缺少合适的开源奖励模型时，他自己设计奖励规则，参与研发的模型随后公开发布。",
        lesson: "先指出一张图具体哪里不自然，再把判断写成训练能使用的规则。",
        links: [["阅读知乎访谈", internship.url], ["查看量子位原文", "https://www.qbitai.com/2026/04/404470.html"]],
      },
      {
        name: "曾国洋", initials: "曾", role: "面壁智能联合创始人、CTO · 36氪受访者",
        title: "从实验室训练模型，到手机上运行模型",
        background: "本科期间，他进入清华自然语言处理实验室，参与中文预训练模型的研发。",
        turning: "2022 年创立面壁智能后，团队把一个难题摆到面前：设备的内存和算力有限，缩小模型之后，怎样尽可能保住能力？",
        work: "在 2026 年的访谈中，他谈到团队开发的“模型风洞”：先做小规模实验，预测完整训练的表现，再决定把算力投给哪种方案。",
        lesson: "昂贵的训练可以从便宜的验证开始。先弄清小实验能预测什么，再决定是否放大规模。",
        links: [["阅读知乎访谈", interview.url], ["查看清华人物报道", "https://www.tsinghua.edu.cn/info/1182/127885.htm"]],
      },
    ],
    code: "大模型算法",
    profile: [
      "训练：筛选样本，比较不同训练方案的效果。",
      "评测：按任务看分数，分析模型答错的原因。",
      "推理优化：测响应速度和内存，找出性能瓶颈。",
    ],
    outlookShort: "未来五年，模型落地后的评测和运行成本会更受重视。比如客服团队会用真实工单复测每次升级，看看之前解决的问题有没有重现。线上部署时，工程师要量一下用户多久能看到第一个字、高峰期一张显卡能接多少请求，再决定怎么调整服务。做手机端的团队则会在真机上对比压缩前后的内存占用、响应速度和回答质量，据此判断哪些功能适合离线运行。",
    majors: ["计算机", "人工智能", "自动化", "数学"],
    courses: [
      { name: "线性代数", why: "看懂词元怎样变成向量，以及模型怎样用矩阵运算处理这些向量。" },
      { name: "微积分", why: "理解梯度如何反映损失随参数的变化，以及训练怎样据此更新权重。" },
      { name: "机器学习", why: "区分训练与验证表现，识别模型过拟合，并判断改动能否用到新数据上。" },
    ],
    actions: [
      "对比两条大学专业路线。选同一所大学的计算机科学与技术和人工智能专业，各找一门特色课，看看它们分别怎样用到模型部署或模型训练。",
      "试听一节大学《机器学习》里讲过拟合的入门课。回到「主要工作内容」里的微调案例，用自己的话解释：为什么训练成绩变好，工程师还要检查模型在新题上的表现？",
      "体验一次模型评测。给两个 AI 同一段课本材料，请它们用原文证据回答三个问题。用同一套标准比较答案，挑一个错例写下漏掉了哪条证据。",
      "从人物路线里选一个方向深入看。读刘聪NLP的微调文章或 Zony 的图像后训练访谈，记下他们想解决的问题、用什么判断改进有没有效果，再从报告的课程里挑一门最想了解的课。",
    ],
    wish: "愿你在一次次小实验里，慢慢找到自己最想追问的问题。",
    sources: [
      [{ title: "OpenCompass 评测框架", url: "https://github.com/open-compass/opencompass/blob/main/docs/en/user_guides/framework_overview.md" }, "业务评测"],
      [{ title: "vLLM 线上监控", url: "https://docs.vllm.ai/en/latest/usage/metrics/" }, "推理指标"],
      [{ title: "Apple Core ML Tools", url: "https://github.com/apple/coremltools/blob/main/docs-guides/source/opt-overview.md" }, "模型压缩与量化"],
      [modelTrainingRecruiting, "职业画像、训练与评测职责"],
      [evaluationArticle, "评测工作实例"],
      [experiment, "微调工作实例、机器学习用途"],
      [internship, "后训练工作实例"],
      [hiringReport, "脉脉站内 2025 年 1–10 月大模型算法新发岗位增幅 248.65%"],
      [seed, "评测方向，285 个学科、26,529 道题"],
      [evaluationRecruiting, "评测方向，真实岗位职责"],
      [future, "端侧方向，企业访谈"],
      [onDeviceRecruiting, "端侧职责与趋势、量化与加速实习岗位"],
      [internshipRecruiting, "实习岗位要求"],
      [curriculum, "课程设置参考"],
      [foundation, "学习路线参考"],
      [llmMath, "线性代数用途"],
      [trainingMath, "微积分用途"],
      [modelSelection, "机器学习用途"],
      [reproducibleEvaluation, "可复现实验参考"],
    ].map(([source, supports]) => ({
      ...source,
      title: source.title + "（" + supports + "）",
    })),
  },
};

export const silverCareers = [
  {
    id: "eldercare-worker", name: "养老护理员",
    funTitle: "照护搭档",
    shortIntro: "在养老机构或老人家中协助起居、进食和活动，观察变化并做好交接。",
    trend5y: "居家和社区养老服务正在扩展。除了机构里的轮班照护，也值得关注上门照护和失能老人照护。",
    obs: "经济观察报采访了长期在养老机构一线工作的护理员，记录了她们的入行经历和工作负担。",
    conclusion: "了解岗位时，可以问清一班要照顾多少老人、如何交接，以及遇到异常由谁接手。",
    sources: [{
      title: "高龄护理员渐成养老机构主力军", author: "经济观察报", date: "知乎文章",
      url: "https://zhuanlan.zhihu.com/p/2049140709962298171",
      excerpt: "报道跟踪了护理员张凤芹在养老机构的工作经历。",
    }],
  },
  {
    id: "age-friendly-renovation-designer", name: "适老化改造设计师",
    funTitle: "家居排险师",
    shortIntro: "上门了解老人的生活习惯，检查通行、洗浴和照明，再按需求和预算设计改造方案。",
    trend5y: "居家适老化改造正在拓展。这个岗位值得关注的工作场景包括住宅改造、社区无障碍设计和适老设备选配。",
    obs: "知乎答主老吾老结合标准编制和养老建筑设计经验，讨论了居家改造中容易踩的坑。",
    conclusion: "看方案时，可以沿着老人从床边走到卫生间的路线，检查灯光、门槛和扶手是否用得上。",
    sources: [{
      title: "适老化家居改造，我们到底需要怎么做才合理，又不能过度适老化？", author: "老吾老", date: "知乎回答",
      url: "https://www.zhihu.com/question/458991204/answer/2108236448088453562",
      excerpt: "作者从设计实践出发，分析了为什么改造要从居住者的日常需求入手。",
    }],
  },
  {
    id: "eldercare-operations-supervisor", name: "养老机构运营主管",
    funTitle: "养老院调度官",
    shortIntro: "协调床位、排班、家属沟通和服务质量，处理机构日常运营中的问题。",
    trend5y: "养老机构向社区延伸后，运营岗位会面对更多跨团队协调，比如将机构照护和社区助餐、上门服务接起来。",
    obs: "五位养老院院长的经营自述谈到场地、手续和引入社区服务时遇到的难题。",
    conclusion: "可以从一张排班表理解这个岗位：同时看老人照护需求、当班人手和突发情况的备班安排。",
    sources: [{
      title: "五位养老院院长经营自述：这不是一门赚钱的生意", author: "石凯瑞", date: "知乎文章",
      url: "https://zhuanlan.zhihu.com/p/663224742",
      excerpt: "访谈讨论了养老机构经营和接入社区服务时的实际难题。",
    }],
  },
];
