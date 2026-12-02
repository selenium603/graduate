"use strict";
// Coordinates use the original chart, including its parchment border.
const seas = [
  { name: "松岚海", pin: [25, 32], view: [0, 0, 1.78], islands: [
    { id: "pine", name: "松岚岛", pin: [31, 40] },
    { id: "lichen", name: "青苔屿", pin: [31, 9] }
  ] },
  { name: "灯影海", pin: [77, 23], view: [48, 0, 1.9], islands: [
    { id: "beacon", name: "守灯岛", pin: [91, 19] },
    { id: "cedar", name: "小杉屿", pin: [88, 32] }
  ] },
  { name: "月牙海", pin: [58, 64], view: [8, 30, 1.42], islands: [
    { id: "crescent", name: "月牙岛", pin: [59, 51] },
    { id: "harvest", name: "麦穗岛", pin: [34, 83] }
  ] }
];
const get = id => document.getElementById(id);
const scene = get("scene");
if (scene) initializeVoyage();
else {
  const id = new URLSearchParams(location.search).get("island");
  for (const sea of seas) {
    const island = sea.islands.find(item => item.id === id);
    if (island) {
      get("sea").textContent = sea.name;
      get("destination").textContent = "已抵达" + island.name;
      document.title = island.name + " · 知业解惑";
      break;
    }
  }
}
function initializeVoyage() {
  const atlas = get("atlas");
  const note = get("note");
  const bottles = get("bottles");
  let destination = null;
  let resume = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) { scene.autoplay = false; scene.pause(); }
  function showChart(sea) {
    const [left, top, zoom] = sea ? sea.view : [0, 0, 1];
    get("plate").style.transform = "scale(" + zoom + ") translate(-" + left + "%,-" + top + "%)";
    get("pins").style.setProperty("--inverse", 1 / zoom);
    get("step").textContent = sea ? "海域图 / " + sea.name : "群岛总图";
    get("chart-title").textContent = sea ? "选择岛屿" : "选择海域";
    get("island-tools").hidden = !sea;
    const buttons = (sea ? sea.islands : seas).map(item => {
      const pin = document.createElement("button");
      pin.className = "pin";
      pin.textContent = item.name;
      pin.style.setProperty("--x", item.pin[0] + "%");
      pin.style.setProperty("--y", item.pin[1] + "%");
      pin.onclick = () => sea ? land(item) : showChart(item);
      return pin;
    });
    get("pins").replaceChildren(...buttons);
    if (atlas.open) buttons[0].focus({preventScroll:true});
  }
  function pauseVoyage() {
    resume = !scene.paused;
    scene.pause();
    bottles.classList.add("paused");
  }
  function resumeVoyage() {
    if (destination) return;
    bottles.classList.remove("paused");
    if (resume) scene.play().catch(() => { scene.poster = "voyage-wide.jpg"; });
  }
  for (const bottle of bottles.querySelectorAll("button")) {
    bottle.onclick = () => {
      pauseVoyage();
      note.showModal();
    };
  }
  note.addEventListener("close", resumeVoyage);
  get("open").onclick = () => {
    pauseVoyage();
    showChart(null);
    atlas.showModal();
    get("pins").firstChild.focus({preventScroll:true});
  };
  get("back").onclick = () => showChart(null);
  get("close").onclick = () => atlas.close();
  atlas.addEventListener("close", resumeVoyage);
  function arrive() {
    if (destination) location.assign("island.html?island=" + encodeURIComponent(destination.id));
  }
  function land(island) {
    destination = island;
    bottles.hidden = true;
    atlas.close();
    get("deck").hidden = true;
    get("landing").hidden = false;
    get("landing-title").textContent = "正在靠岸 · " + island.name;
    get("skip").focus();
    scene.loop = false;
    scene.defaultPlaybackRate = 1.5;
    scene.src = "看山靠岸.mp4";
    scene.playbackRate = 1.5;
    scene.addEventListener("ended", arrive, {once:true});
    scene.play().catch(() => { get("skip").textContent = "进入岛屿 →"; });
  }
  scene.addEventListener("error", () => {
    if (destination) get("landing-title").textContent = "靠岸动画暂时无法播放";
    if (destination) get("skip").textContent = "进入岛屿 →";
  });
  get("skip").onclick = arrive;
  window.addEventListener("pageshow", event => {
    if (event.persisted && destination) location.reload();
  });
}
