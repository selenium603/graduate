"use client";
import {useEffect,useRef,useState} from "react";
import styles from "./CareerBriefDialog.module.css";

export default function CareerProspect({name}){
  const [result,setResult]=useState(null);
  const active=useRef(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  async function load(){
    active.current?.abort();
    const controller=new AbortController();
    active.current=controller;
    const timer=setTimeout(()=>controller.abort(),75000);
    setResult({status:"loading"});
    try{
      const res=await fetch("/api/career-prospect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({occupation:name}),signal:controller.signal});
      const data=await res.json();
      if(active.current===controller)setResult(data);
    }catch{if(active.current===controller)setResult({status:"error"});}
    finally{clearTimeout(timer);}
  }
  return <section className={`${styles.card} ${styles.prospect}`}><h3>职业前景观察</h3>
    <div aria-live="polite">{!result?<p>看看近期变化可能怎样影响未来一至三年的工作。</p>
    :result.status==="ready"?result.items.map((item,i)=><article key={i}><strong>{item.kind} · {item.scope}</strong><p>{item.change}</p><p><b>可能的影响　</b>{item.implication}</p><p><b>判断边界　</b>{item.limit}</p><details><summary>查看依据</summary><blockquote>{item.quote}</blockquote><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} ↗</a></details></article>)
    :result.status==="sources_only"?<><p>知乎已返回相关资料，本次未生成前景判断。你可以先看原文，或重新查询。</p><ul>{result.sources.map(source=><li key={source.url}>{source.kind} · <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a></li>)}</ul></>
    :<p>{({loading:"正在检索近期行业资料…",insufficient_evidence:"目前缺少足够具体的资料，暂不足以判断需求趋势。",rate_limited:"查询较多，请稍后重试。"})[result.status]||"前景资料暂不可用，请稍后重试。"}</p>}</div>
    {(!result||!["loading","ready","insufficient_evidence"].includes(result.status))&&<button type="button" className="px-btn" onClick={load}>{result?"重新查询":"查看前景"}</button>}
  </section>;
}
