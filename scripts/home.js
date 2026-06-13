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
      <g class="grid-lines star-grid">
        <path d="M78 510H690M122 446H648M166 382H604M210 318H562M254 254H520" />
        <path d="M136 118V548M258 82V520M380 108V546M502 72V498M624 118V456" />
        <path d="M82 544 636 118M148 552 704 246M62 374 486 80" />
      </g>
      <g class="star-orbits">
        <ellipse cx="382" cy="318" rx="270" ry="118" />
        <ellipse cx="382" cy="318" rx="220" ry="96" />
        <ellipse cx="382" cy="318" rx="314" ry="154" />
      </g>
      <g class="home-geometry constellation-lines">
        <path d="M116 488 214 394 312 430 386 302 488 216 612 272 666 166" />
        <path d="M214 394 246 238 386 302 448 112 488 216" />
        <path d="M312 430 462 484 612 272" />
        <path d="M116 488 462 484 666 166" />
      </g>
      <path class="home-route" d="M90 520C176 458 226 404 312 430C418 462 466 288 572 246C626 224 644 190 686 136" />
      <g class="minor-stars" aria-hidden="true">
        <circle cx="154" cy="286" r="2" /><circle cx="178" cy="176" r="1.5" />
        <circle cx="276" cy="152" r="2.2" /><circle cx="340" cy="520" r="1.5" />
        <circle cx="424" cy="196" r="1.7" /><circle cx="542" cy="384" r="2.4" />
        <circle cx="592" cy="118" r="1.6" /><circle cx="680" cy="356" r="2" />
      </g>
      <g class="home-nodes constellation-stars">
        <a href="records.html" aria-label="进入月份记录"><circle cx="116" cy="488" r="8" /></a>
        <a href="gallery.html" aria-label="进入图片连廊"><circle cx="386" cy="302" r="9" /></a>
        <a href="works.html" aria-label="进入作品"><circle cx="488" cy="216" r="8" /></a>
        <a href="about.html" aria-label="进入关于"><circle cx="666" cy="166" r="8" /></a>
      </g>
      <g class="micro-labels">
        <text x="92" y="540">N 31°13' / E 121°28'</text>
        <text x="402" y="292">NODE 02</text>
        <text x="504" y="210">2026.06</text>
        <text x="590" y="154">NO.2 TRAVELER</text>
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
