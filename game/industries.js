export const INDUSTRIES = [
  { id: "cs", name: "人工智能产业", scope: "算法与软件", status: "open", angle: -36,
    keywords: ["人工智能", "AI", "大模型", "算法", "机器学习", "自然语言处理", "软件", "软件开发", "编程", "计算机"] },
  { id: "semi", name: "硬科技产业", scope: "半导体与集成电路", status: "open", angle: 34,
    keywords: ["硬科技", "半导体", "芯片", "集成电路", "集电", "IC", "IC设计", "IC验证", "微电子", "晶圆", "工艺整合", "FPGA"] },
  { id: "air", name: "低空经济", scope: "飞行器与低空运营", status: "coming_soon", angle: 55,
    keywords: ["低空经济", "低空", "无人机", "eVTOL", "通用航空"] },
  { id: "silver", name: "银发经济", scope: "医疗与康复", status: "open", angle: -58,
    keywords: ["银发经济", "银发", "老年医疗", "老年照护", "医疗", "临床", "医生", "护理", "护士", "康复", "康复治疗", "医养"] },
  { id: "energy", name: "新能源产业", scope: "新能源与储能", status: "coming_soon", angle: 75,
    keywords: ["新能源", "新能源产业", "光伏", "风电", "储能", "动力电池", "新能源汽车"] },
];

export const industryStatusLabels = { open: "开放", coming_soon: "暂未开放" };

export function isOpenIndustry(id) {
  return INDUSTRIES.some((industry) => industry.id === id && industry.status === "open");
}
