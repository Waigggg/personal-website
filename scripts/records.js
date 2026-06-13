import { initChrome, escapeHTML } from "./components.js";
import { loadRecords } from "./data.js";

await initChrome("records");
const records = await loadRecords();
const nodeLayer = document.querySelector("[data-timeline-nodes]");
const panel = document.querySelector("[data-record-panel]");
let active = 0;
let wheelLocked = false;

render();
setupControls();

function render() {
  nodeLayer.innerHTML = records.map((month, index) => renderNode(month, index)).join("");
  renderPanel(records[active]);
}

function renderNode(month, index) {
  const offset = index - active;
  const points = [
    [21, 310],
    [31, 262],
    [42, 214],
    [52, 166],
    [61, 126],
    [69, 92]
  ];
  const [x, y] = points[index] || [84, 92];
  const depth = records.length - index;
  const scale = Math.max(0.52, 1.08 - index * 0.08);
  const opacity = index === active ? 1 : Math.max(0.34, 0.84 - Math.abs(offset) * 0.13);
  return `
    <button
      class="timeline-node ${index === active ? "is-active" : ""}"
      style="--x:${x}%; --y:${y}px; --scale:${scale}; --opacity:${opacity}; --depth:${depth}; --offset:${offset};"
      data-index="${index}"
    >
      <span>${escapeHTML(month.label)}</span>
      <small>${escapeHTML(month.coord)}</small>
    </button>
  `;
}

function renderPanel(month) {
  panel.innerHTML = `
    <div class="panel-kicker">${escapeHTML(month.coord)}</div>
    <h2>${escapeHTML(month.label)}</h2>
    <p>${escapeHTML(month.summary)}</p>
    <div class="record-stack">
      ${month.records
        .map(
          (record) => `
            <article class="record-slice">
              <time>${escapeHTML(record.date)}</time>
              <div>
                <h3>${escapeHTML(record.title)}</h3>
                <p>${escapeHTML(record.body)}</p>
                <div class="tag-line">${record.tags.map((tag) => `<span># ${escapeHTML(tag)}</span>`).join("")}</div>
              </div>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function setActive(next) {
  active = Math.min(records.length - 1, Math.max(0, next));
  document.querySelector(".timeline-stage")?.style.setProperty("--active-depth", active);
  render();
}

function setupControls() {
  nodeLayer.addEventListener("click", (event) => {
    const button = event.target.closest("[data-index]");
    if (!button) return;
    setActive(Number(button.dataset.index));
  });

  window.addEventListener("wheel", handleWheel, { passive: false });

  document.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => setActive(active + Number(button.dataset.step)));
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") setActive(active + 1);
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") setActive(active - 1);
  });
}

function handleWheel(event) {
  const stage = document.querySelector(".timeline-stage");
  const rect = stage.getBoundingClientRect();
  const stageVisible = rect.top < window.innerHeight * 0.78 && rect.bottom > window.innerHeight * 0.22;
  if (!stageVisible || Math.abs(event.deltaY) < 14) return;
  event.preventDefault();
  if (wheelLocked) return;
  wheelLocked = true;
  setActive(active + (event.deltaY > 0 ? 1 : -1));
  window.setTimeout(() => {
    wheelLocked = false;
  }, 260);
}
