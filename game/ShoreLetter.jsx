"use client";
import { useState } from "react";
import Link from "next/link";
import shoreEvidence from "./shore-evidence.json";
import { Source } from "./shared";

const islandViews = {
  "llm-algo": ["模型进入真实业务", "退款规则一变，就要重新检查模型的回答。", "演示成功容易，稳定上线难", "同一个问题换种问法，答案可能就变了。"],
  "ai-product-manager": ["能把需求变成可验证的功能", "客服助手是否好用，可以拿真实工单来测。", "需求常常互相冲突", "上线时间、回答质量和人工接手成本要一起考虑。"],
  fullstack: ["新工具拓宽设计空间", "设计师可以更快做出不同的界面原型供人试用。", "生成图还要能用", "字能不能读清、用户能不能找到入口，都要实际试。"],
  "digital-ic": ["产品需要专门的电路规则", "投票器连按两次和长按一次，需要两种不同的响应。", "小歧义会变成硬件问题", "如果没人说明长按算几票，电路可能每拍都加一。"],
  "ic-verify": ["复杂芯片需要更多边界测试", "只差一个节拍，就能测出响应是否超时。", "通过测试也会有遗漏", "数据少一位时，接收端仍可能误报收齐。"],
  pie: ["懂多个工序的人能帮团队定位异常", "把膜厚记录和换件时间对齐，就能找到排查线索。", "找到线索离确认原因还有距离", "两件事发生在同一天，还需要其他批次作对照。"],
  "battery-cell-process": ["小幅工艺改进能影响整批电芯", "对照同一卷材料的中心和边缘，能找出厚度偏差。", "赶交期时也需要留足复测时间", "两卷复测通过，第三卷仍要单独确认。"],
  "bms-algorithm": ["上层算法和底层开发都有前景", "上层用电池模型估算状态；底层做驱动和通信，经验也能用在其他车载设备上。", "第一份工作的方向可能影响转岗选择", "一位比较 BMS 系统岗与电力电子嵌入式岗的答主，更看重后者跨行业择业的空间。"],
  "power-electronics": ["效率、温度都有机会通过设计改善", "把不同负载的记录放在一起，可以看出发热差异。", "平均读数容易掩盖异常", "平均电压正常，开关瞬间仍可能出现尖峰。"],
};

function LinkedPoint({ title }) {
  const chars = Array.from(title.trimEnd());
  const last = chars.pop();
  return <>{chars.join("")}<span className="letter-link-tail">{last}<span className="letter-link-arrow">↗</span></span></>;
}

export default function ShoreLetter({ sea, occ, close }) {
  const [source, setSource] = useState(false);
  const candidates = [...(occ.sources ?? []), occ.source, ...(occ.report?.sources ?? []), ...(occ.quests ?? []).map(q => q.source)];
  const references = [...new Map(candidates.filter(s => s?.url && /^https:\/\/(?:www\.|zhuanlan\.)?zhihu\.com\//.test(s.url)).map(s => [s.url, s])).values()];
  const view = islandViews[occ.id];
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
    <aside className={"shore-letter px-panel animate-pop" + (detailed ? " bms-letter" : "")} aria-label={occ.name + "职业速览"}>
      <header className="shore-letter-header">
        <h2>职业速览 <span className="letter-career">{occ.name}</span></h2>
        <button type="button" className="letter-close" aria-label="收起职业速览" onClick={close}>×</button>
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
              <tbody>{samples ? featured.flatMap(s => s.points.filter(p => p.side === label).map(p =>
                <tr key={s.url+p.title}><td><a href={s.url} target="_blank" rel="noopener noreferrer" title={p.quote}><LinkedPoint title={p.title} /></a></td><td>• {p.observation}</td></tr>
              )).slice(0,3) : isBms ? (i === 0 ? [
                ["上层算法有发展空间", "用电池模型解释电量变化"],
                ["底层技能可以迁移", "驱动、通信经验也适用于其他车载设备"],
                ["车企对算法人才有需求", "有答主看好电动车发展带来的 BMS 算法机会"],
              ] : [
                ["转岗方向要提前考虑", "有答主认为电力电子嵌入式的择业面更广"],
                ["部分研发岗入行门槛高", "有求职建议提到，头部算法岗优先考虑硕士"],
                ["成熟产品的改进空间受限", "有从业者更看好电芯材料研发的成长空间"],
              ]).map(([point, observation], j) => <tr key={point}><td><a target="_blank" rel="noopener noreferrer" href={"https://www.zhihu.com/question/" + [
                ["500482629/answer/2236086560","500482629/answer/2236086560","542263802/answer/3609743639"],
                ["2101415583719876008/answer/2101440629997826616","666347553/answer/2075583253998724773","542263802/answer/2597140312"]
              ][i][j]}><LinkedPoint title={point} /></a></td><td>• {observation}</td></tr>)
                : <tr><td>{view[i*2]}</td><td>{view[i*2+1]}</td></tr>}</tbody>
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
            登岛，体验这一天 →
          </Link>
        ) : <p>职业体验准备中</p>}
      </footer>
      {source && <Source source={references} close={() => setSource(false)} />}
    </aside>
  );
}
