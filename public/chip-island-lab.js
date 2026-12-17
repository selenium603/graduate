function renderChipLab(box, config, unlock, scheduleTimeout, cancelTimeout) {
  const prompt = document.createElement("strong");
  prompt.textContent = config.prompt;
  const controls = document.createElement("div");
  controls.style.cssText = "display:flex;align-items:center;flex-wrap:wrap;gap:6px";
  const result = document.createElement("output");
  result.setAttribute("aria-live", "polite");
  box.append(prompt, controls, result);

  function button(label, action) {
    const b = document.createElement("button");
    b.className = "px-btn";
    b.textContent = label;
    b.onclick = action;
    controls.append(b);
    return b;
  }
  function slider(label, min, max, initial, change) {
    const input = document.createElement("input");
    input.type = "range";
    input.setAttribute("aria-label", label);
    Object.assign(input, { min, max, value: initial });
    input.oninput = () => change(Number(input.value));
    controls.append(input);
    return input;
  }
  function complete(text) {
    result.textContent = text;
    unlock(text);
  }
  const seen = new Set();
  switch (config.activity) {
    case "hold":
    case "vote": {
      const original = config.activity === "hold";
      let count = 0, timer = null, pressed = false;
      const b = button("按住投票（也可按空格）", () => {});
      b.style.touchAction = "none";
      result.textContent = "票数 0";
      function down() {
        if (pressed) return;
        pressed = true;
        if (!original) {
          count++;
          result.textContent = "按下 · 票数 " + count;
          if (count === 2) complete("再次按下才加票：现在是 2 票。");
          return;
        }
        count = 0;
        function sample() {
          if (!box.isConnected || !pressed) return;
          count++;
          result.textContent = "●".repeat(count) + "○".repeat(3-count) + "　票数 " + count;
          if (count === 3) complete("●●●　手没松，原型却数了 3 票。");
          else timer = scheduleTimeout(sample, 350);
        }
        sample();
      }
      function up() {
        if (!pressed) return;
        pressed = false;
        if (timer !== null) cancelTimeout(timer);
        timer = null;
        if (!original) result.textContent = "松开 · 票数 " + count;
      }
      b.onpointerdown = e => { b.setPointerCapture(e.pointerId); down(); };
      b.onpointerup = b.onpointercancel = b.onblur = up;
      b.onkeydown = e => { if ([" ", "Enter"].includes(e.key)) { e.preventDefault(); down(); } };
      b.onkeyup = up;
      break;
    }
    case "stamp": {
      const states = ["松","按","按","松","按"];
      let index = 0;
      const display = () => { result.textContent = states.map((s,i) => (i === index ? "【"+s+"】" : s) + (seen.has(i) ? "✓" : "")).join("　"); };
      slider("移动采样窗口", 0, 4, 0, value => { index = value; display(); });
      button("在这里盖章", () => {
        if (states[index] !== "按" || states[index-1] !== "松") { result.textContent = "对比前后两格：这里没有从松变成按。"; return; }
        seen.add(index); display();
        if (seen.size === 2) complete("松　按✓　按　松　按✓　两次按下，两票。");
      });
      display(); break;
    }
    case "deadline":
      result.textContent = "请求在第 0 拍发出；拖动查看第 10 和第 11 拍。";
      slider("回应出现的节拍", 1, 12, 1, value => {
        seen.add(value);
        result.textContent = "第 " + value + " 拍：" + (value <= 10 ? "准时" : "超时");
        if (seen.has(10) && seen.has(11)) unlock("两侧都测过了，选择下一组测试。");
      }); break;
    case "align":
      result.textContent = "记录一：0 发出，8 回应。记录二：3 发出，14 回应。";
      slider("平移第二条记录", -3, 0, 0, delta => {
        result.textContent = "记录一：0 → 8　记录二：" + (3+delta) + " → " + (14+delta);
        if (delta === -3) complete("对齐后：0 → 8 和 0 → 11。第二次等待了 11 拍。");
      }); break;
    case "packet": {
      let size = 32;
      result.textContent = "数据带：32 格";
      const remove = button("抽走最后一格", () => { size = 31; remove.disabled = true; result.textContent = "数据带：31 格，重新发送看看。"; });
      remove.disabled = true;
      button("发送数据带", () => {
        if (size === 32) { remove.disabled = false; result.textContent = "发送 32 格 → 接收灯：收齐"; }
        else complete("发送 31 格 → 接收灯仍显示“收齐”。");
      }); break;
    }
    case "trend": {
      const heights = [98,99,98,100,99,100,102];
      const threshold = 101;
      controls.className = "film-trend";
      controls.removeAttribute("style");
      const graph = document.createElementNS("http://www.w3.org/2000/svg","svg");
      graph.setAttribute("viewBox","0 0 700 102");
      graph.setAttribute("aria-hidden","true");
      const y = v => 88 - (v - 98) * 18;
      const points = heights.map((v,i) => (50+100*i)+","+y(v));
      graph.innerHTML = '<path d="M0 '+y(threshold)+' H700" stroke="#ae4e32" stroke-width="2" stroke-dasharray="6 5"/>' +
        '<text x="8" y="23" fill="#953e29" font-size="14" font-weight="700">提醒线 '+threshold+' 纳米</text>' +
        '<polyline fill="none" stroke="#24645e" stroke-width="3" points="'+points.join(" ")+'"/>';
      controls.append(graph);
      result.textContent = "膜厚单位为纳米，圆点和批次按钮均可点选。";
      heights.forEach((v,i) => {
        const b = button("第"+(i+1)+"批 · "+v, () => {
          controls.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
          graph.querySelector(".selected")?.classList.remove("selected");
          b.setAttribute("aria-pressed","true");
          dot.classList.add("selected");
          if (v > threshold) complete("第七批 · 09:40 · 薄膜设备 2 号 · 102 纳米。");
          else result.textContent = "第 "+(i+1)+" 批测得 "+v+" 纳米，低于提醒线 "+(threshold-v)+" 纳米。再找找越线的批次。";
        });
        b.setAttribute("aria-pressed","false");
        b.setAttribute("aria-label","第"+(i+1)+"批，"+v+" 纳米");
        const dot = document.createElementNS(graph.namespaceURI,"circle");
        const [x,y] = points[i].split(",");
        dot.setAttribute("cx",x); dot.setAttribute("cy",y); dot.setAttribute("r","7");
        dot.onclick = () => b.click();
        graph.append(dot);
      }); break;
    }
    case "timeline": {
      const events = ["08:40　第六批经过","09:00　设备换件","09:40　第七批经过"];
      const ordered = [];
      for (const i of [1,2,0]) {
        const b = button(events[i], () => {
          if (i !== ordered.length) { result.textContent = "按时间从早到晚放置记录。"; return; }
          ordered.push(events[i]); b.disabled = true; result.textContent = ordered.join(" → ");
          if (ordered.length === 3) complete("第六批 → 换件 → 第七批。时间吻合，原因仍待核查。");
        });
      } break;
    }
    case "handover": {
      const cards = ["第七批膜厚复测仍偏高","是否影响使用","六点更新"];
      const bins = ["已确认","待确认","下一步"];
      let card = 0;
      result.textContent = "待归类：" + cards[card];
      bins.forEach((bin,i) => button(bin, () => {
        if (card >= cards.length) return;
        if (card !== i) { result.textContent = "再看看：“" + cards[card] + "”属于哪一栏？"; return; }
        card++;
        if (card === cards.length) complete(bins.map((name,j) => name+"："+cards[j]).join("；"));
        else result.textContent = "已放入“"+bin+"”。下一张："+cards[card];
      })); break;
    }
  }
}
