"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { industryStatusLabels } from "./industries";
import { matchIndustries } from "./interest-match";
import { useVoyage } from "./Voyage";
import { Dialog } from "./shared";

function openIndustries(industries) {
  return industries.filter((industry) => industry.status === "open");
}

function MatchDescription({ query, matches }) {
  if (!query.trim()) return <p role="status">输入一个或多个兴趣，例如“算法、芯片”。</p>;
  if (!matches.length) return <p role="status">暂无匹配海域，请选择一个开放海域。</p>;
  return (
    <p role="status">
      匹配到 {matches.map((industry) => industry.name).join("、")}。
      {matches.some((industry) => industry.status === "open")
        ? "请选择要探索的开放海域。"
        : "这些海域暂未开放，可先选择一个开放海域。"}
    </p>
  );
}

function Atlas({ industries, sail }) {
  const { log } = useVoyage();
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const matches = matchIndustries(query, industries);
  const matchedIds = new Set(matches.map((industry) => industry.id));

  function status(industry) {
    if (industry.status !== "open") return industryStatusLabels[industry.status];
    const count = industry.careers.filter(({ careerId }) => log.islands.includes(careerId)).length;
    if (count) return count === industry.careers.length ? "已探索" : "探索中";
    return log.seas.includes(industry.id) ? "已到访" : "未探索";
  }

  return (
    <>
      <div className="atlas-search">
        <label className="atlas-field">
          行业关键词
          <input
            className="w-full border-2"
            placeholder="例如：算法、芯片、康复"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setNotice(""); }}
          />
        </label>
        <MatchDescription query={query} matches={matches} />
      </div>
      <div className="atlas-chart">
        <img src="/像素海域地图.webp" alt="职业群岛海图" />
        {industries.map((industry) => {
          const label = industry.name;
          const locked = industry.status !== "open";
          return (
            <button
              key={industry.id}
              className="sea-zone"
              data-sea={industry.id}
              data-matched={matchedIds.has(industry.id) ? "" : undefined}
              aria-label={label + (locked ? "，暂未开放" : "")}
              onClick={() => locked ? setNotice(label + " · 暂未开放") : sail(industry.id)}
            >
              <span className="sea-name" aria-hidden="true">
                {label}{locked && <small>暂未开放</small>}
              </span>
            </button>
          );
        })}
        <div className="atlas-notice" role="status">{notice}</div>
      </div>
      <section className="atlas-log">
        <h3>探索记录</h3>
        <div className="atlas-entries">
          {industries.map((industry) => (
            <div key={industry.id} className="atlas-entry">
              <strong>{industry.name}</strong>
              <span>{status(industry)}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Compass({ industries, sail }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const available = openIndustries(industries);
  const [destination] = matchIndustries(term, industries, { preferSpecific: true });
  const match = destination?.status === "open" ? destination : null;
  const angle = match
    ? match.angle
    : term
      ? ((term.length * 47) % 160) - 80
      : 0;
  return (
    <div className="space-y-3">
      <div className="relative mx-auto w-32 h-32 [&>img]:w-full [&>img]:h-full [image-rendering:pixelated]" aria-hidden="true">
        <img src="/航海道具/罗盘表盘.png" alt="" width="96" height="96" />
        <img
          src="/航海道具/罗盘指针.png"
          alt=""
          width="96"
          height="96"
          className="absolute inset-0 transition-transform duration-500 motion-reduce:transition-none"
          style={{ transformOrigin: "50.52% 60.94%", transform: `rotate(${angle}deg)` }}
        />
      </div>
      <p role="status">
        {match
          ? "✨ 指针已锁定：" + match.name
          : destination
            ? destination.name + " · 暂未开放"
            : term
            ? "暂未找到对应海域"
            : "输入行业关键词，指针将自动锁定风向"}
      </p>
      <input
        aria-label="行业关键词"
        placeholder="输入行业关键词，如 AI、芯片、养老…"
        className="w-full p-2 border-2 border-[#2c3e32]"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="text-xs">
        当前风向参考　
        {available.map((s) => (
          <button
            className="underline mr-2"
            key={s.id}
            onClick={() => setQuery(s.name)}
          >
            {s.name}
          </button>
        ))}
      </div>
      {match ? (
        <button className="px-btn px-btn-grass" onClick={() => sail(match.id)}>
          ⛵ 扬帆起航 →
        </button>
      ) : (
        term && (
          <div>
            <p>也可以直接选择已开放的海域。</p>
            {available.map((s) => (
              <button
                className="px-btn m-1"
                key={s.id}
                onClick={() => sail(s.id)}
              >
                {s.name}
              </button>
            ))}
          </div>
        )
      )}
    </div>
  );
}
const scopeArt = {
  "llm-algo": ["海上梦幻科技研究岛.png", "☁️ 吐槽：又在洗杂乱 PDF 语料，感觉自己是人类语料清洗机…", "✨ 微光：把检索延迟压到 0.5 秒那天，一线客服发来语音道谢！"],
  "ai-product-manager": ["像素艺术产品经理办公岛屿.png", "☁️ 吐槽：今天说了第 18 次“这个需求咱们下期排期再做”…", "✨ 微光：删掉 3 个多余弹窗后，用户留言说打开软件心情都变好了！"],
  fullstack: ["像素艺术海岛创意工作室.png", "☁️ 吐槽：甲方说想要“五彩斑斓的莫兰迪”，我先深呼吸三秒…", "✨ 微光：把纯黑描边换成深炭灰后，整个画面瞬间晒满阳光！"],
};
function Telescope({ industries, sail }) {
  const islands = openIndustries(industries).flatMap(sea => sea.careers.map(career => ({
    ...career, sea: sea.id, region: sea.name,
    art: scopeArt[career.careerId]?.[0] ?? ({ semi: "semi-sea-500.png", energy: "energy-sea-500.png" }[sea.id] ?? "静海群岛-384x192.png"),
  })));
  const [position, setPosition] = useState(0);
  const [tick, setTick] = useState(0);
  const drag = useRef(null);
  const index = Math.round(position);
  const island = islands[index];
  useEffect(() => {
    const timer = setInterval(() => setTick(n => n + 1), 5000);
    return () => clearInterval(timer);
  }, []);
  if (!island) return <p>暂时没有可眺望的职业岛。</p>;
  function pan(value) {
    setPosition(Math.max(0, Math.min(islands.length - 1, value)));
  }
  function release() {
    if (!drag.current) return;
    drag.current = null;
    setPosition(Math.round);
  }
  return (
    <section className="scope-view">
      <div className="scope-glass"
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, position };
        }}
        onPointerMove={event => {
          if (event.isPrimary && drag.current) pan(drag.current.position + (drag.current.x - event.clientX) / event.currentTarget.clientWidth);
        }}
        onLostPointerCapture={release}>
        <div className="scope-strip" style={{ transform: `translateX(-${position * 100}%)` }}>
          {islands.map(item => <img key={item.sea + item.careerId} draggable="false" src={"/" + item.art} alt="" />)}
        </div>
        <span className="scope-bearing">N {String(Math.round(30 + 120 * position / Math.max(1, islands.length - 1))).padStart(3, "0")}° · 4.0×</span>
        <span className="scope-reticle" aria-hidden="true">＋</span>
      </div>
      <div className="scope-caption" aria-live="polite"><small>{island.region}</small><h3>{island.name}岛</h3></div>
      <p className="scope-voice">{scopeArt[island.careerId]?.[1 + tick % 2] ?? island.preview}</p>
      <div className="scope-controls">
        <button className="px-btn" disabled={index === 0} onClick={() => pan(index - 1)}>← 向左扫视</button>
        <span>拖动镜片可扫视</span>
        <button className="px-btn" disabled={index === islands.length - 1} onClick={() => pan(index + 1)}>向右扫视 →</button>
      </div>
      <button className="px-btn px-btn-sea" onClick={() => sail(island.sea, island.experienceAvailable ? island.careerId : undefined)}>
        {island.experienceAvailable ? "前往这座岛" : "前往该海域"}
      </button>
    </section>
  );
}

