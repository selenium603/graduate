export const legacyCareerIds = new Map([
  ["ai-app", "ai-product-manager"],
]);

const reportCareerIds = new Map([
  ...legacyCareerIds,
  ["fullstack", "ai-creative-experience-designer"],
]);

export function careerReportPath(industry, career) {
  const slug = industry === "cs" ? (reportCareerIds.get(career) ?? career) : career;
  return `/sea/${industry}/${slug}/report`;
}
