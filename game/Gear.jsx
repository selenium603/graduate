"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SEAS, matchCompassSea } from "./data";
import { useVoyage } from "./Voyage";
import { Dialog } from "./shared";

const regions = [
  [SEAS[0].id, SEAS[0].name],
  [SEAS[1].id, SEAS[1].name],
  ["air", "低空经济海域"],
  [SEAS[2].id, SEAS[2].name],
  ["energy", "新能源产业海域"],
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
        {regions.map(([id, label]) => (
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
              {label}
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
  const destination = matchCompassSea(term);
  const match = destination?.id ? destination : null;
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
            <p>也可以直接选择已开放的海域。</p>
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
      <p>{occ.shoreScenario ?? occ.quests[0].scenario}</p>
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
