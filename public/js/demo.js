// "Watch a bill split itself": scan → each item flies as coins to the people
// who had it → service charge struck off → amounts count up → SETTLED + confetti.
// Starts once when scrolled into view; the buttons replay it.
(() => {
  const root = document.getElementById("splitDemo");
  if (!root) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const status = root.querySelector(".status-text");
  const people = Object.fromEntries([...root.querySelectorAll(".person")].map((p) => [p.dataset.id, p]));
  const items = [...root.querySelectorAll(".r-items li")];
  const svc = root.querySelector(".svc");
  const total = root.querySelector(".total-num");
  let run = 0;

  const fmt = (n) => "₹" + (Math.round(n * 100) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  const countTo = (el, to, ms, id) =>
    new Promise((done) => {
      if (reduce) return (el.textContent = fmt(to)), done();
      const from = parseFloat(el.dataset.now || 0);
      const t0 = performance.now();
      let over = false;
      const end = () => {
        if (over) return;
        over = true;
        if (id === run) (el.textContent = fmt(to)), (el.dataset.now = to);
        done();
      };
      const step = (t) => {
        if (over) return;
        if (id !== run) return end();
        const k = Math.min(1, (t - t0) / ms);
        el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
        else end();
      };
      requestAnimationFrame(step);
      setTimeout(end, ms + 400);
    });

  const fly = (fromEl, toEl, delay) =>
    new Promise((done) => {
      if (reduce || !fromEl.animate) return done();
      const a = fromEl.getBoundingClientRect();
      const b = toEl.querySelector("img").getBoundingClientRect();
      const coin = document.createElement("div");
      coin.className = "coin";
      coin.textContent = "₹";
      coin.style.left = "0";
      coin.style.top = "0";
      document.body.appendChild(coin);
      const x0 = a.right - 40, y0 = a.top + a.height / 2;
      const x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
      const lift = -80 - Math.random() * 60;
      const anim = coin.animate(
        [
          { transform: `translate(${x0}px, ${y0}px) scale(.4)`, opacity: 0 },
          { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) + lift}px) scale(1.15)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${x1}px, ${y1}px) scale(.6)`, opacity: 0.9 },
        ],
        { duration: 750, delay, easing: "cubic-bezier(.4,.1,.3,1)", fill: "both" },
      );
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        coin.remove();
        toEl.classList.add("hit");
        setTimeout(() => toEl.classList.remove("hit"), 220);
        done();
      };
      anim.onfinish = finish;
      // Never hang: background tabs and throttled timers may skip onfinish.
      setTimeout(finish, delay + 900);
    });

  function reset() {
    root.className = "demo";
    items.forEach((li) => li.classList.remove("read", "sent"));
    svc.classList.remove("cut");
    total.textContent = "₹2,875";
    total.dataset.now = 2875;
    Object.values(people).forEach((p) => {
      const a = p.querySelector(".amt");
      a.textContent = "₹0";
      a.dataset.now = 0;
    });
    status.textContent = "Ready";
  }

  async function play() {
    const id = ++run;
    const alive = () => id === run;
    reset();
    root.classList.add("running", "scanning");
    status.textContent = "Reading the bill…";
    for (const li of items) {
      await wait(260);
      if (!alive()) return;
      li.classList.add("read");
    }
    await wait(500);
    root.classList.remove("scanning");
    status.textContent = "Sharing items…";
    for (const li of items) {
      if (!alive()) return;
      await Promise.all(li.dataset.to.split(",").map((pid, i) => fly(li, people[pid], i * 90)));
      li.classList.add("sent");
      await wait(120);
    }
    if (!alive()) return;
    status.textContent = "Removing service charge…";
    await wait(300);
    svc.classList.add("cut");
    await countTo(total, 2625, 700, id);
    status.textContent = "Adding GST fairly…";
    await Promise.all(Object.values(people).map((p) => {
      const a = p.querySelector(".amt");
      return countTo(a, parseFloat(a.dataset.final), 1100, id);
    }));
    if (!alive()) return;
    status.textContent = "Settled in 4 taps";
    root.classList.remove("running");
    root.classList.add("done");
    window.chopsyConfetti?.(root.querySelector(".stamp"));
  }

  document.getElementById("demoPlay")?.addEventListener("click", play);
  document.getElementById("demoReset")?.addEventListener("click", play);
  if ("IntersectionObserver" in window && !location.hash.includes("noanim")) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        io.disconnect();
        setTimeout(play, 400);
      }
    }, { threshold: 0.45 });
    io.observe(root);
  }
})();
