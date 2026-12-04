"use client";
import { useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { createBayRenderer } from "./graphics/bay";
import { boatArt, Wind, animate } from "./shared";
const Gear = dynamic(() => import("./Gear"));
const tools = [
  ["罗盘", "用关键词寻找海域"],
  ["地图", "选海域，查看足迹"],
  ["望远镜", "看看岛上的工作日常"],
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
    const stop = animate(createBayRenderer(water.current, boat.current), 1000 / 15);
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
        <small>知海航图 · 知乎真实职场体验</small>
        <h1>别急着“上岸”，先看看岸上的人</h1>
        <p className="bay-intro">
          我们总把一场成功当作上岸。不如先登上未来的岛，看看毕业后岸上的人真实经历了什么，再选今天的路。
        </p>
      </header>
      <div className="sailing">
        <p className="boat-speech">
          「风起啦，先去看看岸上的人，再决定去哪片海吧？」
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
              aria-label={name}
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
            </button>
            <div className="kit-tip" role="tooltip" id={"tip-" + i}>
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
