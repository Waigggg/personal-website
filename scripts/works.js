import { initChrome, escapeHTML } from "./components.js";
import { loadWorks } from "./data.js";

await initChrome("works");
const works = await loadWorks();

document.querySelector("[data-work-board]").innerHTML = works
  .map(
    (work, index) => `
      <article class="work-entry" style="--work-i:${index}">
        <div class="work-index">${escapeHTML(work.num)}</div>
        <div>
          <h2>${escapeHTML(work.title)}</h2>
          <p>${escapeHTML(work.body)}</p>
          <div class="work-meta">
            <span>${escapeHTML(work.meta)}</span>
            <span>${escapeHTML(work.status)}</span>
          </div>
        </div>
        <div class="work-diagram" aria-hidden="true">
          <i></i><i></i><i></i><i></i>
        </div>
      </article>
    `
  )
  .join("");

document.querySelector("[data-work-board]").insertAdjacentHTML(
  "beforebegin",
  `
    <section class="work-orbit" aria-hidden="true">
      <svg viewBox="0 0 1200 280">
        <path d="M70 210 C270 78 438 248 620 128 C794 16 938 118 1128 54" />
        <path d="M104 236 C304 104 476 260 658 154 C824 58 976 146 1120 98" />
        <circle cx="270" cy="126" r="7" />
        <circle cx="620" cy="128" r="7" />
        <circle cx="938" cy="118" r="7" />
      </svg>
    </section>
  `
);
