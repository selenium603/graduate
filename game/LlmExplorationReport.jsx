"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { bestWorkdayProgressKey, getBestWorkdayCount, workdayMementos, workdayProgressKey } from "./island-progress.mjs";
import { courseDescriptions, foundationCourses, specialtyCourses } from "./report-curriculum";
import styles from "./LlmExplorationReport.module.css";
import { useReportSummary } from "./report-summary";
import LlmReportPostcard from "./LlmReportPostcard";
import "./LlmExplorationLetters.css";

function Section({ id, eyebrow, title, children, className = "" }) {
  return (
    <section id={id} aria-labelledby={id + "-title"} className={styles.panel + " " + className}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 id={id + "-title"}>{title}</h2>
      {children}
    </section>
  );
}

function SourceList({ sources, buttonLinks = false }) {
  if (!sources.length) return null;
  return (
    <ul className={styles.sources + (buttonLinks ? " llm-report-source-links" : "")}>
      {sources.map(({ title, url, author, date }) => (
        <li key={url + title}>
          <a href={url} target="_blank" rel="noopener noreferrer">{title} ↗</a>
          {(author || date) && <small>{[author, date].filter(Boolean).join(" · ")}</small>}
        </li>
      ))}
    </ul>
  );
}


const islandLetters = [
  { id: "evaluation", title: "关于错例", label: "EVAL NOTES", text: "总分涨了，先别急着庆祝。去翻翻错例：哪一类题变好了，哪一类反而退步了？下一轮实验，往往就藏在那几条答错的样本里。" },
  { id: "training", title: "关于对照", label: "TRAINING LOG", text: "一轮只改一个变量。把数据版本、训练配置和随机种子记下来。下次跑出好结果，你得知道它为什么好，而不只是记得它好过。" },
  { id: "inference", title: "关于上线", label: "INFERENCE CHECK", text: "答对，还要答得及时。上线前，用真实的长短输入测一遍，看看用户要等多久、显存够不够，再决定要不要换推理方案。" },
];


function LetterWall({ notes, saved, onSave, onRemove, allowPageWish }) {
  const [view, setView] = useState(null);
  const [notice, setNotice] = useState(false);
  const focusTarget = useRef(null);
  const noticeTimer = useRef(null);
  useEffect(() => {
    if (focusTarget.current) {
      document.getElementById(focusTarget.current)?.focus();
      focusTarget.current = null;
    }
  }, [view]);
  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const letter = notes.find(item => item.id === view);
  function show(next, focusId) {
    focusTarget.current = focusId;
    setView(next);
  }
  function close() {
    show(null, letter ? "letter-" + letter.id : "favorites");
  }
  function keep() {
    onSave(letter.id);
    setNotice(true);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(false), 1800);
  }

  return (
    <section id="letters" className="card wall-card" aria-label="岛上便签墙">
      <div className="wall-heading">
        <span>LETTERS FROM THE ISLAND</span>
        <button className="link" id="favorites" type="button" onClick={() => show(saved.length ? "favorites" : notes[0].id, "closeLetter")}>已收藏 <b id="savedNoteCount">{saved.length}</b></button>
      </div>
      <div className={"letter-wall" + (view === null ? "" : " reading")}>
        <img src="/report-cork.svg" alt="像素软木板" />
        {notes.map(({ id, title, label }, i) => (
          <button key={id} id={"letter-" + id} type="button" className={"letter letter-" + "abc"[i] + (saved.includes(id) ? " is-saved" : "")}
            data-letter={i} aria-label={"打开" + title + "的便签"} inert={view !== null} onClick={() => show(id, "closeLetter")}>
            <img src="/report-paper.svg" alt="" /><i /><span>{title}</span><small>{label}</small><em>点开读一读</em>
          </button>
        ))}
        <div className="letter-reading" id="letterReading" inert={view === null}>
          <div id="letterBody">
            {view !== null && <>
              <div className="letter-title">
                <span>{letter ? letter.title : "收藏的寄语"}</span>
                <button type="button" id="closeLetter" aria-label="返回便签墙" onClick={close}>×</button>
              </div>
              {letter ? <>
                <button type="button" className="letter-message" id="letterMessage" aria-label="读完了，返回便签墙" onClick={close}>{letter.text}</button>
                <button type="button" className="keep-letter" id="keepLetter" onClick={keep}>{saved.includes(letter.id) ? "已收藏" : "收藏这句话"}{allowPageWish && " · 设为寄语"}</button>
                <small className="back-note">再次点击纸面，返回便签墙</small>
              </> : saved.map(id => {
                const item = notes.find(candidate => candidate.id === id);
                return <div className="saved-letter" key={id}>
                  <button type="button" onClick={() => show(id, "closeLetter")}>{item.title}</button>
                  <button type="button" aria-label={"取消收藏" + item.title} onClick={() => {
                    onRemove(id);
                    if (saved.length === 1) show(notes[0].id, "closeLetter");
                    else document.getElementById("closeLetter")?.focus();
                  }}>取消收藏</button>
                </div>;
              })}
            </>}
          </div>
        </div>
      </div>
      <p className="hint wall-caption">拆开一张小纸条，收藏此刻的共鸣。</p>
      <div role="status" id="reportLetterToast" className={notice ? "show" : undefined}>{notice && (allowPageWish ? "已收藏，寄语已更新" : "已收藏")}</div>
    </section>
  );
}

