function normalize(value) {
  return value.normalize("NFKC").toLowerCase().trim()
    .replace(/(\p{Script=Han})\s+(?=\p{Script=Han}|[a-z0-9])/gu, "$1")
    .replace(/([a-z0-9])\s+(?=\p{Script=Han})/gu, "$1");
}

function contains(clause, keyword) {
  const term = normalize(keyword);
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const start = /^[a-z0-9]/.test(term) ? "(^|[^a-z0-9_])" : "";
  const end = /[a-z0-9]$/.test(term) ? "(?![a-z0-9_])" : "";
  return new RegExp(start + escaped + end).test(clause);
}

export function matchIndustries(query, industries, { preferSpecific = false } = {}) {
  const clauses = normalize(query)
    .split(/[、，,。；;！!？?/\n]+|但是|不过|而是|但(?=我|想|喜欢)|也(?=想|喜欢)|以及|同时/)
    .filter((clause) => clause && !/(?:不|没)(?:感兴趣|太喜欢|太想|喜欢|想|考虑|希望|打算)/.test(clause));
  const matches = industries.map((industry) => {
    const length = industry.keywords.reduce((longest, keyword) =>
      clauses.some((clause) => contains(clause, keyword))
        ? Math.max(longest, normalize(keyword).length) : longest, 0);
    return { industry, length };
  }).filter(({ length }) => length > 0);
  if (matches.length) {
    if (preferSpecific) matches.sort((a, b) => b.length - a.length);
    return matches.map(({ industry }) => industry);
  }

  return industries.filter((industry) =>
    clauses.some((clause) => clause.length >= 2 &&
      industry.keywords.some((keyword) => normalize(keyword).startsWith(clause))),
  );
}
