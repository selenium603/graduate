"use client";
import { useState } from "react";
import Link from "next/link";
import { useVoyage } from "./Voyage";
import { EvidenceLinks } from "./shared";

export default function Report({ sea, occ }) {
  const { checks, setChecks, quests } = useVoyage();
  const [copied, setCopied] = useState(""),
    [manual, setManual] = useState("");
  const r = occ.report,
    completed = checks[occ.id] || [];
  const compact = occ.id === "llm-algo";
  function toggle(i) {
    setChecks((prev) => {
      const list = prev[occ.id] || [];
      return {
        ...prev,
        [occ.id]: list.includes(i) ? list.filter((n) => n !== i) : [...list, i],
      };
    });
  }
  async function copy() {
    const summary = [
      "【知海航图 · 一页纸探索报告】",
      "海域：" + sea.name + " | 职业：" + occ.name + "（" + r.code + "）",
      "5年趋势：" + r.outlookShort,
      "推荐专业：" + r.majors.join(" / "),
      "核心课程：" + r.courses.map((c) => c.name).join("、"),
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
  return (
    <main className={"min-h-screen bg-[#8FAAC2] px-4 " + (compact ? "py-4" : "py-8")}>
      <article className="max-w-3xl mx-auto px-panel overflow-hidden animate-pop">
        <header className={"bg-[#34523A] text-[#F7F3E8] flex flex-wrap justify-between items-start gap-4 " + (compact ? "px-5 py-4" : "p-6")}>
          <div className="flex-1 min-w-[220px] space-y-2">
            <span className="px-badge bg-[#C8E06C]">{r.code}</span>　
            <small>🌊 {sea.name} · 一页纸探索报告</small>
            <h1 className="text-2xl sm:text-3xl font-black">{occ.name}</h1>
            <p>📈 5 年趋势浓缩：{r.outlookShort}</p>
          </div>
          <div className="border-2 border-[#C8E06C] p-2 text-xs">
            登岛纪念印记
            <br />
            {quests[occ.id]?.length
              ? quests[occ.id].map((i) => (
                  <span key={i} title={occ.quests[i].memento.name}>
                    {occ.quests[i].memento.icon}
                  </span>
                ))
              : "快速直达"}
          </div>
        </header>
        <div className={compact ? "px-5 py-4 space-y-4" : "p-6 space-y-6"}>
          {r.profile && <section><h2 className="font-black">职业画像</h2><p>{r.profile}</p></section>}
          <section className="space-y-3">
            <h2 className="font-black">🎓 推荐大学专业 & 核心必修课</h2>
            <div className="flex flex-wrap gap-2">
              {r.majors.map((m) => (
                <span className="px-badge bg-[#C8E06C]/45" key={m}>
                  {m}
                </span>
              ))}
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {r.courses.map((c) => (
                <div
                  className="bg-white border-2 border-[#2C3E32] p-3"
                  key={c.name}
                >
                  <strong>{c.name}</strong>
                  <p className="text-xs">{c.why}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="space-y-2">
            <div className="flex justify-between">
              <h2 className="font-black">✅ 下一步行动清单</h2>
              <span className="px-badge">
                {completed.length}/{r.actions.length} 已完成
              </span>
            </div>
            {r.actions.map((a, i) => (
              <label
                key={a}
                  className={"flex items-start gap-3 bg-white border-2 border-[#2C3E32] cursor-pointer " + (compact ? "px-3 py-2" : "p-3")}
              >
                <input
                  type="checkbox"
                  checked={completed.includes(i)}
                  onChange={() => toggle(i)}
                />
                <span className={completed.includes(i) ? "line-through" : ""}>
                  {a}
                </span>
              </label>
            ))}
          </section>
          <section className={"bg-[#ECE5D3] border-2 border-dashed border-[#4E744B] text-center " + (compact ? "p-3" : "p-4")}>
            <h2>✦ 温暖人文寄语</h2>
            <strong>“{r.wish}”</strong>
          </section>
          {r.sources?.length > 0 && (
            <details><summary className="px-btn cursor-pointer">查看课程、招聘与前景来源</summary><EvidenceLinks sources={r.sources} /></details>
          )}
          {r.routes?.length > 0 && <details className="space-y-3">
            <summary className="px-btn cursor-pointer">
              📌 查看通往这座岛的 3 条真实航线与咖啡店便利贴墙
            </summary>
            <h3 className="font-bold">🧭 通往这座岛的 3 条真实航线</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              {r.routes.map((rt) => (
                <div key={rt.title} className="bg-white border-2 p-3">
                  <strong>{rt.title}</strong>
                  <p className="text-sm">{rt.desc}</p>
                  <small>{rt.src}</small>
                </div>
              ))}
            </div>
            <h3 className="font-bold">📝 咖啡店便利贴墙</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              {r.notes.map((n) => (
                <p key={n} className="bg-[#FEF3E2] border-2 p-3 text-sm">
                  {n}
                </p>
              ))}
            </div>
          </details>}
          <footer className="flex justify-between flex-wrap gap-2">
            <Link className="px-btn" href={"/sea/" + sea.id}>
              ← 返回海域继续探索
            </Link>
            <button className="px-btn px-btn-brass" onClick={copy}>
              📋 保存 / 复制报告摘要
            </button>
          </footer>
          <span role="status">{copied}</span>
          {manual && (
            <textarea
              className="w-full p-2"
              aria-label="报告摘要"
              readOnly
              value={manual}
              onFocus={(e) => e.target.select()}
            />
          )}
        </div>
      </article>
    </main>
  );
}
