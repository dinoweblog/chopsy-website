// "Try it yourself": the Chopsy per-item maths on one bill, live.
// Same rules as the app (src/utils/billMath.js): each item is split equally
// between the people who had it; GST (and service charge, if kept) is shared
// in proportion to each person's items; paise always add up to the total.
(() => {
  const root = document.getElementById("playground");
  if (!root) return;
  const P = [
    { id: "dinesh", name: "Dinesh" },
    { id: "aarav", name: "Aarav" },
    { id: "priya", name: "Priya" },
    { id: "rohan", name: "Rohan" },
  ];
  const ITEMS = {
    beer: { price: 1200, who: new Set(["dinesh", "aarav", "rohan"]) },
    chicken: { price: 420, who: new Set(["aarav", "rohan"]) },
    paneer: { price: 360, who: null },
    soda: { price: 240, who: new Set(["priya", "dinesh"]) },
    naan: { price: 280, who: null },
  };
  const GST = 0.05, SERVICE = 0.1;
  let birthday = null;
  const serviceBox = document.getElementById("pgService");
  const bars = document.getElementById("pgBars");
  const totalEl = document.getElementById("pgTotal");
  const compare = document.getElementById("pgCompare");
  const fmt = (n) => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

  // Paise-exact proportional split (largest remainder), like billMath.
  const splitPaise = (paise, weights) => {
    const sum = weights.reduce((a, b) => a + b, 0);
    if (!sum) return weights.map(() => 0);
    const raw = weights.map((w) => (paise * w) / sum);
    const out = raw.map(Math.floor);
    let left = paise - out.reduce((a, b) => a + b, 0);
    raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
    return out;
  };

  function compute() {
    const ids = P.map((p) => p.id);
    const eaters = (it) => {
      let who = it.who ? [...it.who] : ids.slice();
      if (birthday) who = who.filter((id) => id !== birthday);
      return who.length ? who : ids.filter((id) => id !== birthday);
    };
    const items = Object.fromEntries(ids.map((id) => [id, 0]));
    let subtotal = 0;
    for (const it of Object.values(ITEMS)) {
      const who = eaters(it);
      const paise = it.price * 100;
      subtotal += paise;
      splitPaise(paise, ids.map((id) => (who.includes(id) ? 1 : 0))).forEach((v, i) => (items[ids[i]] += v));
    }
    const extras = Math.round(subtotal * GST) + (serviceBox.checked ? Math.round(subtotal * SERVICE) : 0);
    const ex = splitPaise(extras, ids.map((id) => items[id]));
    const owes = Object.fromEntries(ids.map((id, i) => [id, (items[id] + ex[i]) / 100]));
    return { owes, total: (subtotal + extras) / 100 };
  }

  function chip(container, p, pressed, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip-btn";
    b.setAttribute("aria-pressed", String(pressed));
    b.innerHTML = `<img src="/img/avatars/${p.id}.png" alt="">${p.name}`;
    b.addEventListener("click", onClick);
    container.appendChild(b);
    return b;
  }

  function renderChips() {
    for (const key of ["beer", "chicken"]) {
      const box = root.querySelector(`.chips[data-item="${key}"]`);
      box.innerHTML = "";
      P.forEach((p) => {
        const b = chip(box, p, ITEMS[key].who.has(p.id), () => {
          const s = ITEMS[key].who;
          if (s.has(p.id) && s.size > 1) s.delete(p.id); else s.add(p.id);
          b.setAttribute("aria-pressed", String(s.has(p.id)));
          render();
        });
      });
    }
    const bbox = root.querySelector('.chips[data-item="birthday"]');
    bbox.innerHTML = "";
    P.forEach((p) => {
      chip(bbox, p, birthday === p.id, () => {
        birthday = birthday === p.id ? null : p.id;
        renderChips();
        render();
      });
    });
  }

  function render() {
    const { owes, total } = compute();
    totalEl.textContent = fmt(total);
    const max = Math.max(...Object.values(owes), 1);
    if (!bars.children.length) {
      P.forEach((p) => {
        const row = document.createElement("div");
        row.className = "bar-row";
        row.innerHTML = `<img src="/img/avatars/${p.id}.png" alt="${p.name}"><div class="bar"><i></i></div><b></b>`;
        row.dataset.id = p.id;
        bars.appendChild(row);
      });
    }
    [...bars.children].forEach((row) => {
      const v = owes[row.dataset.id];
      row.querySelector("i").style.width = `${(v / max) * 100}%`;
      row.querySelector("b").textContent = v ? fmt(v) : "₹0 🎉";
    });
    const equal = total / P.length;
    const top = P.map((p) => [p, owes[p.id] - equal]).sort((a, b) => a[1] - b[1])[0];
    compare.innerHTML = top[1] < -1
      ? `Split equally, everyone pays <b>${fmt(Math.round(equal * 100) / 100)}</b>. By what they had, <b>${top[0].name}</b> saves <b>${fmt(Math.round(-top[1] * 100) / 100)}</b>.`
      : `By what they had, it comes out almost the same as splitting equally.`;
  }

  serviceBox.addEventListener("change", render);
  renderChips();
  render();
})();
