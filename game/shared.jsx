"use client";
import { useEffect, useRef, useId } from "react";
export const boatArt = "/看山坐帆船-透明前景.png";
export function Wind({ port = false }) {
  return (
    <div className={(port ? "port-air " : "") + "sea-air"} aria-hidden="true">
      {Array.from({ length: port ? 10 : 14 }, (_, i) => (
        <i
          key={i}
          style={{
            "--y": (port ? 8 + ((i * 19) % 80) : 9 + ((i * 17) % 78)) + "%",
            "--w": 3 + (i % 5) + "px",
            "--time": 12 + (i % 8) + "s",
            "--delay": ((-i * 7.3) % 16) + "s",
          }}
        />
      ))}
    </div>
  );
}
export function animate(draw) {
  let frame;
  function update(time) {
    draw(time);
    frame = requestAnimationFrame(update);
  }
  frame = requestAnimationFrame(update);
  return () => cancelAnimationFrame(frame);
}
export function Dialog({ title, children, close, className = "", id }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      id={id}
      className={"gear-sheet px-panel " + className}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <header>
        <h2 id={titleId}>{title}</h2>
        <button className="px-btn" aria-label="关闭" onClick={close}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function Source({ source, close }) {
  return (
    <Dialog title="知乎原文溯源" close={close}>
      <strong className="text-[#0066ff]">{source.title}</strong>
      <p>
        {source.author} · {source.date}
      </p>
      <blockquote className="p-3 bg-white border-l-4 border-[#0066ff]">
        {source.excerpt}
      </blockquote>
    </Dialog>
  );
}
