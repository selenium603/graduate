"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { legacyCareerIds } from "./career-ids.mjs";
import { isOpenIndustry } from "./industries";
import { getBestWorkdayCount } from "./island-progress.mjs";
import VoyageEnding from "./VoyageEnding";
import { allOpenIslandsComplete, isVoyageHarbor, shouldPromptVoyageEnding, voyageCatalogKey } from "./voyage-ending.mjs";
const Context = createContext(null);
const prefix = "zhihai-bay-";
function read(key) {
  try {
    return localStorage.getItem(prefix + key) || "";
  } catch {
    return "";
  }
}
function write(key, value) {
  try {
    localStorage.setItem(prefix + key, value);
    return true;
  } catch {
    return false;
  }
}
export const useVoyage = () => useContext(Context);
export function VoyageProvider({ children, openSeaIds, openCareerIds, publicIndustries }) {
  const [log, setLog] = useState({ seas: [], islands: [], note: "", completedIslands: [] });
  const reflectionKey = "reflection-v1:" + voyageCatalogKey(openCareerIds);
  const [reflection, setReflection] = useState(null);
  const [ending, setEnding] = useState(null);
  const current = useRef(log);
  const pathname = usePathname();
  const [quests, setQuests] = useState({});
  const [checks, setChecks] = useState({});
  useEffect(() => {
    const restore = () => {
      const islandIds = read("islands").split(",").filter(Boolean);
      let completedIslands = [];
      try { completedIslands = openCareerIds.filter(id => getBestWorkdayCount(localStorage, id) === 3); } catch {}
      const islands = [...new Set([...islandIds.map(id => legacyCareerIds.get(id) ?? id), ...completedIslands])];
      setReflection(read(reflectionKey));
      current.current = {
        seas: read("seas").split(",").filter(Boolean),
        islands,
        completedIslands,
        note: read("note"),
      };
      setLog(current.current);
    };
    restore();
    window.addEventListener("storage", restore);
    return () => window.removeEventListener("storage", restore);
  }, [openCareerIds, reflectionKey]);
  useEffect(() => {
    const sea = pathname.match(/^\/sea\/([^/]+)(?:\/|$)/)?.[1];
    if (isOpenIndustry(sea)) record("seas", sea);
  }, [pathname]);
  const atHarbor = isVoyageHarbor(pathname, openSeaIds);
  const voyageComplete = allOpenIslandsComplete(openCareerIds, log.completedIslands);
  useEffect(() => {
    if (!atHarbor || !voyageComplete) setEnding(null);
    if (reflection !== null && shouldPromptVoyageEnding({
      pathname, openSeaIds, openIds: openCareerIds, completedIds: log.completedIslands, reflection,
    })) {
      write(reflectionKey, "seen");
      setReflection("seen");
      setEnding("question");
    }
  }, [atHarbor, voyageComplete, pathname, reflection, reflectionKey, openSeaIds, openCareerIds, log.completedIslands]);
  function recordIslandCompletion(id) {
    if (!openCareerIds.includes(id)) return;
    const previous = current.current;
    if (previous.completedIslands.includes(id) && previous.islands.includes(id)) return;
    const completedIslands = [...new Set([...previous.completedIslands, id])];
    const islands = [...new Set([...previous.islands, id])];
    current.current = { ...previous, completedIslands, islands };
    setLog(current.current);
    write("islands", islands.join(","));
  }
  function chooseEnding(choice) {
    write(reflectionKey, choice);
    setReflection(choice);
    setEnding(choice === "none" ? "guide" : null);
  }
  function reviewVoyage() {
    if (voyageComplete && atHarbor) setEnding(reflection === "none" ? "guide" : "question");
  }
  function save(key, value) {
    current.current = { ...current.current, [key]: value };
    setLog(current.current);
    return write(key, Array.isArray(value) ? value.join(",") : value);
  }
  function record(key, id) {
    const ids = current.current[key];
    if (!ids.includes(id)) save(key, [...ids, id]);
  }
  function complete(id, index) {
    setQuests((prev) => {
      const list = prev[id] || [];
      return list.includes(index) ? prev : { ...prev, [id]: [...list, index] };
    });
  }
  return (
    <Context.Provider
      value={{
        publicIndustries,
        log,
        save,
        record,
        recordIslandCompletion,
        voyageComplete,
        reviewVoyage,
        quests,
        complete,
        checks,
        setChecks,
      }}
    >
      {children}
      {ending && voyageComplete && atHarbor && <VoyageEnding guide={ending === "guide"}
        onChoice={chooseEnding} onClose={() => setEnding(null)} onReview={() => setEnding("question")} />}
    </Context.Provider>
  );
}
