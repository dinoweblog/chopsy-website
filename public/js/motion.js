// Page motion: scroll progress bar, card spotlight + tilt, magnetic buttons,
// scroll parallax on feature phones, "How it works" line, auto-scroll gallery.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  const bar = document.createElement("div");
  bar.className = "progress";
  document.body.appendChild(bar);

  if (fine && !reduce) {
    document.querySelectorAll(".card").forEach((c) => {
      c.addEventListener("mousemove", (e) => {
        const r = c.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty("--mx", `${x}px`);
        c.style.setProperty("--my", `${y}px`);
        c.style.transform = `perspective(900px) rotateX(${(y / r.height - 0.5) * -6}deg) rotateY(${(x / r.width - 0.5) * 6}deg) translateY(-4px)`;
      });
      c.addEventListener("mouseleave", () => (c.style.transform = ""));
    });
    document.querySelectorAll(".btn-primary, .play-badge").forEach((b) => {
      b.classList.add("magnetic");
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      b.addEventListener("mouseleave", () => (b.style.transform = ""));
    });
  }

  const steps = document.querySelector(".steps");
  let line = null;
  if (steps) {
    const l = document.createElement("div");
    l.className = "steps-line";
    l.innerHTML = "<b></b>";
    steps.prepend(l);
    line = l.firstChild;
  }

  const stages = [...document.querySelectorAll(".stage .phone")];
  let ticking = false;
  const onFrame = () => {
    ticking = false;
    const h = document.documentElement;
    bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`;
    if (reduce) return;
    stages.forEach((p) => {
      const r = p.parentElement.getBoundingClientRect();
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      p.style.transform = `translateY(${k * -60}px) rotate(${k * -4}deg)`;
    });
    if (line) {
      const r = steps.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)));
      line.style.transform = `scaleX(${k})`;
    }
  };
  addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onFrame);
    }
  }, { passive: true });
  onFrame();

  const gal = document.querySelector(".gallery");
  if (gal && !reduce) {
    let paused = false;
    gal.classList.add("auto");
    ["mouseenter", "touchstart", "focusin"].forEach((ev) => gal.addEventListener(ev, () => (paused = true), { passive: true }));
    ["mouseleave", "touchend", "focusout"].forEach((ev) => gal.addEventListener(ev, () => setTimeout(() => (paused = false), 1500), { passive: true }));
    let visible = false;
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(gal);
    const drift = () => {
      if (visible && !paused) {
        gal.scrollLeft += 0.6;
        if (gal.scrollLeft >= gal.scrollWidth - gal.clientWidth - 1) gal.scrollLeft = 0;
      }
      requestAnimationFrame(drift);
    };
    requestAnimationFrame(drift);
  }
})();
