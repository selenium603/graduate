import { useState } from "react";

export function useReportSummary(sea, occ, major, foundation, featuredCourses) {
  const r = occ.report;
  const [copied, setCopied] = useState(""),
    [manual, setManual] = useState("");

  async function copy() {
    const summary = [
      "【知海航图 · 一页纸探索报告】",
      "海域：" + sea.name + " | 职业：" + occ.name + "（" + r.code + "）",
      "5年趋势：" + r.outlookShort,
      "推荐专业：" + r.majors.join(" / "),
      "方向基础课：" + foundation.map(([name]) => name).join("、"),
      ...(major ? [major + "特色课：" + featuredCourses.join("、")] : []),
      "岗位相关课程：" + r.courses.map((c) => c.name).join("、"),
      "寄语：" + r.wish,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopied("报告摘要已复制");
    } catch {
      setManual(summary);
      setCopied("可选中下方摘要复制");
    }
  }

  return { copy, copied, manual };
}
