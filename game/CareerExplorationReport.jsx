"use client";

import { getCareerReportDesign } from "./career-report-design";
import { careerReportSupplements } from "./career-report-supplements";
import LlmExplorationReport from "./LlmExplorationReport";
import { useVoyage } from "./Voyage";

export default function CareerExplorationReport({ sea, occ }) {
  const { checks, setChecks } = useVoyage();
  const { duties: dutyCopy, abilityBasis, sources, abilities, notes } = careerReportSupplements[occ.id];
  const postcardDesign = getCareerReportDesign(sea.id, occ.id);
  const duties = occ.quests.map(({ period, sketch, source }, index) => {
    const [title, summary] = dutyCopy[index] ?? [sketch.period ?? period, sketch.scene];
    return {
      title,
      summary,
      example: sketch.scene + sketch.practice,
      sources: [sketch.source ?? source].filter(Boolean),
    };
  });
  const report = {
    ...occ.report,
    duties,
    abilities: abilities.map(([title, stars, description]) => ({ title, stars, description })),
    abilitySources: [...sources, ...duties.flatMap(duty => duty.sources)],
  };
  const details = {
    ...postcardDesign,
    postcardDesign,
    artAlt: occ.name + "的像素风工作场景",
    overview: report.profile || occ.shortIntro,
    dutiesHint: report.sketchIntro ?? occ.shortIntro,
    abilityBasis,
    notes,
  };

  function toggle(index) {
    setChecks(prev => {
      const current = prev[occ.id] ?? [];
      const next = current.includes(index) ? current.filter(item => item !== index) : [...current, index];
      return { ...prev, [occ.id]: next };
    });
  }

  return <LlmExplorationReport
    sea={sea}
    occ={{ ...occ, report }}
    details={details}
    actionProgress={{ checked: checks[occ.id] ?? [], toggle }}
    preserveExistingContent
  />;
}
