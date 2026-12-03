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
function drawPixelBush(ctx, x, y, r, sway) {
  ctx.fillStyle = "#34523A";
  ctx.fillRect(x - r, y - Math.floor(r * 0.6), r * 2, r);
  ctx.fillStyle = "#4E744B";
  ctx.fillRect(
    x - r + 2 + sway,
    y - Math.floor(r * 0.8),
    r * 2 - 4,
    Math.floor(r * 0.8),
  );
  ctx.fillStyle = "#9EC45B";
  ctx.fillRect(
    x - Math.floor(r * 0.55) + sway,
    y - Math.floor(r * 0.9),
    Math.floor(r * 1.0),
    Math.floor(r * 0.35),
  );
}

function drawRuinPillar(ctx, x, y, h, style) {
  if (style === "tower") {
    ctx.fillStyle = "#585C61";
    ctx.fillRect(x - 5, y - h, 10, h);
    ctx.fillStyle = "#72767C";
    ctx.fillRect(x - 4, y - h + 2, 7, h - 3);
    ctx.fillStyle = "#B7B09C";
    ctx.fillRect(x - 6, y - h - 4, 12, 5);
  } else if (style === "arch") {
    ctx.fillStyle = "#72767C";
    ctx.fillRect(x - 7, y - h, 4, h);
    ctx.fillRect(x + 3, y - h, 4, h);
    ctx.fillStyle = "#B7B09C";
    ctx.fillRect(x - 8, y - h - 3, 16, 4);
  } else {
    ctx.fillStyle = "#585C61";
    ctx.fillRect(x - 8, y - h + 4, 16, h - 4);
    ctx.fillStyle = "#72767C";
    ctx.fillRect(x - 6, y - h, 12, h - 2);
    ctx.fillStyle = "#B7B09C";
    ctx.fillRect(x - 5, y - h - 3, 10, 4);
  }
}

function drawPixelPerson(ctx, x, y, shirt, hair, bob, isPlayer) {
  const py = Math.floor(y + bob);
  ctx.fillStyle = "rgba(44,62,50,0.32)";
  ctx.fillRect(x - 3, Math.floor(y) + 5, 6, 2);
  ctx.fillStyle = "#2C3E32";
  ctx.fillRect(x - 2, py + 2, 2, 3);
  ctx.fillRect(x + 1, py + 2, 2, 3);
  ctx.fillStyle = shirt;
  ctx.fillRect(x - 3, py - 3, 6, 5);
  ctx.fillStyle = "#F6D5B0";
  ctx.fillRect(x - 2, py - 7, 5, 4);
  if (isPlayer) {
    ctx.fillStyle = "#E6C26B";
    ctx.fillRect(x - 4, py - 8, 9, 1);
    ctx.fillStyle = "#C99348";
    ctx.fillRect(x - 2, py - 9, 5, 1);
  } else {
    ctx.fillStyle = hair;
    ctx.fillRect(x - 3, py - 8, 7, 2);
  }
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

/* --- P1 Canvas --- */
export function drawIsland(c, occ, doneSet, model) {
  const ctx = c.getContext("2d"),
    w = c.width,
    h = c.height,
    t = model.tick++;

  const doneCnt = doneSet.size;

  // Update player walk
  const dx = model.player.tx - model.player.x;
  const dy = model.player.ty - model.player.y;
  if (Math.hypot(dx, dy) > 0.008) {
    model.player.x += dx * 0.1;
    model.player.y += dy * 0.1;
    model.player.walking = true;
  } else {
    model.player.walking = false;
  }

  // Sky gradient based on roaming progress: Morning -> Afternoon -> Warm Sunset
  const horizon = Math.floor(h * 0.4);
  if (doneCnt === 0) {
    ctx.fillStyle = "#8FAAC2";
    ctx.fillRect(0, 0, w, horizon);
    ctx.fillStyle = "#A8C4DA";
    ctx.fillRect(0, horizon - 12, w, 12);
  } else if (doneCnt === 1) {
    ctx.fillStyle = "#7EA8C9";
    ctx.fillRect(0, 0, w, horizon);
    ctx.fillStyle = "#E8D4A2";
    ctx.fillRect(0, horizon - 14, w, 14);
  } else {
    ctx.fillStyle = "#8B7FA8";
    ctx.fillRect(0, 0, w, horizon);
    ctx.fillStyle = "#E89C84";
    ctx.fillRect(0, horizon - 18, w, 10);
    ctx.fillStyle = "#F4C49C";
    ctx.fillRect(0, horizon - 8, w, 8);
  }

  // Distant stone terrace & sunlit grass island
  ctx.fillStyle = "#B7B09C";
  ctx.fillRect(0, horizon, w, 8);
  ctx.fillStyle = "#4E744B";
  ctx.fillRect(0, horizon + 6, w, h - horizon);
  ctx.fillStyle = "#9EC45B";
  ctx.fillRect(
    Math.floor(w * 0.05),
    horizon + 8,
    Math.floor(w * 0.9),
    h - horizon - 8,
  );
  ctx.fillStyle = "#C8E06C";
  ctx.fillRect(
    Math.floor(w * 0.14),
    horizon + 10,
    Math.floor(w * 0.72),
    Math.floor(h * 0.28),
  );

  // Iconic stone ruins
  drawRuinPillar(ctx, Math.floor(w * 0.28), horizon + 12, 22, "tower");
  drawRuinPillar(ctx, Math.floor(w * 0.56), horizon + 11, 15, "citadel");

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
    drawPixelPerson(ctx, nx, ny, npc.shirt, npc.hair, bob, false);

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
  drawPixelPerson(ctx, px, py, "#C99348", "#2C3E32", pBob, true);

  // Foreground bushes
  const sway = Math.round(Math.sin(t * 0.04));
  drawPixelBush(ctx, 12, h - 4, 16, sway);
  drawPixelBush(ctx, w - 12, h - 4, 16, -sway);

  drawWindStreaks(ctx, w, h, model.wind);
}
