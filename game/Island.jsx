"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useVoyage } from "./Voyage";
import { Dialog, Source, animate } from "./shared";
import { drawIsland } from "./graphics/island";

function Quest({ quest, complete, close }) {
  const [choice, setChoice] = useState(null);
  return (
    <Dialog
      title={choice ? "✨ 职场微光 · 翻转揭晓" : quest.period}
      close={close}
    >
      <div className="perspective-1000">
        <div className={"flip-inner grid " + (choice ? "is-flipped" : "")}>
          <div className="flip-face [grid-area:1/1]" inert={!!choice}>
            <p>{quest.scenario}</p>
            <div className="grid gap-3">
              {quest.choices.map((c) => (
                <button
                  key={c.label}
                  className="px-btn bg-white text-left"
                  onClick={() => {
                    complete();
                    setChoice(c);
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-center">
              没有标准答案，选一个更贴近你直觉的做法
            </p>
          </div>
          {choice && (
            <div className="flip-face [grid-area:1/1] [transform:rotateY(180deg)] space-y-3">
              <strong>
                获得纪念物：{quest.memento.icon} {quest.memento.name}
              </strong>
              <p>{choice.reply}</p>
              <div className="p-3 bg-[#FEF3E2] border-2 border-[#C99348]">
                <strong>💌 知乎从业者的真实成就瞬间</strong>
                <p>“{quest.joy}”</p>
              </div>
              <button className="px-btn px-btn-grass" onClick={close}>
                收进小背包，继续漫游 →
              </button>
            </div>
          )}
        </div>
      </div>
    </Dialog>
  );
}
function Npc({ occ, npc, close, miss }) {
  const { chats, setChats } = useVoyage();
  const key = occ.id + "/" + npc.id;
  const history = chats[key] || [{ role: "npc", text: npc.greeting }];
  const [question, setQuestion] = useState(""),
    [source, setSource] = useState(false);
  const body = useRef(null);
  useEffect(() => {
    body.current.scrollTop = body.current.scrollHeight;
  }, [history.length]);
  function ask(raw) {
    const text = raw.trim();
    if (!text) return;
    const hit = npc.kb.find((item) =>
      item.keys.some((k) => text.toLowerCase().includes(k)),
    );
    if (!hit) miss();
    setChats((prev) => ({
      ...prev,
      [key]: [
        ...(prev[key] || [{ role: "npc", text: npc.greeting }]),
        { role: "user", text },
        {
          role: "npc",
          text:
            hit?.answer ||
            "没有检索到 TA 关于这个问题的公开经验，你可以把这个问题带回知乎直接向本人提问。",
          ref: hit?.ref,
        },
      ],
    }));
    setQuestion("");
  }
  return (
    <Dialog title={npc.name} close={close} className="npc-sheet">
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
              "border-2 border-[#2C3E32] p-3 max-w-[88%] " +
              (m.role === "user"
                ? "ml-auto bg-[#4e744b] text-white"
                : "bg-white")
            }
          >
            {m.text}
            {m.ref && (
              <button
                className="block text-xs text-blue-700 underline"
                onClick={() => setSource(true)}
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
      {source && <Source source={occ.islandSource ?? occ.source} close={() => setSource(false)} />}
    </Dialog>
  );
}
function Scene({ occ, done, model, open }) {
  const canvas = useRef(null);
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
    const stop = animate(() => drawIsland(c, occ, done, model.current));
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
const empty = [];
export default function Island({ sea, occ }) {
  const router = useRouter(),
    { quests, complete, record } = useVoyage();
  const indices = quests[occ.id] || empty;
  const done = useMemo(() => new Set(indices), [indices]);
  const [panel, setPanel] = useState(null);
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
  const close = () => setPanel(null);
  function finish(report) {
    record("islands", occ.id);
    close();
    router.push(report ? seaPath + "/" + occ.id + "/report" : seaPath);
  }
  return (
    <main className="flex flex-col h-screen overflow-hidden bg-[#F7F3E8]">
      <header className="shrink-0 z-20 bg-[#F7F3E8] border-b-[3px] border-[#2C3E32] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold">
        <div className="flex flex-wrap items-center gap-2">
          <Link className="px-btn" href={seaPath}>
            ← 返回海域
          </Link>
          <span className="hidden sm:inline">{sea.name} ›</span>
          <strong>🏝️ {occ.name}岛</strong>
          <span className="px-badge">
            {
              ["🌅 清朗晨光", "☀️ 暖阳午后", "🌇 治愈黄昏"][
                Math.min(2, done.size)
              ]
            }
          </span>
        </div>
        <div className="flex gap-2 items-center">
          <div className="px-badge">
            🎒 小背包　
            {[0, 1, 2].map((i) => {
              const item = occ.quests[indices[i]]?.memento;
              return (
                <span title={item?.name} key={i} className="mx-1">
                  {item?.icon || "?"}
                </span>
              );
            })}
          </div>
          <button
            className="underline text-xs"
            onClick={() => setPanel({ type: "threshold" })}
          >
            跳过漫游 · 直接看总结
          </button>
        </div>
      </header>
      <div className="flex-1 relative overflow-hidden">
        <Scene occ={occ} done={done} model={model} open={setPanel} />
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <span className="px-panel-sm p-2 text-xs font-bold">
            {done.size === 3
              ? "🗼 右侧灯塔已点亮！点击灯塔查看职业门槛与报告"
              : "👆 点击岛上的时段节点体验微抉择，或点击知乎从业者与 TA 对话"}
          </span>
          {done.size === 3 && (
            <button
              className="px-btn px-btn-brass pointer-events-auto"
              onClick={() => setPanel({ type: "threshold" })}
            >
              🗼 点击灯塔 · 查看门槛与报告 →
            </button>
          )}
        </div>
      </div>
      {panel?.type === "quest" && (
        <Quest
          quest={occ.quests[panel.index]}
          complete={() => complete(occ.id, panel.index)}
          close={close}
        />
      )}
      {panel?.type === "npc" && (
        <Npc
          occ={occ}
          npc={occ.npcs[panel.index]}
          close={close}
          miss={() => {
            model.current.marks[occ.npcs[panel.index].id] = 160;
          }}
        />
      )}
      {panel?.type === "threshold" && (
        <Dialog title={"🗼 " + occ.name + " · 离岛总结"} close={close}>
          <p>{occ.summary}</p>
          <div className="p-3 bg-[#FEF3E2] border-2 border-[#C99348]">
            <strong>现实硬性门槛</strong>
            <p>{occ.threshold}</p>
          </div>
          <p>体验完这一天，你对这座职业岛感兴趣吗？</p>
          <div className="flex flex-wrap gap-2">
            <button className="px-btn" onClick={() => finish(false)}>
              换座岛看看
            </button>
            <button
              className="px-btn px-btn-grass"
              onClick={() => finish(true)}
            >
              感兴趣，生成探索报告 ✨
            </button>
          </div>
        </Dialog>
      )}
    </main>
  );
}
