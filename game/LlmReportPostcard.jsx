"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./LlmReportPostcard.module.css";
import { drawPostcardMajors, getPostcardMajors, loadPostcardFrame, renderCareerPostcard } from "./career-postcard-art";

const W = 800;
const H = 1216;
const ink = "#103e36";
const stampInk = "#ad5844";
const postcardIntro = "训练、评测并优化大模型，让它稳定上线。";
const serif = '"Noto Serif CJK SC", "Songti SC", SimSun, serif';
const sans = '"Microsoft YaHei", "PingFang SC", sans-serif';

function loadArt(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

const llmPostcard = {
  src: "/llm-career-postcard.png",
  width: 1024,
  height: 1536,
  wish: "愿你在一次次小实验里，慢慢找到自己最想追问的问题。",
};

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

async function renderLlmArtwork(wish, majors) {
  const [art, frame] = await Promise.all([loadArt(llmPostcard.src), loadPostcardFrame()]);
  const canvas = document.createElement("canvas");
  canvas.width = llmPostcard.width;
  canvas.height = llmPostcard.height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(art, 0, 0);
  drawPostcardMajors(ctx, majors, frame);

  if (wish !== llmPostcard.wish) {
    // Reuse the plain paper next to the original wish, leaving the printed ornaments intact.
    const paper = { x: 154, y: 1268, width: 730, height: 112 };
    ctx.drawImage(art, paper.x, 1383, paper.width, 24, paper.x, paper.y, paper.width, paper.height);
    ctx.beginPath();
    ctx.rect(paper.x, paper.y, paper.width, paper.height);
    ctx.clip();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = ink;
    let size = 41;
    let rows;
    let leading;
    while (true) {
      ctx.font = "italic 750 " + size + "px " + serif;
      rows = wrapLines(ctx, wish, paper.width - 30);
      leading = Math.round(size * 1.25);
      if (size <= 12 || size + (rows.length - 1) * leading <= paper.height - 8) break;
      size--;
    }
    const startY = paper.y + (paper.height - (rows.length - 1) * leading) / 2;
    rows.forEach((row, i) => ctx.fillText(row, 512, startY + i * leading));
  }

  return canvas.toDataURL("image/png");
}

export async function renderReportPostcard({ name, majors: reportMajors, wish, useLlmArtwork, design }) {
  const majors = getPostcardMajors(reportMajors);
  if (design) return renderCareerPostcard({ name, majors, wish, design });
  if (useLlmArtwork) return renderLlmArtwork(wish, majors);
  const art = await loadArt("/career-report-art/llm-algo.webp");
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas unavailable");

  function fill(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function label(text, x, y, size, { max = 670, align = "left", color = ink, family = sans, weight = 600, outline = 0 } = {}) {
    ctx.font = weight + " " + size + "px " + family;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = align;
    ctx.fillStyle = color;
    const actual = ctx.measureText(text).width;
    if (actual > max) ctx.font = weight + " " + Math.floor(size * max / actual) + "px " + family;
    if (outline) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = outline;
      ctx.lineJoin = "round";
      ctx.strokeText(text, x, y);
      ctx.restore();
    }
    ctx.fillText(text, x, y);
  }
  function lines(text, x, y, w, size, leading, opts = {}) {
    ctx.font = (opts.weight ?? 600) + " " + size + "px " + (opts.family ?? sans);
    wrapLines(ctx, text, w).forEach((line, i) => label(line, x, y + i * leading, size, { ...opts, max: w + size }));
  }
  function pixelBox(x, y, w, h, fillColor, strokeColor = ink, notch = 6) {
    const s = notch;
    const pts = [[x+s,y],[x+w-s,y],[x+w-s,y+s],[x+w,y+s],[x+w,y+h-s],[x+w-s,y+h-s],
      [x+w-s,y+h],[x+s,y+h],[x+s,y+h-s],[x,y+h-s],[x,y+s],[x+s,y+s]];
    ctx.beginPath();
    pts.forEach(([a,b], i) => i ? ctx.lineTo(a,b) : ctx.moveTo(a,b));
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  function edge(x, y, dx, dy, length, nx, ny) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 0; i < length; i += 36) {
      const end = Math.min(i + 36, length);
      const a = Math.min(i + 10, end);
      const b = Math.min(i + 26, end);
      ctx.lineTo(x + dx*a, y + dy*a);
      ctx.lineTo(x + dx*a + nx*9, y + dy*a + ny*9);
      ctx.lineTo(x + dx*b + nx*9, y + dy*b + ny*9);
      ctx.lineTo(x + dx*b, y + dy*b);
      ctx.lineTo(x + dx*end, y + dy*end);
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  function rose(x, y, s, color = ink, core = "#efc765") {
    const a = s / 4;
    const points = [[0,-s],[a,-a],[s,0],[a,a],[0,s],[-a,a],[-s,0],[-a,-a]];
    ctx.beginPath();
    points.forEach(([dx, dy], i) => i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy));
    ctx.closePath();
    ctx.fillStyle = core;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  const paper = ctx.createLinearGradient(0, 0, W, H);
  paper.addColorStop(0, "#fff7e3");
  paper.addColorStop(1, "#f2ead0");
  fill(0, 0, W, H, paper);
  for (let i = 0; i < 1500; i++) {
    const x = (i * 197 + (i % 13) * (i % 29)) % W;
    const y = (i * 157 + (i % 31) * (i % 17)) % H;
    fill(x, y, i % 5 ? 1 : 2, 1, i % 3 ? "#6e816722" : "#ac8c5b22");
  }
  for (let x = 16; x < W - 16; x += 8) {
    fill(x, 16 + (x % 16 ? 8 : 0), 8, 8, "#7cab92");
    fill(x, H - 32 + (x % 16 ? 0 : 8), 8, 8, "#7cab92");
  }
  for (let y = 32; y < H - 32; y += 8) {
    fill(16 + (y % 16 ? 8 : 0), y, 8, 8, "#7cab92");
    fill(W - 32 + (y % 16 ? 0 : 8), y, 8, 8, "#7cab92");
  }
  edge(34, 34, 1, 0, W-68, 0, 1);
  edge(34, H-34, 1, 0, W-68, 0, -1);
  edge(34, 34, 0, 1, H-68, 1, 0);
  edge(W-34, 34, 0, 1, H-68, -1, 0);
  ctx.strokeStyle = "#335e54";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W-96, H-96);

  ctx.imageSmoothingEnabled = false;
  rose(110, 97, 17);
  for (const [letter, x, y] of [["N",110,76],["S",110,125],["W",81,101],["E",139,101]]) {
    label(letter, x, y, 11, { align: "center", weight: 800 });
  }
  fill(153, 76, 1, 45, "#618977");
  label("知业解惑", 170, 110, 34, { family: '"Noto Serif SC", ' + serif, weight: 900, outline: .9 });
  ctx.save();
  ctx.letterSpacing = "3px";
  label("CAREER POSTCARD", 720, 103, 17, { align: "right", family: "Georgia, serif", weight: 700 });
  ctx.restore();
  fill(80, 137, 640, 2, "#447565");
  fill(80, 143, 640, 1, "#709287");

  label(name, 78, 235, 81, { family: serif, weight: 900, max: 638, outline: 2.8 });
  ctx.save();
  ctx.letterSpacing = "2px";
  label("LARGE LANGUAGE MODEL ENGINEER", 81, 270, 23, { family: "Georgia, serif", weight: 700 });
  ctx.restore();
  pixelBox(80, 289, 500, 42, "#f5df98", "#edce7d", 7);
  label(postcardIntro, 95, 317, 24, { family: serif, weight: 850, max: 470, outline: .5 });
  rose(704, 290, 11, stampInk, "#fff7e3");

  const islandTop = 354;
  const islandBarY = islandTop + 12;
  const artY = islandBarY + 30;
  const artX = 165;
  const iw = 709 - artX, ih = 392;
  const panelHeight = artY - islandTop + ih + 12;

  // A narrow navigation ticket, aligned to the island frame.
  const stripX = 80, stripWidth = 62, cx = stripX + stripWidth / 2;
  pixelBox(stripX, islandTop, stripWidth, panelHeight, "#faf1d7", ink, 8);
  rose(cx, islandTop + 43, 15);
  for (const offset of [77, 152]) fill(cx - 19, islandTop + offset, 38, 2, "#618977");
  for (const [caption, offset] of [["AI / CS", 104], ["ISLE 01", 128]]) {
    label(caption, cx, islandTop + offset, 15, { align: "center", family: "monospace", weight: 700, max: stripWidth - 10 });
  }

  ctx.beginPath();
  ctx.moveTo(cx - 23, islandTop + 220);
  ctx.lineTo(cx - 11, islandTop + 205);
  ctx.lineTo(cx - 5, islandTop + 212);
  ctx.lineTo(cx + 7, islandTop + 192);
  ctx.lineTo(cx + 23, islandTop + 220);
  ctx.closePath();
  ctx.fillStyle = "#31584b";
  ctx.fill();
  for (const offset of [236, 247]) {
    ctx.beginPath();
    const y = islandTop + offset;
    ctx.moveTo(cx - 20, y);
    for (let i = 1; i <= 8; i++) ctx.lineTo(cx - 20 + i * 5, y + (i % 2 ? -3 : 0));
    ctx.strokeStyle = "#618977";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  let barY = islandTop + 276;
  for (const h of [3, 1, 4, 2, 5, 1, 3, 4, 1, 5, 3, 4, 2, 4, 2, 3]) {
    fill(cx - 15, barY, 30, h, ink);
    barY += h + 3;
  }
  rose(cx, islandTop + panelHeight - 31, 11);

  pixelBox(154, islandTop, 566, panelHeight, "#e1e8cc", ink, 8);
  fill(artX, islandBarY, iw, 30, "#4e8c74");
  for (let i = 0; i < 6; i++) fill(artX + 12 + (i % 3) * 5, islandBarY + 9 + Math.floor(i / 3) * 5, 4, 4, i % 2 ? "#70a286" : "#f9f0d6");
  label("01 / AI WATERS", artX + 41, islandBarY + 21, 14, { family: "Georgia, serif", color: "#fff3d8", weight: 700 });
  const scale = Math.max(iw/art.naturalWidth, ih/art.naturalHeight);
  const sw = iw/scale, sh = ih/scale;
  ctx.drawImage(art, (art.naturalWidth-sw)/2, (art.naturalHeight-sh)*.57, sw, sh, artX, artY, iw, ih);
  const artChipY = artY + ih - 48;
  pixelBox(artX + 14, artChipY, 118, 33, "#fbf2d4", "#31584b", 5);
  label("模型训练", artX + 73, artChipY + 23, 17, { align: "center", weight: 750 });
  pixelBox(569, artChipY, 126, 33, "#fbf2d4", "#31584b", 5);
  label("评测与部署", 632, artChipY + 23, 17, { align: "center", weight: 750 });
  ctx.save();
  ctx.translate(623, islandTop + 20);
  ctx.rotate(-.16);
  ctx.strokeStyle = stampInk;
  ctx.lineWidth = 2;
  for (const y of [-26, -13, 0, 13]) {
    ctx.beginPath();
    ctx.moveTo(34, y);
    ctx.bezierCurveTo(54, y + 8, 66, y - 7, 79, y - 3);
    ctx.bezierCurveTo(87, y, 93, y, 102, y - 6);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 49, 0, Math.PI * 2);
  ctx.fillStyle = "#fff2d5f7";
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([2, 5]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 41, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  fill(-45, -16, 90, 32, "#fff2d5");
  fill(-45, -16, 90, 1.5, stampInk);
  fill(-45, 15, 90, 1.5, stampInk);
  label("保持好奇", 0, 7, 19, { align:"center", family:serif, color:stampInk, weight:900 });
  ctx.restore();

  pixelBox(82, 833, 27, 24, "#e8bd65", ink, 3);
  pixelBox(89, 828, 13, 8, "#e8bd65", ink, 2);
  pixelBox(89, 842, 13, 10, "#8bb09a", ink, 2);
  label("你的探索行囊", 122, 855, 29, { family: serif, weight: 900, outline: .65 });
  fill(315, 846, 373, 1, "#5f8977");
  rose(706, 846, 10, stampInk, "#fff7e3");
  const gap = 16;
  const count = Math.max(1, majors.length);
  const mw = (640 - (count-1)*gap) / count;
  majors.forEach((major, i) => {
    const x = 80 + i * (mw + gap);
    pixelBox(x, 879, mw, 52, "#faf1d7", "#345c50", 6);
    label(major, x+mw/2, 913, 24, { align:"center", family:serif, max:mw-18, weight:850, outline:.5 });
    if (i < majors.length - 1) for (let y = 882; y < 930; y += 8) fill(x + mw + gap / 2 - 1, y, 2, 4, "#7cab92");
  });

  for (let x = 80, i = 0; x < 720; x += 5, i++) fill(x, 957 + (i % 2) * 5, 5, 5, "#7cab92");
  rose(706, 1024, 10, stampInk, "#fff7e3");
  const separator = wish.indexOf("，");
  const balancedWish = separator > 0 && separator <= 22 && wish.length - separator <= 23
    ? wish.slice(0, separator + 1) + "\n" + wish.slice(separator + 1) : wish;
  lines(balancedWish, 400, 1019, 556, wish.length > 42 ? 23 : 29, 38, { align: "center", family: serif, weight: 750 });
  fill(93, H - 83, 135, 1, "#739889");
  fill(572, H - 83, 135, 1, "#739889");
  rose(256, H - 83, 9);
  label("每一种未来，都值得探索", 400, H - 76, 18, { align:"center", family:serif, weight:750 });
  return canvas.toDataURL("image/png");
}

const previewParam = "preview";
const previewValue = "postcard";
const zhihuHome = "https://www.zhihu.com/";

function getLinkedPreview(reportPath) {
  const url = new URL(window.location.href);
  return url.pathname === reportPath && url.searchParams.get(previewParam) === previewValue ? url : null;
}

export function usePostcardPreview(reportPath) {
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches && getLinkedPreview(reportPath)) {
      setPreviewOpen(true);
    }
  }, [reportPath]);

  function closePreview() {
    const url = getLinkedPreview(reportPath);
    if (url) {
      url.searchParams.delete(previewParam);
      window.history.replaceState(null, "", url);
    }
    setPreviewOpen(false);
  }

  return { previewOpen, openPreview: () => setPreviewOpen(true), closePreview };
}

