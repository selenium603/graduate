export function occupationName(value) {
  if (typeof value !== "string") return "";
  const name = value.normalize("NFKC").trim().replace(/\s+/gu, " ");
  if ([...name].length < 2 || [...name].length > 32 || !/^[\p{L}][\p{L} ·-]*$/u.test(name)) return "";
  if (/天气|怎么办|是什么|怎么样|你好|哈哈|测试一下|^[哈啊哦]+$/.test(name)) return "";
  return name;
}
export const vagueOccupation = name => ["设计","艺术","老师傅","工程","运营","技术","管理"].includes(name);
