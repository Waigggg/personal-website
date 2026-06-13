import { initChrome, renderContacts, escapeHTML } from "./components.js";

const site = await initChrome("about");
const archive = document.querySelector("[data-about-archive]");

archive.innerHTML = `
  <div class="about-text">
    <p>
      ${escapeHTML(site.codeName)}，一个喜欢记录、观察和慢慢把生活整理成线索的人。
      这里会放从 ${escapeHTML(site.since)} 开始的月份记录、照片、作品和阶段性变化。
    </p>
    <p>
      网站会长期维护，内容从 JSON 数据进入页面。真实记录可以之后逐月补入，
      页面结构不需要重做。
    </p>
    <div data-about-contacts></div>
  </div>
  <div class="about-capsule">
    <svg viewBox="0 0 460 360" aria-hidden="true">
      <path d="M60 250 190 176 322 250 190 324Z" />
      <path d="M190 176V72L322 146V250" />
      <path d="M190 72 322 0 454 72 322 146Z" />
      <path d="M190 72 58 0 190 -72 322 0" />
      <path d="M58 0V104L190 176" />
      <path d="M322 0V146" />
      <path class="capsule-route" d="M38 300C110 234 142 220 190 176C254 118 326 94 430 44" />
    </svg>
    <dl class="archive-lines">
      <div><dt>坐标</dt><dd>${escapeHTML(site.location)}</dd></div>
      <div><dt>状态</dt><dd>${escapeHTML(site.profile.status)}</dd></div>
      <div><dt>简历</dt><dd>${escapeHTML(site.profile.resume)}</dd></div>
      <div><dt>开始</dt><dd>${escapeHTML(site.since)}</dd></div>
      <div><dt>关键词</dt><dd>${site.profile.keywords.map(escapeHTML).join(" / ")}</dd></div>
    </dl>
  </div>
`;

renderContacts(site, document.querySelector("[data-about-contacts]"));
