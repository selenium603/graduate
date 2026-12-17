import Link from "next/link";

const tools = [
  { name: "罗盘", label: "校准罗盘换海" },
  { name: "地图", label: "看地图" },
];

export default function VoyageNavActions({ label, openTool, backHref, backLabel, children }) {
  return (
    <nav className="voyage-nav-actions" aria-label={label}>
      {tools.map(({ name, label: text }) => (
        <button key={name} className="px-btn" type="button" aria-haspopup="dialog" onClick={() => openTool(name)}>
          <img src={name === "地图" ? "/navigation-gear/map.webp" : "/navigation-gear/compass.webp"} alt="" width="20" height="20" className="size-5 object-contain" />{text}
        </button>
      ))}
      <Link className="px-btn" href={backHref}>
        <span aria-hidden="true">←</span>{backLabel}
      </Link>
      {children}
    </nav>
  );
}
