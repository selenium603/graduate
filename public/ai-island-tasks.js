function renderCapacityTrial(box, config, complete) {
  box.innerHTML = `
    <strong>晚高峰模拟压测</strong>
    <p>每轮有 ${config.arrivals} 个新请求。试一个并发数，让请求不积压，显存占用也不超过 ${config.memoryLimit}%。</p>
    <label>同时处理 <output></output> 个请求
      <input type="range" min="${config.min}" max="${config.max}" value="${config.initial}">
    </label>
    <button class="px-btn">运行一轮</button><p role="status"></p>`;
  const slider = box.querySelector("input");
  const output = box.querySelector("output");
  const result = box.querySelector("[role=status]");
  output.textContent = slider.value;
  slider.oninput = () => { output.textContent = slider.value; result.textContent = ""; };
  const run = box.querySelector("button");
  run.onclick = () => {
    const concurrency = Number(slider.value);
    const waiting = Math.max(0, config.arrivals - concurrency);
    const memory = 36 + 3 * concurrency;
    result.textContent = `本轮剩余排队 ${waiting} 个，显存占用 ${memory}%。`;
    if (waiting) result.textContent += "队列在增长，再试一次。";
    else if (memory > config.memoryLimit) result.textContent += "请求处理完了，但显存余量不足。";
    else {
      slider.disabled = run.disabled = true;
      complete("这档并发同时满足两项要求。");
    }
  };
}

function renderPosterTask(box, type, complete) {
  const compare = type === "poster_compare";
  let style = "concert";
  if (!compare) {
    try { style = localStorage.getItem("fullstack-poster-style") || style; } catch {}
  }
  function poster(variant) {
    const card = document.createElement("section");
    card.className = "club-poster " + (variant === "notice" ? "notice" : "concert");
    card.innerHTML = '<small>校园摄影社 · 秋季招新</small><strong>把校园<br>装进镜头</strong><span>周五 16:00 · 学生活动中心</span>';
    return card;
  }
  if (compare) {
    box.innerHTML = "<strong>看两版招新海报，点开各自的试用记录</strong><div class='poster-pair'></div>";
    const pair = box.querySelector(".poster-pair");
    let opened = 0;
    for (const [variant, label, record] of [
      ["concert", "A", "视觉评分 8.6/10，8 人中有 2 人找到了报名入口。"],
      ["notice", "B", "视觉评分 6.5/10，8 人中有 6 人找到了报名入口。"],
    ]) {
      const column = document.createElement("div");
      const card = poster(variant);
      const entry = document.createElement("span");
      entry.className = "poster-entry"; entry.textContent = "报名参加";
      card.append(entry);
      const button = document.createElement("button");
      button.className = "px-btn"; button.textContent = label + " 版试用记录";
      button.onclick = () => {
        const note = document.createElement("p"); note.textContent = record;
        button.replaceWith(note);
        if (++opened === 2) complete("两版都有可取之处。你想保留哪一部分？");
      };
      column.append(card, button); pair.append(column);
    }
    return;
  }
  box.innerHTML = '<strong>改一版手机海报，再试一次报名</strong><label>报名入口位置 <select><option value="">选择位置</option><option value="title">主标题下面</option><option value="footer">时间地点下面</option></select></label><p role="status"></p>';
  const card = poster(style);
  box.append(card);
  const entry = document.createElement("button");
  entry.className = "poster-entry"; entry.textContent = "报名参加";
  const select = box.querySelector("select");
  const status = box.querySelector("[role=status]");
  select.onchange = () => {
    if (!select.value) { entry.remove(); status.textContent = ""; return; }
    if (select.value === "title") card.querySelector("strong").after(entry);
    else card.append(entry);
    status.textContent = "这是改版预览。试着在海报上点进报名。";
  };
  entry.onclick = () => {
    entry.disabled = select.disabled = true;
    status.textContent = "模拟报名入口已点通。下一步怎样验证新同学也能找到它？";
    complete("报名入口已点通。");
  };
}
