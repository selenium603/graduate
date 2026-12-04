import { notFound } from "next/navigation";
import { archipelagos, SEAS } from "../../../game/data";
import Sea from "../../../game/Sea";

export function generateStaticParams() {
  return SEAS.map(({ id }) => ({ industry: id }));
}

export default async function SeaPage({ params }) {
  const { industry } = await params;
  const sea = SEAS.find(({ id }) => id === industry);
  if (!sea) notFound();
  // The harbor only needs a preview, not NPCs, full reports or interactive quests.
  const occupations = sea.occupations.map(({ id, name, shortIntro, sources, source, report, quests, trend5y, obs }) => ({
    id, name, shortIntro, sources, source, trend5y, obs,
    report: report ? { sources: report.sources } : null,
    quests: quests?.filter(q => q.source).map(q => ({ source: q.source })),
  }));
  return <Sea sea={{ id: sea.id, name: sea.name, occupations }} chart={archipelagos[industry]} />;
}
