import { careerReportPath, legacyCareerIds } from "./game/career-ids.mjs";

const creativeReportPath = careerReportPath("cs", "fullstack");
const legacyCreativeReportPath = "/sea/cs/fullstack/report";

export default {
  devIndicators: false,
  outputFileTracingIncludes: {
    "/api/npc-chat": ["./corpus/zhihu-island-samples.md"],
    "/api/careers/*/dialogue": ["./corpus/zhihu-island-samples.md"],
  },
  redirects() {
    return [
      { source: legacyCreativeReportPath, destination: creativeReportPath, permanent: true },
      ...[...legacyCareerIds].flatMap(([oldId, id]) => [
        { source: `/sea/cs/${oldId}`, destination: `/sea/cs/${id}`, permanent: true },
        { source: `/sea/cs/${oldId}/report`, destination: `/sea/cs/${id}/report`, permanent: true },
        { source: `/api/careers/${oldId}`, destination: `/api/careers/${id}`, permanent: true },
      ]),
    ];
  },
  rewrites() {
    return [{ source: creativeReportPath, destination: legacyCreativeReportPath }];
  },
};
