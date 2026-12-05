import { notFound } from "next/navigation";
import { INDUSTRIES } from "../../../../../game/industries";
import CareerExplorationReport from "../../../../../game/CareerExplorationReport";
import { newEnergyReports } from "../../../../../game/new-energy-reports";

const { id, name } = INDUSTRIES.find((industry) => industry.id === "energy");
const sea = { id, name };

export const dynamicParams = false;

export function generateStaticParams() {
  return newEnergyReports.map(({ id: careerId }) => ({ careerId }));
}

export default async function EnergyReportPage({ params }) {
  const { careerId } = await params;
  const occ = newEnergyReports.find((report) => report.id === careerId);
  if (!occ) notFound();

  return <CareerExplorationReport key={careerId} sea={sea} occ={occ} />;
}
