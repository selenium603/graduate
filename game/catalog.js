import { SEAS } from "./data";
import { INDUSTRIES } from "./industries";

function getIndustry(id) {
  return SEAS.find((industry) => industry.id === id);
}

export function hasExperience(occupation) {
  return Boolean(occupation?.report);
}

export function getCareer(industryId, careerId) {
  return getIndustry(industryId)?.occupations.find((occupation) => occupation.id === careerId);
}

export function getPublicIndustries() {
  return INDUSTRIES.map((industry) => ({
    ...industry,
    careers: (getIndustry(industry.id)?.occupations ?? []).map((occupation) => ({
      careerId: occupation.id,
      name: occupation.name,
      preview: occupation.shoreScenario ?? occupation.quests?.[0]?.scenario ?? occupation.shortIntro,
      experienceAvailable: hasExperience(occupation),
    })),
  }));
}
