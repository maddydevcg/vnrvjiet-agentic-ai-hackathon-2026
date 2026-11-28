/* Lab progress tracker: adds a checkbox to every "Step N" heading, a sticky
   progress bar, and saves progress in this browser (localStorage). */
(function () {
  window.BC.onPage(function () {
    const article = document.querySelector("article.md-content__inner");
    if (!article) return;
    const heads = [...article.querySelectorAll("h2, h3")].filter(h => /^\s*Step\s+\d+/i.test(h.textContent));
    if (heads.length < 3) return;

    const key = "vnr-progress:" + window.BC.slug();
    const state = window.BC.store.get(key, { done: [], total: heads.length });
    state.total = heads.length;

    const bar = document.createElement("div");
    bar.className = "lab-progress";
    bar.innerHTML = `<span class="txt"></span><div class="bar"><span></span></div><button type="button">Reset</button>`;
    if (window.VNRSync && window.VNRSync.enabled()) bar.appendChild(window.VNRSync.chip());
    const slug = window.BC.slug();
    const sync = () => { if (window.VNRSync) window.VNRSync.progress(slug, state); };
    const h1 = article.querySelector("h1");
    (h1 ? h1.nextSibling : article.firstChild).before(bar);

    function update() {
      const pct = Math.round(100 * state.done.length / state.total);
      bar.querySelector(".bar span").style.width = pct + "%";
      bar.querySelector(".txt").textContent = pct === 100
        ? `🎉 All ${state.total} steps done! Push your notebook to GitHub.`
        : `Progress: ${state.done.length}/${state.total} steps`;
      window.BC.store.set(key, state);
    }

    heads.forEach(h => {
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.className = "step-check";
      cb.title = "Mark this step as done";
      cb.checked = state.done.includes(h.id);
      h.classList.toggle("step-done", cb.checked);
      cb.addEventListener("click", e => e.stopPropagation());
      cb.addEventListener("change", () => {
        state.done = state.done.filter(id => id !== h.id);
        if (cb.checked) state.done.push(h.id);
        h.classList.toggle("step-done", cb.checked);
        update();
        sync();
      });
      h.prepend(cb);
    });

    bar.querySelector("button").addEventListener("click", () => {
      state.done = [];
      heads.forEach(h => { h.querySelector(".step-check").checked = false; h.classList.remove("step-done"); });
      update();
      sync();
    });
    update();
  });
})();
