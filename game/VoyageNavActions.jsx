import Link from "next/link";

const tools = [
  { name: "罗盘", icon: "🧭", label: "校准罗盘换海" },
  { name: "地图", icon: "🗺️", label: "看地图" },
];

export default function VoyageNavActions({ label, openTool, backHref, backLabel, children }) {
  return (
    <nav className="voyage-nav-actions" aria-label={label}>
      {tools.map(({ name, icon, label: text }) => (
        <button key={name} className="px-btn" type="button" aria-haspopup="dialog" onClick={() => openTool(name)}>
          <span aria-hidden="true">{icon}</span>{text}
        </button>
      ))}
      <Link className="px-btn" href={backHref}>
        <span aria-hidden="true">←</span>{backLabel}
      </Link>
      {children}
    </nav>
  );
}
