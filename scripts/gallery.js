import { initChrome, escapeHTML } from "./components.js";
import { loadGallery } from "./data.js";

await initChrome("gallery");
const photos = await loadGallery();
let activeTag = "全部";

renderFilters();
renderGallery();
setupDialog();

function renderFilters() {
  const tags = ["全部", ...new Set(photos.map((photo) => photo.tag))];
  document.querySelector("[data-gallery-filters]").innerHTML = tags
    .map((tag) => `<button class="${tag === activeTag ? "is-active" : ""}" data-tag="${escapeHTML(tag)}">${escapeHTML(tag)}</button>`)
    .join("");
}

function renderGallery() {
  const visible = activeTag === "全部" ? photos : photos.filter((photo) => photo.tag === activeTag);
  document.querySelector("[data-gallery-hall]").innerHTML = visible
    .map(
      (photo, index) => `
        <button class="gallery-frame" style="--tone:${photo.tone}; --i:${index}" data-photo="${photo.id}">
          <span class="frame-month">${escapeHTML(photo.month)}</span>
          <span class="frame-index">${String(index + 1).padStart(2, "0")}</span>
          <strong>${escapeHTML(photo.title)}</strong>
          <em>${escapeHTML(photo.tag)}</em>
        </button>
      `
    )
    .join("");
}

document.querySelector("[data-gallery-filters]").addEventListener("click", (event) => {
  const button = event.target.closest("[data-tag]");
  if (!button) return;
  activeTag = button.dataset.tag;
  renderFilters();
  renderGallery();
});

function setupDialog() {
  const dialog = document.querySelector("[data-photo-dialog]");
  const art = document.querySelector("[data-dialog-art]");
  const caption = document.querySelector("[data-dialog-caption]");

  document.querySelector("[data-gallery-hall]").addEventListener("click", (event) => {
    const frame = event.target.closest("[data-photo]");
    if (!frame) return;
    const photo = photos.find((item) => item.id === frame.dataset.photo);
    art.style.setProperty("--tone", photo.tone);
    caption.textContent = `${photo.month} / ${photo.title} / 占位图片，后续替换为真实照片。`;
    dialog.showModal();
  });

  document.querySelector("[data-dialog-close]").addEventListener("click", () => dialog.close());
}
