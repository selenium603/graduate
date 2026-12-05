"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useVoyage } from "./Voyage";
import { bestWorkdayProgressKey, getBestWorkdayCount, normalizeWorkdayCount, workdayMementos, workdayProgressKey } from "./island-progress.mjs";
import { Dialog, EvidenceLinks } from "./shared";
import LlmReportPostcard, { usePostcardPreview } from "./LlmReportPostcard";
import { careerReportPath } from "./career-ids.mjs";
import { getCareerReportDesign } from "./career-report-design";
import styles from "./LlmExplorationReport.module.css";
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
  const design = getCareerReportDesign(sea.id, occ.id);
  const reportPath = design ? careerReportPath(sea.id, occ.id) : undefined;
  const { previewOpen, openPreview, closePreview } = usePostcardPreview(reportPath);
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
    <>
      <Dialog title="一页纸探索报告" close={close ?? (() => router.push(returnHref))} className={"island-report " + styles.reportDialog}>
        <article className={styles.page}>
          <div className={styles.shell}>
            <p className={styles.eyebrow + " " + styles.reportKicker}>CAREER FIELD NOTES / 职业海图标本</p>
            <section className={styles.hero + " " + styles.illustratedHero} aria-labelledby="career-report-title">
              <div className={styles.heroCopy}>
                {occ.funTitle && <span className="px-badge">{sea.name} · {occ.funTitle}</span>}
                <div className={styles.heroTitle}>
                  <img src="/AI研发岛初稿/看山-挥手.png" alt="挥手的看山" />
                  <div>
                    <h1 id="career-report-title">{occ.name}</h1>
                    {design && <span>{design.englishName}</span>}
                  </div>
                </div>
                <div className={styles.reportProfile}>
                  <h2>职业简介</h2>
                  {Array.isArray(r.profile) ? (
                    <ul className={styles.heroProfile}>
                      {r.profile.map(point => <li key={point}>{point}</li>)}
                    </ul>
                  ) : <p>{r.profile || occ.shortIntro}</p>}
                </div>
              </div>
              {design && <figure className={styles.heroArt}>
                <img src={design.art} alt={occ.name + "的像素风工作场景"} width={480} height={270} />
                <figcaption>{design.islandLabel} · {occ.name}岛</figcaption>
              </figure>}
            </section>

            <div className={styles.columns}>
              <div className={styles.center}>
                <section className={styles.panel} aria-labelledby="career-sketch">
                  <p className={styles.eyebrow}>WHAT YOU DO</p>
                  <h2 id="career-sketch">职业速写</h2>
                  <p>{r.sketchIntro ?? occ.shortIntro}</p>
                  <div className="sketch-grid">
                    {occ.quests.map(quest => <SketchCard key={quest.period} quest={quest} />)}
                  </div>
                </section>
                <section className={styles.panel}>
                  <p className={styles.eyebrow}>THE HORIZON</p>
                  <h2>未来五年前景</h2>
                  <p>{r.outlookShort}</p>
                </section>
                <section className={styles.panel}>
                  <p className={styles.eyebrow}>COURSE MAP</p>
                  <h2>{sea.name} · 方向基础课</h2>
                  <div id="report-course-grid" className={styles.courseGrid} aria-live="polite">
                    {foundation.map(([name, why]) => <div key={name}><strong>{name}</strong><p>{why}</p></div>)}
                    {featuredCourses.map(name => (
                      <div key={name} className="report-specialty">
                        <strong>{name}</strong>
                        <p>{courseDescriptions[name]}</p>
                      </div>
                    ))}
                  </div>
                  <h3>推荐大学专业</h3>
                  <div className={styles.majors}>
                    {majors.map(name => (
                      <button type="button" className="px-btn" key={name}
                        aria-pressed={major === name} aria-controls="report-course-grid"
                        onClick={() => setMajor(major === name ? null : name)}>{name}</button>
                    ))}
                  </div>
                  <details className={styles.details}><summary>查看课程在「{occ.name}」岗位上的应用</summary>
                    <dl className={styles.courseGrid}>{r.courses.map(c => (
                      <div key={c.name}><dt>{c.name}</dt><dd>{c.why}</dd></div>
                    ))}</dl>
                  </details>
                  {r.sources?.length > 0 && (
                    <details className={styles.details}><summary>查看课程、招聘与前景来源</summary><EvidenceLinks sources={r.sources} /></details>
                  )}
                </section>
              </div>

              <aside className={styles.side + " " + styles.leftRail}>
                <section className={styles.panel} aria-label="登岛纪念印记">
                  <p className={styles.eyebrow}>ISLAND MEMORIES</p>
                  <h2>登岛纪念印记</h2>
                  {mementos.length ? (
                    <ul className={styles.stamps}>{mementos.map(({ name, icon }, i) => (
                      <li key={i} className={styles.unlocked}><span role="img" aria-label={name} title={name}>{icon}</span><span>{name}</span></li>
                    ))}</ul>
                  ) : <p>完成岛上任务后获得</p>}
                </section>
                <figure className={styles.wish} aria-label="探索寄语">
                  <span className={styles.wishMark} aria-hidden="true">“</span>
                  <blockquote className={styles.wishText}>{r.wish}</blockquote>
                </figure>
              </aside>

              <aside className={styles.side + " " + styles.rightRail}>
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
                  <section className={styles.panel} aria-labelledby="career-paths">
                    <p className={styles.eyebrow}>OTHER VOYAGES</p>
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
                <section className={styles.panel + " " + styles.actionSheet}>
                  <p className={styles.eyebrow}>NEXT STEPS</p>
                  <h2>下一步行动清单</h2>
                  <p role="status">{completed.length}/{r.actions.length} 已完成</p>
                  <ul className={styles.checks}>
                    {r.actions.map((action, i) => <li key={action}>
                      <label>
                        <input type="checkbox" checked={completed.includes(i)} onChange={() => toggle(i)} />
                        <span>{action}</span>
                      </label>
                    </li>)}
                  </ul>
                </section>
              </aside>
            </div>
            <footer className={styles.reportFooter}>
              <Link className="px-btn" href={returnHref}>{returnLabel}</Link>
              <button className="px-btn px-btn-brass" onClick={copy}>📋 保存 / 复制报告摘要</button>
              {design && <button className={styles.reportButton + " px-btn"} type="button"
                aria-haspopup="dialog" onClick={openPreview}>生成一页纸报告</button>}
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
      {previewOpen && <LlmReportPostcard name={occ.name} design={design} majors={majors}
        wish={r.wish} reportPath={reportPath} onDismiss={closePreview} />}
    </>
  );
}
