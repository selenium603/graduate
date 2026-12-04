import { legacyCareerIds } from "./game/career-ids.mjs";

export default {
  devIndicators: false,
  redirects() {
    return [...legacyCareerIds].flatMap(([oldId, id]) => [
      { source: `/sea/cs/${oldId}`, destination: `/sea/cs/${id}`, permanent: true },
      { source: `/sea/cs/${oldId}/report`, destination: `/sea/cs/${id}/report`, permanent: true },
      { source: `/api/careers/${oldId}`, destination: `/api/careers/${id}`, permanent: true },
    ]);
  },
};
