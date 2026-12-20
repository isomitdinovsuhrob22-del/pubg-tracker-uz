/* =========================================================
   PUBG Tracker UZ — asosiy skript
   Ma’lumot manbasi: js/data.js (window.PubgDemo)
   ========================================================= */
(function () {
  "use strict";

  var D = window.PubgDemo;
  if (!D) return;

  /* ---------- Qisqa yordamchilar ---------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /* Raqamni mingliklarga bo‘lib chiqarish: 12345 -> "12 345" */
  function fmt(value, decimals) {
    var d = decimals || 0;
    var parts = Number(value).toFixed(d).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
    return parts.join(".");
  }

  function normalizeName(value) {
    return String(value == null ? "" : value).trim().replace(/\s+/g, " ").slice(0, 16);
  }

  function initialsOf(name) {
    var clean = String(name).replace(/[^A-Za-z0-9\u0400-\u04FF]/g, "");
    if (!clean) return "P";
    return clean.slice(0, 2).toUpperCase();
  }

  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- DOM elementlari ---------- */

  var form = $("#search-form");
  var input = $("#nickname");
  var chipsWrap = $("#chips");
  var resultSection = $("#natija");
  var resultRoot = $("#result-root");
  var toastEl = $("#toast");
  var topbar = $("#topbar");
  var nav = $("#nav");
  var burger = $("#burger");
  var ctaBtn = $("#cta-btn");

  var OWNER_ID = "51912506983";

  /* ---------- Holat ---------- */

  var currentData = null;
  var activeFilter = "all";
  var searchTimer = null;
  var toastTimer = null;
  var revealObserver = null;
  var pendingTarget = null;

  /* ---------- Ikonalar ---------- */

  var ICONS = {
    gamepad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7 10v4M5 12h4M15.5 11h.01M17.5 13h.01"/></svg>',
    skull: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.2 4.2 3 5.3V19a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-3.7c1.8-1.1 3-2.8 3-5.3a7 7 0 0 0-7-7Z"/><circle cx="9.5" cy="11" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.5" cy="11" r="1.3" fill="currentColor" stroke="none"/><path d="M11 15.5h2"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>',
    gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14a8 8 0 1 1 16 0"/><path d="m12 14 4-4"/><circle cx="12" cy="14" r="1.4" fill="currentColor" stroke="none"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z"/><path d="M9 12l2 2 4-4"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8Z"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>'
  };

  var TIER_EMBLEM =
    '<svg class="tier-emblem" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
      '<path d="M24 4l16 6v12c0 10-6.8 17.6-16 22C14.8 39.6 8 32 8 22V10l16-6Z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M24 14l3.3 6.7 7.4 1.1-5.4 5.2 1.3 7.4L24 31l-6.6 3.4 1.3-7.4-5.4-5.2 7.4-1.1L24 14Z" fill="currentColor"/>' +
    '</svg>';

  var RIFLE_SVG =
    '<svg viewBox="0 0 160 60" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M2 24 L22 19 L30 20 H46 L50 10 H84 L88 20 H122 L126 18 H146 L146 24 H158 V30 H130 L124 34 H112 L106 32 H96 L92 44 H82 L86 34 H70 L66 32 H48 L44 46 H32 L36 32 H24 L18 43 H6 L14 30 Z"/>' +
    '</svg>';

  var RARITY_COLORS = { mythic: "#ff7a59", legendary: "#f6a821", epic: "#b06bff", rare: "#4aa8ff" };
  var RARITY_KEYS = ["mythic", "legendary", "epic", "rare"];

  /* ---------- Toast ---------- */

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-show"); }, 2800);
  }

  /* ---------- Account egasi ID chip’i ---------- */

  /* Saytda faqat account egasining ID’si qidiriladi — boshqa nickname’lar o‘chirilgan. */
  function renderChips() {
    if (!chipsWrap) return;
    chipsWrap.innerHTML =
      '<button type="button" class="chip" data-name="' + esc(OWNER_ID) + '" title="Account egasi ID‘si">' +
        esc(OWNER_ID) +
      '</button>';
  }

  /* ---------- Reveal animatsiyasi ---------- */

  function observeReveals(container) {
    var items = $$(".reveal", container);
    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -36px 0px" });
    }
    items.forEach(function (el) {
      if (!el.classList.contains("is-visible")) revealObserver.observe(el);
    });
  }

  /* ---------- Portretning 3D egilish effekti ---------- */

  /* Sichqoncha portret ustida harakatlanganda karta ozgina buriladi va
     yorug‘lik dog‘i kursor orqasidan yuradi (CSS --rx/--ry/--gx/--gy). */
  function initTilt() {
    var el = $("#portrait");
    if (!el || reduceMotion || !window.requestAnimationFrame) return;
    var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    var raf = null;
    var rx = 0, ry = 0, gx = 50, gy = 30;

    function apply() {
      raf = null;
      el.style.setProperty("--rx", rx.toFixed(2) + "deg");
      el.style.setProperty("--ry", ry.toFixed(2) + "deg");
      el.style.setProperty("--gx", gx.toFixed(1) + "%");
      el.style.setProperty("--gy", gy.toFixed(1) + "%");
    }

    function schedule() {
      if (!raf) raf = window.requestAnimationFrame(apply);
    }

    el.addEventListener("pointermove", function (e) {
      var rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      var py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      ry = (px - 0.5) * 14;
      rx = (0.5 - py) * 12;
      gx = px * 100;
      gy = py * 100;
      schedule();
    });

    el.addEventListener("pointerleave", function () {
      rx = 0; ry = 0; gx = 50; gy = 30;
      schedule();
    });
  }

  /* ---------- Raqamlar animatsiyasi ---------- */

  function animateCounters(root) {
    $$("[data-count]", root).forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      if (!isFinite(target)) return;

      if (reduceMotion || !window.requestAnimationFrame) {
        el.textContent = fmt(target, decimals);
        return;
      }

      var duration = 1100;
      var start = null;

      function step(now) {
        if (start === null) start = now;
        var progress = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = fmt(target * eased, decimals);
        if (progress < 1) window.requestAnimationFrame(step);
        else el.textContent = fmt(target, decimals);
      }

      window.requestAnimationFrame(step);
    });
  }

  /* ---------- Account egasi ---------- */

  function isOwnerName(name) {
    return String(name || "").trim() === OWNER_ID;
  }

  /* ---------- Shablonlar ---------- */

  /* Saytda faqat account egasi profili ko‘rinadi: rasm avatar sifatida turadi,
     boshqa joyda (hero va h.k.) rasm ishlatilmaydi. */
  function profileHTML(d) {
    var p = d.profile;
    var t = p.tier;

    /* Rossiya davlat bayrog‘i (emoji emas, SVG — Windows’da ham to‘g‘ri ko‘rinadi) */
    var FLAG_RU =
      '<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">' +
        '<rect width="30" height="6.67" fill="#fff"/>' +
        '<rect y="6.67" width="30" height="6.67" fill="#0039a6"/>' +
        '<rect y="13.34" width="30" height="6.66" fill="#d52b1e"/>' +
      '</svg>';

    var serverTag = p.country
      ? '<span class="tag tag--flag">' + FLAG_RU + esc(p.country) + '</span>'
      : '<span class="tag">' + esc(p.server) + ' serveri</span>';

    var tierNext = t.nextName
      ? esc(t.nextName) + " darajasigacha " + fmt(t.rpToNext) + " RP"
      : "Eng yuqori daraja — zo‘r ish!";

    return '' +
      '<article class="profile-card reveal">' +
        '<div class="profile-card__cover" aria-hidden="true"></div>' +
        '<div class="profile-card__body">' +
          '<div class="profile-id">' +
            '<div class="avatar avatar--owner" aria-hidden="true">' +
              '<img class="avatar__img" src="assets/owner.jpg" alt="Account egasi C C C R" width="308" height="308">' +
              '<i class="avatar__lvl">Lv. ' + esc(p.level) + '</i>' +
            '</div>' +
            '<div class="profile-id__text">' +
              '<div class="profile-id__name-row">' +
                '<h2 class="profile-name">' + esc(p.nickname) + '</h2>' +
                '<span class="pill pill--owner">★ Account egasi</span>' +
                '<span class="pill pill--demo"><span class="dot"></span> Demo ma’lumot</span>' +
              '</div>' +
              '<p class="profile-tagline"><strong>«' + esc(p.title) + '»</strong> · ID ' + esc(p.uid) + '</p>' +
              '<div class="tags">' +
                serverTag +
                '<span class="tag">Klub: ' + esc(p.clan) + '</span>' +
                (p.royalePass ? '<span class="tag">Royale Pass: ' + esc(p.royalePass) + '</span>' : '') +
                '<span class="tag">' + esc(p.joinedYear) + '-yildan</span>' +
                '<span class="tag">Tajriba: ' + esc(p.exp) + '%</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="tier-box" style="--tier-color:' + esc(t.color) + '">' +
            '<p class="tier-box__label">Joriy rank</p>' +
            '<div class="tier-box__main">' +
              TIER_EMBLEM +
              '<div>' +
                '<h3 class="tier-box__name">' + esc(t.label) + '</h3>' +
                '<p class="tier-box__rp"><strong>' + fmt(t.rp) + '</strong> RP</p>' +
              '</div>' +
            '</div>' +
            '<div class="tier-progress" role="progressbar" aria-label="Rank darajasi" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + t.progress + '">' +
              '<span style="--w:' + t.progress + '%"></span>' +
            '</div>' +
            '<p class="tier-box__next">' + tierNext + '</p>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function statsHTML(d) {
    var s = d.stats;
    var cards = [
      { icon: "gamepad", label: "O‘yinlar", value: s.matches, decimals: 0, suffix: "", sub: fmt(s.wins) + " ta g‘alaba", accent: "#f6a821" },
      { icon: "skull", label: "Killlar", value: s.kills, decimals: 0, suffix: "", sub: "Har jangda ≈ " + fmt(s.avgKills, 1) + " kill", accent: "#ff6b5e" },
      { icon: "trophy", label: "G‘alabalar", value: s.wins, decimals: 0, suffix: "", sub: "Win rate " + fmt(s.winRate, 1) + "%", accent: "#34d399" },
      { icon: "gauge", label: "K/D nisbati", value: s.kd, decimals: 2, suffix: "", sub: "O‘limlar: " + fmt(s.deaths), accent: "#38bdf8" },
      { icon: "shield", label: "Top-10", value: s.top10, decimals: 0, suffix: "", sub: "Janglarning " + fmt(s.top10Rate, 1) + "%", accent: "#a78bfa" },
      { icon: "flame", label: "O‘rtacha zarar", value: s.avgDamage, decimals: 0, suffix: "", sub: "Jami: " + fmt(s.totalDamage), accent: "#fb923c" },
      { icon: "target", label: "Headshot", value: s.headshotRate, decimals: 1, suffix: "%", sub: fmt(s.headshots) + " ta headshot", accent: "#f472b6" },
      { icon: "clock", label: "Omon qolish", value: s.survival, decimals: 1, suffix: "daq", sub: "Eng yaxshi jang: " + fmt(s.bestKills) + " kill", accent: "#60a5fa" }
    ];

    return '<div class="stats-grid">' + cards.map(function (c, i) {
      return '' +
        '<article class="stat-card reveal" style="--accent:' + c.accent + ';--delay:' + (i * 45) + 'ms">' +
          '<div class="stat-card__top">' +
            '<span class="stat-card__icon">' + ICONS[c.icon] + '</span>' +
            '<span class="stat-card__label">' + c.label + '</span>' +
          '</div>' +
          '<p class="stat-card__value">' +
            '<span data-count="' + c.value + '" data-decimals="' + c.decimals + '">' + fmt(c.value, c.decimals) + '</span>' +
            (c.suffix ? '<small>' + c.suffix + '</small>' : "") +
          '</p>' +
          '<p class="stat-card__sub">' + c.sub + '</p>' +
        '</article>';
    }).join("") + '</div>';
  }

  function weaponsHTML(d) {
    var max = d.weapons.length ? d.weapons[0].kills : 1;
    var rows = d.weapons.map(function (w, i) {
      var pct = Math.max(6, Math.round((w.kills / max) * 100));
      return '' +
        '<li class="weapon">' +
          '<span class="weapon__badge" aria-hidden="true">' + esc(w.short) + '</span>' +
          '<div class="weapon__main">' +
            '<div class="weapon__row">' +
              '<strong>' + esc(w.name) + '</strong>' +
              '<span class="weapon__kills">' + fmt(w.kills) + ' kill</span>' +
            '</div>' +
            '<div class="weapon__bar"><span style="--w:' + pct + '%;--delay:' + (i * 90) + 'ms"></span></div>' +
            '<div class="weapon__meta"><span>' + esc(w.cls) + '</span><span>HS ' + fmt(w.hs) + '%</span></div>' +
          '</div>' +
        '</li>';
    }).join("");

    return '' +
      '<article class="panel reveal">' +
        '<header class="panel__head">' +
          '<div><h3>Top qurollar</h3><p>Eng ko‘p kill olingan qurollar</p></div>' +
          '<span class="pill pill--plain">' + d.weapons.length + ' ta qurol</span>' +
        '</header>' +
        '<ul class="weapon-list">' + rows + '</ul>' +
      '</article>';
  }

  function matchesHTML(d) {
    var rows = d.matches.map(function (m) {
      return '' +
        '<li class="match match--' + esc(m.resultKey) + '">' +
          '<span class="match__place"><small>#</small>' + esc(m.placement) + '</span>' +
          '<div class="match__info">' +
            '<strong>' + esc(m.map) + ' <span>· ' + esc(m.mode) + '</span></strong>' +
            '<p>' + esc(m.timeAgo) + '</p>' +
          '</div>' +
          '<div class="match__nums">' +
            '<span><b>' + esc(m.kills) + '</b> kill</span>' +
            '<span><b>' + fmt(m.damage) + '</b> zarar</span>' +
          '</div>' +
          '<span class="match__badge">' + esc(m.result) + '</span>' +
        '</li>';
    }).join("");

    return '' +
      '<article class="panel reveal">' +
        '<header class="panel__head">' +
          '<div><h3>So‘nggi janglar</h3><p>Oxirgi ' + d.matches.length + ' ta match</p></div>' +
          '<span class="pill pill--plain">PUBG Mobile</span>' +
        '</header>' +
        '<ul class="match-list">' + rows + '</ul>' +
      '</article>';
  }

  function itemsHTML(items, filter) {
    var list = filter === "all" ? items : items.filter(function (it) { return it.category === filter; });
    if (!list.length) return '<p class="section-sub">Bu bo‘limda hozircha item yo‘q.</p>';

    var catLabel = {};
    D.CATEGORIES.forEach(function (c) { catLabel[c.key] = c.label; });

    return list.map(function (it, i) {
      var art = it.art === "rifle"
        ? '<span class="item__icon item__icon--rifle">' + RIFLE_SVG + '</span>'
        : '<span class="item__icon" aria-hidden="true">' + esc(it.emoji || "🎁") + '</span>';

      return '' +
        '<article class="item item--' + esc(it.rarity) + ' reveal" style="--delay:' + Math.min(i, 8) * 35 + 'ms">' +
          '<div class="item__art">' +
            '<span class="item__rarity">' + esc(D.RARITIES[it.rarity] || it.rarity) + '</span>' +
            art +
          '</div>' +
          '<div class="item__body">' +
            '<h4>' + esc(it.name) + '</h4>' +
            '<div class="item__meta">' +
              '<span>' + esc(catLabel[it.category] || it.category) + '</span>' +
              '<span class="item__owned">Mavjud</span>' +
            '</div>' +
          '</div>' +
        '</article>';
    }).join("");
  }

  function collectionHTML(d) {
    var c = d.collection;
    var counts = {};
    c.items.forEach(function (it) { counts[it.category] = (counts[it.category] || 0) + 1; });

    var filters = D.CATEGORIES.map(function (cat) {
      var count = cat.key === "all" ? c.ownedCount : (counts[cat.key] || 0);
      var active = cat.key === "all";
      return '<button type="button" class="filter' + (active ? " is-active" : "") + '" data-filter="' + esc(cat.key) +
        '" aria-pressed="' + (active ? "true" : "false") + '">' + esc(cat.label) +
        ' <span class="filter__count">' + count + '</span></button>';
    }).join("");

    var legend = RARITY_KEYS.map(function (key) {
      return '<span class="legend__item" style="--c:' + RARITY_COLORS[key] + '"><i></i>' +
        esc(D.RARITIES[key]) + ' — ' + (c.byRarity[key] || 0) + '</span>';
    }).join("");

    return '' +
      '<section class="collection" id="kolleksiya" aria-label="Kolleksiya">' +
        '<div class="collection__head">' +
          '<div>' +
            '<p class="eyebrow"><span></span> INVENTAR</p>' +
            '<h2 class="section-title">Kolleksiya <span class="badge badge--gold">Demo</span></h2>' +
            '<p class="section-sub">' + c.ownedCount + ' ta item ' + c.allCount + ' tadan — kiyimlar, qurol skinlari, personajlar va aksessuarlar.</p>' +
          '</div>' +
          '<div class="collection__legend" aria-label="Noyoblik darajalari">' + legend + '</div>' +
        '</div>' +
        '<div class="filters" role="group" aria-label="Kolleksiya filtri">' + filters + '</div>' +
        '<div class="collection-grid" id="collection-grid">' + itemsHTML(c.items, "all") + '</div>' +
      '</section>';
  }

  /* ---------- Render ---------- */

  function renderSkeleton() {
    resultRoot.innerHTML = '' +
      '<div class="loading-line"><span class="spinner" aria-hidden="true"></span> Profil yig‘ilmoqda…</div>' +
      '<div class="skeleton skeleton--profile"></div>' +
      '<div class="stats-grid">' + new Array(9).join('<div class="skeleton skeleton--stat"></div>') + '</div>' +
      '<div class="dash-grid">' +
        '<div class="skeleton skeleton--panel"></div>' +
        '<div class="skeleton skeleton--panel"></div>' +
      '</div>';
  }

  function renderResult(d) {
    resultRoot.innerHTML =
      profileHTML(d) +
      statsHTML(d) +
      '<div class="dash-grid">' + matchesHTML(d) + weaponsHTML(d) + '</div>' +
      collectionHTML(d);

    activeFilter = "all";
    observeReveals(resultRoot);
    animateCounters(resultRoot);
  }

  /* ---------- Qidiruv ---------- */

  function scrollToResult() {
    if (!resultSection) return;
    resultSection.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function scrollToPendingTarget() {
    if (!pendingTarget) return;
    var target = document.querySelector(pendingTarget);
    pendingTarget = null;
    if (!target) return;
    setTimeout(function () {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }, 80);
  }

  function shakeForm() {
    form.classList.remove("is-error");
    void form.offsetWidth; /* animatsiyani qayta ishga tushirish */
    form.classList.add("is-error");
    setTimeout(function () { form.classList.remove("is-error"); }, 500);
  }

  function doSearch(rawName, opts) {
    opts = opts || {};
    var name = normalizeName(rawName);

    if (!name) {
      showToast("Account egasi ID‘sini kiriting: " + OWNER_ID);
      if (!opts.fromUrl) {
        input.focus();
        shakeForm();
      }
      return;
    }

    /* Faqat account egasi ID‘si qabul qilinadi — boshqa nickname/ID qidirilmaydi */
    if (name !== OWNER_ID) {
      showToast("Faqat account egasi ID‘si qidiriladi: " + OWNER_ID);
      input.value = OWNER_ID;
      if (!opts.fromUrl) {
        input.focus();
        shakeForm();
      }
      return;
    }

    input.value = name;

    /* URL ni yangilaymiz — havolani do‘stlarga yuborish mumkin */
    try {
      var url = window.location.pathname + "?player=" + encodeURIComponent(name);
      window.history.replaceState(null, "", url);
    } catch (err) { /* file:// rejimida ishlamasligi mumkin */ }

    resultSection.hidden = false;
    resultRoot.setAttribute("aria-busy", "true");
    renderSkeleton();

    if (!opts.instant && !pendingTarget) scrollToResult();

    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      try {
        currentData = D.buildData(name);
      } catch (err) {
        resultRoot.innerHTML = '<div class="notice"><p>Ma’lumot yig‘ishda xatolik yuz berdi. Iltimos, qayta urinib ko‘ring.</p></div>';
        resultRoot.setAttribute("aria-busy", "false");
        showToast("Xatolik yuz berdi, qayta urinib ko‘ring.");
        return;
      }

      renderResult(currentData);
      resultRoot.setAttribute("aria-busy", "false");

      scrollToPendingTarget();
    }, opts.instant ? 0 : 650);
  }

  /* ---------- Hodisalar ---------- */

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    doSearch(input.value);
  });

  input.addEventListener("input", function () {
    var digits = input.value.replace(/\D/g, "").slice(0, OWNER_ID.length);
    if (input.value !== digits) input.value = digits;
    if (form.classList.contains("is-error")) form.classList.remove("is-error");
  });

  chipsWrap.addEventListener("click", function (e) {
    var chip = e.target.closest ? e.target.closest(".chip") : null;
    if (!chip) return;
    doSearch(chip.getAttribute("data-name"));
  });

  /* Kolleksiya filtrlari (delegatsiya) */
  resultRoot.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".filter") : null;
    if (!btn || !currentData) return;
    var filter = btn.getAttribute("data-filter");
    if (!filter || filter === activeFilter) return;

    activeFilter = filter;
    $$(".filter", resultRoot).forEach(function (b) {
      var on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var grid = $("#collection-grid", resultRoot);
    if (!grid) return;
    grid.innerHTML = itemsHTML(currentData.collection.items, filter);
    observeReveals(grid);
  });

  /* Natijaga bog‘langan nav havolalari: natija yo‘q bo‘lsa — namunani ko‘rsatamiz */
  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest("a[data-needs-result]") : null;
    if (link && !currentData) {
      e.preventDefault();
      pendingTarget = link.getAttribute("href");
      closeNav();
      input.value = OWNER_ID;
      doSearch(OWNER_ID);
      return;
    }
    if (link) closeNav();
  });

  /* Mobil menyu */
  function closeNav() {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Menyuni ochish");
  }

  burger.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Menyuni yopish" : "Menyuni ochish");
  });

  nav.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("a")) closeNav();
  });

  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !burger.contains(e.target)) closeNav();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  /* CTA tugmasi */
  if (ctaBtn) {
    ctaBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      setTimeout(function () {
        input.focus({ preventScroll: true });
      }, reduceMotion ? 0 : 450);
    });
  }

  /* Topbar holati */
  function onScroll() {
    if (window.scrollY > 24) topbar.classList.add("is-scrolled");
    else topbar.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Ishga tushirish ---------- */

  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderChips();
  observeReveals(document);
  initTilt();

  /* Sayt ochilganda faqat account egasi profili avtomatik yuklanadi */
  input.value = OWNER_ID;
  doSearch(OWNER_ID, { instant: true, fromUrl: true });
})();
