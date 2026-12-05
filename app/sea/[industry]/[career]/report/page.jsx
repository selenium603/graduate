import { notFound } from "next/navigation";
import { SEAS } from "../../../../../game/data";
import { hasExperience } from "../../../../../game/catalog";
import Island from "../../../../../game/Island";
import CareerExplorationReport from "../../../../../game/CareerExplorationReport";
import { careerReportSupplements } from "../../../../../game/career-report-supplements";
import AiProductManagerReport from "../../../../../game/AiProductManagerReport";
import LlmExplorationReport from "../../../../../game/LlmExplorationReport";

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
  const seaInfo = { id: sea.id, name: sea.name };
  if (industry === "cs" && career === "ai-product-manager") {
    return <AiProductManagerReport sea={seaInfo} occ={occ} />;
  }
  if (industry === "cs" && career === "llm-algo") {
    return <LlmExplorationReport sea={seaInfo} occ={occ} />;
  }
  if (Object.hasOwn(careerReportSupplements, career)) {
    return <CareerExplorationReport key={career} sea={seaInfo} occ={occ} />;
  }
  return <Island key={career} sea={seaInfo} occ={occ} initialReport />;
}