export default function LlmReportPostcard({ name, majors, wish, useLlmArtwork, design, reportPath, onDismiss }) {
  const dialog = useRef(null);
  const [imageData, setImageData] = useState("");
  const [failed, setFailed] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [manualLink, setManualLink] = useState("");
  const [posterShare, setPosterShare] = useState("");
  const posterCopied = posterShare === "opened" || posterShare === "popup-blocked";
  const width = useLlmArtwork || design ? llmPostcard.width : W;
  const height = useLlmArtwork || design ? llmPostcard.height : H;
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
    let active = true;
    renderReportPostcard({ name, majors, wish, useLlmArtwork, design }).then(
      url => { if (active) setImageData(url); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [name, majors, wish, useLlmArtwork, design]);

  function close() {
    dialog.current?.close();
    onDismiss();
  }

  async function copyReviewLink() {
    const url = new URL(reportPath, window.location.origin);
    url.searchParams.set(previewParam, previewValue);
    try {
      await navigator.clipboard.writeText(url.href);
      setManualLink("");
      setLinkCopied(true);
    } catch {
      setManualLink(url.href);
      setLinkCopied(false);
    }
  }

  async function copyPosterAndOpenZhihu() {
    if (!imageData) return;
    setPosterShare("copying");
    try {
      // Start the clipboard write inside the click, even while the PNG Blob is being read.
      const png = fetch(imageData).then(response => response.blob());
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    } catch {
      setPosterShare("copy-failed");
      return;
    }
    if (!dialog.current?.open) return;

    const zhihuTab = window.open("about:blank", "_blank");
    if (!zhihuTab) {
      setPosterShare("popup-blocked");
      return;
    }
    zhihuTab.opener = null;
    zhihuTab.location.replace(zhihuHome);
    setPosterShare("opened");
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="llm-postcard-title"
      onCancel={event => { event.preventDefault(); close(); }}
      onKeyDown={event => {
        // Direct links can place the report and postcard in the same native close group.
        if (event.key !== "Escape") return;
        event.preventDefault();
        close();
      }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className={styles.frame + (manualLink || posterCopied || posterShare === "copy-failed" ? " " + styles.withShareFeedback : "")}>
        <header className={styles.top}>
          <h2 id="llm-postcard-title">一页纸报告预览</h2>
          <button autoFocus type="button" className={styles.close} aria-label="关闭预览" onClick={close}>×</button>
        </header>
        <div className={styles.preview}>
          {imageData ? <img className={styles.image} src={imageData} width={width} height={height}
            alt={name + "的职业明信片。" + (design?.intro ?? postcardIntro) + "推荐专业：" + getPostcardMajors(majors).join("、") + (design ? "。邮戳：" + design.stamp : "") + "。寄语：" + wish} /> :
            <p role="status">{failed ? "预览图未能生成，请关闭后重试。" : "正在绘制明信片…"}</p>}
        </div>
        {reportPath && <div className={styles.desktopControls}>
          <div className={styles.controls}>
            <button className="px-btn px-btn-brass" type="button" disabled={posterShare === "copying"} onClick={copyReviewLink}>
              <span aria-live="polite">{linkCopied ? "评审链接已复制" : "复制评审链接"}</span>
            </button>
            {imageData ? <a className="px-btn" href={imageData} download={`知业解惑-${name}.png`}>下载海报</a> :
              <button className="px-btn" type="button" disabled>下载海报</button>}
            <button className="px-btn" type="button" disabled={!imageData || posterShare === "copying"} onClick={copyPosterAndOpenZhihu}>
              {posterShare === "copying" ? "正在复制海报…" : "复制海报并打开知乎"}
            </button>
          </div>
          {posterCopied && <p className={styles.shareFeedback} role="status">
            海报已复制，在知乎「发想法」正文按 Ctrl+V 粘贴。
            {posterShare === "popup-blocked" && <> <a href={zhihuHome} target="_blank" rel="noopener noreferrer">打开知乎</a></>}
          </p>}
          {posterShare === "copy-failed" && <p className={styles.shareFeedback} role="status">
            未能复制海报，可先下载 PNG，再到知乎添加图片。
          </p>}
          {manualLink && <div className={styles.manualLink}>
            <label htmlFor="postcard-review-link">请手动复制评审链接</label>
            <input id="postcard-review-link" type="url" readOnly value={manualLink}
              onFocus={event => event.currentTarget.select()} />
          </div>}
        </div>}
        <div className={styles.controls + (reportPath ? " " + styles.mobileControls : "")}>
          <button className="px-btn" type="button" disabled aria-describedby="llm-share-hint">分享</button>
          <small id="llm-share-hint">分享功能暂未开放</small>
        </div>
      </div>
    </dialog>
  );
}
