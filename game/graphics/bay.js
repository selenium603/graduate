export function createBayRenderer(layer, boat) {
  let bayArt;
  let canvasHasWater = false;
  const waterMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let lastSeaFrame = -Infinity;
  return function paintBayWater(now) {
    if (now - lastSeaFrame < 60) return;
    lastSeaFrame = now;

    if (document.hidden) {
      boat.style.transform = "";
      return;
    }
    if (waterMotion.matches) {
      if (canvasHasWater) {
        const ctx = layer.getContext("2d");
        ctx.clearRect(0, 0, layer.width, layer.height);
        canvasHasWater = false;
      }
      boat.style.transform = "";
      return;
    }
    if (!bayArt) {
      bayArt = new Image();
      bayArt.src = "/morning-bay.webp";
    }
    if (!bayArt.complete || !bayArt.naturalWidth) return;
    const sailing = boat.parentElement;
    if (!sailing) return;
    const w = 432,
      h = Math.round((w * bayArt.naturalHeight) / bayArt.naturalWidth);
    const box = layer.getBoundingClientRect();
    const zoom = Math.max(box.width / w, box.height / h);
    const cw = Math.ceil(box.width / zoom),
      ch = Math.ceil(box.height / zoom);
    if (layer.width !== cw || layer.height !== ch) {
      layer.width = cw;
      layer.height = ch;
    }
    const ctx = layer.getContext("2d");
    const left = (w - cw) / 2,
      top = (h - ch) / 2,
      horizon = Math.ceil(h * 0.535);
    ctx.clearRect(0, 0, cw, ch);
    ctx.save();
    ctx.translate(-left, -top);
    ctx.imageSmoothingEnabled = false;
    // The foreground banks remain part of the static plate. Leave a small margin around the rocks.
    ctx.beginPath();
    for (const [x, y] of [
      [0, horizon],
      [w, horizon],
      [w, h * 0.875],
      [w * 0.92, h * 0.875],
      [w * 0.92, h * 0.93],
      [w * 0.87, h * 0.965],
      [w * 0.87, h],
      [w * 0.14, h],
      [w * 0.14, h * 0.965],
      [w * 0.065, h * 0.91],
      [w * 0.065, h * 0.86],
      [0, h * 0.86],
    ])
      ctx.lineTo(x, y);
    ctx.closePath();
    ctx.clip();
    const t = now / 1000,
      sx = bayArt.naturalWidth / w,
      sy = bayArt.naturalHeight / h;
    // A growing wavelength and amplitude bring the swell forward from the horizon.
    function phase(x, y) {
      const d = Math.max(0, (y - horizon) / (h - horizon));
      return (
        24 * Math.log1p(d * 2.6) +
        1.25 * Math.sin(x * 0.028 + y * 0.014) +
        x * 0.018 -
        t * 1.42
      );
    }
    const tileWidth = 16, tileHeight = 5;
    for (let y = horizon; y < h; y += tileHeight) {
      const depth = (y - horizon) / (h - horizon);
      for (let x = Math.floor(left / tileWidth) * tileWidth; x < left + cw; x += tileWidth) {
        const z = Math.sin(phase(x + tileWidth / 2, y + tileHeight / 2));
        const shift = Math.round(z * 3.3 * depth);
        ctx.drawImage(
          bayArt,
          x * sx,
          (y + shift) * sy,
          tileWidth * sx,
          tileHeight * sy,
          x,
          y,
          tileWidth,
          tileHeight,
        );
      }
    }
    // Shade the windward face, then pick out short, broken lips on each passing crest.
    for (let x = Math.floor(left / 4) * 4; x < left + cw; x += 4) {
      for (let y = horizon + 2; y < h; y += 2) {
        const depth = (y - horizon) / (h - horizon),
          a = phase(x, y),
          height = Math.cos(a);
        if (height < 0.55) continue;
        const patch = 0.54 + 0.46 * Math.sin(x * 0.055 + y * 0.09 + t * 0.27);
        const edge = height > 0.975 && patch > 0.53;
        ctx.fillStyle = edge ? "#c8e8df" : "#285d77";
        ctx.globalAlpha = edge
          ? (0.16 + 0.28 * depth) * patch
          : ((0.045 + 0.16 * depth) * patch * (height - 0.55)) / 0.45;
        ctx.fillRect(x, y, 4, 1);
      }
    }
    ctx.restore();
    canvasHasWater = true;
    const waterline =
      top +
      (sailing.offsetTop + sailing.offsetHeight * 0.25) /
        zoom;
    const angle = phase(w / 2, waterline);
    boat.style.transform =
      "translateY(" +
      (-4.5 * Math.cos(angle)).toFixed(2) +
      "px) rotate(" +
      (1.2 * Math.sin(angle)).toFixed(2) +
      "deg)";
  };
}
