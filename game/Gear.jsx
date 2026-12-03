"use client";
import { useEffect, useState } from "react";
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
      <label className="block text-sm">
        行业关键词
        <input
          className="w-full border-2 p-2 mt-1"
          placeholder="例如：算法、芯片、康复"
          value={query}
          onChange={(event) => { setQuery(event.target.value); setNotice(""); }}
        />
      </label>
      <MatchDescription query={query} matches={matches} />
      <div className="atlas-chart">
        <img src="/像素海域地图.png" alt="职业群岛海图" />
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
              <span className="sea-name">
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
              <div><strong>{industry.name}</strong><br /><small>{industry.scope}</small></div>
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
  const matches = matchIndustries(query, industries);
  const matched = new Set(matches.map((industry) => industry.id));
  const openMatches = openIndustries(matches);
  const available = openMatches.length ? openMatches : openIndustries(industries);
  const term = query.trim();
  const angle = matches[0]?.angle ?? (term ? ((term.length * 47) % 160) - 80 : 0);

  return (
    <div className="space-y-3">
      <div className="relative mx-auto w-24 h-24" aria-hidden="true">
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
          <path
            d="M10 2h12v2h4v2h2v4h2v12h-2v4h-2v2h-4v2H10v-2H6v-2H4v-4H2V10h2V6h2V4h4z"
            fill="#c99348" stroke="#2c3e32" strokeWidth="2"
          />
          <rect x="7" y="7" width="18" height="18" fill="#f7f3e8" />
          <g style={{ transformOrigin: "16px 16px", transform: "rotate(" + angle + "deg)", transition: "transform .5s" }}>
            <path fill="#c85a4b" d="M15 6h2v10h-2z" />
            <path fill="#7392ac" d="M15 16h2v10h-2z" />
          </g>
        </svg>
      </div>
      <input
        aria-label="行业关键词"
        placeholder="输入行业坐标，例如：大模型、芯片、医疗"
        className="w-full p-2 border-2 border-[#2c3e32]"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <MatchDescription query={query} matches={matches} />
      <ul className="space-y-2 text-xs" aria-label="推荐海域">
        {industries.map((industry) => (
          <li key={industry.id} className={"flex items-center gap-2 px-2 py-1 " + (matched.has(industry.id) ? "bg-[#e6edb1]" : "")}>
            <button type="button" className="underline" onClick={() => setQuery(industry.name)}>{industry.name}</button>
            <span>{industryStatusLabels[industry.status]}</span>
            {matched.has(industry.id) && <strong>已匹配</strong>}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        {available.map((industry) => (
          <button key={industry.id} className="px-btn px-btn-grass" onClick={() => sail(industry.id)}>
            前往{industry.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function Telescope({ industries, sail }) {
  const available = openIndustries(industries);
  const first = available[0];
  const [value, setValue] = useState(first.id + "/" + first.careers[0].careerId);
  const [industryId, careerId] = value.split("/");
  const career = available.find(({ id }) => id === industryId).careers.find((item) => item.careerId === careerId);

  return (
    <>
      <label>
        眺望职业岛
        <select value={value} onChange={(event) => setValue(event.target.value)}>
          {available.map((industry) => (
            <optgroup key={industry.id} label={industry.name}>
              {industry.careers.map((item) => (
                <option key={item.careerId} value={industry.id + "/" + item.careerId}>{item.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <p>{career.preview}</p>
      <button className="px-btn px-btn-sea" onClick={() => sail(industryId, career.experienceAvailable ? careerId : undefined)}>
        {career.experienceAvailable ? "前往这座岛" : "前往该海域"}
      </button>
    </>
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
    <Dialog title={name} close={close} className={name === "地图" ? "atlas-wide" : ""}>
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
