"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useVoyage } from "./Voyage";
import { Dialog, EvidenceLinks, Source, animate } from "./shared";
import Report from "./Report";
import { drawIsland, loadIslandArt } from "./graphics/island";

import QuestCard from "./QuestCard";
function Npc({ occ, npc, recentQuest, close, miss }) {
  const { chats, setChats } = useVoyage();
  const key = occ.id + "/" + npc.id;
  const sourceOnly = npc.sourceOnly;
  const history = chats[key] || [{ role: "npc", text: npc.greeting }];
  const [question, setQuestion] = useState(""),
    [source, setSource] = useState(null);
  const body = useRef(null);
  const request = useRef(null);
  useEffect(() => {
    body.current.scrollTop = body.current.scrollHeight;
  }, [history.length]);
  useEffect(() => () => request.current?.abort(), []);

  async function ask(raw) {
    const text = raw.trim();
    if (!text || request.current) return;
    const caseSource = recentQuest?.source?.url;
    let hit;
    if (sourceOnly && occ.id === "llm-algo") {
      const controller = new AbortController();
      request.current = controller;
      const last = history.findLast((item) => item.passageId && item.caseSource === caseSource);
      setQuestion("");
      try {
        const response = await fetch("/api/careers/" + encodeURIComponent(occ.id) + "/dialogue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            npcId: npc.id,
            text,
            caseSource,
            passageId: last?.passageId,
            previousQuestion: history.findLast((item) => item.role === "user")?.text,
          }),
          signal: controller.signal,
        });
        if (response.ok) hit = await response.json();
      } catch {
        hit = null;
      } finally {
        request.current = null;
      }
      if (controller.signal.aborted) return;
    } else {
      hit = npc.kb?.find((item) => item.keys.some((k) => text.toLowerCase().includes(k)));
      setQuestion("");
    }
    if (!hit) miss();
    const references = hit?.sources;
    setChats((prev) => ({
      ...prev,
      [key]: [
        ...(prev[key] || [{ role: "npc", text: npc.greeting }]),
        { role: "user", text },
        {
          role: "npc",
          text:
            hit?.answer ||
            (sourceOnly
              ? "TA 的知乎公开资料里暂未找到对应内容。你可以换一个与这篇文章相关的问题。"
              : "没有检索到 TA 关于这个问题的公开经验，你可以把这个问题带回知乎直接向本人提问。"),
          ref: references ? (references.length > 1 ? "查看对应的知乎原文" : "查看知乎原文") : hit?.ref,
          source: references ? (references.length > 1 ? references : references[0]) : hit?.source,
          passageId: sourceOnly ? hit?.id : undefined,
          caseSource: sourceOnly ? caseSource : undefined,
        },
      ],
    }));
  }
  return (
    <section className="island-chat px-panel-sm" aria-label="AI 分身对话">
      <header className="flex justify-between items-center"><strong>💬 {npc.author ?? npc.name}</strong><button autoFocus className="px-btn" onClick={close} aria-label="关闭对话">×</button></header>
      <div className="flex gap-2">
        {npc.tags.map((t) => (
          <span className="px-badge" key={t}>
            {t}
          </span>
        ))}
      </div>
      <p className="text-xs">基于 TA 的知乎公开回答生成 · 仅检索真实过往经验</p>
      <div
        ref={body}
        role="log"
        className="space-y-3 overflow-auto grow min-h-0"
      >
        {history.map((m, i) => (
          <div
            key={i}
            className={
              "border-2 border-[#2C3E32] p-3 w-fit max-w-[88%] [overflow-wrap:anywhere] " +
              (m.role === "user"
                ? "ml-auto bg-[#4e744b] text-white"
                : "bg-white")
            }
          >
            {m.passageId ? <div className="whitespace-pre-line">{m.text}</div> : m.text}
            {m.ref && (
              <button
                className="block text-xs text-blue-700 underline"
                onClick={() => setSource(m.source ?? occ.islandSource ?? occ.source)}
              >
                📎 {m.ref} ↗
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 py-3">
        {npc.quickAsks.map((q) => (
          <button key={q} className="px-btn text-xs" onClick={() => ask(q)}>
            {q}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
      >
        <input
          aria-label="向从业者提问"
          className="border-2 p-2 min-w-0 flex-1"
          placeholder="想问 TA 什么？"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button className="px-btn px-btn-grass">发送</button>
      </form>
      {source && <Source source={source} close={() => setSource(null)} />}
    </section>
  );
}
function Scene({ occ, done, model, open }) {
  const canvas = useRef(null);
  const art = useRef(null);
  useLayoutEffect(() => {
    const c = canvas.current;
    function resize() {
      const rect = c.parentElement.getBoundingClientRect();
      c.width = Math.max(120, Math.floor(rect.width / 3));
      c.height = Math.max(80, Math.floor(rect.height / 3));
      c.getContext("2d").imageSmoothingEnabled = false;
    }
    const obs = new ResizeObserver(resize);
    obs.observe(c.parentElement);
    resize();
    art.current ??= loadIslandArt();
    const stop = animate(() => drawIsland(c, occ, done, model.current, art.current), 1000 / 30);
    return () => {
      stop();
      obs.disconnect();
    };
  }, [occ, done, model]);
  const targets = [
    ...occ.quests.map((q, i) => ({
      ...q,
      label: q.period,
      type: "quest",
      index: i,
    })),
    ...occ.npcs.map((n, i) => ({ ...n, label: n.name, type: "npc", index: i })),
    { x: 0.89, y: 0.44, label: "归航灯塔", type: "threshold" },
  ];
  return (
    <>
      <canvas
        className="pixel-canvas w-full h-full"
        ref={canvas}
        aria-hidden="true"
      />
      {targets.map((t) => (
        <button
          key={t.label}
          aria-label={t.label}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-[13%] h-[15%] focus-visible:outline-dashed"
          style={{ left: t.x * 100 + "%", top: t.y * 100 + "%" }}
          onClick={() => {
            const player = model.current.player;
            player.tx = t.x - 0.04;
            player.ty = t.y + 0.04;
            player.facing = player.tx >= player.x ? 1 : -1;
            open({ type: t.type, index: t.index });
          }}
        />
      ))}
    </>
  );
}
function Threshold({ occ, sea, close, finish }) {
  const loadFromApi = Boolean(occ.thresholdSources?.length);
  const isLlmCareer = occ.id === "llm-algo";
  const [state, setState] = useState({ decision: null, error: false });
  useEffect(() => {
    if (!loadFromApi) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ industryId: sea.id });
    fetch("/api/careers/" + encodeURIComponent(occ.id) + "?" + params, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error("Career unavailable");
        return response.json();
      })
      .then((decision) => {
        if (decision.careerId !== occ.id || decision.industryId !== sea.id) throw Error("Career mismatch");
        if (!controller.signal.aborted) setState({ decision, error: false });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ decision: null, error: true });
      });
    return () => controller.abort();
  }, [loadFromApi, occ.id, sea.id]);

  const returnPath = "/sea/" + sea.id;
  const decision = loadFromApi ? state.decision : {
    summary: occ.summary,
    threshold: occ.threshold,
    sources: [],
    returnPath,
    reportPath: returnPath + "/" + occ.id + "/report",
  };
  return (
    <Dialog title={"🗼 " + occ.name + " · 离岛总结"} close={close}>
      {decision ? (
        <>
          <p>{decision.summary}</p>
          <div className="p-3 bg-[#FEF3E2] border-2 border-[#C99348]">
            <strong>{loadFromApi ? "入行准备与岗位门槛" : "现实硬性门槛"}</strong>
            <p className={isLlmCareer ? "whitespace-pre-line" : undefined}>{decision.threshold}</p>
            <EvidenceLinks sources={decision.sources} />
          </div>
          <p>体验完这一天，你对这座职业岛感兴趣吗？</p>
          <div className="flex flex-wrap gap-2">
            <button className="px-btn" onClick={() => finish(decision.returnPath)}>
              换座岛看看
            </button>
            <button className="px-btn px-btn-grass" onClick={() => finish(decision.reportPath)}>
              感兴趣，生成探索报告 ✨
            </button>
          </div>
        </>
      ) : <p role="status">{state.error ? "暂时无法加载这个岗位的资料，请关闭后重试。" : "正在加载岗位门槛…"}</p>}
    </Dialog>
  );
}

const empty = [];
const CAREER_ISLANDS = {
  cs: ["llm-algo", "ai-product-manager", "fullstack"],
  semi: ["digital-ic", "ic-verify", "pie"],
  energy: ["battery-cell-process", "bms-algorithm", "power-electronics"],
};

export default function Island({ sea, occ, initialReport = false }) {
  const isWhitelisted = CAREER_ISLANDS[sea.id]?.includes(occ.id) ?? false;
  const [dynamicMode, setDynamicMode] = useState(isWhitelisted ? "career" : "pending");

  useEffect(() => {
    if (isWhitelisted) {
      setDynamicMode("career");
      return;
    }
    const controller = new AbortController();
    setDynamicMode("pending");
    fetch("/api/career/" + encodeURIComponent(occ.id), { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!controller.signal.aborted) {
          setDynamicMode(data && data.npcs ? "career" : "classic");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setDynamicMode("classic");
      });
    return () => controller.abort();
  }, [isWhitelisted, occ.id]);

  if (dynamicMode === "career") {
    return <CareerIsland sea={sea} occ={occ} initialReport={initialReport} />;
  }
  if (dynamicMode === "pending") {
    return <main className="island-page" aria-busy="true" />;
  }
  return <ClassicIsland sea={sea} occ={occ} initialReport={initialReport} />;
}

function CareerIsland({ sea, occ, initialReport }) {
  const router = useRouter();
  const frame = useRef(null);
  const [reportOpen, setReportOpen] = useState(initialReport);
  const { record } = useVoyage();
  useEffect(() => {
    function handleSceneAction(event) {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data !== "career-island-report" && event.data !== "career-island-return") return;
      record("islands", occ.id);
      if (event.data === "career-island-return") router.push("/sea/" + sea.id);
      else setReportOpen(true);
    }
    window.addEventListener("message", handleSceneAction);
    return () => window.removeEventListener("message", handleSceneAction);
  }, [occ.id, record, router, sea.id]);
  function closeReport() {
    setReportOpen(false);
    if (initialReport) window.history.replaceState(null, "", "/sea/" + sea.id + "/" + occ.id);
  }
  return (
    <main className="island-page career-ui" style={{ paddingBottom: 0 }}>
      <link rel="stylesheet" href="/career-island-ui.css" precedence="island-theme" />
      <header className="island-bar"><div className="island-row" style={{ maxWidth: "none", justifyContent: "flex-start" }}>
        <Link className="px-btn" href={"/sea/" + sea.id}>← 返回海域</Link>
        <strong>{sea.name}　›　{occ.name}岛</strong>
      </div></header>
      <iframe ref={frame} title={occ.name + "岛探索场景"} src={"/llm-island-scene.html?career=" + occ.id}
        style={{ display: "block", width: "min(100%, max(80vw, 640px))", height: "calc(100dvh - 56px)", margin: "0 auto", border: 0 }} />
      {reportOpen && <Report occ={occ} sea={sea} close={closeReport} />}
    </main>
  );
}

function ClassicIsland({ sea, occ, initialReport }) {
  const router = useRouter(),
    { quests, complete, record } = useVoyage();
  const indices = quests[occ.id] || empty;
  const done = useMemo(() => new Set(indices), [indices]);
  const [panel, setPanel] = useState(initialReport ? { type: "report" } : null);
  const lastQuest = useRef(null);
  const model = useRef({
    player: { x: 0.12, y: 0.74, tx: 0.12, ty: 0.74, facing: 1 },
    tick: 0,
    marks: {},
    wind: [],
  });
  useEffect(() => {
    model.current.wind = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 10 + Math.random() * 18,
      speed: 0.0012 + Math.random() * 0.0018,
      alpha: 0.42 + Math.random() * 0.45,
    }));
  }, []);
  const seaPath = "/sea/" + sea.id;
  function close() {
    setPanel(null);
    if (initialReport) router.replace(seaPath + "/" + occ.id, { scroll: false });
  }
  function completeQuest(index) {
    lastQuest.current = index;
    complete(occ.id, index);
  }
  function finish(path) {
    record("islands", occ.id);
    if (path === seaPath) router.push(path);
    else setPanel({ type: "report" });
  }
  return (
    <main className="island-page">
      <header className="island-bar"><div className="island-row">
        <strong>{sea.name}　›　{occ.name}岛</strong>
        <Link className="px-btn" href={seaPath}>← 返回海域</Link>
      </div></header>
      <div className="island-content">
        <section className="px-panel overflow-hidden">
          <header className="island-stage-head">
            <strong>🌿 岛上空地 · 点击从业者，与 AI 分身对话</strong>
            <span>{occ.npcs.length} 位从业者在岛上</span>
          </header>
          <div className="relative aspect-[2/1] bg-cover bg-center" style={{ backgroundImage: 'url("/AI研发岛初稿/临海工作室.webp")', imageRendering: "pixelated" }}>
            <Scene occ={occ} done={done} model={model} open={setPanel} />
          </div>
          {panel?.type === "npc" && (
            <Npc key={panel.index} occ={occ} npc={occ.npcs[panel.index]}
              recentQuest={occ.quests[lastQuest.current ?? indices.at(-1)]}
              close={close} miss={() => { model.current.marks[occ.npcs[panel.index].id] = 160; }} />
          )}
        </section>
      </div>
      <footer className="island-footer"><div className="island-row">
        <span>🎒 小背包 · 已体验 {done.size}/{occ.quests.length}
          {indices.map(i => <span key={i} title={occ.quests[i].memento.name}> {occ.quests[i].memento.icon}</span>)}
        </span>
        <button className="px-btn px-btn-grass" onClick={() => setPanel({ type: "threshold" })}>查看离岛总结 →</button>
      </div></footer>
      {panel?.type === "quest" && (
        <Dialog title={occ.quests[panel.index].period} close={close}>
          <QuestCard quest={occ.quests[panel.index]} done={done.has(panel.index)}
            complete={() => completeQuest(panel.index)} />
        </Dialog>
      )}
      {panel?.type === "threshold" && <Threshold occ={occ} sea={sea} close={close} finish={finish} />}
      {panel?.type === "report" && <Report occ={occ} sea={sea} close={close} />}
    </main>
  );
}
