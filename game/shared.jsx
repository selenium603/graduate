"use client";
import { useEffect, useRef, useId } from "react";
export const boatArt = "/kanshan-sailboat.webp";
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
export function animate(draw, interval = 0) {
  let frame;
  let lastFrame = -Infinity;
  function update(time) {
    if (time - lastFrame >= interval - 1) {
      lastFrame = time;
      draw(time);
    }
    frame = requestAnimationFrame(update);
  }
  frame = requestAnimationFrame(update);
  return () => cancelAnimationFrame(frame);
}
export function Dialog({ title, titleIcon, children, close, className = "", id, pending = false }) {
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
        <h2 id={titleId}>{titleIcon}{title}<span role="status">{pending ? " · 正在出航…" : ""}</span></h2>
        <button className="px-btn" aria-label="关闭" onClick={close}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function EvidenceLinks({ sources }) {
  const links = sources.filter((item) => item.url);
  if (!links.length) return null;
  return (
    <ul className="space-y-2 text-xs my-2">
      {links.map((item) => (
        <li key={item.url}>
          <a className="text-blue-800 underline" href={item.url} target="_blank" rel="noopener noreferrer">
            {item.title} ↗
          </a>
          {(item.author || item.date) && (
            <span className="block">{[item.author, item.date].filter(Boolean).join(" · ")}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Source({ source, close }) {
  const items = Array.isArray(source) ? source : [source];
  return (
    <Dialog title="知乎原文溯源" close={close}>
      <div className="space-y-4">
        {items.map((item) => (
          <section key={item.url ?? item.title}>
            <strong className="text-[#0066ff]">
              {item.url ? (
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.title} ↗
                </a>
              ) : item.title}
            </strong>
            <p>{item.author} · {item.date}</p>
            {item.excerpt && (
              <blockquote className="p-3 bg-white border-l-4 border-[#0066ff]">
                {item.excerpt}
              </blockquote>
            )}
          </section>
        ))}
      </div>
    </Dialog>
  );
}
