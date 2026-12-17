export function drawPorts(sprite, ctx, boat, ports, now, reduced, arrive) {
  const dt = Math.min(0.08, (now - (boat.lastTime || now)) / 1000);
  boat.lastTime = now;
  const t = now / 1000,
    still = reduced;
  const sailing = boat.route?.length;
  if (sailing) {
    const [x, y] = boat.route[0],
      dx = x - boat.x,
      dy = y - boat.y;
    const distance = Math.hypot(dx, dy / 2),
      step = dt * 0.36;
    if (Math.abs(dx) > 0.003) boat.facing = dx > 0 ? 1 : -1;
    if (still || distance <= step) {
      boat.x = x;
      boat.y = y;
      boat.route.shift();
    } else {
      boat.x += (dx * step) / distance;
      boat.y += (dy * step) / distance;
    }
    if (!boat.route.length) {
      const destination = boat.destination;
      boat.destination = null;
      arrive(destination);
    }
  }
  if (sailing) {
    sprite.style.left = boat.x * 100 + "%";
    sprite.style.top = boat.y * 100 + "%";
  }
  const transform = `translateY(${still ? 0 : Math.round(2.5 * Math.sin(t * 1.5))}px) scaleX(${boat.facing})`;
  if (sprite.firstElementChild.style.transform !== transform) {
    sprite.firstElementChild.style.transform = transform;
  }
  if (!sailing && now - (boat.waveTime || 0) < 80) return;
  boat.waveTime = now;
  ctx.clearRect(0, 0, 384, 192);
  if (still) return;
  // Follow only the remaining waypoints so a change of course clears the old line.
  if (boat.route?.length) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(boat.x * 384, boat.y * 192);
    for (const [x, y] of boat.route) ctx.lineTo(x * 384, y * 192);
    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = "#26576d";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = "#fff2b8";
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();
  }
  // Small rolling crests stay in navigable water outside the three shorelines.
  for (let i = 0; i < 80; i++) {
    const x = (i * 67) % 380,
      y = 49 + ((i * 37) % 140);
    if (
      ports.some(
        ({ area: [l, top, w, h] }) =>
          x + 13 >= l * 3.84 &&
          x <= (l + w) * 3.84 + 3 &&
          y >= top * 1.92 - 2 &&
          y <= (top + h) * 1.92 + 3,
      )
    )
      continue;
    const phase = t * 1.35 + i * 0.91,
      crest = (1 + Math.cos(phase)) / 2;
    const u = Math.round(x + 3 * Math.sin(phase)),
      v = y + Math.round(1.2 * Math.sin(phase));
    ctx.fillStyle = `rgba(192,231,228,${crest * 0.46})`;
    ctx.fillRect(u, v, 2 + Math.round((crest * y) / 29), 1);
    ctx.fillStyle = `rgba(34,91,117,${crest * 0.2})`;
    ctx.fillRect(u + 2, v + 1, 5, 1);
  }
}
