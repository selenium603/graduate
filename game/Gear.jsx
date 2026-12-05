"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import CareerBriefDialog from "./CareerBriefDialog";
import { occupationName, vagueOccupation } from "./brief-name.mjs";
import { industryStatusLabels } from "./industries";
import { matchIndustries } from "./interest-match";
import { SCOPE_STOPS } from "./telescope";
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
  const queryId = useId();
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
        <label className="atlas-field" htmlFor={queryId}>行业关键词</label>
        <input
          id={queryId}
          className="atlas-query w-full border-2"
          placeholder="例如：算法、芯片、康复"
          value={query}
          onChange={(event) => { setQuery(event.target.value); setNotice(""); }}
        />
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

const COMPASS_REFERENCES = ["人工智能产业", "硬科技产业", "半导体产业"];

function Compass({ industries, sail, close, loading }) {
  const [brief,setBrief]=useState("");
  const briefTrigger=useRef(null);
  const queryId = useId();
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const available = openIndustries(industries ?? []);
  const [destination] = matchIndustries(term, industries ?? [], { preferSpecific: true });
  const match = destination?.status === "open" ? destination : null;
  const occupation = destination ? "" : occupationName(query);
  const canBrief = Boolean(occupation && !vagueOccupation(occupation));
  const angle = match
    ? match.angle
    : term
      ? ((term.length * 47) % 160) - 80
      : 0;
  return (
    <Dialog title="罗盘" titleIcon={<img className="compass-title-icon" src="/航海道具/罗盘.png" alt="" />}
      close={close} className="compass-sheet">
      {industries ? (
        <>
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
          <label className="compass-label" htmlFor={queryId}>输入行业关键词，指针将自动锁定风向</label>
          <input
            id={queryId}
            className="compass-query"
            placeholder="输入行业关键词，如 AI、芯片、养老…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {canBrief && (
            <section className="compass-brief-card" aria-label="职业资料报告">
              <h3 role="status">{occupation}暂时没有专属岛屿</h3>
              <p>看看从业者怎么工作、有哪些发展方向，以及要学什么。</p>
              <button ref={briefTrigger} className="compass-brief-button" type="button"
                aria-haspopup="dialog" onClick={() => setBrief(occupation)}>
                查看{occupation}的资料报告
              </button>
            </section>
          )}
          <h3>当前风向参考</h3>
          <div className="compass-references">
            {COMPASS_REFERENCES.map((name) => (
              <button key={name} type="button" aria-pressed={term === name} onClick={() => setQuery(name)}>
                {name}
              </button>
            ))}
          </div>
          {!canBrief && (
            <p className="compass-status" role="status">
              {match ? "指针已锁定：" + match.name
                : destination ? destination.name + " · 暂未开放"
                : vagueOccupation(occupation) ? "请写具体职业，例如平面设计师。"
                : term ? "暂未找到对应海域"
                : ""}
            </p>
          )}
          {brief && <CareerBriefDialog name={brief} close={()=>{setBrief("");requestAnimationFrame(()=>briefTrigger.current?.focus());}} />}
          {match ? (
            <button className="px-btn px-btn-grass" onClick={() => sail(match.id)}>扬帆起航 →</button>
          ) : term && !canBrief && (
            <div className="compass-destinations">
              {available.map((industry) => (
                <button className="px-btn" key={industry.id} onClick={() => sail(industry.id)}>
                  {industry.name}
                </button>
              ))}
            </div>
          )}
        </>
      ) : loading}
    </Dialog>
  );
}
function Telescope({ industries }) {
  const islands = openIndustries(industries).flatMap(sea => sea.careers
    .filter(career => career.experienceAvailable && Object.hasOwn(SCOPE_STOPS, career.careerId))
    .map(career => ({ ...career, sea: sea.id, region: sea.name, ...SCOPE_STOPS[career.careerId] })));
  const [position, setPosition] = useState(0);
  const [tick, setTick] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);
  const last = islands.length - 1;
  const index = Math.max(0, Math.min(last, Math.round(position)));
  const island = islands[index];
  useEffect(() => {
    const timer = setInterval(() => setTick(n => n + 1), 5000);
    return () => clearInterval(timer);
  }, []);
  if (!island) return <p>暂时没有可眺望的职业岛。</p>;
  const voice = island.lines[tick % island.lines.length];
  function pan(value) {
    setPosition(Math.max(0, Math.min(last, value)));
  }
  function release(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    setPosition(Math.round);
  }
  return (
    <section className="scope-view">
      <div className="scope-glass" data-dragging={dragging}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, position };
          setDragging(true);
        }}
        onPointerMove={event => {
          if (drag.current?.id === event.pointerId) {
            pan(drag.current.position + (drag.current.x - event.clientX) / event.currentTarget.clientWidth);
          }
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}>
        <div className="scope-shots" aria-hidden="true">
          {islands.map((item, slot) => {
            // Fetch the visible frames and their neighbors; keep the outgoing frame for the fade.
            if (slot < Math.floor(position) - 1 || slot > Math.ceil(position) + 1) return null;
            // Keep the lower layer opaque: only the image above it is faded in.
            const opacity = slot === 0 ? 1 : Math.max(0, Math.min(1, position - slot + 1));
            const offset = 8 * Math.max(-1, Math.min(1, slot - position));
            return <img className="scope-shot" key={item.careerId} draggable="false"
              src={"/" + item.art} alt=""
              style={{ opacity, transform: `translateX(${offset}px) scale(1.075)` }} />;
          })}
        </div>
        <span className="scope-bearing">N {String(Math.round(30 + 120 * position / Math.max(1, last))).padStart(3, "0")}° · 4.0×</span>
        <span className="scope-reticle" aria-hidden="true">＋</span>
      </div>
      <div className="scope-caption" aria-live="polite"><small>{island.region}</small><h3>{island.name}岛</h3></div>
      <p className="scope-voice">
        <span title={voice.text}>{voice.text}</span>
      </p>
      <div className="scope-controls">
        <button className="px-btn" disabled={index === 0} onClick={() => pan(index - 1)}>← 向左扫视</button>
        <span>拖动镜片可扫视</span>
        <button className="px-btn" disabled={index === last} onClick={() => pan(index + 1)}>向右扫视 →</button>
      </div>
    </section>
  );
}

export default function Gear({ name, close }) {
  const router = useRouter();
  const [catalog, setCatalog] = useState({ industries: null, error: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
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
  }, [attempt]);

  function sail(id, careerId) {
    close();
    router.push("/sea/" + id + (careerId ? "/" + careerId : ""));
  }

  function retry() {
    setCatalog({ industries: null, error: false });
    setAttempt((value) => value + 1);
  }

  const { industries, error } = catalog;
  const loading = !industries && (
    <p role="status">
      {error ? <>暂时无法加载海域。 <button className="px-btn" onClick={retry}>重试</button></> : "正在加载海域…"}
    </p>
  );
  if (name === "罗盘") return <Compass industries={industries} sail={sail} close={close} loading={loading} />;

  return (
    <Dialog title={name} close={close} className={name === "地图" ? "atlas-wide" : name === "望远镜" ? "scope-sheet" : ""}>
      {loading}
      {industries && name === "地图" && <Atlas industries={industries} sail={sail} />}
      {industries && name === "罗盘" && <Compass industries={industries} sail={sail} />}
      {industries && name === "望远镜" && <Telescope industries={industries} />}
    </Dialog>
  );
}
