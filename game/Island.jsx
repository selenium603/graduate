"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useVoyage } from "./Voyage";
import VoyageNavActions from "./VoyageNavActions";
import { getCareerReportDesign } from "./career-report-design";

const Report = dynamic(() => import("./Report"));
const Gear = dynamic(() => import("./Gear"));

export default function CareerIsland({ sea, occ, initialReport }) {
  const router = useRouter();
  const frame = useRef(null);
  const [reportOpen, setReportOpen] = useState(initialReport);
  const [gear, setGear] = useState(null);
  const [sceneCompletedCount, setSceneCompletedCount] = useState();
  const { recordIslandCompletion } = useVoyage();
  useEffect(() => {
    function handleSceneAction(event) {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return;
      const type = typeof event.data === "string" ? event.data : event.data?.type;
      if (!["career-island-complete", "career-island-report", "career-island-return"].includes(type)) return;
      if (event.data?.completedCount === 3) recordIslandCompletion(occ.id);
      if (type === "career-island-complete") return;
      if (type === "career-island-return") router.push("/sea/" + sea.id);
      else if ((sea.id === "cs" && occ.id === "llm-algo") || getCareerReportDesign(sea.id, occ.id)) {
        router.push("/sea/" + sea.id + "/" + occ.id + "/report");
      } else {
        setSceneCompletedCount(event.data?.completedCount);
        setReportOpen(true);
      }
    }
    window.addEventListener("message", handleSceneAction);
    return () => window.removeEventListener("message", handleSceneAction);
  }, [occ.id, recordIslandCompletion, router, sea.id]);
  function closeReport() {
    setReportOpen(false);
    if (initialReport) window.history.replaceState(null, "", "/sea/" + sea.id + "/" + occ.id);
  }
  return (
    <main className="island-page career-ui" style={{ paddingBottom: 0, display: "flex", flexDirection: "column", height: "100dvh" }}>
      <link rel="stylesheet" href="/career-island-ui.css" precedence="island-theme" />
      <header className="island-bar">
        <div className="island-row">
          <strong>{sea.name}　›　{occ.name}岛</strong>
          <VoyageNavActions label="岛上航行工具" openTool={setGear} backHref={"/sea/" + sea.id} backLabel="退出登岛">
            {sea.id === "cs" && occ.id === "llm-algo" && (
              <Link className="px-btn" href="/sea/cs/llm-algo/report" prefetch={false}>查看探索报告 →</Link>
            )}
          </VoyageNavActions>
        </div>
      </header>
      <iframe ref={frame} title={occ.name + "岛探索场景"} src={"/llm-island-scene.html?career=" + occ.id}
        style={{ display: "block", width: "min(100%, max(94vw, 640px))", flex: "1 1 0", minHeight: 0, margin: "0 auto", border: 0 }} />
      {gear && <Gear key={gear} name={gear} close={() => setGear(null)} />}
      {reportOpen && <Report occ={occ} sea={sea} close={closeReport} sceneCompletedCount={sceneCompletedCount} />}
    </main>
  );
}
