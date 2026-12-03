"use client";
import { useLayoutEffect, useRef, useState } from "react";
import Gear from "./Gear";
import { createBayRenderer } from "./graphics/bay";
import { boatArt, Wind, animate } from "./shared";
const tools = [
  ["罗盘", "输入行业关键词，校准航向。"],
  ["地图", "查看到访记录，选择下一片海域。"],
  ["望远镜", "眺望职业岛上的工作片段。"],
  ["航海手记", "记下探索中发现的兴趣和疑问。"],
];
export default function Home() {
  const water = useRef(null),
    boat = useRef(null);
  const [gear, setGear] = useState(null),
    [tip, setTip] = useState(null);
  const keyboard = useRef(false);
  useLayoutEffect(() => {
    const key = (e) => {
      keyboard.current = e.key === "Tab";
    };
    const pointer = () => {
      keyboard.current = false;
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", pointer);
    const stop = animate(createBayRenderer(water.current, boat.current));
    return () => {
      stop();
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", pointer);
    };
  }, []);
  return (
    <main className="bay-home">
      <Wind />
      <canvas className="bay-ripples" ref={water} aria-hidden="true" />
      <header className="bay-heading">
        <small>知海航图 · 知乎一线经验职业探索</small>
        <h1>先看清未来五年的岛，再选今天的路</h1>
      </header>
      <div className="sailing">
        <p className="boat-speech px-panel-sm">
          「风起啦，要校准罗盘，去哪片海看看？」
        </p>
        <img ref={boat} src={boatArt} alt="看山坐在迎风的帆船上" />
      </div>
      <nav
        aria-label="航海道具"
        className="bay-kit"
        onPointerLeave={() => setTip(null)}
      >
        {tools.map(([name, desc], i) => (
          <div
            key={name}
            className="kit-slot"
            data-tip={!gear && tip === name ? "" : undefined}
            onPointerMove={(e) => {
              if (e.pointerType !== "touch") setTip(name);
            }}
          >
            <button
              className="kit-button"
              aria-describedby={"tip-" + i}
              aria-haspopup="dialog"
              onFocus={() => {
                if (keyboard.current) setTip(name);
              }}
              onBlur={() => setTip(null)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setTip(null);
              }}
              onClick={() => {
                keyboard.current = false;
                setTip(null);
                setGear(name);
              }}
            >
              <img src={"/航海道具/" + name + ".png"} alt="" />
              {name}
            </button>
            <div className="kit-tip px-panel-sm" role="tooltip" id={"tip-" + i}>
              <strong>{name}</strong>
              {desc}
            </div>
          </div>
        ))}
      </nav>
      {gear && <Gear name={gear} close={() => setGear(null)} />}
    </main>
  );
}
