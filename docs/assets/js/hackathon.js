/* Hackathon page widgets: schedule "now" marker, current-phase highlight,
   rubric self-score sliders and the team deliverables checklist.
   Preview any moment with ?now=2026-12-05T12:15 */
(function () {
  const CRITERIA = [
    { id: "tech", name: "Technical implementation", w: 30, c: "#1E4FD8" },
    { id: "problem", name: "Problem & approach", w: 20, c: "#7C3AED" },
    { id: "innov", name: "Innovation", w: 20, c: "#EA580C" },
    { id: "demo", name: "Demo & applicability", w: 20, c: "#16A34A" },
    { id: "team", name: "Team & presentation", w: 10, c: "#CA8A04" },
  ];
  let timer = null;

  function schedule() {
    const BC = window.BC, H = window.BOOTCAMP.hackathon, now = BC.now();
    const start = BC.at(H.date, "09:00"), end = BC.at(H.date, "18:00");
    const marker = document.querySelector(".sched-now");
    if (marker) {
      const pct = 100 * (now - start) / (end - start);
      marker.hidden = !(pct >= 0 && pct <= 100);
      marker.style.left = Math.min(100, Math.max(0, pct)) + "%";
    }
    document.querySelectorAll(".phase[data-start]").forEach(el => {
      const s = BC.at(H.date, el.dataset.start), e = BC.at(H.date, el.dataset.end);
      el.classList.toggle("now", now >= s && now < e);
      el.classList.toggle("done", now >= e);
    });
  }

  function selfScore() {
    const box = document.getElementById("selfscore");
    if (!box) return;
    const S = window.BC.store, key = "vnr-hk-selfscore";
    const vals = S.get(key, {});
    const rows = box.querySelector(".ss-rows");
    rows.innerHTML = CRITERIA.map(c => `
      <div class="ss-row" data-id="${c.id}" style="--c:${c.c}">
        <span><b>${c.name}</b> · ${c.w}%</span>
        <input type="range" min="0" max="10" step="1" value="${vals[c.id] ?? 5}" aria-label="${c.name}">
        <span class="v"></span>
      </div>`).join("");
    function update() {
      let total = 0, worst = null;
      rows.querySelectorAll(".ss-row").forEach(r => {
        const c = CRITERIA.find(x => x.id === r.dataset.id), v = +r.querySelector("input").value;
        vals[c.id] = v;
        const pts = c.w * v / 10;
        total += pts;
        r.querySelector(".v").textContent = `${v}/10`;
        r.classList.toggle("low", v <= 4);
        const gap = c.w - pts;
        if (!worst || gap > worst.gap) worst = { c, gap };
      });
      S.set(key, vals);
      box.querySelector(".ss-total b").textContent = Math.round(total) + " / 100";
      box.querySelector(".ss-bar span").style.width = total + "%";
      box.querySelector(".ss-total em").textContent = total >= 85
        ? "🏆 Strong all round. Rehearse your 5-minute demo and record the backup video."
        : `Biggest gain available: ${worst.c.name}, where you could still win ${worst.gap.toFixed(0)} points.`;
    }
    rows.querySelectorAll("input").forEach(i => i.addEventListener("input", update));
    update();
  }

  function deliverables() {
    const box = document.getElementById("deliv");
    if (!box) return;
    const S = window.BC.store, key = "vnr-hk-deliv";
    const done = new Set(S.get(key, []));
    const items = [...box.querySelectorAll(".deliv-list li")];
    function update() {
      items.forEach(li => {
        const on = done.has(li.dataset.id);
        li.querySelector("input").checked = on;
        li.classList.toggle("done", on);
      });
      const n = items.filter(li => done.has(li.dataset.id)).length;
      box.querySelector(".deliv-count").textContent = n === items.length ? `🎉 All ${n} ready. Go submit!` : `${n} / ${items.length} ready`;
      box.querySelector(".deliv-prog .bar span").style.width = (100 * n / items.length) + "%";
      box.classList.toggle("all-done", n === items.length);
      S.set(key, [...done]);
    }
    items.forEach(li => li.querySelector("input").addEventListener("change", e => {
      if (e.target.checked) done.add(li.dataset.id); else done.delete(li.dataset.id);
      update();
    }));
    box.querySelector(".deliv-reset").addEventListener("click", () => { done.clear(); update(); });
    update();
  }

  window.BC.onPage(function () {
    if (timer) clearInterval(timer);
    if (!document.querySelector(".sched, .phase-grid, #selfscore, #deliv")) return;
    schedule();
    selfScore();
    deliverables();
    timer = setInterval(schedule, 15000);
  });
})();
