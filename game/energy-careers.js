import cell from "./generated/cell-process-engineer.json";
import bms from "./generated/bms-algorithm-engineer.json";
import power from "./generated/power-electronics-engineer.json";

export const energyCareers = [
  [cell, "把电池极片上的材料涂得均匀，让同一批电芯表现接近。", "自动化"],
  [bms, "让车上的电量表根据测量数据估计还剩多少电。", "计算机科学与技术"],
  [power, "让充电设备把电能稳定地转换，同时控制发热和干扰。", "电子信息工程"],
].map(([career, shortIntro, major]) => {
  const quests = career.npcs.map(({ workTheater: task }, i) => ({
    period: ["上午", "中午", "傍晚"][i],
    scenario: task.messages[0].text,
    sketch: { scene: task.messages[0].text, practice: task.choices[0].label + "：" + task.choices[0].reaction.text },
  }));
  return {
    id: career.careerId, name: career.careerName, shortIntro, quests,
    trend5y: shortIntro, obs: quests[0].scenario, conclusion: quests[2].sketch.practice,
    report: {
      code: career.careerId, majors: [major], outlookShort: shortIntro,
      courses: [{ name: "数据分析", why: quests[1].sketch.practice }],
      actions: ["找出今天改变了判断的一条记录", "写下还需要补做的一组对照"],
      wish: "下次遇到和预期不同的数据，试着问一句：再看哪份记录能帮我判断？",
    },
  };
});
