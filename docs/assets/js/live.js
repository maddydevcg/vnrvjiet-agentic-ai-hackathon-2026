/* Hackathon live timer: <div id="live-timer"></div>
   Preview any moment with ?now=2026-12-05T11:30 */
(function () {
  let timer = null;

  function fmt(ms) {
    const t = window.BC.split(ms), p = window.BC.pad;
    return (t.d ? `${t.d}d ` : "") + `${p(t.h)}:${p(t.m)}:${p(t.s)}`;
  }
  function hm(time) {
    const [h, m] = time.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  }

  function render(el) {
    const B = window.BOOTCAMP, BC = window.BC, H = B.hackathon;
    const now = BC.now();
    const items = H.agenda.map(a => ({ ...a, s: BC.at(H.date, a.start), e: BC.at(H.date, a.end) }));
    const first = items[0], last = items[items.length - 1];
    const cur = items.find(a => now >= a.s && now < a.e);
    const next = items.find(a => a.s > now);

    let label, phase, time, sub = "", pct = 0;
    if (now < first.s) {
      label = "Hackathon starts in"; phase = "AI Innovation Hackathon · Sat 5 Dec 2026";
      time = fmt(first.s - now); sub = `Reporting at ${hm(first.start)} IST`;
    } else if (cur) {
      label = "Now"; phase = cur.name; time = fmt(cur.e - now);
      sub = `remaining · ends at ${hm(cur.end)}`;
      pct = 100 * (now - cur.s) / (cur.e - cur.s);
    } else if (now >= last.e) {
      label = "Finished"; phase = "Thank you, innovators! 🏆"; time = "00:00:00"; sub = "See the winners showcase on the Hackathon page.";
      pct = 100;
    } else {
      label = "Up next"; phase = next ? next.name : ""; time = next ? fmt(next.s - now) : "";
    }

    el.querySelector(".live-phase-label").textContent = label;
    el.querySelector(".live-phase").textContent = phase;
    el.querySelector(".live-time").textContent = time;
    el.querySelector(".live-sub").textContent = sub;
    el.querySelector(".live-bar span").style.width = pct + "%";
    el.querySelector(".live-next").textContent = cur && next ? `Next: ${next.name} at ${hm(next.start)}` : "";

    el.querySelector(".agenda-list").innerHTML = items.map(a => {
      const cls = now >= a.e ? "done" : (cur === a ? "now" : "");
      return `<li class="${cls}"><span class="t">${hm(a.start)} – ${hm(a.end)}</span><span>${a.name}</span></li>`;
    }).join("");
  }

  window.BC.onPage(function () {
    if (timer) clearInterval(timer);
    const el = document.getElementById("live-timer");
    if (!el) return;
    el.className = "live-wrap";
    el.innerHTML = `
      <div class="live-phase-label"></div>
      <div class="live-phase"></div>
      <div class="live-time"></div>
      <div class="live-sub"></div>
      <div class="live-bar"><span></span></div>
      <div class="live-next"></div>
      <div class="live-controls"><button type="button" data-fs>⛶ Projector mode</button></div>
      <ul class="agenda-list"></ul>`;
    el.querySelector("[data-fs]").addEventListener("click", () => {
      const on = el.classList.toggle("fs");
      el.querySelector("[data-fs]").textContent = on ? "✕ Exit projector mode" : "⛶ Projector mode";
      try {
        if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
        if (!on && document.fullscreenElement) document.exitFullscreen();
      } catch (e) { /* fullscreen not allowed */ }
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && el.classList.contains("fs")) el.querySelector("[data-fs]").click();
    });
    render(el);
    timer = setInterval(() => render(el), 1000);
  });
})();
