// Hero motion: word-by-word headline, rotating word, floating rupees,
// mouse tilt on the phones, count-up stats.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const h1 = hero.querySelector("h1");
  if (h1 && !reduce) {
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w.trim()) return frag.appendChild(document.createTextNode(w));
            const s = document.createElement("span");
            s.className = "word";
            s.style.animationDelay = `${0.08 * i++ + 0.1}s`;
            s.textContent = w;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") wrap(n);
      });
    };
    wrap(h1);
  }

  const rot = hero.querySelector(".rotator");
  if (rot) {
    const words = [...rot.children];
    let k = 0;
    words[0].classList.add("on");
    if (!reduce)
      setInterval(() => {
        const prev = words[k];
        prev.classList.remove("on");
        prev.classList.add("out");
        setTimeout(() => prev.classList.remove("out"), 650);
        k = (k + 1) % words.length;
        words[k].classList.add("on");
      }, 2200);
  }

  if (!reduce) {
    const box = document.createElement("div");
    box.className = "rupees";
    for (let j = 0; j < 14; j++) {
      const r = document.createElement("i");
      r.textContent = "₹";
      r.style.left = `${Math.random() * 100}%`;
      r.style.fontSize = `${18 + Math.random() * 46}px`;
      r.style.animationDuration = `${14 + Math.random() * 16}s`;
      r.style.animationDelay = `${-Math.random() * 20}s`;
      r.style.setProperty("--r", `${(Math.random() - 0.5) * 120}deg`);
      box.appendChild(r);
    }
    hero.prepend(box);
  }

  const tilt = hero.querySelector(".hero-visual .tilt");
  if (tilt && fine && !reduce) {
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
    });
    hero.addEventListener("mouseleave", () => (tilt.style.transform = ""));
  }

  hero.querySelectorAll(".hero-stats b").forEach((el) => {
    const m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
    if (!m || reduce) return;
    const [, pre, num, post] = m;
    const to = +num;
    const final = el.textContent;
    const t0 = performance.now() + 600;
    let doneAt = false;
    el.textContent = pre + "0" + post;
    const step = (t) => {
      if (doneAt) return;
      const k = Math.max(0, Math.min(1, (t - t0) / 1200));
      el.textContent = pre + Math.round(to * (1 - Math.pow(1 - k, 3))) + post;
      if (k < 1) requestAnimationFrame(step);
      else doneAt = true;
    };
    requestAnimationFrame(step);
    // Always land on the real value, even if frames are paused (background tab).
    setTimeout(() => {
      doneAt = true;
      el.textContent = final;
    }, 2200);
  });
})();
