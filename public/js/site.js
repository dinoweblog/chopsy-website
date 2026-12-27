// Small progressive enhancements: sticky nav shadow, reveal-on-scroll, year.
(() => {
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    items.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 4) * 70}ms`;
      io.observe(el);
    });
  } else {
    items.forEach((el) => el.classList.add("in"));
  }

  const y = document.getElementById("y");
  if (y) y.textContent = new Date().getFullYear();

  // Static render (screenshots, crawlers without scrolling): show everything.
  if (location.hash === "#noanim") items.forEach((el) => el.classList.add("in"));
})();
