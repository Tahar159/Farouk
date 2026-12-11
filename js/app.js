/* =========================================================
   FAROUK — Application logic
   ========================================================= */
(function () {
  "use strict";

  const CFG = window.FAROUK_CONFIG;
  const BREEDS = window.FAROUK_BREEDS;
  const SHEEP = window.FAROUK_SHEEP;
  const I18N = window.FAROUK_I18N;
  const WILAYAS = window.FAROUK_WILAYAS;
  const EID = new Date(CFG.eidDate);
  const STORE_KEY = "farouk_orders";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  let lang = localStorage.getItem("farouk_lang") || "ar";
  const state = { breed: "all", onlyAvailable: true, maxPrice: 250000, sort: "price_asc", calcMonths: null };

  const t = (k) => (I18N[lang][k] !== undefined ? I18N[lang][k] : k);
  const fmt = (n) => Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ");
  const money = (n) => `${fmt(n)} ${t("currency")}`;
  const breedName = (b) => BREEDS[b][lang];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (d) => d.toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-FR", { day: "numeric", month: "long", year: "numeric" });

  /* ---------- Installment helpers ---------- */
  function addMonths(date, n) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + n);
    return d;
  }
  // Only offer month counts whose last payment lands at least 3 days before Eid
  function allowedMonths() {
    const limit = new Date(EID.getTime() - 3 * 864e5);
    const now = new Date();
    const ok = CFG.installments.allowedMonths.filter((n) => addMonths(now, n) <= limit);
    return ok.length ? ok : [1];
  }
  function minDown(price) {
    return Math.ceil((price * CFG.installments.minDownPaymentPercent) / 100 / 1000) * 1000;
  }
  function plan(price, down, months) {
    const rest = Math.max(price - down, 0);
    const monthly = months ? Math.ceil(rest / months / 100) * 100 : 0;
    const schedule = [];
    let left = rest;
    for (let i = 1; i <= months; i++) {
      const amt = i === months ? left : Math.min(monthly, left);
      left -= amt;
      schedule.push({ date: addMonths(new Date(), i), amount: amt });
    }
    return { rest, monthly, schedule };
  }

  /* ---------- Sheep illustration ---------- */
  function sheepSVG(breedKey, horns) {
    const b = BREEDS[breedKey];
    const w = b.wool, f = b.face;
    const dark = ["sidaoun", "dman"].includes(breedKey);
    const eye = dark ? "#f5f0e6" : "#1d1d1d";
    const hornsSvg = horns
      ? `<path d="M232 92c-22-14-46 6-38 26 6 16 26 14 28 2" fill="none" stroke="#a98a5f" stroke-width="11" stroke-linecap="round"/>
         <path d="M268 92c22-14 46 6 38 26-6 16-26 14-28 2" fill="none" stroke="#a98a5f" stroke-width="11" stroke-linecap="round"/>`
      : "";
    return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="200" cy="270" rx="140" ry="12" fill="rgba(0,0,0,.12)"/>
      <g fill="#3b2f2a"><rect x="110" y="200" width="16" height="66" rx="7"/><rect x="145" y="205" width="16" height="62" rx="7"/>
      <rect x="225" y="205" width="16" height="62" rx="7"/><rect x="262" y="200" width="16" height="66" rx="7"/></g>
      <g fill="${w}" stroke="rgba(0,0,0,.08)" stroke-width="2">
        <circle cx="120" cy="160" r="48"/><circle cx="170" cy="130" r="52"/><circle cx="230" cy="132" r="50"/>
        <circle cx="280" cy="160" r="46"/><circle cx="150" cy="195" r="44"/><circle cx="210" cy="200" r="46"/>
        <circle cx="262" cy="192" r="42"/><circle cx="200" cy="165" r="55"/></g>
      <circle cx="78" cy="150" r="16" fill="${w}"/>
      <g transform="translate(80 30)">
        <ellipse cx="210" cy="85" rx="20" ry="9" fill="${f}" transform="rotate(-25 210 85)"/>
        <ellipse cx="290" cy="85" rx="20" ry="9" fill="${f}" transform="rotate(25 290 85)"/>
        <ellipse cx="250" cy="110" rx="36" ry="46" fill="${f}"/>
        ${hornsSvg}
        <circle cx="236" cy="104" r="5" fill="${eye}"/><circle cx="264" cy="104" r="5" fill="${eye}"/>
        <ellipse cx="250" cy="138" rx="12" ry="7" fill="rgba(0,0,0,.18)"/>
        <circle cx="250" cy="70" r="18" fill="${w}"/><circle cx="236" cy="76" r="12" fill="${w}"/><circle cx="264" cy="76" r="12" fill="${w}"/>
      </g>
    </svg>`;
  }

  /* ---------- i18n ---------- */
  function applyI18n() {
    const L = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = L.dir;
    $$("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $$("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    $$(".cur").forEach((el) => (el.textContent = t("currency")));
    $("#langBtn").textContent = lang === "ar" ? "FR" : "عربي";
    document.title = lang === "ar" ? "فاروق | أضاحي العيد بالتقسيط" : "Farouk | Moutons de l'Aïd en facilités";
  }

  function setLang(l) {
    lang = l;
    localStorage.setItem("farouk_lang", l);
    renderAll();
  }

  /* ---------- Catalogue ---------- */
  function renderChips() {
    const keys = ["all", ...Object.keys(BREEDS)];
    $("#breedChips").innerHTML = keys
      .map((k) => `<button type="button" class="chip ${state.breed === k ? "is-active" : ""}" data-breed="${k}">${k === "all" ? t("filter_all") : breedName(k)}</button>`)
      .join("");
  }

  function renderGrid() {
    let list = SHEEP.filter((s) =>
      (state.breed === "all" || s.breed === state.breed) &&
      (!state.onlyAvailable || s.status === "available") &&
      s.price <= state.maxPrice);
    const sorters = {
      price_asc: (a, b) => a.price - b.price,
      price_desc: (a, b) => b.price - a.price,
      weight: (a, b) => b.weight - a.weight
    };
    list.sort(sorters[state.sort]);
    const maxM = Math.max(...allowedMonths());
    $("#sheepGrid").innerHTML = list.map((s) => {
      const p = plan(s.price, minDown(s.price), maxM);
      const off = s.status !== "available";
      const img = s.photo ? `<img src="${esc(s.photo)}" alt="${esc(breedName(s.breed))}" loading="lazy">` : sheepSVG(s.breed, s.horns);
      return `<article class="sheep ${off ? "is-off" : ""}">
        <div class="sheep__img">${img}
          <span class="sheep__no">#${s.id}</span>
          <span class="status status--${s.status}">${t("status_" + s.status)}</span>
        </div>
        <div class="sheep__body">
          <h3>${breedName(s.breed)}</h3>
          <div class="specs">
            <span>${t("weight")}: ${s.weight} ${t("kg")}</span>
            <span>${t("age")}: ${s.age} ${t("months")}</span>
            <span>${t("horns")}: ${s.horns ? t("yes") : t("no")}</span>
          </div>
          <div class="price">${fmt(s.price)} <small>${t("currency")}</small></div>
          <div class="monthly">${t("from_month")} <b>${money(p.monthly)}</b> ${t("per_month")}</div>
          <button type="button" class="btn ${off ? "btn--ghost" : "btn--primary"} btn--block" data-reserve="${s.id}" ${off ? "disabled" : ""}>${off ? t("unavailable") : t("reserve")}</button>
        </div>
      </article>`;
    }).join("");
    $("#noResults").hidden = list.length > 0;
    $("#maxPriceLabel").textContent = money(state.maxPrice);
  }

  /* ---------- Calculator ---------- */
  function renderCalc() {
    const months = allowedMonths();
    if (!months.includes(state.calcMonths)) state.calcMonths = months[months.length - 1];
    $("#cMonths").innerHTML = months
      .map((m) => `<button type="button" data-m="${m}" class="${m === state.calcMonths ? "is-active" : ""}">${m}</button>`)
      .join("");
    updateCalc();
  }

  function updateCalc(source) {
    const price = Math.max(+$("#cPrice").value || 0, 0);
    if (source !== "range") $("#cPriceRange").value = price;
    let pct = +$("#cDownRange").value;
    let down;
    if (source === "down") {
      down = Math.min(Math.max(+$("#cDown").value || 0, 0), price);
      pct = price ? Math.round((down / price) * 100) : 0;
      $("#cDownRange").value = pct;
    } else {
      down = Math.max(Math.round((price * pct) / 100 / 1000) * 1000, minDown(price));
      $("#cDown").value = down;
    }
    const p = plan(price, down, state.calcMonths);
    $("#cDownPct").textContent = pct + "%";
    $("#cMonthly").textContent = fmt(p.monthly);
    $("#cDownOut").textContent = money(down);
    $("#cTotal").textContent = money(price);
    $("#cSchedule").innerHTML =
      `<li><span>${t("inst_today")}</span><b>${money(down)}</b></li>` +
      p.schedule.map((s, i) => `<li><span>${t("inst_payment")} ${i + 1} — ${fmtDate(s.date)}</span><b>${money(s.amount)}</b></li>`).join("");
  }

  /* ---------- Order form ---------- */
  const form = () => $("#orderForm");

  function renderFormOptions() {
    const f = form();
    const selW = f.wilaya.value, selS = f.sheep.value, selM = f.months.value;
    $("#fWilaya").innerHTML = `<option value="">${t("f_choose")}</option>` +
      WILAYAS.map((w, i) => `<option value="${i + 1}">${String(i + 1).padStart(2, "0")} - ${lang === "ar" ? w[0] : w[1]}</option>`).join("");
    $("#fSheep").innerHTML = `<option value="">${t("f_choose")}</option>` +
      SHEEP.filter((s) => s.status === "available")
        .map((s) => `<option value="${s.id}">#${s.id} — ${breedName(s.breed)} · ${s.weight} ${t("kg")} · ${money(s.price)}</option>`).join("");
    const months = allowedMonths();
    $("#fMonths").innerHTML = months.map((m) => `<option value="${m}">${m} ${t("months")}</option>`).join("");
    f.wilaya.value = selW; f.sheep.value = selS;
    f.months.value = months.includes(+selM) ? selM : months[months.length - 1];
  }

  function currentOrder() {
    const f = form();
    const sheep = SHEEP.find((s) => s.id === +f.sheep.value);
    const planType = f.plan.value;
    const wilaya = +f.wilaya.value;
    let deliveryFee = 0;
    if (f.delivery.value === "deliver" && wilaya) {
      deliveryFee = wilaya === CFG.homeWilaya ? CFG.delivery.local : CFG.delivery.national;
    }
    const price = sheep ? sheep.price : 0;
    const total = price + deliveryFee;
    const months = planType === "installment" ? +f.months.value : 0;
    let down = planType === "installment" ? +f.down.value || 0 : total;
    const p = plan(total, down, months);
    return { sheep, price, deliveryFee, total, down, months, monthly: p.monthly, schedule: p.schedule, planType, wilaya };
  }

  function updateSummary() {
    const f = form();
    let o = currentOrder();
    const isInst = o.planType === "installment";
    $("#instFields").hidden = !isInst;
    $("#sumMonthlyRow").hidden = !isInst;
    const min = o.sheep ? minDown(o.total) : 0;
    $("#fDownMin").textContent = `min ${money(min)}`;
    if (isInst && o.sheep && (!f.down.value || f.down.dataset.auto === "1")) {
      f.down.value = min;
      f.down.dataset.auto = "1";
      o = currentOrder();
    }
    $("#sumSheep").innerHTML = o.sheep
      ? `${sheepSVG(o.sheep.breed, o.sheep.horns)}<div><b>#${o.sheep.id} — ${breedName(o.sheep.breed)}</b><span>${o.sheep.weight} ${t("kg")} · ${o.sheep.age} ${t("months")}</span></div>`
      : `<span class="muted" style="color:rgba(255,255,255,.6)">${t("f_choose")}</span>`;
    $("#sumPrice").textContent = o.sheep ? money(o.price) : "—";
    $("#sumDelivery").textContent = o.deliveryFee ? money(o.deliveryFee) : t("s_free");
    $("#sumTotal").textContent = o.sheep ? money(o.total) : "—";
    $("#sumDown").textContent = o.sheep ? money(isInst ? o.down : o.total) : "—";
    $("#sumMonthly").textContent = o.sheep ? `${money(o.monthly)} × ${o.months}` : "—";
  }

  function validate() {
    const f = form();
    const errors = {};
    const phone = f.phone.value.replace(/[\s.-]/g, "").replace(/^\+?213/, "0");
    if (f.name.value.trim().length < 3) errors.name = t("err_name");
    if (!/^0[567]\d{8}$/.test(phone) && !/^0[2-4]\d{7}$/.test(phone)) errors.phone = t("err_phone");
    if (!f.wilaya.value) errors.wilaya = t("err_wilaya");
    if (!f.sheep.value) errors.sheep = t("err_sheep");
    if (!f.agree.checked) errors.agree = t("err_agree");
    const o = currentOrder();
    if (o.sheep && o.planType === "installment" && o.down < minDown(o.total)) errors.down = t("err_down");
    $$("[data-err]").forEach((el) => {
      el.textContent = errors[el.dataset.err] || "";
      const field = el.closest(".field");
      if (field) field.classList.toggle("has-err", !!errors[el.dataset.err]);
    });
    return { ok: !Object.keys(errors).length, phone };
  }

  function waMessage(order) {
    const L = (k) => I18N[order.lang][k];
    const W = WILAYAS[order.wilaya - 1];
    const m = (n) => `${fmt(n)} ${L("currency")}`;
    const lines = [
      L("wa_header"),
      `${L("wa_order")}: ${order.number}`,
      `${L("wa_name")}: ${order.name}`,
      `${L("wa_phone")}: ${order.phone}`,
      `${L("wa_wilaya")}: ${String(order.wilaya).padStart(2, "0")} - ${order.lang === "ar" ? W[0] : W[1]}`
    ];
    if (order.address) lines.push(`${L("wa_address")}: ${order.address}`);
    lines.push(`${L("wa_sheep")}: #${order.sheepId} — ${BREEDS[order.breed][order.lang]} (${order.weight} ${L("kg")}) — ${m(order.price)}`);
    lines.push(`${L("wa_delivery")}: ${order.delivery === "deliver" ? L("f_deliver") + " (" + m(order.deliveryFee) + ")" : L("f_pickup")}`);
    if (order.planType === "installment") {
      lines.push(`${L("wa_plan")}: ${L("f_installment")} — ${L("f_down")} ${m(order.down)} + ${order.months} × ${m(order.monthly)}`);
    } else {
      lines.push(`${L("wa_plan")}: ${L("f_cash")} — ${m(order.total)}`);
    }
    lines.push(`${L("s_total")}: ${m(order.total)}`);
    lines.push(`${L("wa_paymethod")}: ${L("pm_" + order.paymethod)}`);
    if (order.notes) lines.push(`${L("wa_notes")}: ${order.notes}`);
    return lines.join("\n");
  }
  const waLink = (text) => `https://wa.me/${CFG.whatsappNumber}${text ? "?text=" + encodeURIComponent(text) : ""}`;

  function getOrders() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch { return []; }
  }
  function saveOrders(list) {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
    $("#ordersCount").textContent = list.length;
  }

  function submitOrder(e) {
    e.preventDefault();
    const v = validate();
    if (!v.ok) {
      const first = $(".err:not(:empty)");
      if (first) first.closest(".field, .order__fields").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const f = form();
    const o = currentOrder();
    const order = {
      number: "FRK-" + Date.now().toString(36).toUpperCase().slice(-6),
      createdAt: new Date().toISOString(),
      lang,
      name: f.name.value.trim(),
      phone: v.phone,
      wilaya: o.wilaya,
      address: f.address.value.trim(),
      sheepId: o.sheep.id, breed: o.sheep.breed, weight: o.sheep.weight, price: o.price,
      delivery: f.delivery.value, deliveryFee: o.deliveryFee, total: o.total,
      planType: o.planType, down: o.planType === "installment" ? o.down : o.total,
      months: o.months, monthly: o.monthly,
      schedule: o.schedule.map((s) => ({ date: s.date.toISOString().slice(0, 10), amount: s.amount })),
      paymethod: f.paymethod.value,
      notes: f.notes.value.trim()
    };
    saveOrders([order, ...getOrders()]);

    const link = waLink(waMessage(order));
    if (CFG.orderEndpoint) {
      fetch(CFG.orderEndpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(order) }).catch(() => {});
    }
    $("#okNumber").textContent = order.number;
    $("#okWa").href = link;
    openModal("#okModal");
    window.open(link, "_blank", "noopener");
    f.reset();
    f.down.dataset.auto = "1";
    updateSummary();
  }

  function renderOrders() {
    const list = getOrders();
    $("#ordersCount").textContent = list.length;
    $("#ordersList").innerHTML = list.length
      ? list.map((o, i) => `<div class="order-item">
          <header><span dir="ltr">${esc(o.number)}</span><span>${new Date(o.createdAt).toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-FR")}</span></header>
          <p>#${o.sheepId} — ${esc(BREEDS[o.breed][lang])} · ${money(o.total)} · ${o.planType === "installment" ? `${t("f_installment")} (${money(o.down)} + ${o.months} × ${money(o.monthly)})` : t("f_cash")}</p>
          <a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="${waLink(waMessage(o))}">${t("orders_resend")}</a>
          <button type="button" class="btn btn--ghost btn--sm" data-del="${i}">${t("orders_delete")}</button>
        </div>`).join("")
      : `<p class="muted">${t("orders_empty")}</p>`;
  }

  /* ---------- Modals ---------- */
  function openModal(sel) { $(sel).hidden = false; }
  function closeModals() { $$(".modal").forEach((m) => (m.hidden = true)); }

  /* ---------- Countdown ---------- */
  function tick() {
    let diff = Math.max(EID - new Date(), 0) / 1000;
    const d = Math.floor(diff / 86400); diff -= d * 86400;
    const h = Math.floor(diff / 3600); diff -= h * 3600;
    const m = Math.floor(diff / 60);
    const s = Math.floor(diff - m * 60);
    $("#cdD").textContent = d;
    $("#cdH").textContent = String(h).padStart(2, "0");
    $("#cdM").textContent = String(m).padStart(2, "0");
    $("#cdS").textContent = String(s).padStart(2, "0");
  }

  /* ---------- Static bits ---------- */
  function renderStatic() {
    $("#faqList").innerHTML = t("faq").map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");
    $("#heroSheep").innerHTML = sheepSVG("ouled_djellal", true);
    $("#statSheep").textContent = SHEEP.filter((s) => s.status === "available").length;
    const hello = lang === "ar" ? "السلام عليكم، حاب نستفسر على الأضاحي" : "Bonjour, je souhaite me renseigner sur les moutons";
    $("#contactWa").href = waLink(hello);
    $("#waFloat").href = waLink(hello);
    $("#contactCall").href = "tel:" + CFG.phoneDisplay.replace(/\s/g, "");
    $("#phoneDisplay").textContent = CFG.phoneDisplay;
    $("#year").textContent = new Date().getFullYear();
  }

  function renderAll() {
    applyI18n();
    renderStatic();
    renderChips();
    renderGrid();
    renderCalc();
    renderFormOptions();
    updateSummary();
    renderOrders();
  }

  function selectSheep(id) {
    const f = form();
    f.sheep.value = id;
    f.down.dataset.auto = "1";
    updateSummary();
    $("#order").scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- Events ---------- */
  function bind() {
    $("#langBtn").addEventListener("click", () => setLang(lang === "ar" ? "fr" : "ar"));
    $("#burger").addEventListener("click", () => $("#nav").classList.toggle("is-open"));
    $$("#nav a").forEach((a) => a.addEventListener("click", () => $("#nav").classList.remove("is-open")));

    $("#breedChips").addEventListener("click", (e) => {
      const b = e.target.closest("[data-breed]");
      if (!b) return;
      state.breed = b.dataset.breed;
      renderChips(); renderGrid();
    });
    $("#onlyAvailable").addEventListener("change", (e) => { state.onlyAvailable = e.target.checked; renderGrid(); });
    $("#maxPrice").addEventListener("input", (e) => { state.maxPrice = +e.target.value; renderGrid(); });
    $("#sortBy").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });
    $("#sheepGrid").addEventListener("click", (e) => {
      const b = e.target.closest("[data-reserve]");
      if (b) selectSheep(b.dataset.reserve);
    });

    $("#cPrice").addEventListener("input", () => updateCalc("price"));
    $("#cPriceRange").addEventListener("input", (e) => { $("#cPrice").value = e.target.value; updateCalc("range"); });
    $("#cDown").addEventListener("change", () => updateCalc("down"));
    $("#cDownRange").addEventListener("input", () => updateCalc("pct"));
    $("#cMonths").addEventListener("click", (e) => {
      const b = e.target.closest("[data-m]");
      if (!b) return;
      state.calcMonths = +b.dataset.m;
      renderCalc();
    });
    $("#cUse").addEventListener("click", () => {
      const f = form();
      f.months.value = state.calcMonths;
      const price = +$("#cPrice").value;
      const match = SHEEP.filter((s) => s.status === "available")
        .sort((a, b) => Math.abs(a.price - price) - Math.abs(b.price - price))[0];
      if (match) f.sheep.value = match.id;
      f.plan.value = "installment";
      f.down.dataset.auto = "1";
      updateSummary();
      $("#order").scrollIntoView({ behavior: "smooth" });
    });

    const f = form();
    f.addEventListener("input", (e) => {
      if (e.target.name === "down") f.down.dataset.auto = "0";
      if (["sheep", "delivery", "wilaya", "plan"].includes(e.target.name)) f.down.dataset.auto = "1";
      updateSummary();
    });
    f.addEventListener("change", updateSummary);
    f.addEventListener("submit", submitOrder);

    $("#ordersBtn").addEventListener("click", () => { renderOrders(); openModal("#ordersModal"); });
    $("#ordersList").addEventListener("click", (e) => {
      const b = e.target.closest("[data-del]");
      if (!b) return;
      const list = getOrders();
      list.splice(+b.dataset.del, 1);
      saveOrders(list);
      renderOrders();
    });
    $$(".modal").forEach((m) => m.addEventListener("click", (e) => {
      if (e.target === m || e.target.closest("[data-close]")) closeModals();
    }));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModals(); });
  }

  form().down.dataset.auto = "1";
  bind();
  renderAll();
  tick();
  setInterval(tick, 1000);
})();
