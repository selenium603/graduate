"use client";
import { useEffect, useRef } from "react";
import styles from "./VoyageEnding.module.css";

export default function VoyageEnding({ guide, onChoice, onClose, onReview }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    if (!el.open) el.showModal();
    return () => { if (el.open) el.close(); };
  }, []);
  useEffect(() => { heading.current?.focus(); }, [guide]);
  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="voyage-ending-title"
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <div className={styles.inside}>
        <button type="button" className={styles.close} aria-label="关闭这趟航行的回顾" onClick={onClose}>×</button>
        <p className={styles.kicker}><span aria-hidden="true">🧭 </span>航行回顾</p>
        <h2 id="voyage-ending-title" ref={heading} tabIndex={-1}>
          {guide ? "下一站，不一定在海图上" : "这趟航行，有哪座岛让你想再了解一点？"}
        </h2>
        {guide ? <>
          <p>你已经走完目前开放的岛屿。如果暂时没有哪座岛让你心动，可能只是这张海图还没画到你喜欢的方向。知道什么不适合自己，也是这趟航行的收获。</p>
          <p>不妨想想，最近做什么时你会忘记看时间？选一件你愿意再做一次的事，试个小项目，或者找一位正在做这件事的人聊聊。</p>
          <div className={styles.actions}>
            <button className="px-btn px-btn-grass" type="button" onClick={onClose}>回到海图</button>
            <button className="px-btn" type="button" onClick={onReview}>修改选择</button>
          </div>
        </> : <>
          <p>目前开放的岛屿都走过了。你可以先记下此刻的感受，不用急着选一个职业。</p>
          <div className={styles.actions}>
            <button className="px-btn px-btn-grass" type="button" onClick={() => onChoice("interested")}>有想继续了解的</button>
            <button className="px-btn" type="button" onClick={() => onChoice("none")}>暂时没有</button>
            <button className="px-btn" type="button" onClick={onClose}>还没想好</button>
          </div>
        </>}
      </div>
    </dialog>
  );
}
