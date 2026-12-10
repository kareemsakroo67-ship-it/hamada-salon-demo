/* ==========================================================================
   Hamada Salon — behaviour
   static, no dependencies, no backend
   ========================================================================== */
(function () {
  "use strict";

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const cur = SHOP.currency;
  const AR_DAYS = ["الأحد", "الاتنين", "الثلاث", "الأربع", "الخميس", "الجمعة", "السبت"];
  const AR_MONTHS = ["يناير", "فبراير", "مارس", "إبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  const money = n => n + " " + cur;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. shop data hydration ---------- */
  function todayIndex() { return new Date().getDay(); } // 0 = الأحد

  function hoursLabel(i) {
    const h = SHOP.hours[(i + 6) % 7]; // SHOP.hours يبدأ بالسبت
    return h.day + " · " + h.open + " – " + h.close;
  }

  function hydrate() {
    $$("[data-shop='name']").forEach(el => (el.textContent = SHOP.name));
    $$("[data-shop='title']").forEach(el => (el.textContent = SHOP.name + " — حلاقة رجالي وحجز مواعيد"));
    $$("[data-shop='area']").forEach(el => (el.textContent = SHOP.area));
    $$("[data-shop='address']").forEach(el => (el.textContent = SHOP.address));
    $$("[data-shop='phone']").forEach(el => (el.textContent = SHOP.phone));
    $$("[data-shop='telLink']").forEach(el => (el.href = "tel:+" + SHOP.whatsapp));
    $$("[data-shop='todayHours']").forEach(el => (el.textContent = "النهاردة · " + hoursLabel(todayIndex())));
    $$("[data-shop-inline]").forEach(el => (el.textContent = (el.dataset.shopInline || "") + SHOP.name));
    const pageTitle = document.body.dataset.pageTitle;
    document.title = pageTitle ? SHOP.name + " — " + pageTitle : SHOP.name + " — حلاقة رجالي وحجز مواعيد";
    const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- 2. header ---------- */
  function header() {
    const h = $("#header");
    const onScroll = () => h.classList.toggle("is-solid", window.scrollY > 40);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- 3. reveal on scroll ---------- */
  function reveal() {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach(i => i.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(i => io.observe(i));
  }

  /* ---------- 4. counters ---------- */
  function counters() {
    const nums = $$("[data-count]");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nums.forEach(n => (n.firstChild.nodeValue = n.dataset.count));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target, target = +el.dataset.count, t0 = performance.now();
        const tick = (t) => {
          const p = Math.min(1, (t - t0) / 900);
          const eased = 1 - Math.pow(1 - p, 3);
          el.firstChild.nodeValue = Math.round(target * eased);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    }, { threshold: 0.5 });
    nums.forEach(n => io.observe(n));
  }

  const findItem = id => SERVICES.concat(PACKAGES).find(s => s.id === id);

  /* ---------- 5. services list ---------- */
  function renderServices() {
    const host = $("#svcList");
    if (!host) return;
    host.innerHTML = SERVICES.map((s, i) => `
      <article class="svc reveal" style="--d:${i * 60}ms" data-svc="${s.id}">
        <div class="svc__main">
          <h3 class="svc__name"><span class="svc__i">0${i + 1}</span>${s.name}</h3>
          <p class="svc__desc">${s.desc}</p>
          <div class="svc__meta"><svg><use href="#i-clock"/></svg> ${s.duration} دقيقة</div>
        </div>
        <div class="svc__side">
          <div class="svc__price">${s.price}<small>${cur}</small></div>
          <button class="svc__pick" type="button" data-book="${s.id}">احجزها</button>
        </div>
      </article>`).join("");

    $$("#svcList [data-book]").forEach(b => b.addEventListener("click", () => {
      state.service = findItem(b.dataset.book);
      renderSvcPicks();
      renderSummary();
      flyToSummary(b, state.service.name);
      goTo(2);
      $("#booking").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }));
  }

  /* ---------- 6. before / after sliders ---------- */
  function beforeAfter() {
    const frames = $$(".ba__frame");
    frames.forEach((frame) => {
      const setCut = (pct) => {
        pct = Math.max(2, Math.min(98, pct));
        frame.style.setProperty("--cut", pct + "%");
        frame.setAttribute("aria-valuenow", Math.round(pct));
      };
      setCut(50);
      let dragging = false;
      const fromEvent = (e) => {
        const r = frame.getBoundingClientRect();
        return ((e.clientX - r.left) / r.width) * 100;
      };
      frame.addEventListener("pointerdown", (e) => {
        dragging = true;
        frame.setPointerCapture(e.pointerId);
        setCut(fromEvent(e));
      });
      frame.addEventListener("pointermove", (e) => { if (dragging) setCut(fromEvent(e)); });
      frame.addEventListener("pointerup", (e) => {
        dragging = false;
        try { frame.releasePointerCapture(e.pointerId); } catch (_) {}
      });
      frame.addEventListener("pointercancel", () => (dragging = false));
      frame.addEventListener("keydown", (e) => {
        const now = +frame.getAttribute("aria-valuenow");
        if (e.key === "ArrowLeft")  { setCut(now - 4); e.preventDefault(); }
        if (e.key === "ArrowRight") { setCut(now + 4); e.preventDefault(); }
        if (e.key === "Home")       { setCut(2);  e.preventDefault(); }
        if (e.key === "End")        { setCut(98); e.preventDefault(); }
      });
    });
  }

  /* ---------- 7. team scroller ---------- */
  function renderTeam() {
    const list = $("#teamList");
    if (!list) return;
    list.innerHTML = BARBERS.map(b => `
      <article class="barber">
        <a class="barber__ph" href="barbers/${b.slug}.html"><img src="${b.photo}" alt="${b.name} — ${b.role}" loading="lazy" width="1000" height="1250"></a>
        <div class="barber__body">
          <a class="barber__name" href="barbers/${b.slug}.html">${b.name}</a>
          <div class="barber__spec">${b.role}</div>
          <a class="barber__book" href="barbers/${b.slug}.html">صفحته وشغله <svg><use href="#i-arrow"/></svg></a>
        </div>
      </article>`).join("");

    $$("[data-bbarber]").forEach(btn => btn.addEventListener("click", () => {
      state.barber = BARBERS.find(b => b.id === btn.dataset.bbarber);
      renderBarberPicks();
      renderSummary();
      goTo(2);
      $("#booking").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }));
  }

  /* ---------- 8. hours ---------- */
  function renderHours() {
    const host = $("#hoursList");
    if (!host) return;
    const t = todayIndex();
    host.innerHTML = SHOP.hours.map((h, i) => {
      const dow = (i + 6) % 7; // السبت = 6
      return `<li class="${dow === t ? "is-today" : ""}"><span>${h.day}${dow === t ? " · النهاردة" : ""}</span><span dir="ltr">${h.open} – ${h.close}</span></li>`;
    }).join("");
  }

  /* ---------- 9. booking state ---------- */
  const state = { step: 1, barber: null, service: null, dayIdx: 0, slot: null, code: null };

  function nextDays(n = 7) {
    const out = [], base = new Date();
    for (let i = 0; i < n; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      out.push(d);
    }
    return out;
  }

  function renderBarberPicks() {
    const host = $("#barberPicks");
    if (!host) return;
    host.innerHTML = BARBERS.map(b => `
      <button class="pick" type="button" data-barber="${b.id}" aria-pressed="${state.barber && state.barber.id === b.id}">
        <img src="${b.photo}" alt="" loading="lazy" width="1000" height="1250">
        <span>${b.name}</span>
        <small>${b.role}</small>
      </button>`).join("");
    $$("[data-barber]").forEach(el => el.addEventListener("click", () => {
      state.barber = BARBERS.find(b => b.id === el.dataset.barber);
      renderBarberPicks();
      renderSummary();
      flyToSummary(el, state.barber.name);
    }));
  }

  function renderPackages() {
    const host = $("#pkgList");
    if (!host) return;
    host.innerHTML = PACKAGES.map((p, i) => `
      <article class="svc svc--pkg reveal" style="--d:${i * 60}ms" data-pkg="${p.id}">
        <div class="svc__main">
          <h3 class="svc__name"><span class="svc__i">0${i + 1}</span>${p.name}<span class="pkg__tag">توفير ${p.save} ${cur}</span></h3>
          <p class="svc__desc">${p.desc}</p>
          <div class="svc__meta"><svg><use href="#i-clock"/></svg> ${p.duration} دقيقة <span class="pkg__was">بدل <s>${p.was}</s> ${cur}</span></div>
        </div>
        <div class="svc__side">
          <div class="svc__price">${p.price}<small>${cur}</small></div>
          <button class="svc__pick" type="button" data-book="${p.id}">احجز الباقة</button>
        </div>
      </article>`).join("");

    $$("#pkgList [data-book]").forEach(b => b.addEventListener("click", () => {
      state.service = findItem(b.dataset.book);
      renderSvcPicks();
      renderSummary();
      flyToSummary(b, state.service.name);
      goTo(2);
      $("#booking").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }));
  }

  function renderSvcPicks() {
    const host = $("#svcPicks");
    if (!host) return;
    const one = SERVICES.map(s => `
      <button class="svc-pick" type="button" data-svcpick="${s.id}" aria-pressed="${state.service && state.service.id === s.id}">
        <span class="svc-pick__n">${s.name} <span class="body-muted" style="font-size:var(--t-xs)">· ${s.duration} د</span></span>
        <span class="svc-pick__p">${s.price} ${cur}</span>
      </button>`).join("");
    const pkgs = PACKAGES.map(p => `
      <button class="svc-pick svc-pick--pkg" type="button" data-svcpick="${p.id}" aria-pressed="${state.service && state.service.id === p.id}">
        <span class="svc-pick__n">${p.name} <span class="body-muted" style="font-size:var(--t-xs)">· ${p.duration} د · توفير ${p.save}</span></span>
        <span class="svc-pick__p">${p.price} ${cur}</span>
      </button>`).join("");
    host.innerHTML = `<div class="svc-picks__label">خدمة واحدة</div>` + one +
      `<div class="svc-picks__label">باكدجات · بتوفر لو خدتهم مع بعض</div>` + pkgs;
    $$("[data-svcpick]").forEach(el => el.addEventListener("click", () => {
      state.service = findItem(el.dataset.svcpick);
      renderSvcPicks();
      renderSummary();
      flyToSummary(el, state.service.name);
    }));
  }

  function renderDays() {
    const host = $("#days");
    if (!host) return;
    host.innerHTML = nextDays(7).map((d, i) => `
      <button class="day" type="button" data-day="${i}" aria-pressed="${state.dayIdx === i}">
        <span class="day__w">${i === 0 ? "النهاردة" : AR_DAYS[d.getDay()]}</span>
        <span class="day__d">${d.getDate()}</span>
        <span class="day__m">${AR_MONTHS[d.getMonth()]}</span>
      </button>`).join("");
    $$("[data-day]").forEach(el => el.addEventListener("click", () => {
      state.dayIdx = +el.dataset.day;
      state.slot = null;
      renderDays();
      renderSlots();
      renderSummary();
    }));
  }

  function renderSlots() {
    const host = $("#slots");
    if (!host) return;
    const taken = TAKEN[state.dayIdx] || [];
    const now = new Date();
    const isToday = state.dayIdx === 0;
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const toMin = (t) => +t.slice(0, 2) * 60 + +t.slice(3);

    const list = SLOTS.filter(t => !(isToday && toMin(t) < nowMin + 30));
    if (!list.length) {
      host.innerHTML = `<div class="slots__empty">مفيش مواعيد فاضية النهاردة — اختار يوم تاني من الشريط فوق.</div>`;
      return;
    }
    host.innerHTML = list.map(t => {
      const isTaken = taken.includes(t);
      return `<button class="slot" type="button" data-slot="${t}" aria-pressed="${state.slot === t}"
        ${isTaken ? "disabled aria-disabled='true' title='محجوز'" : ""}>${t}</button>`;
    }).join("");

    $$("[data-slot]").forEach(el => {
      if (el.disabled) return;
      el.addEventListener("click", () => {
        state.slot = el.dataset.slot;
        renderSlots();
        renderSummary();
        flyToSummary(el, el.dataset.slot);
      });
    });
  }

  function whenLabel() {
    if (state.slot === null) return "—";
    const d = nextDays(7)[state.dayIdx];
    return `${state.dayIdx === 0 ? "النهاردة" : AR_DAYS[d.getDay()]} ${d.getDate()} ${AR_MONTHS[d.getMonth()]} · ${state.slot}`;
  }

  function renderSummary() {
    if (!$("#summary")) return;
    const set = (k, v, empty) => {
      const el = $(`[data-sum='${k}']`);
      if (!el) return;
      el.textContent = v;
      el.classList.toggle("is-empty", !!empty);
    };
    set("barber", state.barber ? state.barber.name : "أول حلاق متاح", !state.barber);
    set("service", state.service ? state.service.name : "—", !state.service);
    set("when", whenLabel(), state.slot === null);
    set("dur", state.service ? state.service.duration + " دقيقة" : "—", !state.service);
    set("total", state.service ? money(state.service.price) : "—", !state.service);

    // sticky mobile bar
    const st = $("#stickySum");
    if (st) {
      const has = !!(state.service || state.slot || state.barber);
      st.classList.toggle("is-on", has && state.step < 4 && window.innerWidth < 900);
      $("#stickyValue").textContent = state.service
        ? `${state.service.name} · ${state.service.price} ${cur}`
        : (state.barber ? state.barber.name : "لسه فاضي");
      $("#stickyTitle").textContent = state.slot ? whenLabel() : "ملخّص الحجز";
    }
    $("#nextBtn").disabled = !canAdvance();
    $("#backBtn").hidden = state.step === 1;
    $("#nextBtn").textContent = state.step === 3 ? "تأكيد الحجز" : (state.step === 4 ? "حجز جديد" : "التالي");
  }

  function canAdvance() {
    if (state.step === 1) return true;                       // الحلاق اختياري
    if (state.step === 2) return !!state.service;
    if (state.step === 3) return !!state.slot;
    return true;
  }

  function goTo(step) {
    state.step = step;
    $$(".panel").forEach(p => (p.hidden = +p.dataset.panel !== step));
    $$(".step").forEach(s => {
      const n = +s.dataset.step;
      s.classList.toggle("is-active", n === step);
      s.classList.toggle("is-done", n < step);
    });
    if (step === 3) { renderDays(); renderSlots(); }
    if (step === 4) renderReceipt();
    renderSummary();
    const book = $("#booking");
    if (step > 1) {
      const y = book.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
    }
  }

  /* ---------- 10. receipt ---------- */
  function bookingCode() {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 6; i++) s += A[Math.floor(Math.random() * A.length)];
    return "HS-" + s;
  }

  function renderReceipt() {
    if (!state.code) state.code = bookingCode();
    const barber = state.barber ? state.barber.name : "أول حلاق متاح";
    const svc = state.service;
    const msg =
      `حجز في ${SHOP.name}\n` +
      `الكود: ${state.code}\n` +
      `الحلاق: ${barber}\n` +
      `الخدمة: ${svc.name} (${svc.duration} دقيقة)\n` +
      `الميعاد: ${whenLabel()}\n` +
      `الإجمالي: ${money(svc.price)}\n` +
      `العنوان: ${SHOP.address}`;
    const wa = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(msg)}`;

    $("#receipt").innerHTML = `
      <div class="receipt__top">
        <div class="receipt__shop">${SHOP.name}</div>
        <div class="receipt__sub">إيصال حجز</div>
        <div class="receipt__code">${state.code}</div>
      </div>
      <div class="receipt__rows">
        <div class="srow"><span class="srow__k">الحلاق</span><span class="srow__v">${barber}</span></div>
        <div class="srow"><span class="srow__k">الخدمة</span><span class="srow__v">${svc.name}</span></div>
        <div class="srow"><span class="srow__k">الميعاد</span><span class="srow__v">${whenLabel()}</span></div>
        <div class="srow"><span class="srow__k">المدة</span><span class="srow__v">${svc.duration} دقيقة</span></div>
        <div class="srow"><span class="srow__k">الإجمالي</span><span class="srow__v">${money(svc.price)}</span></div>
        <div class="srow"><span class="srow__k">الدفع</span><span class="srow__v">في المحل</span></div>
      </div>
      <div class="receipt__foot">
        <a class="btn btn--gold btn--block" href="${wa}" target="_blank" rel="noopener">
          <svg><use href="#i-wa"/></svg> أكّد على واتساب
        </a>
        <p class="receipt__note">${SHOP.address}<br>لو اتأخرت أكتر من ١٠ دقايق الميعاد بيتسيب لغيرك.</p>
      </div>`;
  }

  /* ---------- 11. fly-to-summary ---------- */
  function flyToSummary(sourceEl, label) {
    if (reduceMotion) return;
    const target = window.innerWidth >= 900 ? $("#summary") : $("#stickySum");
    if (!target || !sourceEl) return;
    const a = sourceEl.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const pill = document.createElement("div");
    pill.className = "fly";
    pill.textContent = label;
    pill.style.left = a.left + a.width / 2 + "px";
    pill.style.top = a.top + a.height / 2 + "px";
    pill.style.transform = "translate(-50%,-50%)";
    document.body.appendChild(pill);
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    const dy = (b.top + Math.min(b.height / 2, 120)) - (a.top + a.height / 2);
    pill.animate(
      [
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${dy * 0.45 - 40}px)) scale(.86)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.4)`, opacity: 0 }
      ],
      { duration: 720, easing: "cubic-bezier(.3,.7,.3,1)" }
    ).onfinish = () => pill.remove();
  }

  /* ---------- 12. wire ---------- */
  function wire() {
    if (!$("#nextBtn")) return;
    $("#nextBtn").addEventListener("click", () => {
      if (state.step === 3) {
        if (!canAdvance()) return;
        goTo(4);
        return;
      }
      if (state.step === 4) {
        state.code = null; state.slot = null; state.service = null; state.barber = null;
        renderBarberPicks(); renderSvcPicks(); renderSummary();
        goTo(1);
        return;
      }
      if (!canAdvance()) return;
      goTo(state.step + 1);
    });
    $("#backBtn").addEventListener("click", () => goTo(Math.max(1, state.step - 1)));
    const sb = $("#stickyBtn");
    if (sb) sb.addEventListener("click", () => {
      if (!canAdvance()) {
        $("#booking").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        return;
      }
      $("#nextBtn").click();
    });
  }

  /* ---------- 13. prefill from a profile page ---------- */
  function prefill() {
    const slug = new URLSearchParams(location.search).get("barber");
    if (!slug) return;
    const b = BARBERS.find((x) => x.slug === slug);
    if (!b) return;
    state.barber = b;
    renderBarberPicks();
    renderSummary();
    goTo(2);
  }

  /* ---------- boot ---------- */
  hydrate();
  header();
  renderServices();
  renderPackages();
  renderTeam();
  renderHours();
  renderBarberPicks();
  renderSvcPicks();
  renderDays();
  renderSlots();
  renderSummary();
  beforeAfter();
  reveal();
  counters();
  wire();
  goTo(1);
  prefill();
})();
