/* Home page: countdown, "today" card, day-card highlights & progress.
   Also drives the countdown on locked (not-yet-released) pages. */
(function () {
  let timer = null;

  function render() {
    const B = window.BOOTCAMP, BC = window.BC;
    const now = BC.now();
    const root = BC.root();

    /* ── Countdown ─────────────────────────────────────── */
    const cd = document.getElementById("countdown");
    if (cd) {
      const day1 = BC.at(B.days[0].date, B.dayStart);
      const hackStart = BC.at(B.hackathon.date, B.hackathon.agenda[0].start);
      const hackEnd = BC.at(B.hackathon.date, B.hackathon.agenda[B.hackathon.agenda.length - 1].end);
      let label, target;
      if (now < day1) { label = "Bootcamp starts in"; target = day1; }
      else if (now < hackStart) { label = "Hackathon starts in"; target = hackStart; }
      else if (now < hackEnd) { label = null; }
      else { label = ""; }

      if (label) {
        const t = BC.split(target - now);
        cd.innerHTML = `<div class="countdown-label">${label}</div><div class="countdown">` +
          [["d", "days"], ["h", "hrs"], ["m", "min"], ["s", "sec"]]
            .map(([k, l]) => `<div class="unit"><span class="num">${BC.pad(t[k])}</span><span class="lbl">${l}</span></div>`).join("") +
          "</div>";
      } else if (label === null) {
        cd.innerHTML = `<div class="countdown-label">🔴 The hackathon is LIVE</div>
          <a class="md-button" href="${root}hackathon/live/">Open live timer →</a>`;
      } else {
        cd.innerHTML = `<div class="countdown-label">🎉 That's a wrap! Thank you for being part of the bootcamp.</div>`;
      }
    }

    /* ── Today card ────────────────────────────────────── */
    const today = document.getElementById("today-card");
    if (today) {
      const d = BC.istDate(now);
      const idx = B.days.findIndex(x => x.date === d);
      let html;
      if (d < B.days[0].date) {
        html = `<div class="kicker">Before Day 1</div>
          <h3>Get ready for Monday, 30 November</h3>
          <p>Finish the <a href="${root}setup/">Setup checklist (Lab 0)</a>: Google Colab, GitHub repo, Groq API key and Hugging Face token. It takes about 30 minutes and saves you lab time on Day 1.</p>`;
      } else if (idx >= 0) {
        const day = B.days[idx];
        const colab = day.colab ? ` · <a href="https://colab.research.google.com/github/${B.repo}/blob/main/${day.colab}" target="_blank">Open notebook in Colab ↗</a>` : "";
        const lab = day.lab ? ` · <a href="${root}${day.lab}">Lab guide</a>` : "";
        const label = day.n === 6 ? "Today · Hackathon day" : `Today · Day ${day.n}`;
        html = `<div class="kicker">${label}</div><h3>${day.title}</h3>
          <p><a href="${root}${day.href}"><b>Start here →</b></a>${lab}${colab}</p>`;
        if (day.n === 6) html += `<p><a href="${root}hackathon/live/">⏱ Live timer</a> · <a href="${root}hackathon/problem-statements/">Problem statements</a> · <a href="${root}hackathon/submit/">Submit your project</a></p>`;
      } else {
        html = `<div class="kicker">Bootcamp complete</div><h3>Keep building 🚀</h3>
          <p>Everything stays online. Revisit the labs, polish your hackathon project, and keep your GitHub portfolio growing.</p>`;
      }
      today.innerHTML = html;
    }

    /* ── Day cards ─────────────────────────────────────── */
    document.querySelectorAll(".day-card[data-day]").forEach(card => {
      const n = +card.dataset.day;
      const day = B.days.find(x => x.n === n);
      card.classList.toggle("is-today", day && day.date === BC.istDate(now));
      const badge = card.querySelector(".lock-badge");
      if (badge && day) {
        const opens = BC.at(day.date, day.n === 6 ? B.hackathon.agenda[0].start : "09:00");
        const isToday = day.date === BC.istDate(now);
        if (now < opens) {
          badge.className = "lock-badge locked";
          badge.textContent = "🔒 Opens " + (isToday ? "today " : opens.toLocaleDateString("en-IN", { weekday: "short", timeZone: "Asia/Kolkata" }) + " ") + "9 AM";
        } else {
          badge.className = "lock-badge " + (isToday ? "today" : "open");
          badge.textContent = isToday ? "● Today" : "✓ Open";
        }
      }
      const bar = card.querySelector(".mini-progress span"), txt = card.querySelector(".progress-text");
      if (!bar || !day || !day.lab) return;
      const p = BC.store.get("vnr-progress:" + BC.slug(day.lab), null);
      if (p && p.total) {
        const pct = Math.round(100 * p.done.length / p.total);
        bar.style.width = pct + "%";
        txt.textContent = `Lab progress: ${p.done.length}/${p.total} steps (${pct}%)`;
      } else {
        txt.textContent = "Lab not started";
      }
    });

    /* ── Hackathon page: countdown + timeline ──────────── */
    const hcd = document.getElementById("hack-countdown");
    const H = B.hackathon;
    const items = H.agenda.map(a => ({ ...a, s: BC.at(H.date, a.start), e: BC.at(H.date, a.end) }));
    if (hcd) {
      const first = items[0], last = items[items.length - 1], cur = items.find(a => now >= a.s && now < a.e);
      if (now < first.s) {
        const t = BC.split(first.s - now);
        hcd.innerHTML = `<div class="countdown-label">Hackathon starts in</div><div class="countdown">` +
          [["d", "days"], ["h", "hrs"], ["m", "min"], ["s", "sec"]]
            .map(([k, l]) => `<div class="unit"><span class="num">${BC.pad(t[k])}</span><span class="lbl">${l}</span></div>`).join("") + "</div>";
      } else if (cur) {
        const t = BC.split(cur.e - now);
        hcd.innerHTML = `<div class="hk-live"><span class="dot">● LIVE NOW</span><b>${cur.name}</b><span>${BC.pad(t.h)}:${BC.pad(t.m)}:${BC.pad(t.s)} left in this phase</span></div>`;
      } else if (now >= last.e) {
        hcd.innerHTML = `<div class="hk-live"><span class="dot" style="color:var(--yellow)">★ THAT'S A WRAP</span><b>Thank you, innovators! See the winners below.</b></div>`;
      }
    }
    document.querySelectorAll(".hk-timeline li[data-start]").forEach(li => {
      const s = BC.at(H.date, li.dataset.start), e = BC.at(H.date, li.dataset.end);
      li.classList.toggle("now", now >= s && now < e);
      li.classList.toggle("done", now >= e);
    });

    /* ── Locked-page countdowns ────────────────────────── */
    document.querySelectorAll(".locked-countdown[data-unlock]").forEach(el => {
      const ms = new Date(el.dataset.unlock) - now;
      if (ms <= 0) { el.textContent = "Unlocked! Refresh the page (it may take a few minutes to publish)."; return; }
      const t = BC.split(ms);
      el.textContent = `${t.d}d ${BC.pad(t.h)}h ${BC.pad(t.m)}m ${BC.pad(t.s)}s`;
    });
  }

  window.BC.onPage(function () {
    if (timer) clearInterval(timer);
    render();
    if (document.getElementById("countdown") || document.getElementById("hack-countdown") || document.querySelector(".locked-countdown")) {
      timer = setInterval(render, 1000);
    }
  });
})();
