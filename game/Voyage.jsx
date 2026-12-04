"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { legacyCareerIds } from "./career-ids.mjs";
import { isOpenIndustry } from "./industries";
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
export function VoyageProvider({ children }) {
  const [log, setLog] = useState({ seas: [], islands: [], note: "" });
  const current = useRef(log);
  const pathname = usePathname();
  const [quests, setQuests] = useState({});
  const [checks, setChecks] = useState({});
  const [chats, setChats] = useState({});
  useEffect(() => {
    const restore = () => {
      const islandIds = read("islands").split(",").filter(Boolean);
      const islands = [...new Set(islandIds.map((id) => legacyCareerIds.get(id) ?? id))];
      current.current = {
        seas: read("seas").split(",").filter(Boolean),
        islands,
        note: read("note"),
      };
      setLog(current.current);
    };
    restore();
    window.addEventListener("storage", restore);
    return () => window.removeEventListener("storage", restore);
  }, []);
  useEffect(() => {
    const sea = pathname.match(/^\/sea\/([^/]+)(?:\/|$)/)?.[1];
    if (sea === "finance" || isOpenIndustry(sea)) record("seas", sea);
  }, [pathname]);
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
        log,
        save,
        record,
        quests,
        complete,
        checks,
        setChecks,
        chats,
        setChats,
      }}
    >
      {children}
    </Context.Provider>
  );
}
