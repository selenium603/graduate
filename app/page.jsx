import { preload } from "react-dom";
import Home from "../game/Home";

export default function Page() {
  preload("/morning-bay.webp", { as: "image", fetchPriority: "high" });
  return <Home />;
}
