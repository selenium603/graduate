import { notFound } from "next/navigation";
import { SEAS } from "../../../../../game/data";
import { hasExperience } from "../../../../../game/catalog";
import Island from "../../../../../game/Island";

export function generateStaticParams() {
  return SEAS.filter(sea => sea.id !== "energy").flatMap(sea =>
    sea.occupations.filter(hasExperience).map(({ id }) => ({ industry: sea.id, career: id }))
  );
}

export default async function IslandReportPage({ params }) {
  const { industry, career } = await params;
  const sea = SEAS.find(({ id }) => id === industry);
  const occ = sea?.occupations.find(({ id }) => id === career);
  if (!hasExperience(occ)) notFound();
  return <Island key={career} sea={{ id: sea.id, name: sea.name }} occ={occ} initialReport />;
}
