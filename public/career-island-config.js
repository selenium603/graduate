const careerIslandConfigs = {
"ai-product-manager": {assets: {"pm_island": "/product-manager-island.png", "chanp1": "/chanp1.svg", "chanp2": "/chanp2.svg", "chanp3": "/chanp3.svg"}, island: {
      id: "pm",
      name: "AI产品经理工程师岛",
      assetKey: "pm_island",
      npcs: [
        {
          id: "pm_1", slotIdx: 0, badgeText: "早会救命！", name: "苏苏",
          bio: "4年 B端/AI 产品经理 · 需求掌舵",
          rant: "老板突发奇想和研发排期撞车，夹在中间每天像拆弹。",
          joy: "用最小试错成本帮三方达成双赢，上线后留存直接涨了 15%！",
          assetKey: "chanp1", roleAction: "thinking", fxLabel: "💡 PRD",
          pos: { left: "58%", top: "48%" },
          wecom: {
            group: "企微群 · Q4 会员改版早会评审 (15)",
            messages: [
              { sender: "运营总监 · Lisa", text: "@苏苏 老板昨晚灵感爆发，想在周五上线的新版里塞一个“AI 个性化推荐”！" },
              { sender: "前端 · 阿泽", text: "周五就发版了！我手里还有支付卡死这个 P0 紧急 Bug 没修完呢！" }
            ],
            theaterType: "pm_board",
            choices: [
              { label: "A. 保住支付 P0 修复，周五先放轻量问卷入口测兴趣，数据好下周接 AI", reply: "支付 P0 优先！周五放轻量入口帮老板测真实需求，数据好下周立刻排期。", reaction: { sender: "前端 · 阿泽", text: "太懂开发了！轻量入口半小时搞定，支付 Bug 稳稳修好！" } },
              { label: "B. 拉 10 分钟白板会，用数据对齐“修支付涨 8% 营收”的明确收益", reply: "拿着 8% 营收预期去跟老板汇报，先稳核心转化更有说服力。", reaction: { sender: "运营总监 · Lisa", text: "有理有据，老板肯定支持先稳核心！" } }
            ],
            truth: "产品经理不是发号施令，而是在“老板奇想”与“研发极限”之间拆解出双赢的 MVP。"
          }
        },
        {
          id: "pm_2", slotIdx: 1, badgeText: "咖啡续命", name: "顾言",
          bio: "5年商业化策略分析 · 数据增长",
          rant: "业务方总觉得多加几个弹窗就能涨转化，结果把新用户全吓跑了。",
          joy: "做减法砍掉冗余按钮后，看着漏斗转化率平滑爬升超级治愈！",
          assetKey: "chanp2", roleAction: "typing", fxLabel: "⌨️ ROI",
          pos: { left: "34%", top: "56%" },
          wecom: {
            group: "企微群 · 首页体验与转化漏斗 (8)",
            messages: [
              { sender: "顾言 · 商业化", text: "中午访谈了 5 位新用户，他们吐槽首页冗余弹窗太多，根本找不到核心入口！" },
              { sender: "苏苏 · 产品经理", text: "好，咱们趁午休直接在线框图上动刀，把 2 个多余按钮删掉！" }
            ],
            theaterType: "pm_wireframe",
            choices: [
              { label: "A. 果断砍掉干扰入口，只保留核心主路径并跑 AB 实验", reply: "冗余入口已清理完毕，马上切 10% 流量验证留存提升！", reaction: { sender: "顾言 · 商业化", text: "清爽太多了！预计首日转化能直接涨 15%！" } },
              { label: "B. 把次要入口折叠进“更多”抽屉，兼顾老用户习惯与清爽感", reply: "次要功能收进抽屉，主界面留出呼吸感。", reaction: { sender: "苏苏 · 产品经理", text: "既克制又周到，满分方案！" } }
            ],
            truth: "好产品往往不是靠不断“做加法”，而是靠克制与同理心，帮用户减去不必要的焦虑。"
          }
        },
        {
          id: "pm_3", slotIdx: 2, badgeText: "上线冲刺！", name: "小禾",
          bio: "3年用户与体验研究员 · 验收官",
          rant: "发版前总要核对十几项清单，生怕漏掉一个边界异常。",
          joy: "盖下“准予上线”红章，看到社区第一条用户好评的时候！",
          assetKey: "chanp3", roleAction: "coffee", fxLabel: "☕ ~",
          pos: { left: "73%", top: "64%" },
          wecom: {
            group: "企微群 · 18:00 版本发布验收群 (19)",
            messages: [
              { sender: "小禾 · 体验研究", text: "新版本就差最后 3 项发布核查与盖章啦，确认无误咱们就冲刺上线！" }
            ],
            theaterType: "pm_stamp",
            choices: [
              { label: "A. 盖章发布！同时在群里真诚感谢每一位开发、设计与测试伙伴", reply: "已盖章准予上线！大家辛苦一天，今晚好好吃顿大餐！", reaction: { sender: "前端 · 阿泽", text: "耶！准点下班，明天见！" } },
              { label: "B. 盖章发布，并沉淀一篇《减法如何涨留存》的复盘手账", reply: "已盖章！顺手把这次数据复盘归档，成为团队的经验资产。", reaction: { sender: "苏苏 · 产品经理", text: "神级留档，以后再也不怕乱加弹窗了！" } }
            ],
            truth: "当你亲手改善了成千上万人的 10 秒钟体验，这份工作就拥有了闪闪发光的意义。"
          }
        }
      ]
  }},
"fullstack": {assets: {"creative_island": "/creative-studio-island.png", "shej1": "/shej1.svg", "shej2": "/shej2.svg", "shej3": "/shej3.svg"}, island: {
      id: "creative",
      name: "AI创意体验设计师岛",
      assetKey: "creative_island",
      npcs: [
        {
          id: "cr_1", slotIdx: 0, badgeText: "快迟到了！", name: "林溪",
          bio: "4年独立游戏与 UI 视觉设计",
          rant: "总有人觉得按钮不够醒目就该改成刺眼的荧光霓虹红。",
          joy: "调出和谐的暖陶橙强调色，甲方看了一眼对比图直接秒过！",
          assetKey: "shej1", roleAction: "typing", fxLabel: "⌨️ Hex",
          pos: { left: "66%", top: "45%" },
          wecom: {
            group: "企微群 · 首页视觉定稿评审 (7)",
            messages: [
              { sender: "市场 · Kevin", text: "@林溪 初稿很治愈，但老板觉得按钮不够醒目，问能不能改成刺眼荧光红？" },
              { sender: "前端 · 阿泽", text: "加荧光红会和莫兰迪阳光海景打架呀，咱们得挑一个既醒目又和谐的强调色！" }
            ],
            theaterType: "design_color",
            choices: [
              { label: "A. 用暖陶橙 #E08E45 做主按钮强调色，守住治愈莫兰迪色板", reply: "换成暖陶橙 #E08E45！既一眼聚焦视觉，又完美融入阳光海岛氛围。", reaction: { sender: "市场 · Kevin", text: "看了一眼对比图，比荧光红高级太多了！老板直接通过！" } },
              { label: "B. 附上并排对比图，用真实视觉效果帮老板感受差异", reply: "发了 10 秒并排对比图，一眼就能看出莫兰迪暖陶橙的呼吸感。", reaction: { sender: "前端 · 阿泽", text: "用图说话比争论半小时管用多了！" } }
            ],
            truth: "设计师的真功夫在于把对方模糊的“不够抓眼球”，翻译成不破坏整体美感的专业视觉方案。"
          }
        },
        {
          id: "cr_2", slotIdx: 1, badgeText: "午休结束！", name: "阿泽",
          bio: "5年交互与创意前端架构师",
          rant: "浏览器默认缩放老把精心画的像素图糊成一团马赛克。",
          joy: "调通 1px 锐利渲染和 60fps 丝滑交互，屏幕瞬间像掌机一样精致！",
          assetKey: "shej2", roleAction: "thinking", fxLabel: "💡 1px",
          pos: { left: "44%", top: "56%" },
          wecom: {
            group: "企微群 · 像素动效联调小队 (5)",
            messages: [
              { sender: "林溪 · 视觉设计", text: "@阿泽 真机预览发现，像素小人放大后边缘发糊，像糊了一层油！" },
              { sender: "阿泽 · 交互前端", text: "这是浏览器平滑插值导致的，咱们切换一下像素网格对齐模式！" }
            ],
            theaterType: "design_pixel",
            choices: [
              { label: "A. 全局开启 pixelated 锐利渲染 + 1px 深炭灰描边质检", reply: "已锁定 crisp-edges 像素网格，边缘棱角分明！", reaction: { sender: "林溪 · 视觉设计", text: "瞬间有《星露谷》掌机那味儿了！太舒服了！" } },
              { label: "B. 同步开启 GPU 硬件加速，确保手机端丝毫不掉帧", reply: "已开启硬件加速，老手机也能稳跑 60 帧。", reaction: { sender: "林溪 · 视觉设计", text: "专业又省心，合作愉快！" } }
            ],
            truth: "好体验藏在 1 像素的锐利和 80 毫秒的按压反馈里，这是“能用”和“爱不释手”的分水岭。"
          }
        },
        {
          id: "cr_3", slotIdx: 2, badgeText: "定稿冲刺！", name: "陈屿",
          bio: "6年独立项目策展与体验主理人",
          rant: "每条用户反馈都像宝藏，但也藏着会把产品带偏的伪需求。",
          joy: "傍晚喝着咖啡读到陌生人的暖心留言，觉得所有打磨都值了。",
          assetKey: "shej3", roleAction: "coffee", fxLabel: "☕ ~",
          pos: { left: "73%", top: "64%" },
          wecom: {
            group: "企微群 · 客户与社区反馈分流 (11)",
            messages: [
              { sender: "陈屿 · 策展人", text: "定稿前收到两条反馈，帮忙分流一下哪条是“有效痛点”，哪条是“伪需求”！" }
            ],
            theaterType: "design_feedback",
            choices: [
              { label: "A. 采纳手机端字号优化，礼貌婉拒破坏定位的赛博改版", reply: "已把手机端字号纳入优化，同时礼貌说明我们的治愈手账定位。", reaction: { sender: "林溪 · 视觉设计", text: "有原则又有温度，这才是成熟创作者的定力！" } },
              { label: "B. 顺手给今天留下暖心鼓励的高三同学写一封回信", reply: "认真回复了他的留言，还把他的建议记进了航海手记！", reaction: { sender: "陈屿 · 策展人", text: "保持和真实用户的连接，作品就能一直生长。" } }
            ],
            truth: "创意工作的终极回报，是在某个安静的傍晚，得知自己的作品真的照亮了陌生人的心情。"
          }
        }
      ]
  }}
};
