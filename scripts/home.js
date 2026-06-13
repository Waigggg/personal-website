import { initChrome, renderContacts, escapeHTML } from "./components.js";

const site = await initChrome("home");
renderHeroCopy(site);
renderContacts(site, document.querySelector("[data-contact-points]"));
renderHomeSpace();
renderPortals(site);
initFlowCanvas();

function renderHeroCopy(site) {
  const line = document.querySelector("[data-hero-line]");
  const signal = document.querySelector("[data-hero-signal]");
  line.textContent = site.tagline;
  signal.textContent = site.currentSignal;
}

function renderHomeSpace() {
  const target = document.querySelector("[data-home-space]");
  target.innerHTML = `
    <svg class="home-space-svg" viewBox="0 0 760 620" role="img" aria-label="线框空间入口">
      <defs>
        <linearGradient id="routeInk" x1="0" x2="1">
          <stop offset="0" stop-color="#11171a" stop-opacity=".08" />
          <stop offset=".55" stop-color="#11171a" stop-opacity=".68" />
          <stop offset="1" stop-color="#7fa8bd" stop-opacity=".95" />
        </linearGradient>
      </defs>
      <g class="grid-lines">
        <path d="M72 506H690M126 446H636M180 386H582M234 326H528" />
        <path d="M154 108V548M278 72V510M402 100V536M526 68V472" />
      </g>
      <g class="home-geometry">
        <path d="M166 418 326 326 486 418 326 510Z" />
        <path d="M326 326V212L486 304V418" />
        <path d="M326 212 486 120 646 212 486 304Z" />
        <path d="M326 212 168 122 326 32 486 120" />
        <path d="M168 122V248L326 326" />
        <path d="M486 120V304" />
        <path d="M222 386 326 326 430 386" />
        <path d="M260 364 364 424 468 364" />
        <path d="M172 248 248 204M198 262 274 218M224 276 300 232M250 290 326 246" />
        <path d="M486 304 562 260M512 318 588 274M538 332 614 288" />
      </g>
      <path class="home-route" d="M90 520C188 466 224 388 316 342C424 288 468 214 654 184" />
      <g class="home-nodes">
        <a href="records.html"><circle cx="166" cy="418" r="8" /></a>
        <a href="gallery.html"><circle cx="326" cy="212" r="8" /></a>
        <a href="works.html"><circle cx="486" cy="120" r="8" /></a>
        <a href="about.html"><circle cx="654" cy="184" r="8" /></a>
      </g>
      <g class="micro-labels">
        <text x="92" y="540">N 31°13' / E 121°28'</text>
        <text x="498" y="110">NODE 02</text>
        <text x="532" y="354">2026.06</text>
      </g>
    </svg>
  `;
}

function renderPortals(site) {
  const target = document.querySelector("[data-home-portals]");
  target.innerHTML = site.nav
    .filter((item) => item.id !== "home")
    .map(
      (item) => `
        <a class="portal-link" href="${item.href}">
          <span>${item.num}</span>
          <strong>${escapeHTML(item.label)}</strong>
          <i></i>
        </a>
      `
    )
    .join("");
}

function initFlowCanvas() {
  const canvas = document.querySelector("[data-flow-canvas]");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let raf = 0;
  let pointerX = 0;
  let pointerY = 0;

  const lines = Array.from({ length: 54 }, (_, index) => ({
    seed: index * 0.37,
    depth: index / 54,
    phase: Math.random() * Math.PI * 2,
  }));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    const cx = width * (0.56 + pointerX * 0.04);
    const cy = height * (0.46 + pointerY * 0.04);

    lines.forEach((line, index) => {
      const z = 0.18 + line.depth * 1.2;
      const amp = 34 + line.depth * 130;
      const drift = time * 0.00018 + line.phase;
      ctx.beginPath();
      for (let i = 0; i < 90; i += 1) {
        const t = i / 89;
        const perspective = 0.18 + t * 1.28;
        const wave = Math.sin(t * 7 + drift + line.seed) * amp * (1 - t * 0.35);
        const x = cx + (t - 0.5) * width * 1.04 * perspective + wave * 0.22;
        const y = cy + (line.depth - 0.5) * height * 0.92 * perspective + wave;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = 0.07 + line.depth * 0.18;
      ctx.lineWidth = index % 7 === 0 ? 1.4 : 0.7;
      ctx.strokeStyle = index % 9 === 0 ? "#4c7d94" : "#11171a";
      ctx.stroke();
    });

    ctx.globalAlpha = 1;
    raf = window.requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX / window.innerWidth - 0.5;
    pointerY = event.clientY / window.innerHeight - 0.5;
  });
  resize();
  raf = window.requestAnimationFrame(draw);

  window.addEventListener("pagehide", () => cancelAnimationFrame(raf));
}
