/* Renders <div class="quiz" data-quiz="day1"></div> from window.QUIZZES.
   Instant feedback with explanations; best score saved in this browser. */
(function () {
  function renderQuiz(el) {
    const id = el.dataset.quiz;
    const qs = (window.QUIZZES || {})[id];
    if (!qs) { el.textContent = "Quiz coming soon."; return; }
    const key = "vnr-quiz:" + id;
    const best = window.BC.store.get(key, null);
    let score = 0, answered = 0;

    el.innerHTML = "";
    qs.forEach((q, qi) => {
      const box = document.createElement("div");
      box.className = "q";
      box.innerHTML = `<div class="q-title">${qi + 1}. ${q.q}</div>` +
        q.options.map((o, oi) =>
          `<label><input type="radio" name="${id}-q${qi}" value="${oi}">${o}</label>`).join("") +
        `<div class="explain">💡 ${q.explain}</div>`;
      box.querySelectorAll("input").forEach(inp => inp.addEventListener("change", () => {
        if (box.classList.contains("answered")) return;
        box.classList.add("answered");
        answered++;
        const chosen = +inp.value;
        if (chosen === q.answer) score++;
        box.querySelectorAll("label").forEach((lab, li) => {
          lab.querySelector("input").disabled = true;
          if (li === q.answer) lab.classList.add("correct");
          else if (li === chosen) lab.classList.add("wrong");
        });
        updateScore();
      }));
      el.appendChild(box);
    });

    const actions = document.createElement("div");
    actions.className = "quiz-actions";
    actions.innerHTML = `<span class="score"></span><button type="button" class="md-button">Retry quiz</button><span class="best"></span>`;
    el.appendChild(actions);
    actions.querySelector("button").addEventListener("click", () => renderQuiz(el));
    if (window.VNRSync && window.VNRSync.enabled()) { actions.appendChild(window.VNRSync.chip()); window.VNRSync.renderChips(); }

    function updateScore() {
      actions.querySelector(".score").textContent = `Score: ${score}/${qs.length}` + (answered < qs.length ? ` (${qs.length - answered} left)` : "");
      if (answered === qs.length) {
        const prev = window.BC.store.get(key, null);
        if (!prev || score > prev.best) window.BC.store.set(key, { best: score, total: qs.length });
        if (window.VNRSync) window.VNRSync.quiz(id, score, qs.length);
        const msg = score === qs.length ? " 🏆 Perfect!" : score >= qs.length * 0.6 ? " 👍 Nice work." : " 📖 Re-read the concept notes and retry.";
        actions.querySelector(".score").textContent += msg;
      }
      const b = window.BC.store.get(key, null);
      actions.querySelector(".best").textContent = b ? `Best: ${b.best}/${b.total}` : "";
    }
    updateScore();
    if (best) actions.querySelector(".best").textContent = `Best: ${best.best}/${best.total}`;
  }

  window.BC.onPage(function () {
    document.querySelectorAll(".quiz[data-quiz]").forEach(renderQuiz);
  });
})();
