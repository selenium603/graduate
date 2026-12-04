"use client";
import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Gear from "./Gear";
import shoreEvidence from "./shore-evidence.json";
import { archipelagos } from "./data";
import { drawPorts } from "./graphics/ports";
import { useVoyage } from "./Voyage";
import { Wind, Source, boatArt, animate } from "./shared";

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
  "industry-res": ["协调服务能让居家照护更贴合日常", "同样是送餐，两户人家需要的时间不同。", "一次变更牵动多人", "改了送达时间，还要及时通知家属和上门人员。"],
  monetization: ["小改动可以让生活更方便", "试坐换鞋凳，能看出高度是否适合住户。", "好方案也受现场条件约束", "老房空间、施工预算和后续维修都要兼顾。"],
  "quant-data": ["观察日常使用能发现产品机会", "把辅具带回家试用，能发现展厅里看不到的问题。", "单项指标很难代表体验", "样车很轻，但折好以后仍可能挡住玄关柜。"],
};

function ShoreLetter({ sea, occ, close }) {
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
  const head = {"llm-algo":"aisf","ai-product-manager":"chanp",fullstack:"shej"}[occ.id];
  const detailed = isBms || Boolean(samples);
  return (
    <aside className={"shore-letter px-panel animate-pop" + (detailed ? " bms-letter" : "")} aria-label={occ.name + "职业速览"}>
      <article className="letter-body">
        <button className="letter-close" aria-label="收起职业速览" onClick={close}>×</button>
        <h2>职业速览 <span className="letter-career">{occ.name}</span></h2>
        <p>{isBms ? "根据电压、电流和温度，估算剩余电量与电池老化程度。" : occ.shortIntro}</p>
        <h2>岛民有话说</h2>
        {detailed && <p className="bms-caption">关于职业前景的不同声音。</p>}
        {view ? ["看好", "担忧"].map((label, i) => (
          <section key={label} className="letter-view">
            <div className="letter-view-head"><h3>{label}{head && <><span className="shore-head"><img src={"/"+head+(i+1)+".svg"} alt="" /></span><span aria-hidden="true">•••</span></>}{isBms && <>
              <img className="bms-islander" src={i === 0 ? "/bms-straw-hat.svg" : "/bms-gray-hat.svg"} alt="" />
              <a className="islander-more" aria-label={label + "观点的知乎原文"} href={i === 0
                ? "https://www.zhihu.com/question/500482629/answer/2236086560"
                : "https://www.zhihu.com/question/2101415583719876008/answer/2101440629997826616"} target="_blank" rel="noopener noreferrer">•••</a>
            </>}</h3>
            </div>
            <table><thead><tr><th>观点判断</th><th>一线观察</th></tr></thead>
              <tbody>{samples ? featured.flatMap(s => s.points.filter(p => p.side === label).map(p =>
                <tr key={s.url+p.title}><td><a href={s.url} target="_blank" rel="noopener noreferrer" title={p.quote}>{p.title} ↗</a></td><td>• {p.observation}</td></tr>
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
              ][i][j]}>{point} ↗</a></td><td>• {observation}</td></tr>)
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
            close={() => setSelected(null)}
          />
        )}
      </div>
      {compass && <Gear name="罗盘" close={() => setCompass(false)} />}
    </main>
  );
}
