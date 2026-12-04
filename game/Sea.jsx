"use client";
import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Gear from "./Gear";
import { archipelagos } from "./data";
import { drawPorts } from "./graphics/ports";
import { useVoyage } from "./Voyage";
import { Wind, Source, boatArt, animate } from "./shared";

function ShoreLetter({ sea, occ, art, close }) {
  const [source, setSource] = useState(false);
  const references = occ.sources ?? (occ.source ? [occ.source] : []);
  const position = ["0% 39%", "52% 73%", "100% 27%"][
    sea.occupations.indexOf(occ)
  ];
  return (
    <aside
      className="shore-letter px-panel animate-pop"
      aria-label={occ.name + "的岸边来信"}
    >
      <div
        className="letter-picture"
        style={{
          backgroundImage: 'url("/' + art + '")',
          backgroundPosition: position,
        }}
      >
        <button
          className="letter-close"
          aria-label="收起岸边来信"
          onClick={close}
        >
          ×
        </button>
      </div>
      <article className="letter-body">
        <p>看山，你来得正好。</p>
        <p>
          {occ.id === "ai-product-manager"
            ? "下午就要演示了，客服助手却还在一本正经地答错。你会先翻它检索到的资料，还是先检查它答错过哪些问题？"
            : occ.shoreScenario ?? occ.quests?.[0]?.scenario ?? occ.shortIntro}
        </p>
        <p className="letter-sign">{occ.letterCredit ?? "—— 岛上的" + occ.name}</p>
        <details>
          <summary>查看职业前景与一线观察</summary>
          {!occ.report && occ.funTitle && <span className="px-badge bg-[#e0e8bf]">{occ.funTitle}</span>}
          <h3>职业速览</h3>
          <p>{occ.shortIntro}</p>
          <h3>未来五年前景</h3>
          <p>{occ.trend5y}</p>
          <h3>一线观察</h3>
          <p>{occ.obs}</p>
          <p>{occ.conclusion}</p>
          {references.length > 0 && (
            <button className="px-btn" onClick={() => setSource(true)}>
              查看知乎原文溯源 ↗
            </button>
          )}
        </details>
      </article>
      <footer>
        {occ.report ? (
          <Link className="px-btn px-btn-grass block text-center" href={"/sea/" + sea.id + "/" + occ.id}>
            登岛，体验这一天 →
          </Link>
        ) : <p>职业体验准备中</p>}
      </footer>
      {source && <Source source={occ.sources ?? occ.source} close={() => setSource(false)} />}
    </aside>
  );
}
export default function Sea({ sea }) {
  const stage = useRef(null),
    boat = useRef({ x: 0.14, y: 0.76, facing: 1 });
  const [selected, setSelected] = useState(null),
    [compass, setCompass] = useState(false);
  const { log } = useVoyage();
  const chart = archipelagos[sea.id];
  const occ = sea.occupations.find((o) => o.id === selected);
  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const element = stage.current;
    const sprite = element.querySelector(".port-boat");
    const water = element.querySelector("canvas").getContext("2d");
    return animate(
      (now) => drawPorts(sprite, water, boat.current, chart.ports, now, motion.matches, setSelected),
      1000 / 30,
    );
  }, [chart]);
  function sail(index) {
    const vessel = boat.current,
      id = sea.occupations[index].id;
    if (vessel.destination === id) return;
    const [x, y] = chart.ports[index].dock;
    const approach = index === 2 ? 0.88 : x;
    vessel.route = [
      [vessel.x >= 0.79 ? 0.88 : vessel.x, 0.9],
      [approach, 0.9],
      [approach, y],
      [x, y],
    ];
    vessel.destination = id;
    vessel.lastTime = performance.now();
    setSelected(null);
  }
  return (
    <main className="flex flex-col h-screen overflow-hidden relative ports-page">
      <header className="shrink-0 z-20 bg-[#F7F3E8] border-b-[3px] border-[#2C3E32] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <strong>当前海域：{sea.name}</strong>
          <span className="px-badge bg-[#C8E06C]/45">
            已探索{" "}
            {sea.occupations.filter((o) => log.islands.includes(o.id)).length}/
            {sea.occupations.length} 座岛
          </span>
        </div>
        <div className="flex gap-2 text-xs">
          <button className="px-btn" onClick={() => setCompass(true)}>
            🧭 校准罗盘换海
          </button>
          <Link className="px-btn" href="/">
            返回首页
          </Link>
        </div>
      </header>
      <div className="flex-1 relative overflow-hidden">
        <div className="island-scene">
          <div className="island-stage" ref={stage}>
            <img
              className="island-art"
              src={"/" + chart.art}
              alt={sea.name + "职业群岛"}
            />
            <canvas
              className="port-waves"
              width="384"
              height="192"
              aria-hidden="true"
            />
            <Wind port />
            {sea.occupations.map((o, i) => {
              const [x, y, w, h] = chart.ports[i].area;
              const explored = log.islands.includes(o.id);
              return (
                <button
                  className="port-target"
                  key={o.id}
                  aria-label={explored ? o.name + "，已探索" : undefined}
                  onClick={() => sail(i)}
                  style={{
                    left: x + "%",
                    top: y + "%",
                    width: w + "%",
                    height: h + "%",
                  }}
                >
                  <span>
                    {explored ? "✓ " : ""}
                    {o.name}
                  </span>
                </button>
              );
            })}
            <div className="port-boat">
              <img src={boatArt} alt="看山坐帆船" />
            </div>
          </div>
        </div>
        {occ && (
          <ShoreLetter
            key={occ.id}
            sea={sea}
            occ={occ}
            art={chart.art}
            close={() => setSelected(null)}
          />
        )}
      </div>
      {compass && <Gear name="罗盘" close={() => setCompass(false)} />}
    </main>
  );
}
