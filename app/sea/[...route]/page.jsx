import { notFound } from "next/navigation";
import { SEAS } from "../../../game/data";
import { hasExperience } from "../../../game/catalog";
import Sea from "../../../game/Sea";
import Island from "../../../game/Island";
import Report from "../../../game/Report";

export const dynamicParams = false;
export function generateStaticParams() {
  return SEAS.flatMap((sea) => [
    { route: [sea.id] },
    ...sea.occupations.filter(hasExperience).flatMap((o) => [
      { route: [sea.id, o.id] },
      { route: [sea.id, o.id, "report"] },
    ]),
  ]);
}
export default async function SeaRoute({ params }) {
  const {
    route: [id, job, view],
  } = await params;
  const sea = SEAS.find((s) => s.id === id);
  if (!sea) notFound();
  if (!job) return <Sea key={id} sea={sea} />;
  const occ = sea.occupations.find((o) => o.id === job);
  if (!hasExperience(occ)) notFound();
  const seaInfo = { id: sea.id, name: sea.name };
  if (!view) return <Island key={job} sea={seaInfo} occ={occ} />;
  if (view === "report") return <Report sea={seaInfo} occ={occ} />;
  notFound();
}
