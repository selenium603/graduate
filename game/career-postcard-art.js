const ink = "#103e36";
const serif = '"Noto Serif CJK SC", "Songti SC", SimSun, serif';
const postcardSerif = '"Noto Serif SC", ' + serif;
const wishPaper = { x: 154, y: 1268, width: 730, height: 112 };
const majorCenters = [214, 511, 809];
const majorTextWidth = 232;
const majorPaper = [
  [136, 1150, 166, 48],
  [430, 1150, 175, 48],
  [698, 1150, 223, 48],
];

function loadArt(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapLines(ctx, text, width) {
  let line = "";
  const lines = [];
  for (const char of text) {
    if (char === "\n" || (line && ctx.measureText(line + char).width > width && !/^[，。！？、；：）”]$/.test(char))) {
      if (line) lines.push(line);
      line = "";
      if (char === "\n") continue;
    }
    line += char;
  }
  if (line) lines.push(line);
  return lines;
}

function renderCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas unavailable");
  return { canvas, ctx };
}

function drawWish(ctx, wish, family = serif, maxRows = Infinity) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(wishPaper.x, wishPaper.y, wishPaper.width, wishPaper.height);
  ctx.clip();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;

  let size = 41;
  let rows;
  let leading;
  while (true) {
    ctx.font = "italic 750 " + size + "px " + family;
    rows = wrapLines(ctx, wish, wishPaper.width - 30);
    leading = Math.round(size * 1.25);
    if (size <= 12 || (rows.length <= maxRows && size + (rows.length - 1) * leading <= wishPaper.height - 8)) break;
    size--;
  }
  const startY = wishPaper.y + (wishPaper.height - (rows.length - 1) * leading) / 2;
  rows.forEach((row, i) => ctx.fillText(row, 512, startY + i * leading));
  ctx.restore();
}

function drawCover(ctx, art, { x, y, width, height }) {
  const scale = Math.max(width / art.naturalWidth, height / art.naturalHeight);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  ctx.drawImage(art, (art.naturalWidth - sourceWidth) / 2, (art.naturalHeight - sourceHeight) / 2,
    sourceWidth, sourceHeight, x, y, width, height);
}

function printLabel(ctx, text, x, y, { size, maxWidth, weight = 800, family = postcardSerif,
  align = "left", color = ink, spacing = "0px" }) {
  ctx.save();
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  ctx.letterSpacing = spacing;
  ctx.font = weight + " " + size + "px " + family;
  const width = ctx.measureText(text).width;
  if (width > maxWidth) {
    ctx.font = weight + " " + Math.floor(size * maxWidth / width) + "px " + family;
  }
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function getPostcardMajors(majors = []) {
  const names = majors.flatMap((entry) => entry.split(/[/／]/).map((name) => name.trim()));
  return [...new Set(names.filter(Boolean))].slice(0, majorCenters.length);
}

export function loadPostcardFrame() {
  return loadArt("/career-postcard-frame.webp");
}

function majorLines(ctx, name) {
  if (ctx.measureText(name).width <= majorTextWidth) return [name];

  const characters = [...name];
  const middle = Math.ceil(characters.length / 2);
  const splitAt = (index) => [characters.slice(0, index).join(""), characters.slice(index).join("")];
  const joiner = characters.findIndex((character, index) =>
    index > 0 && Math.abs(index - middle) <= 2 && /[与及]/.test(character));
  if (joiner > 0) {
    const lines = splitAt(joiner);
    if (lines.every((line) => ctx.measureText(line).width <= majorTextWidth)) return lines;
  }
  return splitAt(middle);
}

export function drawPostcardMajors(ctx, majors, blankFrame) {
  // The original LLM postcard prints its old majors directly onto the tickets.
  if (blankFrame) {
    for (const [x, y, width, height] of majorPaper) {
      ctx.drawImage(blankFrame, x, y, width, height, x, y, width, height);
    }
  }

  ctx.save();
  ctx.font = "800 32px " + postcardSerif;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  majors.forEach((name, index) => {
    const lines = majorLines(ctx, name);
    const start = lines.length === 1 ? 1174 : 1157;
    lines.forEach((line, row) => ctx.fillText(line, majorCenters[index], start + 34 * row, majorTextWidth));
  });
  ctx.restore();
}

function balanceWish(wish) {
  if (wish.length > 46) return wish;
  const middle = wish.length / 2;
  const breaks = [...wish.matchAll(/，/g)].map(match => match.index + 1);
  const split = breaks.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  if (!split || Math.abs(split - middle) > middle / 3) return wish;
  return wish.slice(0, split) + "\n" + wish.slice(split);
}

// Both 1024 × 1536 templates have the old masthead printed on the same paper.
export function printPostcardBrand(ctx, template) {
  ctx.drawImage(template, 460, 76, 160, 70, 232, 76, 224, 70);
  printLabel(ctx, "知业解惑", 246, 132, { size: 49, maxWidth: 200, weight: 900 });
}

export function postcardPng(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG export failed")), "image/png");
  });
}

export async function renderCareerPostcard({ name, majors, wish, design }) {

  const [art, frame] = await Promise.all([
    loadArt(design.art),
    loadPostcardFrame(),
  ]);
  const { canvas, ctx } = renderCanvas();
  drawCover(ctx, art, { x: 194, y: 546, width: 749, height: 476 });
  ctx.drawImage(frame, 0, 0);
  printPostcardBrand(ctx, frame);

  printLabel(ctx, name, 89, 319, { size: 130, maxWidth: 850, weight: 900 });
  printLabel(ctx, design.englishName, 93, 378, {
    size: 32, maxWidth: 792, family: "Georgia, serif", spacing: "3px", weight: 700,
  });
  printLabel(ctx, design.intro, 105, 445, { size: 37, maxWidth: 562 });
  printLabel(ctx, design.tags[0], 302, 991, { size: 29, maxWidth: 152, align: "center" });
  printLabel(ctx, design.tags[1], 827, 991, { size: 29, maxWidth: 166, align: "center" });

  drawPostcardMajors(ctx, majors);

  ctx.save();
  ctx.translate(806, 508);
  ctx.rotate(-0.3);
  printLabel(ctx, design.stamp, 0, 13, {
    size: 36, maxWidth: 140, family: 'KaiTi, "Noto Serif SC", ' + serif, color: "#ab4e3f", align: "center",
  });
  ctx.restore();
  drawWish(ctx, balanceWish(wish), postcardSerif, wish.length <= 46 ? 2 : Infinity);

  return postcardPng(canvas);
}
