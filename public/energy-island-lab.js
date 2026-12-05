// Small, retryable workbench tasks for the three energy islands.
function renderEnergyLab(box, config, complete) {
  const add = (parent, tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    parent.append(node);
    return node;
  };
  const button = (parent, text, primary = false) => {
    const node = add(parent, "button", text, primary ? "px-btn primary" : "px-btn");
    node.type = "button";
    return node;
  };
  const lab = add(box, "section", "", "energy-lab");
  add(lab, "strong", config.title);
  add(lab, "p", config.prompt);
  const rows = config.foldRecords ? null : add(lab, "dl", "", "energy-lab-readings");
  function showRows(pairs) {
    rows.replaceChildren();
    for (const [label, value] of pairs) {
      const row = add(rows, "div");
      add(row, "dt", label);
      add(row, "dd", value);
    }
  }
  if (config.foldRecords) {
    const files = add(lab, "div", "", "energy-lab-files");
    for (const [label, value] of config.rows) {
      const file = add(files, "details", "", "energy-lab-file");
      add(file, "summary", label);
      add(file, "p", value);
    }
  } else if (config.rows) showRows(config.rows);
  const controls = add(lab, "div", "", "energy-lab-controls");
  const feedback = add(lab, "p", "", "energy-lab-feedback");
  feedback.setAttribute("role", "status");
  function respond(ok, message) {
    feedback.textContent = message;
    feedback.dataset.result = ok ? "success" : "retry";
    if (ok) {
      controls.querySelectorAll("button, input, select").forEach(node => { node.disabled = true; });
      complete("观察记下了，可以决定下一步。");
    }
  }

  if (config.mode === "mark") {
    for (const [idx, [label, explanation]] of config.options.entries()) {
      button(controls, label).onclick = () => respond(idx === config.answer, explanation);
    }
  } else if (config.mode === "assign") {
    const selects = config.fields.map(([label, ...items]) => {
      const field = add(controls, "label", "", "energy-lab-field");
      add(field, "span", label);
      const select = add(field, "select");
      add(select, "option", "请选择").value = "";
      (items.length ? items : config.options).forEach((item, idx) => {
        add(select, "option", item).value = String(idx + 1);
      });
      select.onchange = () => { feedback.textContent = ""; };
      return select;
    });
    button(controls, "核对记录", true).onclick = () => {
      if (selects.some(select => !select.value)) {
        respond(false, "先填完两项，再一起核对。");
        return;
      }
      const ok = selects.every((select, idx) => Number(select.value) === config.answer[idx]);
      respond(ok, ok ? config.success : config.retry);
    };
  } else if (config.mode === "scan") {
    const field = add(controls, "label", "", "energy-lab-field");
    add(field, "span", "时间标尺");
    const slider = add(field, "input");
    slider.type = "range";
    slider.min = "0";
    slider.max = String(config.frames.length - 1);
    slider.step = "1";
    slider.value = "0";
    const ticks = add(controls, "div", "", "energy-lab-ticks");
    // Named jumps give touch and keyboard users an alternative to dragging.
    const steps = config.frames.map(([time], idx) => {
      const step = button(ticks, time);
      step.onclick = () => { slider.value = String(idx); update(); };
      return step;
    });
    function update() {
      const idx = Number(slider.value);
      const [time, ...lines] = config.frames[idx];
      slider.setAttribute("aria-valuetext", time);
      steps.forEach((step, i) => step.setAttribute("aria-pressed", String(i === idx)));
      showRows(lines.map((line, i) => [i === 0 ? "记录一" : "记录二", line]));
      feedback.textContent = "";
    }
    slider.oninput = update;
    update();
    button(controls, "标记当前时刻", true).onclick = () => {
      const ok = Number(slider.value) === config.answer;
      respond(ok, ok ? config.success : config.retry);
    };
  }
}
