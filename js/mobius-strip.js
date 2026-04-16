document.addEventListener("DOMContentLoaded", () => {
  const svg = document.getElementById("mobius-svg");
  const svgPath = document.getElementById("mobius-curve");

  // ── 1. Load ALL submissions ──────────────────────────────────────
  let submissions = [];
  try {
    const data = localStorage.getItem("estrangeiro_submissions");
    if (data) submissions = JSON.parse(data);
  } catch (e) {
    console.error("Could not parse submissions", e);
  }

  // Comprehensive fallback with ALL titles from sample-data.js
  if (!submissions || submissions.length === 0) {
    submissions = [
      { id: "text-carolina-fidalgo-1", title: "Cães Brancos, Cães Pretos" },
      { id: "text-delano-valentim-1", title: "Dona Tânia" },
      { id: "text-delano-valentim-2", title: "Lá" },
      { id: "text-eugenio-luis-1", title: "Sinais de fumo" },
      { id: "text-eugenio-luis-2", title: "Eu não sei parar" },
      { id: "text-marinah-raposo-1", title: "Sou o que sobrou do seu rastro" },
      { id: "text-natanael-ferreira-1", title: "Vida" },
      { id: "text-natanael-ferreira-2", title: "Estrangeiros para sempre" },
      { id: "text-natanael-ferreira-3", title: "Vagamundos" },
      { id: "text-neuzi-barbarini-1", title: "Ai de ti, estrangeira" },
      { id: "text-vera-araujo-1", title: "Tod@s somos estrangeir@s em algum lugar" },
      { id: "text-paula-lima-1", title: "No centro do mundo não tem lugar" },
      { id: "chosen-video-1", title: "Irish Travellers" },
      { id: "chosen-video-2", title: "Island of my Dreams" },
      { id: "chosen-video-3", title: "Balada de um Batráquio" },
      { id: "chosen-music-1", title: "Belchior - Fotografia 3X4" },
      { id: "chosen-music-2", title: "Raul Seixas - Ouro De Tolo" },
      { id: "chosen-music-3", title: "Gilberto Gil - Lamento Sertanejo" },
      { id: "chosen-music-4", title: "Vera Bila, Kale - Pas o panori" },
      { id: "chosen-picture-1", title: "Tod@s somos estrangeir@s em algum lugar" },
      { id: "chosen-picture-2", title: "Ellis Island in 1907" },
      { id: "jornal-post-1", title: "Estrangeiro - Jornal Literário" },
    ];
  }

  // ── 2. Generate a weird, organic, irregular convex blob ──────────
  const cx = 500, cy = 300;
  const NUM_POINTS = 20; // More points for more irregular shape
  const BASE_RADIUS = 200;
  const VARIATION = 80; // Much more organic variation

  function generateBlobPoints() {
    const points = [];
    // Uneven angular distribution for asymmetry
    const angles = [];
    for (let i = 0; i < NUM_POINTS; i++) {
      const base = (2 * Math.PI * i) / NUM_POINTS;
      // Add slight angular jitter for asymmetry
      const jitter = (Math.random() - 0.5) * (Math.PI / NUM_POINTS) * 0.6;
      angles.push(base + jitter);
    }
    angles.sort((a, b) => a - b);

    for (let i = 0; i < NUM_POINTS; i++) {
      const angle = angles[i];
      // Frequency-based radius modulation for lobed appearance
      const lobe1 = Math.sin(angle * 2.3 + 0.5) * 35;
      const lobe2 = Math.cos(angle * 3.7 + 1.2) * 25;
      const lobe3 = Math.sin(angle * 5.1 + 2.8) * 15;
      const noise = (Math.random() - 0.5) * 2 * VARIATION * 0.4;
      const r = BASE_RADIUS + lobe1 + lobe2 + lobe3 + noise;
      points.push({
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
      });
    }
    return points;
  }

  function pointsToSmoothPath(pts) {
    // Catmull-Rom → cubic bezier for a closed smooth shape
    const n = pts.length;
    let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)} `;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];

      // Convert Catmull-Rom to cubic Bezier control points
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += `C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)} `;
    }
    d += "Z";
    return d;
  }

  const blobPoints = generateBlobPoints();
  const blobPath = pointsToSmoothPath(blobPoints);
  svgPath.setAttribute("d", blobPath);

  // ── Add SVG filter for glow on hover ─────────────────────────────
  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
  defs.innerHTML = `
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="2" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  `;
  svg.insertBefore(defs, svg.firstChild);

  // ── 3. Create individually clickable titles on the path ──────────
  // Use <a> wrapping <text><textPath> for each title to ensure clickability
  const textGroup = document.getElementById("mobius-text-group");
  textGroup.innerHTML = "";

  const separator = "  ✦  ";
  // Build title entries with their submission data
  const titleEntries = [];
  submissions.forEach((sub) => {
    titleEntries.push({ text: sub.title, id: sub.id, isSep: false });
    titleEntries.push({ text: separator, id: null, isSep: true });
  });

  // Repeat enough times to densely fill the path
  const repeatedEntries = [];
  for (let rep = 0; rep < 3; rep++) {
    repeatedEntries.push(...titleEntries);
  }

  // We create a single text+textPath but use tspan elements wrapped in anchors
  // SVG <a> elements inside <text> make tspans truly clickable
  const textEl = document.createElementNS("http://www.w3.org/2000/svg", "text");
  textEl.classList.add("mobius-text");

  const textPathEl = document.createElementNS("http://www.w3.org/2000/svg", "textPath");
  textPathEl.id = "mobius-text-path";
  textPathEl.setAttribute("href", "#mobius-curve");
  textPathEl.setAttribute("startOffset", "0%");

  repeatedEntries.forEach((entry) => {
    if (!entry.isSep && entry.id) {
      // Wrap in SVG <a> for real clickability
      const anchor = document.createElementNS("http://www.w3.org/2000/svg", "a");
      anchor.setAttribute("href", `classic.html#submission-${entry.id}`);
      anchor.style.cursor = "pointer";

      const tspan = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      tspan.textContent = entry.text;
      tspan.classList.add("title-link");

      // Hover effects via JS (SVG CSS :hover on tspan is unreliable)
      tspan.addEventListener("mouseenter", () => {
        tspan.style.fill = "#a0440a";
        tspan.style.fontWeight = "800";
        svg.style.cursor = "pointer";
      });
      tspan.addEventListener("mouseleave", () => {
        tspan.style.fill = "";
        tspan.style.fontWeight = "";
        svg.style.cursor = "grab";
      });

      anchor.appendChild(tspan);
      textPathEl.appendChild(anchor);
    } else {
      const tspan = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      tspan.textContent = entry.text;
      tspan.style.fill = "#8a5a2a";
      tspan.style.opacity = "0.5";
      textPathEl.appendChild(tspan);
    }
  });

  textEl.appendChild(textPathEl);
  textGroup.appendChild(textEl);

  // ── 4. Animation (with pause/play) ───────────────────────────────
  let offset = 0;
  let isPaused = false;
  let animFrameId = null;

  function animateText() {
    if (!isPaused) {
      offset -= 0.03;
      if (offset <= -100) offset = 0;
      textPathEl.setAttribute("startOffset", `${offset}%`);
    }
    animFrameId = requestAnimationFrame(animateText);
  }
  animateText();

  // Pause/Play button
  const pauseBtn = document.getElementById("pause-btn");
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      isPaused = !isPaused;
      const icon = pauseBtn.querySelector("i");
      const label = pauseBtn.querySelector("span");
      if (isPaused) {
        icon.className = "fa-solid fa-play";
        label.textContent = "Play";
      } else {
        icon.className = "fa-solid fa-pause";
        label.textContent = "Pause";
      }
    });
  }

  // ── 5. Draggable & Distortable Physics ───────────────────────────
  let isDragging = false;
  let dragStartTime = 0;

  // Store the original blob points and create dynamic copies
  const basePoints = blobPoints.map((p) => ({ ...p }));
  const currPoints = blobPoints.map((p) => ({ ...p }));
  const targetPoints = blobPoints.map((p) => ({ ...p }));

  // Organic idle breathing animation
  let breatheTime = 0;

  function updatePath() {
    svgPath.setAttribute("d", pointsToSmoothPath(currPoints));
  }

  function physicsLoop() {
    breatheTime += 0.008;

    for (let i = 0; i < currPoints.length; i++) {
      if (!isDragging) {
        // Idle breathing: gentle organic movement
        const breatheX = Math.sin(breatheTime + i * 0.8) * 8 + Math.cos(breatheTime * 0.7 + i * 1.3) * 5;
        const breatheY = Math.cos(breatheTime + i * 0.6) * 6 + Math.sin(breatheTime * 0.9 + i * 1.1) * 4;
        targetPoints[i].x = basePoints[i].x + breatheX;
        targetPoints[i].y = basePoints[i].y + breatheY;
      }
      const lerp = 0.06;
      currPoints[i].x += (targetPoints[i].x - currPoints[i].x) * lerp;
      currPoints[i].y += (targetPoints[i].y - currPoints[i].y) * lerp;
    }
    updatePath();
    requestAnimationFrame(physicsLoop);
  }
  physicsLoop();

  function getMousePos(e) {
    const rect = svg.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const scaleX = 1000 / rect.width;
    const scaleY = 600 / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function startDrag(e) {
    isDragging = true;
    dragStartTime = Date.now();
    svg.style.cursor = "grabbing";
    updateTarget(e);
  }

  function doDrag(e) {
    if (!isDragging) return;
    e.preventDefault();
    updateTarget(e);
  }

  function endDrag() {
    isDragging = false;
    svg.style.cursor = "grab";
  }

  function updateTarget(e) {
    const pos = getMousePos(e);
    // Push nearby blob points outward from mouse
    for (let i = 0; i < basePoints.length; i++) {
      const dx = basePoints[i].x - pos.x;
      const dy = basePoints[i].y - pos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const influence = Math.max(0, 1 - dist / 280);
      targetPoints[i].x = basePoints[i].x + (pos.x - cx) * influence * 0.45;
      targetPoints[i].y = basePoints[i].y + (pos.y - cy) * influence * 0.45;
    }
  }

  svg.addEventListener("mousedown", startDrag);
  window.addEventListener("mousemove", doDrag);
  window.addEventListener("mouseup", endDrag);
  svg.addEventListener("touchstart", startDrag, { passive: false });
  window.addEventListener("touchmove", doDrag, { passive: false });
  window.addEventListener("touchend", endDrag);

  // ── 6. Background Bubbles ────────────────────────────────────────
  createBubbles();
});

