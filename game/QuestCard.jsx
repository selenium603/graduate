"use client";
import { useState } from "react";
import { EvidenceLinks } from "./shared";

export default function QuestCard({ quest, done, complete }) {
  const [choice, setChoice] = useState(null);
  return (
    <article className="island-card perspective-1000">
      <div className={"flip-inner grid " + (choice ? "is-flipped" : "")}>
          <div className="flip-face island-face [grid-area:1/1]" inert={!!choice}>
            <div className="flex justify-between items-center gap-2"><span className="px-badge">职业微抉择</span><small>{done ? "✓ 已体验" : "待体验"}</small></div>
            <h3>{quest.period}</h3>
            <p>{quest.scenario}</p>
            <div className="grid gap-3">
              {quest.choices.map((c) => (
                <button
                  key={c.label}
                  className="px-btn bg-white text-left"
                  onClick={() => {
                    complete();
                    setChoice(c);
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-center">
              没有标准答案，选一个更贴近你直觉的做法
            </p>
          </div>
          {choice && (
            <div className="flip-face island-face island-back [grid-area:1/1] [transform:rotateY(180deg)]">
              <strong>
                获得纪念物：{quest.memento.icon} {quest.memento.name}
              </strong>
              <p>{choice.reply}</p>
              <div className="p-3 bg-[#FEF3E2] border-2 border-[#C99348]">
                <strong>💌 知乎从业者的真实成就瞬间</strong>
                <p>{quest.source ? quest.joy : "“" + quest.joy + "”"}</p>
                {quest.source && <EvidenceLinks sources={[quest.source]} />}
              </div>
              <button className="px-btn px-btn-grass" onClick={() => setChoice(null)}>
                已收进小背包 · 翻回题面 ↻
              </button>
            </div>
          )}
      </div>
    </article>
  );
}
