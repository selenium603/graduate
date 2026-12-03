"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SEAS } from "./data";
import { useVoyage } from "./Voyage";
import { Dialog } from "./shared";

const regions = [
  ["cs", "计算机海域"],
  ["semi", "半导体海域"],
  ["air", "低空经济海域"],
  ["finance", "金融与泛商科海域"],
  ["energy", "能源海域"],
];
function Atlas({ sail }) {
  const { log } = useVoyage();
  const [notice, setNotice] = useState("");
  function status(id) {
    const sea = SEAS.find((s) => s.id === id);
    if (!sea) return "未开放";
    const count = sea.occupations.filter((o) =>
      log.islands.includes(o.id),
    ).length;
    if (count) return count === sea.occupations.length ? "已探索" : "探索中";
    return log.seas.includes(id) ? "已到访" : "未探索";
  }
  return (
    <>
      <div className="atlas-chart">
        <img src="/像素海域地图.png" alt="职业群岛海图" />
        {regions.map(([id, label], i) => (
          <button
            key={id}
            className="sea-zone"
            data-sea={id}
            aria-label={label}
            onClick={() =>
              status(id) === "未开放"
                ? setNotice(label + " · 未开放")
                : sail(id)
            }
          >
            <span className="sea-name" aria-hidden="true">
              <i
                style={{
                  "--label-width": 12 * label.length + "px",
                  "--row": -i * 16 + "px",
                }}
              />
            </span>
          </button>
        ))}
        <div className="atlas-notice" role="status">
          {notice}
        </div>
      </div>
      <section className="atlas-log">
        <h3>探索记录</h3>
        <div className="atlas-entries">
          {regions.map(([id, label]) => (
            <div key={id} className="atlas-entry">
              <strong>{label}</strong>
              <span>{status(id)}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
function Compass({ sail }) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const unavailable = term.includes("低空") || term.includes("能源");
  const match =
    term &&
    !unavailable &&
    SEAS.find((s) =>
      s.keywords.some(
        (k) => term.includes(k) || (term.length >= 2 && k.includes(term)),
      ),
    );
  const angle = match
    ? match.angle
    : term
      ? ((term.length * 47) % 160) - 80
      : 0;
  return (
    <div className="space-y-3">
      <div className="relative mx-auto w-24 h-24" aria-hidden="true">
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
          <path
            d="M10 2h12v2h4v2h2v4h2v12h-2v4h-2v2h-4v2H10v-2H6v-2H4v-4H2V10h2V6h2V4h4z"
            fill="#c99348"
            stroke="#2c3e32"
            strokeWidth="2"
          />
          <rect x="7" y="7" width="18" height="18" fill="#f7f3e8" />
          <g
            style={{
              transformOrigin: "16px 16px",
              transform: "rotate(" + angle + "deg)",
              transition: "transform .5s",
            }}
          >
            <path fill="#c85a4b" d="M15 6h2v10h-2z" />
            <path fill="#7392ac" d="M15 16h2v10h-2z" />
          </g>
        </svg>
      </div>
      <p role="status">
        {match
          ? "✨ 指针已锁定：" + match.name
          : term
            ? "风向偏离，该海域正在勘探中…"
            : "输入行业关键词，指针将自动锁定风向"}
      </p>
      <input
        aria-label="行业关键词"
        placeholder="输入行业坐标，如计算机、AI、芯片、金融…"
        className="w-full p-2 border-2 border-[#2c3e32]"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="text-xs">
        当前风向参考　
        {SEAS.map((s) => (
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
            <p>「{query}」暂未开放，可先前往以下海域。</p>
            {SEAS.map((s) => (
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
function Telescope({ sail }) {
  const [value, setValue] = useState(
    SEAS[0].id + "/" + SEAS[0].occupations[0].id,
  );
  const [id, job] = value.split("/");
  const occ = SEAS.find((s) => s.id === id).occupations.find(
    (o) => o.id === job,
  );
  return (
    <>
      <label>
        眺望职业岛
        <select value={value} onChange={(e) => setValue(e.target.value)}>
          {SEAS.map((s) => (
            <optgroup key={s.id} label={s.name}>
              {s.occupations.map((o) => (
                <option key={o.id} value={s.id + "/" + o.id}>
                  {o.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <p>{occ.quests[0].scenario}</p>
      <button className="px-btn px-btn-sea" onClick={() => sail(id, job)}>
        前往这座岛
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
  function sail(id, job) {
    close();
    router.push("/sea/" + id + (job ? "/" + job : ""));
  }
  return (
    <Dialog
      title={name}
      close={close}
      className={name === "地图" ? "atlas-wide" : ""}
    >
      {name === "地图" && <Atlas sail={sail} />}
      {name === "罗盘" && <Compass sail={sail} />}
      {name === "望远镜" && <Telescope sail={sail} />}
      {name === "航海手记" && <Journal />}
    </Dialog>
  );
}
