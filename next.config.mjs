import { legacyCareerIds } from "./game/career-ids.mjs";

const creativeReportPath = "/sea/cs/ai-creative-experience-designer/report";
const legacyCreativeReportPath = "/sea/cs/fullstack/report";

export default {
  devIndicators: false,
  outputFileTracingIncludes: {
    "/api/npc-chat": ["./corpus/zhihu-island-samples.md"],
    "/api/careers/*/dialogue": ["./corpus/zhihu-island-samples.md"],
  },
  async headers() {
    return [
      {
        source: "/:asset(.*\\.(?:png|webp|jpg|jpeg|gif|avif|svg|woff2))",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
          },
        ],
      },
    ];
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
