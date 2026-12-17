"use client";
import { useState } from "react";
import Link, { useLinkStatus } from "next/link";
import forecasts from "./shore-five-year.json";
import shoreEvidence from "./shore-evidence.json";
import { Source } from "./shared";

function LandingLabel() {
  const { pending } = useLinkStatus();
  return <span role="status">{pending ? "正在登岛…" : "登岛，体验这一天 →"}</span>;
}

function LinkedPoint({ title }) {
  const chars = Array.from(title.trimEnd());
  const last = chars.pop();
  return <>{chars.join("")}<span className="letter-link-tail">{last}<span className="letter-link-arrow">↗</span></span></>;
}

export default function ShoreLetter({ sea, occ, close, side }) {
  const [source, setSource] = useState(false);
  const candidates = [...(occ.sources ?? []), occ.source, ...(occ.report?.sources ?? []), ...(occ.quests ?? []).map(q => q.source)];
  const references = [...new Map(candidates.filter(s => s?.url && /^https:\/\/(?:www\.|zhuanlan\.)?zhihu\.com\//.test(s.url)).map(s => [s.url, s])).values()];
  const view = forecasts[occ.id];
  const isBms = occ.id === "bms-algorithm";
  const samples = shoreEvidence[occ.id];
  const featured = samples?.filter(s => s.points.length);
  const counts = featured ? [0, 0, 0] : [23, 6, 3];
  for (const sample of featured ?? []) {
    const sides = new Set(sample.points.map(p => p.side));
    counts[sides.size > 1 ? 2 : sides.has("看好") ? 0 : 1]++;
  }
  const total = counts.reduce((sum, count) => sum + count, 0);
  const head = {
    "llm-algo":"aisf", "ai-product-manager":"chanp", fullstack:"shej",
    "digital-ic":"icsj", "ic-verify":"xpyz", pie:"gyzh",
    "battery-cell-process":"dxgy", "bms-algorithm":"bms", "power-electronics":"dzdl",
  }[occ.id];
  const detailed = isBms || Boolean(samples);
  return (
    <aside className={"shore-letter px-panel animate-pop" + (detailed ? " bms-letter" : "")}
      data-side={side} aria-label={occ.name + "职业速览"}
      onKeyDown={event => {
        if (event.key === "Escape" && !source) {
          event.preventDefault();
          close();
        }
      }}>
      <header className="shore-letter-header">
        <h2>职业速览 <span className="letter-career">{occ.name}</span></h2>
        <button autoFocus type="button" className="letter-close" aria-label="收起职业速览" onClick={close}>×</button>
      </header>
      <article className="letter-body" tabIndex={0} aria-label="职业速览内容">
        <p>{isBms ? "根据电压、电流和温度，估算剩余电量与电池老化程度。" : occ.shortIntro}</p>
        <h2>岛民有话说</h2>
        {detailed && <p className="bms-caption">关于职业前景的不同声音。</p>}
        {view ? ["看好", "担忧"].map((label, i) => (
          <section key={label} className="letter-view">
            <div className="letter-view-head"><h3>{label}{detailed && head && <span className="shore-head"><img src={"/" + head + (i + 1) + ".svg"} alt="" /></span>}{detailed && !isBms && <span aria-hidden="true">•••</span>}{isBms && <>
              <a className="islander-more" aria-label={label + "观点的知乎原文"} href={i === 0
                ? "https://www.zhihu.com/question/500482629/answer/2236086560"
                : "https://www.zhihu.com/question/2101415583719876008/answer/2101440629997826616"} target="_blank" rel="noopener noreferrer">•••</a>
            </>}</h3>
            </div>
            <table><thead><tr><th>观点判断</th><th>一线观察</th></tr></thead>
              <tbody>{view[label].map(point =>
                <tr key={point.title}><td><a href={point.url} target="_blank" rel="noopener noreferrer"><LinkedPoint title={point.title} /></a></td><td>• {point.observation}</td></tr>
              )}</tbody>
            </table>
          </section>
        )) : <><p>{occ.trend5y}</p><p>{occ.obs}</p></>}
        {detailed && <section className="bms-sample">
          <div className="bms-sample-bar" style={{gridTemplateColumns:counts.map(n=>n+"fr").join(" ")}} aria-hidden="true"><i /><i /><i /></div>
          <div className="bms-legend">{["看好","担忧","两面都有"].map((label,i)=><span key={label}>{label} {samples ? counts[i]+" 篇" : (100*counts[i]/total).toFixed(1)+"%"}</span>)}</div>
          <small>{samples ? `采样 ${samples.length} 篇去重知乎内容，按摘录归类：${total} 篇有明确观点，${samples.length-total} 篇未计入比例。` : "按 50 条知乎回答摘录归类，32 条可判断，18 条未计入。"}</small>
        </section>}
        {!detailed && references.length > 0 && <button className="px-btn" onClick={() => setSource(true)}>查看知乎原文溯源 ↗</button>}
      </article>
      <footer>
        {occ.report ? (
          <Link className="px-btn px-btn-grass block text-center" href={"/sea/" + sea.id + "/" + occ.id}>
            <LandingLabel />
          </Link>
        ) : <p>职业体验准备中</p>}
      </footer>
      {source && <Source source={references} close={() => setSource(false)} />}
    </aside>
  );
}
