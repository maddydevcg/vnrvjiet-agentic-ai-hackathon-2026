/* Sends lab-step and quiz progress to the trainers' Google Sheet (Apps Script web app).
 *
 * - Students enter roll number + name once; it's remembered in this browser.
 * - Updates are queued in localStorage, so nothing is lost offline; the queue is flushed
 *   on a short delay, when the page is hidden, and when the browser comes back online.
 * - Entering a roll number on a new device restores that student's saved progress.
 * - Does nothing when extra.progress_sync_url in mkdocs.yml is empty.
 */
(function () {
  const URL_ = (window.VNR_SYNC_URL || "").trim();
  const ID_KEY = "vnr-student", Q_KEY = "vnr-sync-queue", SKIP_KEY = "vnr-sync-skip";
  const S = window.BC.store;
  let timer = null, flushing = false;

  const enabled = () => !!URL_;
  const student = () => S.get(ID_KEY, null);
  const queue = () => S.get(Q_KEY, {});
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function enqueue(key, payload) {
    if (!enabled()) return;
    const q = queue();
    q[key] = payload;
    S.set(Q_KEY, q);
    if (!student()) { ask(); return; }
    clearTimeout(timer);
    timer = setTimeout(flush, 1500);
  }

  async function flush() {
    const st = student();
    if (!enabled() || !st || flushing || navigator.onLine === false) return;
    flushing = true;
    try {
      const q = queue();
      for (const key of Object.keys(q)) {
        const body = JSON.stringify(Object.assign({}, q[key], { roll: st.roll, name: st.name }));
        // text/plain + no-cors = a "simple" request: no CORS preflight, which Apps Script can't answer
        await fetch(URL_, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
        const cur = queue();
        if (JSON.stringify(cur[key]) === JSON.stringify(q[key])) { delete cur[key]; S.set(Q_KEY, cur); }
      }
      status("✓ Saved for trainers");
    } catch (e) {
      status("Offline: will sync later");
    } finally {
      flushing = false;
    }
  }

  function beaconFlush() {
    const st = student(), q = queue();
    if (!enabled() || !st || !navigator.sendBeacon) return;
    const left = {};
    Object.keys(q).forEach(key => {
      const body = JSON.stringify(Object.assign({}, q[key], { roll: st.roll, name: st.name }));
      // drop items the browser accepted, so they aren't sent twice (quiz attempts would double-count)
      if (!navigator.sendBeacon(URL_, new Blob([body], { type: "text/plain;charset=utf-8" }))) left[key] = q[key];
    });
    S.set(Q_KEY, left);
  }

  /* Pull this student's saved progress and merge it into local storage. */
  async function restore(roll) {
    try {
      const r = await fetch(`${URL_}?roll=${encodeURIComponent(roll)}`);
      const data = await r.json();
      if (!data || !data.ok) return false;
      let changed = false;
      Object.entries(data.progress || {}).forEach(([page, p]) => {
        const k = "vnr-progress:" + page, local = S.get(k, { done: [], total: 0 });
        const merged = Array.from(new Set([...(local.done || []), ...(p.done || [])]));
        if (merged.length !== (local.done || []).length) changed = true;
        S.set(k, { done: merged, total: Math.max(local.total || 0, p.total || 0) });
      });
      Object.entries(data.quizzes || {}).forEach(([id, qz]) => {
        const k = "vnr-quiz:" + id, local = S.get(k, null);
        if (!local || qz.best > local.best) { S.set(k, { best: qz.best, total: qz.total }); changed = true; }
      });
      return changed;
    } catch (e) {
      return false;
    }
  }

  /* ── Roll-number dialog ───────────────────────────────────────────── */
  function ask(force) {
    if (!enabled() || document.getElementById("vnr-id-dialog")) return;
    try { if (!force && sessionStorage.getItem(SKIP_KEY)) return; } catch (e) { /* ignore */ }
    const st = student() || { roll: "", name: "" };
    const dlg = document.createElement("dialog");
    dlg.id = "vnr-id-dialog";
    dlg.className = "vnr-dialog";
    dlg.innerHTML = `
      <form method="dialog">
        <h3>Save your progress</h3>
        <p>Enter your details once. Your lab steps and quiz scores will be saved for the trainers and restored if you switch devices.</p>
        <label>Roll number<input name="roll" required pattern="[A-Za-z0-9]{5,15}" maxlength="15" autocomplete="off" placeholder="e.g. 24071A0501" value="${esc(st.roll)}"></label>
        <label>Full name<input name="name" required maxlength="60" placeholder="Your name" value="${esc(st.name)}"></label>
        <p class="vnr-dialog-note">Shared only with the bootcamp trainers. Progress is also kept in this browser.</p>
        <div class="vnr-dialog-actions">
          <button type="button" value="skip" class="md-button">Skip for now</button>
          <button type="submit" value="save" class="md-button md-button--primary">Save</button>
        </div>
      </form>`;
    document.body.appendChild(dlg);
    const form = dlg.querySelector("form");
    dlg.querySelector('[value="skip"]').addEventListener("click", () => {
      try { sessionStorage.setItem(SKIP_KEY, "1"); } catch (e) { /* ignore */ }
      dlg.close(); dlg.remove();
    });
    form.addEventListener("submit", async ev => {
      ev.preventDefault();
      if (!form.reportValidity()) return;
      const roll = form.roll.value.trim().toUpperCase(), name = form.name.value.trim();
      const switched = (student() || {}).roll !== roll;
      S.set(ID_KEY, { roll, name });
      form.querySelector('[type="submit"]').textContent = "Saving…";
      const restored = switched ? await restore(roll) : false;
      enqueue("hello", { type: "hello" });
      await flush();
      dlg.close(); dlg.remove();
      if (restored) location.reload(); else renderChips();
    });
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }

  /* ── "Saving as …" chip shown in the lab progress bar and under quizzes ── */
  function chip() {
    const el = document.createElement("span");
    el.className = "vnr-chip";
    el.dataset.vnrChip = "1";
    return el;
  }
  function renderChips() {
    const st = student();
    document.querySelectorAll("[data-vnr-chip]").forEach(el => {
      el.innerHTML = st
        ? `👤 ${esc(st.roll)} <button type="button">change</button> <span class="vnr-status"></span>`
        : `<button type="button">Save progress for trainers</button>`;
      el.querySelector("button").onclick = () => ask(true);
    });
  }
  function status(text) {
    document.querySelectorAll(".vnr-status").forEach(el => { el.textContent = text; });
  }

  window.VNRSync = {
    enabled,
    student,
    chip,
    renderChips,
    progress(page, state) { enqueue("p:" + page, { type: "progress", page, done: state.done, total: state.total }); },
    quiz(id, score, total) { enqueue("q:" + id + ":" + Date.now(), { type: "quiz", quiz: id, score, total }); },
  };

  window.BC.onPage(function () {
    if (!enabled()) return;
    renderChips();
    const hasTracking = document.querySelector(".lab-progress, .quiz[data-quiz]");
    if (hasTracking && !student()) ask();
    flush();
  });
  window.addEventListener("online", flush);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") beaconFlush(); });
})();