function createBubbles() {
  const container = document.getElementById("bubbles-container");
  if (!container) return;

  const BUBBLE_COUNT = 35;
  // High-contrast sunset bubble colors — warm oranges, corals, ambers
  const bubbleColors = [
    "rgba(230, 140, 50, 0.25)",    // amber
    "rgba(210, 100, 40, 0.2)",     // burnt orange
    "rgba(255, 180, 100, 0.3)",    // golden peach
    "rgba(200, 80, 50, 0.15)",     // terracotta
    "rgba(255, 200, 140, 0.35)",   // light apricot
    "rgba(180, 60, 30, 0.12)",     // deep rust
    "rgba(255, 160, 80, 0.28)",    // tangerine
    "rgba(255, 220, 180, 0.4)",    // soft cream-orange
  ];

  for (let i = 0; i < BUBBLE_COUNT; i++) {
    const bubble = document.createElement("div");
    bubble.classList.add("bubble");

    const size = 20 + Math.random() * 150;
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const color = bubbleColors[Math.floor(Math.random() * bubbleColors.length)];
    const duration = 10 + Math.random() * 18; // Faster movement
    const delay = Math.random() * -25;

    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.left = `${x}%`;
    bubble.style.top = `${y}%`;
    bubble.style.backgroundColor = color;
    bubble.style.animationDuration = `${duration}s`;
    bubble.style.animationDelay = `${delay}s`;

    container.appendChild(bubble);
  }
}
