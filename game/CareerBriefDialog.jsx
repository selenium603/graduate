"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./CareerBriefDialog.module.css";
import { readBriefResponse } from "./brief-response.mjs";
import learning from "./data/career-brief-learning.json";
import CareerProspect from "./CareerProspect";
import { learningCareerKey } from "./brief-learning.mjs";

const labels = ["工作与前景", "知识与专业"];
const tradePath = {
  person: "韩文莉",
  text: "韩文莉通过校招进入伊莱特做外贸业务，后来担任公司销售中心国际部副部长。",
  url: "https://www.iraeta.com/employee-stories/52",
};

export default function CareerBriefDialog({ name, close }) {
  const modal = useRef(null);
  const sequence = useRef(0);
  const tabRefs = useRef([]);
  const id = useId();
  const [report, setReport] = useState(null);
  const [tab, setTab] = useState(0);
  const [attempt, retry] = useState(0);
  const [courseQuery, setCourseQuery] = useState("");
  const [courseAttempt, retryCourses] = useState(0);
  const [courseResult, setCourseResult] = useState(null);
  const courseName = learningCareerKey(name);
  const localCourses = Object.hasOwn(learning, courseName) ? learning[courseName] : null;

  useEffect(() => {
    if (tab === 1 && !localCourses) setCourseQuery(courseName);
  }, [tab, localCourses, courseName]);

  useEffect(() => {
    if (!courseQuery || localCourses || courseQuery !== courseName) return;
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 17000);
    setCourseResult(null);
    fetch("/api/career-learning", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ occupation: courseQuery }), signal: controller.signal,
    }).then(response => response.json())
      .catch(() => ({ status: "unavailable" }))
      .then(result => { if (active) setCourseResult({ ...result, occupation: courseQuery }); })
      .finally(() => clearTimeout(timeout));
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [courseQuery, courseName, localCourses, courseAttempt]);

  useEffect(() => {
    const node = modal.current;
    node.showModal();
    return () => node.close();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++sequence.current;
    const timer = setTimeout(() => controller.abort(), 32000);
    setReport(null);
    setTab(0);
    fetch("/api/career-brief", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" },
      body: JSON.stringify({ occupation: name }), signal: controller.signal,
    })
      .then(response => readBriefResponse(response, data => {
        if (sequence.current === requestId) setReport({ ...data, outlookPending: true });
      }))
      .catch(() => ({ status: "upstream_unavailable" }))
      .then(data => { if (sequence.current === requestId) setReport(data); })
      .finally(() => clearTimeout(timer));
    return () => { sequence.current++; clearTimeout(timer); controller.abort(); };
  }, [name, attempt]);

  function handleTabKey(event, index) {
    const next = { Home: 0, End: labels.length - 1, ArrowRight: (index + 1) % labels.length,
      ArrowLeft: (index + labels.length - 1) % labels.length }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  const link = source => source && <a key={source.id} href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>;
  const facts = rows => rows.map((row, index) => (
    <article className={styles.card} key={row.sourceId + "-" + index}>
      <strong>{row.direction} · {row.person}</strong>
      <p>{row.text}</p>
      {link(report.sources.find(source => source.id === row.sourceId))}
    </article>
  ));
  const liveCourses = courseResult?.occupation === courseName ? courseResult : null;
  const courses = localCourses || (liveCourses?.status === "ready" && Array.isArray(liveCourses.courses) ? liveCourses.courses : []);
  const courseStatus = liveCourses?.status;
  const showCourseContent = courses.length ? null : courseStatus === "no_evidence"
    ? <p>这次没有找到能核实的高校培养方案和对应课程。可换一个更具体的职业名称再试。</p>
    : courseStatus === "rate_limited" ? <p>课程查询较多，请稍后再试。</p>
    : courseStatus === "invalid_input" ? <p>请换一个更具体的职业名称。</p>
    : courseStatus === "unavailable" ? <div role="status"><p>高校官网检索暂不可用。</p>
        <button type="button" onClick={() => retryCourses(n => n + 1)}>重试课程查询</button></div>
    : <p role="status">正在查找并核实高校官网的专业和课程…</p>;
  const reviewedPath = courseName === "外贸" ? tradePath : null;
  const courseCards = <>
    {courses.map(row => <article className={styles.card} key={row.major}>
      <strong>{row.direction && row.direction + " · "}{row.major}</strong><p>{row.topics}</p>
      <a href={row.url} target="_blank" rel="noopener noreferrer">{row.school} · 官方资料 ↗</a>
    </article>)}
    <small>这些是可以了解的学习方向，不是从业必读专业。</small>
  </>;
  const directions = report?.status === "ready" ? [...new Set(report.work.map(row => row.direction))] : [];
  const fallback = {
    invalid_input: "请检查职业名称",
    rate_limited: "请求较多，请在 " + (report?.wait || 60) + " 秒后重试。",
    upstream_unavailable: "资料服务暂不可用，请稍后重试。",
  };

  return (
    <dialog ref={modal} className={styles.sheet} aria-labelledby={id}
      onCancel={event => { event.preventDefault(); event.stopPropagation(); close(); }}>
      <header className={styles.header}>
        <img width="38" height="38" src="/navigation-gear/compass.webp" alt="" />
        <div><small>职业小报 · 知业解惑</small><h2 id={id}>{name}的资料报告</h2></div>
        <button type="button" aria-label="关闭职业小报" autoFocus onClick={close}>×</button>
      </header>
      <div className={styles.body}>
        <nav className={styles.tabs} role="tablist" aria-label="职业小报章节">
          {labels.map((label, index) => (
            <button type="button" role="tab" key={label} id={id + "-tab-" + index}
              aria-controls={id + "-panel-" + index} aria-selected={index === tab}
              tabIndex={index === tab ? 0 : -1} ref={node => { tabRefs.current[index] = node; }}
              onClick={() => setTab(index)} onKeyDown={event => handleTabKey(event, index)}>{label}</button>
          ))}
        </nav>
        <section role="tabpanel" id={id + "-panel-0"} aria-labelledby={id + "-tab-0"} hidden={tab !== 0} tabIndex={0} aria-busy={!report}>
        {!report ? <p role="status">正在查找知乎经验…</p> : report.status === "ready" ? (
          <div>
              <h3>案例涉及的职业方向</h3>
              <ul className={styles.badges}>{directions.map(direction => <li key={direction}>{direction}</li>)}</ul>
              <h3>从业者怎么工作</h3>{facts(report.work)}
              <h3>从业者走过的路</h3>
              {report.outlook.length ? facts(report.outlook) : report.outlookPending ? (
                <p role="status">工作案例已核实，正在补查发展路径…</p>
              ) : reviewedPath ? (
                <article className={styles.card}>
                  <strong>已核实的企业访谈 · {reviewedPath.person}</strong>
                  <p>{reviewedPath.text}</p>
                  <a href={reviewedPath.url} target="_blank" rel="noopener noreferrer">伊莱特 · 原始访谈 ↗</a>
                </article>
              ) : <p>这次还没有核实到从业者实际入行、转岗或晋升的经历。上面的工作案例仍可作为参考。</p>}
              {(report.outlook.length > 0 || reviewedPath) && <small>这些是从业个案，不能据此预测行业收入或就业率。</small>}
              <CareerProspect key={name} name={name} />
          </div>
        ) : report.status === "insufficient_evidence" ? (
          <section className={styles.evidenceNote} role="status">
            <h3>这次还没找到足够的一手资料</h3>
            <p>要写成一份可靠的职业简报，需要至少两位不同从业者的工作案例。本次找到的资料还没达到这个标准，所以先不下结论。这不代表这个职业没有相关资料。</p>
            <p><strong>换个更具体的方向试试：</strong>{name === "歌手"
              ? "返回罗盘，试着搜「独立唱作人」「音乐剧演员」或「现场演出歌手」。"
              : "返回罗盘，把职业名缩小到一个具体岗位或工作方向，再试一次。"}</p>
          </section>
        ) : report.status === "sources_only" ? (
          <div role="status"><h3>暂未生成简报</h3><p>工作事实还未完成核验。可以先阅读这些原始来源。</p>{report.sources.map(link)}</div>
        ) : (
          <div role="status"><p>{fallback[report.status] || fallback.upstream_unavailable}</p>
            {report.status === "upstream_unavailable" && <button type="button" onClick={() => retry(n => n + 1)}>重新查找</button>}
          </div>
        )}
        </section>
        <section role="tabpanel" id={id + "-panel-1"} aria-labelledby={id + "-tab-1"} hidden={tab !== 1} tabIndex={0}>
          <h3>要学的知识与对应专业</h3>
          {courses.length ? courseCards : showCourseContent}
          {name === "画家" && <article className={styles.card}>
            <strong>探索练习 · 可以亲自试试</strong>
            <p>用同一主题画两张草图：一张自由表达，一张按社团招新海报的需求来画。比较哪种创作过程让你更投入。</p>
          </article>}
        </section>
      </div>
      <footer className={styles.footer}><button type="button" onClick={close}>返回罗盘</button></footer>
    </dialog>
  );
}