function AbilityStars({ stars }) {
  return (
    <span className={styles.abilityStars} role="img" aria-label={"岗位重要度 " + stars + " 星，满分 5 星"}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} aria-hidden="true" className={styles.abilityStar}
          style={{ "--star-fill": Math.min(1, Math.max(0, stars - index)) * 100 + "%" }}>☆</span>
      ))}
    </span>
  );
}

const llmDetails = {
  overview: "大模型算法工程师负责设计、训练和微调模型，通过评测找出模型的不足，并优化推理速度和资源占用，让模型能在实际应用中稳定运行。",
  englishName: "LARGE LANGUAGE MODEL ENGINEER",
  art: "/career-report-art/llm-algo.webp",
  artAlt: "大模型算法工程师在海边研究站对比两组评测结果",
  islandLabel: "01 / AI WATERS",
  dutiesHint: "从训练和评测到后训练与部署，看看这个岗位实际要做哪些事。",
  abilityBasis: "依据公开岗位说明，将训练原理、工程实现和评测排在前面，数据与推理则按通用算法岗位的重要程度评定星级。专项岗位侧重点可能不同。",
  notes: islandLetters,
};

export default function LlmExplorationReport({ sea, occ, details = llmDetails, actionProgress, preserveExistingContent = false }) {
  const report = occ.report;
  const { notes, postcardDesign } = details;
  const base = details.foundation ?? foundationCourses[sea.id] ?? [];
  const seaHref = "/sea/" + sea.id;
  const journey = seaHref + "/" + occ.id;
  const returnToSea = preserveExistingContent && sea.id === "energy";
  const majors = preserveExistingContent
    ? [...new Set(report.majors.flatMap(name => name.split(" / ")))]
    : report.majors;
  const progressKey = workdayProgressKey(occ.id);
  const bestProgressKey = bestWorkdayProgressKey(occ.id);
  const actionKey = "zhihai-bay-report-actions:" + occ.id;
  const usesStoredActions = !actionProgress;
  const lettersKey = "zhihai-bay-report-letters:" + occ.id;
  const [letters, setLetters] = useState({ saved: [], activeId: null });
  const wish = preserveExistingContent
    ? report.wish
    : notes.find(letter => letter.id === letters.activeId)?.text ?? report.wish;
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(lettersKey) || "{}");
      const saved = Array.isArray(stored?.saved) ? notes.map(letter => letter.id).filter(id => stored.saved.includes(id)) : [];
      setLetters({ saved, activeId: saved.includes(stored?.activeId) ? stored.activeId : null });
    } catch {}
  }, [lettersKey, notes]);

  function updateLetters(next) {
    setLetters(next);
    try { localStorage.setItem(lettersKey, JSON.stringify(next)); } catch {}
  }

  function saveLetter(id) {
    updateLetters({ saved: [...new Set([...letters.saved, id])], activeId: preserveExistingContent ? null : id });
  }

  function removeLetter(id) {
    updateLetters({ saved: letters.saved.filter(item => item !== id), activeId: letters.activeId === id ? null : letters.activeId });
  }

  const [count, setCount] = useState(null);
  const [storedActions, setStoredActions] = useState([]);
  const checked = actionProgress?.checked ?? storedActions;
  const [major, setMajor] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  useEffect(() => {
    function read(e) {
      if (e?.key && e.key !== progressKey && e.key !== bestProgressKey && e.key !== actionKey) return;
      try {
        setCount(getBestWorkdayCount(localStorage, occ.id));
        if (usesStoredActions) {
          const saved = JSON.parse(localStorage.getItem(actionKey) || "[]");
          setStoredActions(Array.isArray(saved) ? [...new Set(saved.filter(i => Number.isInteger(i) && i >= 0 && i < report.actions.length))] : []);
        }
      } catch {}
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, [actionKey, bestProgressKey, occ.id, progressKey, report.actions.length, usesStoredActions]);
  const mementos = workdayMementos(occ.quests, count);
  const allSpecialty = major ? specialtyCourses[major] ?? [] : [];
  const specialty = preserveExistingContent ? allSpecialty.slice(0, 2) : allSpecialty;
  const { copy, copied, manual } = useReportSummary(sea, occ, major, base, specialty);

  function toggleAction(i) {
    if (actionProgress) {
      actionProgress.toggle(i);
      return;
    }
    const next = checked.includes(i) ? checked.filter(n => n !== i) : [...checked, i];
    setStoredActions(next);
    try { localStorage.setItem(actionKey, JSON.stringify(next)); } catch {}
  }

  return (
    <main className={styles.page}>
      <header className={styles.bar}>
        <div className={styles.barInner}>
          <Link href="/" className={styles.brand}><span aria-hidden="true">✦</span> 知海航图</Link>
          <span className={styles.barPath}>{sea.name} / 探索报告</span>
          <Link href={returnToSea ? seaHref : journey} className="px-btn">{returnToSea ? "← 返回海域继续探索" : "← 返回岛上"}</Link>
        </div>
      </header>
      <div className={styles.shell}>
        <div className={styles.reportHeading}>
          <p className={styles.eyebrow}>CAREER FIELD NOTES / 职业海图标本</p>
        </div>

        <section className={styles.hero + (preserveExistingContent ? " " + styles.illustratedHero : "")} aria-labelledby="llm-report-title">
          <div className={styles.heroCopy}>
            <span className="px-badge">{sea.name} · {occ.funTitle}</span>
            <div className={styles.heroTitle}>
              <img src="/AI研发岛初稿/看山-挥手.png" alt="" />
              <div><h1 id="llm-report-title">{occ.name}</h1><span>{details.englishName}</span></div>
            </div>
            {preserveExistingContent ? (
              <div className={styles.reportProfile}>
                <h2>职业简介</h2>
                {Array.isArray(report.profile) ? (
                  <ul className={styles.heroProfile}>{report.profile.map(point => <li key={point}>{point}</li>)}</ul>
                ) : <p>{report.profile || occ.shortIntro}</p>}
              </div>
            ) : <p>{details.overview ?? occ.shortIntro}</p>}
          </div>
        <figure className={styles.heroArt}>
          <img src={details.art} alt={details.artAlt} width={480} height={270} />
          <figcaption>{details.islandLabel} · {occ.name}岛</figcaption>
        </figure>
        </section>
        <nav className={styles.jump} aria-label="报告目录">
          <a href="#work-duties">主要工作内容</a><a href="#study">专业与课程</a>
          <a href="#letters">岛上便签墙</a><a href="#routes">真实航线</a><a href="#actions">下一步行动</a>
        </nav>

        <div className={styles.columns}>
          <article className={styles.center} aria-labelledby="llm-report-title">
            <Section id="work-duties" eyebrow="02 / WHAT YOU DO" title="主要工作内容">
              <p className={styles.hint}>{details.dutiesHint}</p>
              <div className={styles.sketches}>
                {report.duties.map(({ title, summary, example, sources }) => (
                  <details key={title} className={styles.sketch}>
                    <summary><strong>{title}</strong><span>{summary}</span><i aria-hidden="true" /></summary>
                    <div className={styles.expanded}>
                      <h3>工作实例</h3><p>{example}</p>
                      <SourceList sources={sources} />
                    </div>
                  </details>
                ))}
              </div>
            </Section>
            <Section id="outlook" eyebrow="03 / THE HORIZON" title="未来五年前景">
              <p>{report.outlookShort}</p>
            </Section>
            <Section id="study" eyebrow="04 / COURSE MAP" title="推荐专业与大学课程">
              <div className={styles.majors} aria-label="推荐大学专业">
                {majors.map(name => (
                  <button className="px-btn" key={name} type="button" aria-pressed={major === name}
                    aria-controls="llm-course-panel" onClick={() => setMajor(major === name ? null : name)}>{name}</button>
                ))}
              </div>
              <div id="llm-course-panel" aria-live="polite">
                <h3>{sea.name} · 方向基础课</h3>
                <dl className={styles.courseGrid}>
                  {base.map(([name, why]) => <div key={name}><dt>{name}</dt><dd>{why}</dd></div>)}
                </dl>
                {major && <><h3>{major} · 专业特色课</h3><dl className={styles.courseGrid}>
                  {specialty.map(name => <div key={name}><dt>{name}</dt>{courseDescriptions[name] && <dd>{courseDescriptions[name]}</dd>}</div>)}
                </dl></>}
              </div>
              <details className={styles.details}>
                <summary>查看课程在岗位上的应用</summary>
                <dl className={styles.courseGrid}>{report.courses.map(({ name, why }) => <div key={name}><dt>{name}</dt><dd>{why}</dd></div>)}</dl>
                <SourceList sources={report.courseSources ?? []} />
              </details>
              {preserveExistingContent && report.sources?.length > 0 && (
                <details className={styles.details}>
                  <summary>查看课程、招聘与前景来源</summary>
                  <SourceList sources={report.sources} />
                </details>
              )}
            </Section>
          </article>

          <aside className={styles.side + " " + styles.leftRail}>
            <Section id="abilities" eyebrow="YOUR COMPASS" title="核心能力要求" className={styles.abilityCard}>
              <img className={styles.compass} src="/航海道具/罗盘.png" width={28} height={28} alt="" />
              <p className={styles.hint}>点开能力，看看它在工作中的样子。</p>
              <ul className={styles.abilityList}>
                {report.abilities.map(({ title, stars, description }) => (
                  <li key={title}><details>
                    <summary>
                      <strong>{title}</strong>
                      <AbilityStars stars={stars} />
                    </summary>
                    <p>{description}</p>
                  </details></li>
                ))}
              </ul>
              <p className={styles.abilityNote}>星级表示这些能力在该岗位中的相对重要度，供职业探索参考。</p>
              <details className={styles.details}>
                <summary>查看设定依据</summary>
                <p>{details.abilityBasis}</p>
                <SourceList sources={report.abilitySources} />
              </details>
            </Section>
            <Section id="mementos" eyebrow="ISLAND MEMORIES" title="登岛纪念印记">
              {preserveExistingContent && mementos.length === 0 ? <p>完成岛上任务后获得</p> : (
                <>
                  {!preserveExistingContent && <p className={styles.hint}>{mementos.length ? "记录你在岛上完成的工作任务。" : "完成岛上任务后获得，回到这里就能看到。"}</p>}
                  <ul className={styles.stamps}>
                    {(preserveExistingContent ? occ.quests.slice(0, mementos.length) : occ.quests).map((quest, i) => (
                      <li key={quest.period} className={i < mementos.length ? styles.unlocked : styles.locked}>
                        <span aria-hidden="true">{mementos[i]?.icon ?? "◇"}</span>
                        <span>{(mementos[i] ?? quest.memento).name}{!preserveExistingContent && <small>{i < mementos.length ? "已获得" : "未获得"}</small>}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Section>
            <figure id="wish" className={styles.wish} aria-label="探索寄语">
              <span className={styles.wishMark} aria-hidden="true">“</span>
              <blockquote className={styles.wishText} aria-live="polite">{wish}</blockquote>
              <div className={styles.wishDots} aria-hidden="true"><i /><i /><i /></div>
            </figure>
          </aside>

          <aside className={styles.side + " " + styles.rightRail}>
            <LetterWall notes={notes} saved={letters.saved} onSave={saveLetter} onRemove={removeLetter} allowPageWish={!preserveExistingContent} />
            <Section id="routes" eyebrow="05 / OTHER VOYAGES" title="不同的真实航线">
              <p className={styles.hint}>三位从业者的公开经历，看看他们如何从不同起点走到具体工作。</p>
              <div className={styles.routes}>
                {report.people.map(person => (
                  <details className={styles.route} key={person.name}>
                    <summary>
                      <span className={styles.initial} aria-hidden="true">{person.initials}</span>
                      <span><strong>{person.title}</strong><small>{person.name} · {person.role}</small></span>
                    </summary>
                    <div className={styles.expanded}>
                      <dl className={styles.profile}>
                        <div><dt>起点</dt><dd>{person.background}</dd></div>
                        <div><dt>转折</dt><dd>{person.turning}</dd></div>
                        <div><dt>公开工作</dt><dd>{person.work}</dd></div>
                      </dl>
                      <p className={styles.takeaway}>{preserveExistingContent && <strong>经验提炼　</strong>}{person.lesson}</p>
                      <SourceList buttonLinks sources={[
                        ...(person.profileUrl ? [{ title: "知乎主页", url: person.profileUrl }] : []),
                        ...person.links.map(([title, url]) => ({ title, url })),
                      ]} />
                    </div>
                  </details>
                ))}
              </div>
            </Section>
            <Section id="actions" eyebrow="06 / NEXT STEPS" title="下一步行动" className={styles.actionSheet}>
              <p className={styles.hint} role="status">{checked.length}/{report.actions.length} 已完成</p>
              <progress max={report.actions.length} value={checked.length} aria-label="行动清单进度" />
              <ul className={styles.checks}>
                {report.actions.map((action, i) => <li key={action}><label>
                  <input type="checkbox" checked={checked.includes(i)} onChange={() => toggleAction(i)} /><span>{action}</span>
                </label></li>)}
              </ul>
            </Section>
          </aside>
        </div>
        {preserveExistingContent && (
          <>
            <div className={styles.reportFooter}>
              <Link className="px-btn" href={seaHref}>← 返回海域继续探索</Link>
              <button className="px-btn px-btn-brass" onClick={copy}>📋 保存 / 复制报告摘要</button>
            </div>
            <span role="status">{copied}</span>
            {manual && <textarea className="w-full p-2" aria-label="报告摘要" readOnly value={manual} onFocus={event => event.target.select()} />}
          </>
        )}
        <div className={styles.reportDock}>
          <button className={styles.reportButton + " px-btn px-btn-brass"} type="button"
            aria-haspopup="dialog" onClick={() => setPreviewOpen(true)}>生成一页纸报告</button>
        </div>
        {previewOpen && <LlmReportPostcard useLlmArtwork={!postcardDesign} design={postcardDesign} name={occ.name}
          majors={majors} wish={postcardDesign ? report.wish : wish} onDismiss={() => setPreviewOpen(false)} />}
      </div>
    </main>
  );
}
