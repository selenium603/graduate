import { preload } from "react-dom";
import Home from "../game/Home";

export default function Page() {
  preload("/清晨海湾-纯背景.webp", { as: "image", fetchPriority: "high" });
  return <Home />;
}
