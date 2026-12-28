// "Take a look inside" screenshot slider: arrows, dots, keyboard, swipe/drag,
// and a gentle auto-advance (one slide every few seconds) that pauses while the
// visitor interacts. Works without JS as a plain swipeable row.
(() => {
  const gal = document.querySelector(".gallery");
  if (!gal) return;
  const slides = [...gal.querySelectorAll("img")];
  if (slides.length < 2) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wrap = gal.parentElement;

  // Controls: ‹ › buttons and one dot per slide.
  const btn = (cls, label, svg) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `gal-btn ${cls}`;
    b.setAttribute("aria-label", label);
    b.innerHTML = svg;
    return b;
  };
  const prev = btn("gal-prev", "Previous screen", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>');
  const next = btn("gal-next", "Next screen", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>');
  const dots = document.createElement("div");
  dots.className = "gal-dots";
  dots.setAttribute("role", "tablist");
  slides.forEach((img, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.setAttribute("aria-label", `Screen ${i + 1}: ${img.alt}`);
    d.addEventListener("click", () => go(i, true));
    dots.appendChild(d);
  });
  wrap.classList.add("has-js");
  wrap.append(prev, next, dots);
  gal.setAttribute("tabindex", "0");
  gal.setAttribute("aria-label", "App screenshots");

  const atStart = () => gal.scrollLeft <= 2;
  const atEnd = () => gal.scrollLeft >= gal.scrollWidth - gal.clientWidth - 2;
  // One screenshot width (card + gap): how far one arrow press moves.
  const stride = () => slides[1].offsetLeft - slides[0].offsetLeft;
  // The screen whose left edge is nearest the strip's left edge (snap = start).
  // At the far end, report the last screen so its dot can light up.
  const index = () => {
    if (atEnd()) return slides.length - 1;
    return Math.max(0, Math.min(slides.length - 1, Math.round(gal.scrollLeft / stride())));
  };

  function go(i, user) {
    const n = (i + slides.length) % slides.length;
    const s = slides[n];
    const max = gal.scrollWidth - gal.clientWidth;
    // Line screen n up with the strip's left edge (clamped at the far end).
    const left = s.offsetLeft - slides[0].offsetLeft;
    gal.scrollTo({ left: Math.max(0, Math.min(max, left)), behavior: reduce ? "auto" : "smooth" });
    if (user) hold();
  }
  const step = (dir) => {
    // Past the last screen wrap to the first, and vice versa.
    if (dir > 0 && atEnd()) return go(0, true);
    if (dir < 0 && atStart()) return go(slides.length - 1, true);
    gal.scrollBy({ left: dir * stride(), behavior: reduce ? "auto" : "smooth" });
    hold();
  };
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  gal.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") (e.preventDefault(), step(1));
    if (e.key === "ArrowLeft") (e.preventDefault(), step(-1));
  });

  // Keep dots and arrow states in sync with the scroll position.
  let raf = 0;
  const sync = () => {
    raf = 0;
    const c = index();
    [...dots.children].forEach((d, i) => d.setAttribute("aria-current", i === c ? "true" : "false"));
    prev.disabled = false;
    next.disabled = false;
  };
  gal.addEventListener("scroll", () => raf || (raf = requestAnimationFrame(sync)), { passive: true });
  addEventListener("resize", () => raf || (raf = requestAnimationFrame(sync)));
  sync();

  // Mouse drag on desktop (touch already swipes natively).
  let down = false, startX = 0, startLeft = 0, moved = false;
  gal.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startLeft = gal.scrollLeft;
    gal.classList.add("dragging");
    hold();
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) moved = true;
    gal.scrollLeft = startLeft - dx;
  });
  addEventListener("pointerup", () => {
    if (!down) return;
    down = false;
    gal.classList.remove("dragging");
    go(index(), true); // settle on the nearest screen
  });
  gal.addEventListener("click", (e) => moved && e.preventDefault(), true);
  gal.addEventListener("dragstart", (e) => e.preventDefault());

  // Auto-advance: one screen every 3.5 s while visible; pauses on hover, touch,
  // focus or any user action, and resumes a few seconds later.
  if (reduce) return;
  let visible = false, pausedUntil = 0, hovering = false;
  function hold() { pausedUntil = Date.now() + 6000; }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => (visible = es[0].isIntersecting), { threshold: 0.4 }).observe(gal);
  }
  wrap.addEventListener("mouseenter", () => (hovering = true));
  wrap.addEventListener("mouseleave", () => (hovering = false));
  gal.addEventListener("touchstart", hold, { passive: true });
  gal.addEventListener("wheel", hold, { passive: true });
  gal.addEventListener("focusin", hold);
  setInterval(() => {
    if (!visible || hovering || down || document.hidden || Date.now() < pausedUntil) return;
    if (atEnd()) go(0);
    else go(index() + 1);
  }, 3500);
})();