function Journal() {
  const { log, save } = useVoyage();
  const [note, setNote] = useState(log.note),
    [message, setMessage] = useState("");
  return (
    <>
      <label>
        这趟航行，有什么值得记下？
        <textarea
          placeholder="我想再了解……"
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setMessage("");
          }}
        />
      </label>
      <button
        className="px-btn"
        onClick={() =>
          setMessage(save("note", note) ? "已保存到本机" : "已保存到本次航行")
        }
      >
        保存手记
      </button>{" "}
      <span role="status">{message}</span>
    </>
  );
}
export default function Gear({ name, close }) {
  const router = useRouter();
  const [catalog, setCatalog] = useState({ industries: null, error: false });
  const [attempt, setAttempt] = useState(0);
  const needsCatalog = name !== "航海手记";

  useEffect(() => {
    if (!needsCatalog) return;
    const controller = new AbortController();
    fetch("/api/industries", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error("Industry catalog unavailable");
        return response.json();
      })
      .then(({ industries }) => {
        if (!controller.signal.aborted) setCatalog({ industries, error: false });
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalog({ industries: null, error: true });
      });
    return () => controller.abort();
  }, [needsCatalog, attempt]);

  function sail(id, careerId) {
    close();
    router.push("/sea/" + id + (careerId ? "/" + careerId : ""));
  }

  function retry() {
    setCatalog({ industries: null, error: false });
    setAttempt((value) => value + 1);
  }

  const { industries, error } = catalog;
  return (
    <Dialog title={name} close={close} className={name === "地图" ? "atlas-wide" : name === "望远镜" ? "scope-sheet" : ""}>
      {needsCatalog && !industries && (
        <p role="status">
          {error ? <>暂时无法加载海域。 <button className="px-btn" onClick={retry}>重试</button></> : "正在加载海域…"}
        </p>
      )}
      {industries && name === "地图" && <Atlas industries={industries} sail={sail} />}
      {industries && name === "罗盘" && <Compass industries={industries} sail={sail} />}
      {industries && name === "望远镜" && <Telescope industries={industries} sail={sail} />}
      {name === "航海手记" && <Journal />}
    </Dialog>
  );
}
