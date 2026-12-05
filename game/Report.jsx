"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useVoyage } from "./Voyage";
import { bestWorkdayProgressKey, getBestWorkdayCount, normalizeWorkdayCount, workdayMementos, workdayProgressKey } from "./island-progress.mjs";
import { Dialog, EvidenceLinks } from "./shared";
import { courseDescriptions, foundationCourses, specialtyCourses } from "./report-curriculum";

function SketchCard({ quest }) {
  const [flipped, setFlipped] = useState(false);
  const { period = quest.period, scene, practice, source = quest.source } = quest.sketch;
  return (
    <div className="min-w-0">
      <div className="sketch-card perspective-1000">
        <div className={"flip-inner grid h-full" + (flipped ? " is-flipped" : "")}>
          <button type="button" onClick={() => setFlipped(true)} inert={flipped} className="flip-face island-face text-left [grid-area:1/1]">
            <strong>{period}</strong><span>{scene}</span>
            <small>查看从业者做法 ↻</small>
          </button>
          <div className="relative flip-face island-face island-back [grid-area:1/1] [transform:rotateY(180deg)]" inert={!flipped}>
            <strong>{period} · 从业者做法</strong><span>{practice}</span>
            {source && <div className="mt-auto">
              <a className="relative z-10" href={source.url} target="_blank" rel="noopener noreferrer" title={source.title}>阅读知乎原文 ↗</a>
              <small className="block mt-2">{[source.author, source.date].filter(Boolean).join(" · ")}</small>
            </div>}
            <button type="button" className={"text-left text-xs after:absolute after:inset-0" + (source ? "" : " mt-auto")} onClick={() => setFlipped(false)}>返回工作情境 ↻</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Report({ sea, occ, close, sceneCompletedCount, returnHref = "/sea/" + sea.id, returnLabel = "← 返回海域继续探索" }) {
  const router = useRouter();
  const { checks, setChecks } = useVoyage();
  const [savedCompletedCount, setSavedCompletedCount] = useState(0);
  const progressKey = workdayProgressKey(occ.id);
  const bestProgressKey = bestWorkdayProgressKey(occ.id);
  useEffect(() => {
    function readProgress(event) {
      if (event?.key && event.key !== progressKey && event.key !== bestProgressKey) return;
      try {
        setSavedCompletedCount(getBestWorkdayCount(window.localStorage, occ.id));
      } catch {
        setSavedCompletedCount(0);
      }
    }
    readProgress();
    window.addEventListener("storage", readProgress);
    return () => window.removeEventListener("storage", readProgress);
  }, [bestProgressKey, occ.id, progressKey]);
  const mementos = workdayMementos(occ.quests, Math.max(normalizeWorkdayCount(sceneCompletedCount), savedCompletedCount));
  const [copied, setCopied] = useState(""),
    [manual, setManual] = useState("");
  const r = occ.report,
    completed = checks[occ.id] || [];
  const [major, setMajor] = useState(null);
  const majors = [...new Set(r.majors.flatMap((name) => name.split(" / ")))];
  const foundation = foundationCourses[sea.id];
  const featuredCourses = major ? specialtyCourses[major].slice(0, 2) : [];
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
  return (
    <Dialog title="一页纸探索报告" close={close ?? (() => router.push(returnHref))} className="island-report">
      <article className="overflow-hidden">
        <header className="report-cover">
          <h1>{occ.name}</h1>
          <div className="report-portrait">
            <img src="/AI研发岛初稿/看山-挥手.png" alt="挥手的看山" />
          </div>
          <div className="report-intro">
            {occ.funTitle && <div className="mb-4"><span className="px-badge bg-[#e0e8bf]">{occ.funTitle}</span></div>}
            <h2>职业简介</h2>
            {Array.isArray(r.profile) ? (
              <ul className="report-overview-points">
                {r.profile.map((point) => <li key={point}>{point}</li>)}
              </ul>
            ) : <p>{r.profile || occ.shortIntro}</p>}
            <h2>未来五年前景</h2>
            <p>{r.outlookShort}</p>
            <div className="text-xs" aria-label="登岛纪念印记">
              登岛纪念印记
              {" · "}
              {mementos.length
                ? mementos.map(({ name, icon }, i) => (
                    <span key={i} role="img" aria-label={name} title={name} className="mr-1">{icon}</span>
                  ))
                : "完成岛上任务后获得"}
            </div>
          </div>
        </header>
        <div className="p-6 space-y-6">
          <section className="report-curriculum">
            <h2>{sea.name} · 方向基础课</h2>
            <div id="report-course-grid" className="report-course-grid" aria-live="polite">
              {foundation.map(([name, why]) => <div key={name}><strong>{name}</strong><p>{why}</p></div>)}
              {featuredCourses.map((name) => (
                <div key={name} className="report-specialty">
                  <strong>{name}</strong>
                  <p>{courseDescriptions[name]}</p>
                </div>
              ))}
            </div>
            <h3>推荐大学专业</h3>
            <div className="mt-3 flex flex-wrap gap-3">
              {majors.map((name) => (
                <button type="button" className="px-btn" key={name}
                  aria-pressed={major === name} aria-controls="report-course-grid"
                  onClick={() => setMajor(major === name ? null : name)}>{name}</button>
              ))}
            </div>
            <details className="course-applications"><summary>查看课程在「{occ.name}」岗位上的应用</summary>
              <dl>{r.courses.map((c) => (
                <div key={c.name}><dt>{c.name}</dt><dd>{c.why}</dd></div>
              ))}</dl>
            </details>
            {r.sources?.length > 0 && (
              <details><summary className="px-btn cursor-pointer">查看课程、招聘与前景来源</summary><EvidenceLinks sources={r.sources} /></details>
            )}
          </section>
          <section className="report-curriculum" aria-labelledby="career-sketch">
            <h2 id="career-sketch">职业速写</h2>
            <p>{r.sketchIntro ?? occ.shortIntro}</p>
            <div className="sketch-grid">
              {occ.quests.map((quest) => <SketchCard key={quest.period} quest={quest} />)}
            </div>
          </section>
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
          {r.people?.length > 0 && (
            <section className="report-curriculum" aria-labelledby="career-paths">
              <h2 id="career-paths">不同的路线</h2>
              {r.people.map((person) => (
                <article key={person.name} className="career-path">
                  <div>
                    <span className="path-avatar" aria-hidden="true">{person.initials}</span>
                    <h3>{person.name}</h3><small>{person.role}</small>
                    {person.profileUrl && (
                      <div className="mt-3">
                        <a href={person.profileUrl} target="_blank" rel="noopener noreferrer">查看知乎主页 ↗</a>
                      </div>
                    )}
                  </div>
                  <div>
                    <h3>{person.title}</h3>
                    <ol className="path-stages">
                      <li><b>起点</b>{person.background}</li>
                      <li><b>转折</b>{person.turning}</li>
                      <li><b>公开工作</b>{person.work}</li>
                    </ol>
                    <p><strong>经验提炼　</strong>{person.lesson}</p>
                    <div className="flex flex-wrap gap-4 text-sm">
                      {person.links.map(([label, url]) => (
                        <a key={url} className="underline text-blue-800" href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-black">✅ 下一步行动清单</h2>
              <span className="px-badge">
                {completed.length}/{r.actions.length} 已完成
              </span>
            </div>
            {r.actions.map((a, i) => (
              <label
                key={a}
                className="grid grid-cols-[1rem_minmax(0,1fr)] items-start gap-3 bg-white p-3 border-2 border-[#2C3E32] cursor-pointer leading-6"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 mt-1"
                  checked={completed.includes(i)}
                  onChange={() => toggle(i)}
                />
                <span className={completed.includes(i) ? "line-through" : ""}>
                  {a}
                </span>
              </label>
            ))}
          </section>
          <section className="report-wish">
            <p>{r.wish}</p>
          </section>
          <footer className="flex justify-between flex-wrap gap-2">
            <Link className="px-btn" href={returnHref}>
              {returnLabel}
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
    </Dialog>
  );
}
