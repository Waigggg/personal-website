import { loadSite } from "./data.js";

export async function initChrome(activePage) {
  const site = await loadSite();
  renderHeader(site, activePage);
  renderFooter(site);
  renderDepthField();
  renderTransitionLayer();
  setupPageTransitions();
  setupCursor();
  setupContactCopy();
  document.body.classList.add("is-ready");
  return site;
}

export function renderContacts(site, target) {
  target.innerHTML = `
    <div class="contact-points" aria-label="联系方式">
      ${site.contacts
        .map((item) =>
          item.action === "copy"
            ? `<button data-copy="${escapeAttr(item.value)}" data-contact="${escapeAttr(item.label)}">${item.label}</button>`
            : `<a href="${escapeAttr(item.value)}" target="_blank" rel="noreferrer">${item.label}</a>`
        )
        .join("")}
    </div>
  `;
  setupContactCopy(target);
}

export function showToast(message) {
  const toast = document.querySelector("[data-toast]");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 1700);
}

export function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHTML(value).replaceAll("'", "&#39;");
}

function renderHeader(site, activePage) {
  const header = document.querySelector("[data-header]");
  if (!header) return;
  header.className = "topbar";
  header.innerHTML = `
    <a class="brand-mark" href="index.html" aria-label="回到首页">
      <span class="brand-cross"></span>
      <span>${escapeHTML(site.codeName)}</span>
    </a>
    <nav class="nav" aria-label="主导航">
      ${site.nav
        .map(
          (item) => `
            <a class="${item.id === activePage ? "is-active" : ""}" href="${item.href}">
              <span>${item.num}</span>${item.label}
            </a>
          `
        )
        .join("")}
    </nav>
  `;
}

function renderFooter(site) {
  const footer = document.querySelector("[data-footer]");
  if (!footer) return;
  footer.className = "footer";
  footer.innerHTML = `
    <span>© 2026 ${escapeHTML(site.codeName)}</span>
    <span>${escapeHTML(site.coord)}</span>
    <a href="index.html">返回首页</a>
  `;
}

function renderDepthField() {
  if (document.querySelector(".depth-field")) return;
  const field = document.createElement("div");
  field.className = "depth-field";
  field.setAttribute("aria-hidden", "true");
  field.innerHTML = `
    <svg viewBox="0 0 1200 760">
      <g class="depth-grid">
        <path d="M80 640 520 420 1120 620" />
        <path d="M160 590 570 390 1040 570" />
        <path d="M240 540 620 360 960 520" />
        <path d="M320 490 670 330 880 470" />
        <path d="M520 420V90M670 330V40M820 470V130M360 500V190" />
      </g>
      <path class="depth-stream" d="M88 650C270 520 330 566 498 438C676 302 828 406 1112 190" />
      <g class="depth-points">
        <circle cx="498" cy="438" r="5" />
        <circle cx="676" cy="302" r="5" />
        <circle cx="1112" cy="190" r="5" />
      </g>
    </svg>
  `;
  document.body.prepend(field);
}

function renderTransitionLayer() {
  if (document.querySelector(".page-transition")) return;
  const layer = document.createElement("div");
  layer.className = "page-transition";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `
    <div class="transition-plane">
      <span></span><span></span><span></span><span></span>
    </div>
    <div class="transition-origin"></div>
    <svg viewBox="0 0 1200 760">
      <path d="M80 612 C260 420 356 522 516 342 C672 168 840 246 1116 86" />
      <path d="M160 672 C340 500 420 576 596 406 C760 250 896 330 1138 178" />
      <circle cx="516" cy="342" r="7" />
      <circle cx="840" cy="246" r="7" />
    </svg>
    <p>TRANSIT / ${document.body.dataset.page?.toUpperCase() || "PAGE"}</p>
  `;
  document.body.append(layer);
}

function setupContactCopy(scope = document) {
  scope.querySelectorAll("[data-copy]").forEach((button) => {
    if (button.dataset.bound === "true") return;
    button.dataset.bound = "true";
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`${button.dataset.contact}已复制`);
      } catch {
        showToast(value);
      }
    });
  });
}

function setupCursor() {
  const cursor = document.querySelector(".cursor-point");
  const coordinate = document.querySelector("[data-coordinate]");
  if (!cursor && !coordinate) return;

  window.addEventListener("pointermove", (event) => {
    const x = Math.round((event.clientX / window.innerWidth) * 99);
    const y = Math.round((event.clientY / window.innerHeight) * 99);
    document.body.style.setProperty("--pointer-x", `${(x - 50) / 50}`);
    document.body.style.setProperty("--pointer-y", `${(y - 50) / 50}`);

    if (cursor) {
      cursor.style.opacity = "1";
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    }

    if (coordinate) {
      coordinate.textContent = `X ${String(x).padStart(2, "0")} / Y ${String(y).padStart(2, "0")}`;
    }
  });
}

function setupPageTransitions() {
  if (document.body.dataset.transitionBound === "true") return;
  document.body.dataset.transitionBound = "true";
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href$=".html"]');
    if (!link || link.target) return;
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#")) return;
    event.preventDefault();
    document.body.style.setProperty("--transition-x", `${event.clientX}px`);
    document.body.style.setProperty("--transition-y", `${event.clientY}px`);
    document.body.classList.remove("transition-complete");
    document.body.classList.add("is-leaving");
    const nextURL = new URL(href, window.location.href).href;
    window.setTimeout(() => {
      window.location.assign(nextURL);
    }, 460);
  });

  document.addEventListener("pointermove", (event) => {
    const target = event.target.closest(".portal-link, .gallery-frame, .work-entry, .contact-points a, .contact-points button");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    target.style.setProperty("--mx", `${(event.clientX - rect.left) / rect.width - 0.5}`);
    target.style.setProperty("--my", `${(event.clientY - rect.top) / rect.height - 0.5}`);
    target.classList.add("is-pointing");
  });

  document.addEventListener("pointerout", (event) => {
    const target = event.target.closest(".portal-link, .gallery-frame, .work-entry, .contact-points a, .contact-points button");
    if (target) target.classList.remove("is-pointing");
  });
}
