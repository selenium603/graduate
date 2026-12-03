function drawWindStreaks(ctx, w, h, windStreaks) {
  for (const s of windStreaks) {
    s.x += s.speed;
    s.y += s.speed * 0.42;
    if (s.x > 1.1) {
      s.x = -0.1;
      s.y = Math.random() * 0.8;
    }
    if (s.y > 1.1) {
      s.y = -0.1;
      s.x = Math.random();
    }
    const x = Math.floor(s.x * w);
    const y = Math.floor(s.y * h);
    const len = Math.floor(s.len / 3);
    ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
    for (let k = 0; k < len; k++)
      ctx.fillRect(x + k, y + Math.floor(k * 0.42), 2, 1);
  }
}
export function loadIslandArt() {
  function sprite(name) {
    const image = new Image();
    image.src = "/AI研发岛初稿/" + name + ".png";
    return image;
  }
  return {
    player: sprite("看山-侧身站立-v2"),
    npcs: ["一线架构师", "带队TL", "转行3年学长"].map(sprite),
  };
}

function drawSprite(ctx, image, x, feet, size, facing = 1) {
  if (!image.complete || !image.naturalWidth) return;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(feet));
  ctx.scale(facing, 1);
  ctx.drawImage(image, -size / 2, -size, size, size);
  ctx.restore();
}
function drawLighthouse(ctx, x, y, lit, t) {
  ctx.fillStyle = "#F7F3E8";
  ctx.fillRect(x - 5, y - 24, 10, 24);
  ctx.fillStyle = "#C85A4B";
  ctx.fillRect(x - 5, y - 19, 10, 4);
  ctx.fillRect(x - 5, y - 10, 10, 4);
  ctx.fillStyle = "#2C3E32";
  ctx.fillRect(x - 6, y - 26, 12, 2);
  if (lit) {
    const pulse = Math.sin(t * 0.14) * 3;
    ctx.fillStyle = "rgba(255, 224, 102, 0.32)";
    ctx.beginPath();
    ctx.arc(x, y - 29, 12 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFE066";
    ctx.fillRect(x - 4, y - 32, 8, 6);
  } else {
    ctx.fillStyle = "#72767C";
    ctx.fillRect(x - 4, y - 32, 8, 6);
  }
  ctx.fillStyle = "#34523A";
  ctx.fillRect(x - 5, y - 35, 10, 3);
}

export function drawIsland(c, occ, doneSet, model, art) {
  const ctx = c.getContext("2d"),
    w = c.width,
    h = c.height,
    t = model.tick++;

  const doneCnt = doneSet.size;

  // Update player walk
  const dx = model.player.tx - model.player.x;
  const dy = model.player.ty - model.player.y;
  if (Math.hypot(dx, dy) > 0.008) {
    model.player.x += dx * 0.19;
    model.player.y += dy * 0.19;
    model.player.walking = true;
  } else {
    model.player.walking = false;
  }

  ctx.clearRect(0, 0, w, h);

  // Right-side Lighthouse
  const lx = Math.floor(w * 0.89),
    ly = Math.floor(h * 0.54);
  drawLighthouse(ctx, lx, ly, doneCnt >= 3, t);
  ctx.fillStyle = doneCnt >= 3 ? "#34523A" : "#F7F3E8";
  ctx.fillRect(lx - 18, ly + 3, 36, 9);
  ctx.strokeStyle = "#2C3E32";
  ctx.strokeRect(lx - 18, ly + 3, 36, 9);
  ctx.fillStyle = doneCnt >= 3 ? "#FFE066" : "#586C5E";
  ctx.font = 'bold 5.5px "PingFang SC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(doneCnt >= 3 ? "🗼 归航灯塔" : "灯塔(未亮)", lx, ly + 9.5);

  // 3 Glowing Time-Period Quest Nodes
  occ.quests.forEach((q, idx) => {
    const qx = Math.floor(q.x * w),
      qy = Math.floor(q.y * h);
    const done = doneSet.has(idx);
    const pulse = Math.sin(t * 0.12 + idx) * 2;
    if (!done) {
      ctx.fillStyle = "rgba(255, 224, 102, 0.45)";
      ctx.beginPath();
      ctx.arc(qx, qy, 8 + pulse, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = done ? "#4E744B" : "#C99348";
    ctx.fillRect(qx - 5, qy - 5, 10, 10);
    ctx.strokeStyle = "#2C3E32";
    ctx.strokeRect(qx - 5, qy - 5, 10, 10);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 6px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(done ? "✓" : "!", qx, qy + 2);

    const lbl = q.period.replace(/^[^\s]+\s/, "");
    const bw = lbl.length * 5.8 + 8;
    ctx.fillStyle = done ? "#E6F0DC" : "#F7F3E8";
    ctx.fillRect(qx - Math.floor(bw / 2), qy + 8, bw, 9);
    ctx.strokeStyle = "#2C3E32";
    ctx.strokeRect(qx - Math.floor(bw / 2), qy + 8, bw, 9);
    ctx.fillStyle = "#2C3E32";
    ctx.font = 'bold 5.5px "PingFang SC", sans-serif';
    ctx.fillText(lbl, qx, qy + 14.5);
  });

  // 2 Practitioner NPCs with AI Speech Bubble Indicator
  occ.npcs.forEach((npc, idx) => {
    const nx = Math.floor(npc.x * w),
      ny = Math.floor(npc.y * h);
    const bob = Math.round(Math.sin(t * 0.07 + idx * 2) * 0.7);
    drawSprite(ctx, art.npcs[idx % art.npcs.length], nx, ny + 7 + bob, 28);

    // Floating '?' if anti-hallucination miss triggered, else speech bubble
    const qTimer = model.marks[npc.id] || 0;
    if (qTimer > 0) {
      model.marks[npc.id] = qTimer - 1;
      ctx.fillStyle = "#C85A4B";
      ctx.fillRect(nx - 5, ny - 23, 10, 9);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 6px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("?", nx, ny - 16.5);
    } else {
      ctx.fillStyle = "#F7F3E8";
      ctx.fillRect(nx - 7, ny - 22, 14, 8);
      ctx.strokeStyle = "#2C3E32";
      ctx.strokeRect(nx - 7, ny - 22, 14, 8);
      ctx.fillStyle = "#4E744B";
      ctx.font = "bold 5.5px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("AI", nx, ny - 16);
    }

    const bw = npc.name.length * 5.6 + 8;
    ctx.fillStyle = "#34523A";
    ctx.fillRect(nx - Math.floor(bw / 2), ny + 8, bw, 9);
    ctx.fillStyle = "#F7F3E8";
    ctx.font = 'bold 5.5px "PingFang SC", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(npc.name, nx, ny + 14.5);
  });

  // Player Character
  const px = Math.floor(model.player.x * w),
    py = Math.floor(model.player.y * h);
  const pBob = model.player.walking ? Math.round(Math.sin(t * 0.35) * 1.5) : 0;
  drawSprite(ctx, art.player, px, py + 7 + pBob, 30, model.player.facing);

  drawWindStreaks(ctx, w, h, model.wind);
}
