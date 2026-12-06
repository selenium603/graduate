const aliases = new Map([
  ["外贸业务员","外贸"], ["外贸销售","外贸"], ["国际贸易业务员","外贸"],
  ["油画家","画家"], ["油画画家","画家"],
  ["商业摄影师","摄影师"], ["人像摄影师","摄影师"], ["旅拍摄影师","摄影师"],
  ["声乐歌手","歌手"], ["职业歌手","歌手"], ["演唱歌手","歌手"],
  ["视觉传达设计师","平面设计师"], ["平面美术设计师","平面设计师"],
  ["财务会计","会计"], ["会计人员","会计"], ["会计师","会计"],
]);

export function learningCareerKey(name) {
  const normalized = String(name ?? "").normalize("NFKC").trim().replace(/\s+/gu, " ");
  return aliases.get(normalized) ?? normalized;
}
