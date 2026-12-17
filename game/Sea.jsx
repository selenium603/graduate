"use client";
import { useLayoutEffect, useRef, useState } from "react";
import VoyageNavActions from "./VoyageNavActions";
import dynamic from "next/dynamic";
import { drawPorts } from "./graphics/ports";
import { useVoyage } from "./Voyage";
import { Wind, boatArt, animate } from "./shared";

const Gear = dynamic(() => import("./Gear"));
const ShoreLetter = dynamic(() => import("./ShoreLetter"));

export default function Sea({ sea, chart }) {
  const stage = useRef(null),
    boat = useRef({ x: 0.14, y: 0.76, facing: 1 });
  const [ready, setReady] = useState(false),
    [docked, setDocked] = useState(null),
    [destination, setDestination] = useState(null),
    [collapsed, setCollapsed] = useState(false),
    [gear, setGear] = useState(null);
  const { log, voyageComplete, reviewVoyage } = useVoyage();
  const index = sea.occupations.findIndex(o => o.id === docked);
  const occ = !collapsed && sea.occupations[index];
  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const element = stage.current;
    const sprite = element.querySelector(".port-boat");
    const water = element.querySelector("canvas").getContext("2d");
    setReady(true);
    function arrive(id) {
      setDestination(null);
      setDocked(id);
    }
    return animate(
      (now) => drawPorts(sprite, water, boat.current, chart.ports, now, motion.matches, arrive),
      1000 / 30,
    );
  }, [chart]);
  function closeLetter() {
    setCollapsed(true);
    stage.current.querySelector('[data-docked]')?.focus({ preventScroll: true });
  }
  function sail(index) {
    const vessel = boat.current,
      id = sea.occupations[index].id;
    if (vessel.destination === id) return;
    setCollapsed(false);
    if (docked === id) return;
    const [x, y] = chart.ports[index].dock;
    const approach = index === 2 ? 0.88 : x;
    vessel.route = [
      [vessel.x >= 0.79 ? 0.88 : vessel.x, 0.9],
      [approach, 0.9],
      [approach, y],
      [x, y],
    ];
    vessel.destination = id;
    setDestination(sea.occupations[index]);
    vessel.lastTime = performance.now();
    setDocked(null);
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
        <VoyageNavActions label="海域航行工具" openTool={setGear} backHref="/" backLabel="返回首页">
          {voyageComplete && <button className="px-btn" type="button" onClick={reviewVoyage}>航行回顾</button>}
        </VoyageNavActions>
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
                  disabled={!ready}
                  aria-expanded={occ?.id === o.id}
                  data-docked={docked === o.id || undefined}
                  data-sailing={destination?.id === o.id || undefined}
                  onFocus={() => { if (occ && docked !== o.id) setCollapsed(true); }}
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
                    {destination?.id === o.id ? "⚑ " : explored ? "✓ " : ""}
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
        <p className="sail-status" role="status">
          {destination ? "正在前往 " + destination.name + "岛" : null}
        </p>
        {occ && (
          <ShoreLetter
            key={occ.id}
            sea={sea}
            occ={occ}
            side={chart.ports[index].dock[0] > 0.5 ? "left" : "right"}
            close={closeLetter}
          />
        )}
      </div>
      {gear && <Gear name={gear} close={() => setGear(null)} />}
    </main>
  );
}
