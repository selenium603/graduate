const waters = {
  cs: "AI WATERS",
  semi: "HARD TECH WATERS",
  energy: "ENERGY WATERS",
};

const islands = {
  "ai-product-manager": {
    number: "02",
    englishName: "AI PRODUCT MANAGER",
    intro: "把好奇，变成有用的产品。",
    stamp: "保持好奇",
    tags: ["发现需求", "让想法落地"],
  },
  fullstack: {
    number: "03",
    englishName: "AI CREATIVE EXPERIENCE DESIGNER",
    intro: "把创意做成看得懂、用得上的体验。",
    stamp: "保持想象",
    tags: ["原型设计", "体验验证"],
  },
  "digital-ic": {
    number: "04",
    englishName: "DIGITAL IC DESIGN ENGINEER",
    intro: "把功能写成电路，让芯片按设计运行。",
    stamp: "保持严谨",
    tags: ["逻辑设计", "时序调试"],
  },
  "ic-verify": {
    number: "05",
    englishName: "IC VERIFICATION ENGINEER",
    intro: "写用例、读波形，在流片前找出问题。",
    stamp: "保持敏锐",
    tags: ["用例覆盖", "波形排查"],
  },
  pie: {
    number: "06",
    englishName: "PROCESS INTEGRATION ENGINEER",
    intro: "追查晶圆缺陷，把工艺调整变成稳定良率。",
    stamp: "保持周全",
    tags: ["缺陷追踪", "良率改善"],
  },
  "battery-cell-process": {
    number: "07",
    englishName: "BATTERY CELL PROCESS ENGINEER",
    intro: "找出电芯产线的缺陷，让工艺稳定量产。",
    stamp: "保持耐心",
    tags: ["工序排查", "量产验证"],
  },
  "bms-algorithm": {
    number: "08",
    englishName: "BMS ALGORITHM ENGINEER",
    intro: "估算电池的剩余电量与健康状态，再验证误差。",
    stamp: "保持客观",
    tags: ["状态估算", "工况验证"],
  },
  "power-electronics": {
    number: "09",
    englishName: "POWER ELECTRONICS ENGINEER",
    intro: "设计和测试变流器，把电稳定地送出去。",
    stamp: "保持审慎",
    tags: ["变流设计", "台架验证"],
  },
};

export function getCareerReportDesign(industry, career) {
  const island = islands[career];
  const water = waters[industry];
  if (!island || !water) return undefined;

  return {
    ...island,
    art: "/career-report-art/" + career + ".webp",
    islandLabel: island.number + " / " + water,
  };
}
