/* Harbour and Hills · site behaviour (no dependencies) */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var doc = document;

  /* Mobile menu */
  var menuBtn = doc.querySelector(".menu-btn");
  var nav = doc.getElementById("nav");
  if (menuBtn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      var t = menuBtn.querySelector(".menu-txt"); if (t) t.textContent = open ? "Close" : "Menu";
    };
    menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
  }

  /* Header hairline once the page moves */
  var head = doc.querySelector(".site-head");
  if (head) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { head.classList.toggle("scrolled", window.scrollY > 8); ticking = false; });
    }, { passive: true });
  }

  /* Read more */
  doc.querySelectorAll("[data-more]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var box = doc.getElementById(btn.getAttribute("aria-controls"));
      var open = btn.getAttribute("aria-expanded") === "true";
      box.hidden = open;
      btn.setAttribute("aria-expanded", String(!open));
      btn.textContent = open ? "Read more" : "Show less";
    });
  });

  /* Villa detail pages: photo slider */
  var hero = doc.querySelector(".vhero");
  if (hero) {
    var slides = hero.querySelectorAll(".slide");
    var dots = hero.querySelectorAll(".dots button");
    var live = hero.querySelector("[data-live]");
    var i = 0;
    var show = function (n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("on", k === i); s.setAttribute("aria-hidden", String(k !== i)); });
      dots.forEach(function (d, k) { d.setAttribute("aria-current", String(k === i)); });
      if (live) live.textContent = "Photo " + (i + 1) + " of " + slides.length;
    };
    hero.querySelector(".prev").addEventListener("click", function () { show(i - 1); });
    hero.querySelector(".next").addEventListener("click", function () { show(i + 1); });
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); }); });
    hero.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
    var x0 = null;
    hero.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
    }, { passive: true });
    show(0);
  }

  /* Villa pages: "Show all photos" and "Show all amenities" dialogs. [data-open="id"] opens a <dialog>; data-jump="#section" scrolls inside it. */
  var lastOpener = null;
  doc.querySelectorAll("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      var d = doc.getElementById(b.getAttribute("data-open"));
      if (!d || typeof d.showModal !== "function") return;
      lastOpener = b;
      d.showModal();
      doc.body.classList.add("locked");
      var body = d.querySelector(".sheet-body");
      var jump = b.getAttribute("data-jump");
      var target = jump ? d.querySelector(jump) : null;
      if (body) body.scrollTop = target ? target.offsetTop - body.offsetTop - 8 : 0;
    });
  });
  doc.querySelectorAll("dialog.sheet").forEach(function (d) {
    d.querySelectorAll("[data-close]").forEach(function (c) {
      c.addEventListener("click", function () { d.close(); });
    });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    d.addEventListener("close", function () {
      doc.body.classList.remove("locked");
      if (lastOpener) lastOpener.focus();
    });
    var body = d.querySelector(".sheet-body");
    d.querySelectorAll(".jump a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var t = d.querySelector(a.getAttribute("href"));
        if (!t || !body) return;
        e.preventDefault();
        body.scrollTo({ top: t.offsetTop - body.offsetTop - 8, behavior: reduce ? "auto" : "smooth" });
      });
    });
  });

  /* ============================================================
     Villas: one data list drives the cards, search and favourites.
     Real villas use details and photos from our Airbnb listings.
     The six placeholder homes and their busy dates are placeholder data
     (tracked in notlar/ornek-degerler.md).
     ============================================================ */
  var VILLAS = [
    {
      id: "april", name: "Villa April", real: true, url: "villa-april.html",
      img: "assets/img/april/exterior-1.webp", w: 1200, h: 675,
      alt: "Villa April lit up at dusk above its infinity pool",
      tag: "Our villa", zone: "kalkan", zoneLabel: "Kalkan, Kaş",
      chips: ["Sea view", "Heated pool"], beds: 4, guests: 8, rating: 4.67, reviews: 3, price: 320,
      photos: ["assets/img/april/exterior-1.webp", "assets/img/april/exterior-2.webp", "assets/img/april/exterior-3.webp", "assets/img/april/exterior-4.webp", "assets/img/april/exterior-5.webp"],
      busy: [["2027-07-04", "2027-07-11"], ["2027-08-08", "2027-08-15"]]
    },
    {
      id: "june", name: "Villa June", real: true, url: "villa-june.html",
      img: "assets/img/june/pool-2.webp", w: 1200, h: 833,
      alt: "Villa June: pool terrace with the sea beyond",
      tag: "Our villa", zone: "kalkan", zoneLabel: "Kalkan, Kaş",
      chips: ["Sea view", "Pool"], beds: 4, guests: 8, rating: 5.0, reviews: 3, price: 310,
      photos: ["assets/img/june/pool-2.webp", "assets/img/june/exterior-1.webp", "assets/img/june/exterior-2.webp", "assets/img/june/exterior-3.webp", "assets/img/june/exterior-4.webp"],
      busy: [["2027-06-27", "2027-07-04"], ["2027-07-25", "2027-08-01"]]
    },
    {
      id: "may", name: "Villa May", real: true, url: "villa-may.html",
      img: "assets/img/may/pool-2.webp", w: 1200, h: 800,
      alt: "Villa May’s outdoor pool and loungers under the pergola",
      tag: "Our villa", zone: "kordere", zoneLabel: "Kördere, Kalkan",
      chips: ["Indoor pool", "Jacuzzi"], beds: 2, guests: 5, rating: 4.75, reviews: 4, price: 195,
      photos: ["assets/img/may/pool-2.webp", "assets/img/may/exterior-1.webp", "assets/img/may/pool-1.webp", "assets/img/may/pool-3.webp", "assets/img/may/pool-4.webp"],
      busy: [["2027-06-20", "2027-06-27"], ["2027-07-11", "2027-07-18"], ["2027-08-22", "2027-08-29"]]
    },
    {
      id: "sea-view-pool", name: "Kalkan 3+1 Sea View Villa Indoor/Outdoor Pool", real: true, url: "villa-sea-view-pool.html",
      img: "assets/img/sea-view-pool/photo-1.webp", w: 1200, h: 675,
      alt: "Sea-view villa in Kalkan lit up at dusk on the hillside",
      tag: "Our villa", zone: "kalkan", zoneLabel: "Kalkan, Kaş",
      chips: ["Indoor pool", "Sauna"], beds: 3, guests: 7, rating: 5.0, reviews: 4, price: 245,
      photos: ["assets/img/sea-view-pool/photo-1.webp", "assets/img/sea-view-pool/photo-2.webp", "assets/img/sea-view-pool/photo-3.webp", "assets/img/sea-view-pool/photo-4.webp", "assets/img/sea-view-pool/photo-5.webp"],
      busy: [["2027-07-04", "2027-07-11"], ["2027-08-15", "2027-08-22"]]
    },
    {
      id: "central-kalkan", name: "Luxury Sea View Villa in Central Kalkan", real: true, url: "villa-central-kalkan.html",
      img: "assets/img/central-kalkan/pool-1.webp", w: 1200, h: 883,
      alt: "Infinity pool and sun loungers below a white villa in central Kalkan",
      tag: "Our villa", zone: "central", zoneLabel: "Central Kalkan",
      chips: ["Sea view", "Infinity pool"], beds: 3, guests: 6, rating: null, reviews: 0, price: 260,
      photos: ["assets/img/central-kalkan/pool-1.webp", "assets/img/central-kalkan/exterior-1.webp", "assets/img/central-kalkan/exterior-2.webp", "assets/img/central-kalkan/exterior-3.webp", "assets/img/central-kalkan/exterior-4.webp"],
      busy: [["2027-07-18", "2027-07-25"], ["2027-08-29", "2027-09-05"]]
    },
    {
      id: "kisla-bay", name: "Stunning Kalkan Villa, a Short Walk from the Sea", real: true, url: "villa-kisla-bay.html",
      img: "assets/img/kisla-bay/pool-1.webp", w: 1200, h: 896,
      alt: "White villa above its pool in Kışla Bay, Kalkan",
      tag: "Our villa", zone: "kisla-bay", zoneLabel: "Kışla Bay, Kalkan",
      chips: ["Near the sea", "Pool"], beds: 4, guests: 8, rating: null, reviews: 0, price: 300,
      photos: ["assets/img/kisla-bay/pool-1.webp", "assets/img/kisla-bay/exterior-1.webp", "assets/img/kisla-bay/exterior-2.webp", "assets/img/kisla-bay/exterior-3.webp", "assets/img/kisla-bay/exterior-4.webp"],
      busy: [["2027-07-04", "2027-07-11"], ["2027-08-01", "2027-08-08"]]
    },
    {
      id: "begonvil", name: "Villa Begonvil", real: false, url: "villa.html",
      img: "assets/img/villa-begonvil.webp", w: 1400, h: 2099,
      alt: "White modern villa with a pool",
      tag: "Top choice", tagStar: true, zone: "kisla", zoneLabel: "Kışla, 1.6 km to the harbour",
      chips: ["Sea view", "Heated pool"], beds: 4, guests: 8, rating: 5.0, reviews: 0, price: 310,
      busy: [["2027-07-11", "2027-07-18"], ["2027-08-08", "2027-08-15"]]
    },
    {
      id: "zeytinlik", name: "Villa Zeytinlik", real: false, url: "villa.html",
      img: "assets/img/villa-zeytinlik.webp", w: 900, h: 1200,
      alt: "Villa pool with patterned tiles on a hillside",
      tag: "Top choice", tagStar: true, zone: "kalamar", zoneLabel: "Kalamar, 3.1 km to the harbour",
      chips: ["Olive garden"], beds: 3, guests: 6, rating: 5.0, reviews: 0, price: 290,
      busy: [["2027-06-27", "2027-07-04"], ["2027-08-01", "2027-08-08"]]
    },
    {
      id: "gokce", name: "Villa Gökçe", real: false, url: "villa.html",
      img: "assets/img/villa-gokce.webp", w: 900, h: 1350,
      alt: "Modern villa and pool behind a cactus garden",
      tag: "", zone: "ortaalan", zoneLabel: "Ortaalan, 1.2 km to the harbour",
      chips: ["Big groups"], beds: 5, guests: 10, rating: 5.0, reviews: 0, price: 640,
      busy: [["2027-07-18", "2027-07-25"], ["2027-08-22", "2027-08-29"]]
    },
    {
      id: "kumsal", name: "Villa Kumsal Evi", real: false, url: "villa.html",
      img: "assets/img/villa-kumsal.webp", w: 900, h: 1350,
      alt: "Infinity pool with the open sea behind",
      tag: "", zone: "old-town", zoneLabel: "Kalkan old town, 300 m to the harbour",
      chips: ["Walk to town"], beds: 2, guests: 4, rating: 4.0, reviews: 0, price: 210,
      busy: [["2027-06-20", "2027-06-27"], ["2027-07-25", "2027-08-01"]]
    },
    {
      id: "defne", name: "Villa Defne", real: false, url: "villa.html",
      img: "assets/img/villa-defne.webp", w: 900, h: 1200,
      alt: "Stone-clad villa around a garden pool",
      tag: "", zone: "kordere", zoneLabel: "Kördere, 2.4 km to the harbour",
      chips: ["Families"], beds: 4, guests: 8, rating: 5.0, reviews: 0, price: 360,
      busy: [["2027-07-04", "2027-07-11"], ["2027-08-15", "2027-08-22"]]
    },
    {
      id: "tepe", name: "Villa Tepe", real: false, url: "villa.html",
      img: "assets/img/villa-tepe.webp", w: 900, h: 675,
      alt: "Pool framed by plants and a covered terrace",
      tag: "", zone: "islamlar", zoneLabel: "İslamlar, 6.5 km to the harbour",
      chips: ["Mountain air"], beds: 6, guests: 12, rating: 5.0, reviews: 0, price: 880,
      busy: [["2027-07-11", "2027-07-18"], ["2027-08-08", "2027-08-15"]]
    }
  ];
  var byId = {};
  VILLAS.forEach(function (v) { byId[v.id] = v; });

  /* ============================================================
     Prices: assets/data/prices.json is the single place for nightly
     guide prices (GBP). "low" is the "from £X / night" price; low/mid/high
     fill the season tables. Every [data-price-villa] element is updated.
     The numbers written in the HTML and in VILLAS above are only a
     fallback for when the file is missing, broken or opened via file://.
     ============================================================ */
  function money(n) { return "£" + Number(n).toLocaleString("en-GB"); }
  function okPrice(n) { return typeof n === "number" && isFinite(n) && n > 0; }
  function applyPrices(map) {
    Object.keys(map).forEach(function (id) {
      var p = map[id];
      if (!p || !okPrice(p.low)) return;
      if (byId[id]) byId[id].price = p.low;
      doc.querySelectorAll('[data-price-villa="' + id + '"]').forEach(function (el) {
        var b = el.matches(".from, .amt") ? el.querySelector("b") : el.querySelector(".amt b");
        if (b) b.textContent = money(p.low);
        var cells = el.querySelectorAll('.seasons [role="cell"]');
        var vals = [p.low, p.mid, p.high];
        if (cells.length === 3 && vals.every(okPrice)) {
          cells.forEach(function (c, i) { c.textContent = money(vals[i]); });
        }
      });
    });
  }
  if (window.fetch) {
    fetch("assets/data/prices.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("prices.json " + r.status); return r.json(); })
      .then(function (data) {
        if (!data || typeof data.villas !== "object" || !data.villas) throw new Error("prices.json has no villas");
        applyPrices(data.villas);
      })
      .catch(function (err) { if (window.console) console.warn("Prices not updated:", err.message); });
  }

  /* Favourites (localStorage, shared by index.html and favourites.html on this device) */
  var FAV_KEY = "hh:favourites";
  var favs = (function () {
    try {
      var raw = JSON.parse(window.localStorage.getItem(FAV_KEY) || "[]");
      return Array.isArray(raw) ? raw.filter(function (id) { return !!byId[id]; }) : [];
    } catch (e) { return []; }
  })();
  function saveFavs() {
    try { window.localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) { /* private mode: keep for this visit */ }
  }
  function hasFav(id) { return favs.indexOf(id) !== -1; }

  /* ============================================================
     Booking links: assets/data/booking-links.json is the single place
     for each villa's Hostaway booking page (Booking Website). Until a
     real https link is filled in, "Check availability" goes to the
     contact section and no online booking is promised.
     Dates and guests from the home search are kept for this visit
     (sessionStorage "hh-trip") and added to the Hostaway link only
     when the parameter names are set in the same file.
     ============================================================ */
  var BOOK = { links: {}, params: {} };
  function tripGet() { try { return JSON.parse(window.sessionStorage.getItem("hh-trip") || "null"); } catch (e) { return null; } }
  function tripSet(t) { try { window.sessionStorage.setItem("hh-trip", JSON.stringify(t)); } catch (e) { /* private mode */ } }
  function bookLive(id) { return /^https:\/\//i.test(String(BOOK.links[id] || "")); }
  function bookLabel(id) { return bookLive(id) ? "Book now" : "Check availability"; }
  function bookAttrs(id) { return bookLive(id) ? ' target="_blank" rel="noopener"' : ""; }
  function bookHref(id) {
    if (!bookLive(id)) return "index.html#contact";
    try {
      var u = new URL(BOOK.links[id]); var t = tripGet() || {}; var p = BOOK.params || {};
      if (p.checkIn && t.start) u.searchParams.set(p.checkIn, t.start);
      if (p.checkOut && t.end) u.searchParams.set(p.checkOut, t.end);
      if (p.guests && t.guests) u.searchParams.set(p.guests, String(t.guests));
      return u.toString();
    } catch (e) { return "index.html#contact"; }
  }
  function syncBook() {
    doc.querySelectorAll("[data-book]").forEach(function (a) {
      var id = a.getAttribute("data-book"), live = bookLive(id);
      a.setAttribute("href", bookHref(id));
      if (live) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); }
      else { a.removeAttribute("target"); a.removeAttribute("rel"); }
      var lab = a.querySelector("[data-book-label]"); if (lab) lab.textContent = bookLabel(id);
      if (a.hasAttribute("aria-label")) a.setAttribute("aria-label", bookLabel(id) + ": " + (byId[id] ? byId[id].name : "villa"));
      var note = a.parentNode && a.parentNode.querySelector("[data-book-note]"); if (note) note.hidden = live;
    });
  }
  /* refresh the link at click time, so dates picked later are included */
  doc.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-book]");
    if (a) a.setAttribute("href", bookHref(a.getAttribute("data-book")));
  });
  if (window.fetch) {
    fetch("assets/data/booking-links.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("booking-links.json " + r.status); return r.json(); })
      .then(function (d) { BOOK.links = (d && d.villas) || {}; BOOK.params = (d && d.dateParams) || {}; syncBook(); })
      .catch(function (err) { if (window.console) console.warn("Booking links not loaded:", err.message); syncBook(); });
  }

  function cardHTML(v) {
    var rate = "";
    if (v.rating != null) {
      var r = Number(v.rating).toFixed(2).replace(/0$/, "");
      rate = '<span class="rate-sm" role="img" aria-label="Rated ' + r + ' out of 5' + (v.reviews ? " from " + v.reviews + " reviews on Airbnb" : "") + '"><svg aria-hidden="true"><use href="#i-star"/></svg>' + r + (v.reviews ? " (" + v.reviews + " reviews)" : "") + "</span>";
    }
    var tag = v.tag ? '<span class="tag">' + (v.tagStar ? '<svg aria-hidden="true"><use href="#i-star"/></svg>' : "") + v.tag + "</span>" : "";
    var chips = v.chips.map(function (c) { return '<span class="chip">' + c + "</span>"; }).join("");
    var price = "£" + Number(v.price).toLocaleString("en-GB");
    var shots = !!(v.photos && v.photos.length > 1);
    var mediaInner = shots
      ? '<div class="vshots">' + v.photos.map(function (p, i) {
          return '<img src="' + p + '" alt="' + (i === 0 ? v.alt : "") + '" class="' + (i === 0 ? "on" : "") + '" loading="lazy" decoding="async">';
        }).join("") + "</div>" +
        '<button class="shot-btn shot-prev" type="button" data-shot="-1" aria-label="Previous photo of ' + v.name + '"><svg aria-hidden="true"><use href="#i-left"/></svg></button>' +
        '<button class="shot-btn shot-next" type="button" data-shot="1" aria-label="Next photo of ' + v.name + '"><svg aria-hidden="true"><use href="#i-right"/></svg></button>' +
        '<span class="shot-count" data-shot-count>1/' + v.photos.length + "</span>"
      : '<img src="' + v.img + '" width="' + v.w + '" height="' + v.h + '" alt="' + v.alt + '" loading="lazy">';
    var est = "";
    if (dateSel && dateSel.start) {
      var nights = dateSel.end ? Math.round((dateSel.end - dateSel.start) / 86400000) : 0;
      est = nights > 0
        ? '<p class="vcard-est">' + fmtRange(dateSel.start, dateSel.end) + " · est. total <b>" + money(v.price * nights) + "</b> for " + nights + (nights === 1 ? " night" : " nights") + "</p>"
        : '<p class="vcard-est">' + fmtRange(dateSel.start, dateSel.end) + "</p>";
    }
    return '<article class="vcard" data-id="' + v.id + '">' +
      '<div class="vcard-media">' +
        mediaInner +
        tag +
        '<button class="fav-btn" type="button" data-fav="' + v.id + '" aria-pressed="' + hasFav(v.id) + '" aria-label="Save ' + v.name + ' to favourites" title="Save to favourites">' +
          '<svg class="heart-off" aria-hidden="true"><use href="#i-heart"/></svg>' +
          '<svg class="heart-on" aria-hidden="true"><use href="#i-heart-fill"/></svg>' +
        "</button>" +
      "</div>" +
      '<div class="vcard-body">' +
        '<div class="vcard-top"><div>' + rate + "<h3>" + v.name + "</h3></div>" +
        '<div class="chips">' + chips + "</div></div>" +
        '<p class="meta"><svg aria-hidden="true"><use href="#i-pin"/></svg>' + v.zoneLabel + "</p>" +
        '<p class="meta"><svg aria-hidden="true"><use href="#i-bed"/></svg>' + v.beds + " bedrooms · sleeps " + v.guests + "</p>" +
        est +
        '<div class="vcard-foot"><p class="from" data-price-villa="' + v.id + '">from <b>' + price + '</b> / night</p><div class="vcard-acts"><a class="btn btn-light" href="' + v.url + '" aria-label="Explore ' + v.name + '">Explore</a>' +
          '<a class="btn btn-dark" href="' + bookHref(v.id) + '" data-book="' + v.id + '" aria-label="' + bookLabel(v.id) + ': ' + v.name + '"' + bookAttrs(v.id) + '><span data-book-label>' + bookLabel(v.id) + '</span></a></div></div>' +
      "</div>" +
    "</article>";
  }

  function syncFavUI() {
    doc.querySelectorAll("[data-fav]").forEach(function (btn) {
      var id = btn.getAttribute("data-fav"); var on = hasFav(id); var v = byId[id];
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", (on ? "Remove " : "Save ") + (v ? v.name : "villa") + (on ? " from" : " to") + " favourites");
      btn.title = on ? "Remove from favourites" : "Save to favourites";
    });
    doc.querySelectorAll("[data-fav-count]").forEach(function (el) {
      el.textContent = String(favs.length);
      el.hidden = favs.length === 0;
    });
    var favGrid = doc.getElementById("fav-grid");
    if (favGrid) {
      var items = VILLAS.filter(function (v) { return hasFav(v.id); });
      favGrid.innerHTML = items.map(cardHTML).join("");
      favGrid.hidden = items.length === 0;
      var empty = doc.getElementById("fav-empty"); if (empty) empty.hidden = items.length !== 0;
      var count = doc.getElementById("fav-count-text");
      if (count) count.textContent = items.length ? items.length + (items.length === 1 ? " villa saved" : " villas saved") : "";
    }
  }

  doc.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-fav]") : null;
    if (!btn) return;
    var id = btn.getAttribute("data-fav"); if (!byId[id]) return;
    var idx = favs.indexOf(id);
    if (idx === -1) favs.push(id); else favs.splice(idx, 1);
    saveFavs();
    syncFavUI();
    if (doc.body.getAttribute("data-page") === "favourites" && idx !== -1) {
      var next = doc.querySelector("#fav-grid [data-fav]") || doc.querySelector("#fav-empty .btn");
      if (next) next.focus({ preventScroll: true });
    }
  });

  /* Dates + search state */
  var dateSel = { start: null, end: null };
  var renderDateTrigger = function () {};
  var searchState = { applied: false };
  /* v16: panel state (index.html hero panels; villas.html keeps its selects) */
  var locState = { key: "", name: "Anywhere in Kalkan", zones: [] };
  var guestState = { adults: 2, children: 0, babies: 0, set: false };
  var filtState = { beds: 0, sleeps: 0 };
  var syncPanelUI = function () {};
  function guestTotal() { return guestState.adults + guestState.children; }
  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function parseISO(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null; }
  function isoDate(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var fmtDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
  var fmtDayShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
  var fmtLong = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function fmtRange(s, e) {
    if (!s) return "Add dates";
    if (!e) return fmtDay.format(s) + " – add check-out";
    if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) return s.getDate() + "–" + fmtDay.format(e);
    if (s.getFullYear() === e.getFullYear()) return fmtDayShort.format(s) + " – " + fmtDay.format(e);
    return fmtDay.format(s) + " – " + fmtDay.format(e);
  }
  function overlapsBusy(v, start, end) {
    if (!start) return false;
    var e = end || addDays(start, 1);
    return (v.busy || []).some(function (b) { var bs = parseISO(b[0]), be = parseISO(b[1]); return bs && be && bs < e && be > start; });
  }

  /* Single-calendar check-in / check-out range picker */
  var calEl = doc.getElementById("cal");
  if (calEl) {
    var calBackdrop = doc.getElementById("cal-backdrop");
    var dateBtn = doc.getElementById("s-date-btn");
    var dateText = doc.getElementById("s-date-text");
    var today = dayStart(new Date());
    var minView = new Date(today.getFullYear(), today.getMonth(), 1);
    var maxView = new Date(today.getFullYear(), today.getMonth() + 18, 1);
    var calView = new Date(minView.getTime());
    var pend = { start: null, end: null };
    var calOpen = false;

    renderDateTrigger = function () {
      if (!dateText || !dateBtn) return;
      dateText.textContent = fmtRange(dateSel.start, dateSel.end);
      dateBtn.classList.toggle("is-set", !!dateSel.start);
      dateBtn.setAttribute("aria-label", dateSel.start ? "Dates: " + fmtRange(dateSel.start, dateSel.end) + ". Change dates" : "Dates: add dates");
    };

    var renderCal = function () {
      var y = calView.getFullYear(), m = calView.getMonth();
      var offset = (new Date(y, m, 1).getDay() + 6) % 7;
      var total = new Date(y, m + 1, 0).getDate();
      var cells = "";
      for (var k = 0; k < offset; k++) cells += '<span class="cal-pad" aria-hidden="true"></span>';
      for (var d = 1; d <= total; d++) {
        var date = new Date(y, m, d), iso = isoDate(date), past = date < today;
        var isStart = !!(pend.start && iso === isoDate(pend.start));
        var isEnd = !!(pend.end && iso === isoDate(pend.end));
        var inRange = !!(pend.start && pend.end && date > pend.start && date < pend.end);
        var cls = "cal-day" + (isStart ? " is-start" : "") + (isEnd ? " is-end" : "") + (inRange ? " is-in" : "");
        var label = fmtLong.format(date) + (isStart ? ", check-in" : "") + (isEnd ? ", check-out" : "");
        cells += '<button type="button" class="' + cls + '" data-day="' + iso + '"' + (past ? " disabled" : "") + (isStart || isEnd ? ' aria-pressed="true"' : "") + ' aria-label="' + label + '">' + d + "</button>";
      }
      var nights = pend.start && pend.end ? Math.round((pend.end - pend.start) / 86400000) : 0;
      var hint = nights ? nights + (nights === 1 ? " night" : " nights") + " · " + fmtRange(pend.start, pend.end) : pend.start ? "Now choose your check-out date." : "Choose your check-in date, then check-out.";
      var atMin = calView <= minView, atMax = calView >= maxView;
      calEl.innerHTML =
        '<div class="cal-head">' +
          '<button type="button" class="icon-btn cal-nav" data-cal="prev" aria-label="Previous month"' + (atMin ? " disabled" : "") + '><svg aria-hidden="true"><use href="#i-left"/></svg></button>' +
          '<h2 id="cal-title">' + MONTHS[m] + " " + y + "</h2>" +
          '<button type="button" class="icon-btn cal-nav" data-cal="next" aria-label="Next month"' + (atMax ? " disabled" : "") + '><svg aria-hidden="true"><use href="#i-right"/></svg></button>' +
        "</div>" +
        '<div class="cal-week" aria-hidden="true"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div>' +
        '<div class="cal-grid" role="group" aria-label="' + MONTHS[m] + " " + y + '">' + cells + "</div>" +
        '<p class="cal-hint" role="status">' + hint + "</p>" +
        '<div class="cal-foot"><button type="button" class="cal-clear" data-cal="clear">Clear</button><button type="button" class="btn btn-dark" data-cal="done">Done</button></div>';
    };

    var openCal = function () {
      if (calOpen) return;
      pend.start = dateSel.start; pend.end = dateSel.end;
      var base = dateSel.start || today;
      calView = new Date(base.getFullYear(), base.getMonth(), 1);
      if (calView < minView) calView = new Date(minView.getTime());
      if (calView > maxView) calView = new Date(maxView.getTime());
      renderCal();
      calOpen = true;
      calEl.hidden = false; calBackdrop.hidden = false;
      doc.body.classList.add("cal-open");
      dateBtn.setAttribute("aria-expanded", "true");
      var first = calEl.querySelector(".cal-day.is-start:not([disabled])") || calEl.querySelector(".cal-day:not([disabled])");
      if (first) first.focus({ preventScroll: true });
    };
    var closeCal = function (refocus) {
      if (!calOpen) return;
      calOpen = false; calEl.hidden = true; calBackdrop.hidden = true;
      doc.body.classList.remove("cal-open");
      dateBtn.setAttribute("aria-expanded", "false");
      if (refocus !== false) dateBtn.focus({ preventScroll: true });
    };
    var commitDates = function () {
      if (pend.start && !pend.end) pend.end = addDays(pend.start, 1);
      dateSel.start = pend.start; dateSel.end = pend.end;
      renderDateTrigger();
      if (searchState.applied) applyFilters(false);
    };

    dateBtn.addEventListener("click", openCal);
    calBackdrop.addEventListener("click", function () { closeCal(); });
    calEl.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return;
      var act = t.getAttribute("data-cal");
      if (act === "prev" || act === "next") {
        calView = new Date(calView.getFullYear(), calView.getMonth() + (act === "prev" ? -1 : 1), 1);
        renderCal();
        var nav2 = calEl.querySelector('[data-cal="' + act + '"]:not([disabled])');
        if (nav2) nav2.focus({ preventScroll: true });
      } else if (act === "clear") {
        pend.start = null; pend.end = null;
        commitDates();
        closeCal();
      } else if (act === "done") {
        commitDates();
        closeCal();
      } else if (t.hasAttribute("data-day")) {
        var d = parseISO(t.getAttribute("data-day"));
        if (pend.start && !pend.end && d > pend.start) pend.end = d;
        else { pend.start = d; pend.end = null; }
        renderCal();
        var again = calEl.querySelector('[data-day="' + isoDate(d) + '"]');
        if (again) again.focus({ preventScroll: true });
      }
    });
    doc.addEventListener("keydown", function (e) {
      if (!calOpen) return;
      if (e.key === "Escape") { e.preventDefault(); pend.start = dateSel.start; pend.end = dateSel.end; closeCal(); return; }
      if (e.key === "Tab") {
        var f = Array.prototype.slice.call(calEl.querySelectorAll("button:not([disabled])"));
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    renderDateTrigger();
  }

  /* Search + villa grid */
  var grid = doc.getElementById("villa-grid");
  var searchForm = doc.getElementById("search");
  var selLoc = doc.getElementById("s-loc");
  var selGuests = doc.getElementById("s-guests");
  var summary = doc.getElementById("villa-summary");
  var emptyBox = doc.getElementById("empty-results");
  var clearBtns = doc.querySelectorAll("[data-clear-filters]");
  var chipBtns = doc.querySelectorAll("[data-chip]");
  var sortSel = doc.getElementById("sort-sel");
  searchState.chips = [];

  function sortMatched(list) {
    var mode = sortSel ? sortSel.value : "recommended";
    if (mode === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else if (mode === "guests") list.sort(function (a, b) { return (b.guests - a.guests) || a.name.localeCompare(b.name); });
    else if (mode === "price") list.sort(function (a, b) { return a.price - b.price; });
    return list;
  }

  function applyFilters(scrollTo) {
    if (!grid) return;
    if (selLoc) {
      searchState.zone = selLoc.value;
      searchState.zones = selLoc.value ? [selLoc.value] : [];
      searchState.zoneName = selLoc.selectedIndex >= 0 ? selLoc.options[selLoc.selectedIndex].textContent : "";
    } else {
      searchState.zone = locState.key;
      searchState.zones = locState.zones;
      searchState.zoneName = locState.key ? locState.name : "";
    }
    searchState.guests = selGuests ? (parseInt(selGuests.value, 10) || 0) : (guestState.set ? guestTotal() : 0);
    searchState.beds = filtState.beds;
    searchState.sleeps = filtState.sleeps;
    searchState.applied = true;
    var s = dateSel.start, e = dateSel.end;
    var need = searchState.chips || [];
    tripSet({ start: s ? isoDate(s) : null, end: e ? isoDate(e) : null, guests: searchState.guests || null });
    var matched = sortMatched(VILLAS.filter(function (v) {
      if (searchState.zones && searchState.zones.length && searchState.zones.indexOf(v.zone) === -1) return false;
      if (searchState.guests && v.guests < searchState.guests) return false;
      if (searchState.beds && v.beds < searchState.beds) return false;
      if (searchState.sleeps && v.guests < searchState.sleeps) return false;
      if (s && overlapsBusy(v, s, e)) return false;
      if (need.length && !need.every(function (c) { return v.chips.indexOf(c) !== -1; })) return false;
      return true;
    }));
    grid.innerHTML = matched.map(cardHTML).join("");
    grid.hidden = matched.length === 0;
    if (emptyBox) emptyBox.hidden = matched.length !== 0;
    var active = !!(searchState.zone || searchState.guests || searchState.beds || searchState.sleeps || s || need.length);
    clearBtns.forEach(function (b) { b.hidden = !active; });
    if (summary) {
      summary.hidden = false;
      if (!active) {
        summary.textContent = "Showing all " + VILLAS.length + " villas.";
      } else {
        var bits = [];
        if (searchState.zone) bits.push("in " + searchState.zoneName);
        if (searchState.guests) bits.push("for " + searchState.guests + (searchState.guests === 1 ? " guest" : " guests"));
        if (searchState.sleeps) bits.push("sleeping " + searchState.sleeps + " or more");
        if (searchState.beds) bits.push("with " + searchState.beds + "+ bedrooms");
        if (s) bits.push("for " + fmtRange(s, e));
        if (need.length) bits.push("with " + need.join(", "));
        summary.textContent = matched.length + (matched.length === 1 ? " villa" : " villas") + " " + bits.join(" · ") + ".";
      }
    }
    syncPanelUI();
    syncFavUI();
    if (scrollTo) {
      var target = doc.getElementById("villas");
      if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      else if (grid.scrollIntoView) grid.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }

  function clearFilters() {
    if (selLoc) selLoc.value = "";
    if (selGuests) selGuests.value = "0";
    dateSel.start = null; dateSel.end = null;
    searchState.chips = [];
    chipBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    locState.key = ""; locState.zones = []; locState.name = "Anywhere in Kalkan";
    guestState.adults = 2; guestState.children = 0; guestState.babies = 0; guestState.set = false;
    filtState.beds = 0; filtState.sleeps = 0;
    renderDateTrigger();
    applyFilters(false);
    searchState.applied = false;
  }

  if (grid) {
    applyFilters(false);
    searchState.applied = false;
    if (searchForm) {
      searchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        applyFilters(true);
      });
    }
    [selLoc, selGuests].forEach(function (sel) {
      if (sel) sel.addEventListener("change", function () { if (searchState.applied) applyFilters(false); });
    });
    clearBtns.forEach(function (b) { b.addEventListener("click", clearFilters); });
    chipBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var c = b.getAttribute("data-chip");
        var i = searchState.chips.indexOf(c);
        if (i === -1) searchState.chips.push(c); else searchState.chips.splice(i, 1);
        b.setAttribute("aria-pressed", String(i === -1));
        applyFilters(false);
      });
    });
    if (sortSel) sortSel.addEventListener("change", function () { applyFilters(false); });
  }

  /* ============================================================
     v16: hero search panels — Destination / Dates / Guests / Filters.
     Only index.html carries the markup, so everything below is
     guarded by #p-loc. Counts come from the VILLAS list, a place with
     no villa is never written, and the panels never scroll the page.
     ============================================================ */
  var pLoc = doc.getElementById("p-loc");
  if (pLoc) {
    var pDates = doc.getElementById("p-dates");
    var pGuests = doc.getElementById("p-guests");
    var pFilter = doc.getElementById("p-filter");
    var btnLoc = doc.getElementById("s-loc-btn");
    var btnDates = doc.getElementById("s-date-btn");
    var btnGuests = doc.getElementById("s-guests-btn");
    var btnFilter = doc.getElementById("s-filter-btn");
    var txtLoc = doc.getElementById("s-loc-text");
    var txtDates = doc.getElementById("s-date-text");
    var txtGuests = doc.getElementById("s-guests-text");
    var clrLoc = doc.getElementById("s-loc-clear");
    var clrDates = doc.getElementById("s-date-clear");
    var clrGuests = doc.getElementById("s-guests-clear");
    var locList = doc.getElementById("p-loc-list");
    var pToday = dayStart(new Date());
    var headEl = doc.querySelector(".site-head");
    var panels = [
      { el: pLoc, btn: btnLoc, field: btnLoc.parentNode, align: "left", need: 340 },
      { el: pDates, btn: btnDates, field: btnDates.parentNode, align: "left", need: 470 },
      { el: pGuests, btn: btnGuests, field: btnGuests.parentNode, align: "right", need: 340 },
      { el: pFilter, btn: btnFilter, field: btnFilter.parentNode, align: "right", need: 400 }
    ];
    var openP = null;

    /* Place the fixed panel next to its field, clamped inside the screen */
    var placePanel = function (p) {
      var cw = doc.documentElement.clientWidth;
      var ch = window.innerHeight || doc.documentElement.clientHeight;
      p.el.style.width = "";
      var w = p.el.offsetWidth;
      var maxW = cw - 16;
      if (w > maxW) { p.el.style.width = maxW + "px"; w = maxW; }
      var fr = p.field.getBoundingClientRect();
      /* the fixed bottom tab bar (z-index above panels) must not cover the panel's Done button */
      var bb = doc.querySelector(".bottom-bar");
      var barH = bb && window.getComputedStyle(bb).display !== "none" ? bb.offsetHeight : 0;
      ch -= barH;
      var left = p.align === "right" ? fr.right - w : fr.left;
      left = Math.round(Math.min(Math.max(8, left), cw - w - 8));
      var top = Math.round(fr.bottom + 8);
      if (ch - top - 12 < p.need) top = Math.round(Math.max((headEl ? headEl.offsetHeight : 0) + 6, 56));
      p.el.style.left = left + "px";
      p.el.style.top = top + "px";
      p.el.style.maxHeight = Math.max(200, ch - top - 12) + "px";
    };

    var closeP = function (refocus) {
      if (!openP) return;
      var p = openP; openP = null;
      p.el.hidden = true;
      p.btn.setAttribute("aria-expanded", "false");
      if (refocus !== false) p.btn.focus({ preventScroll: true });
    };

    var openPanel = function (p) {
      if (openP === p) { closeP(); return; }
      closeP(false);
      p.el.hidden = false;
      openP = p;
      p.btn.setAttribute("aria-expanded", "true");
      if (p.onOpen) p.onOpen();
      placePanel(p);
      var first = p.el.querySelector(".prow") || p.el.querySelector(".cal-day:not([disabled])") ||
        p.el.querySelector('.seg button') || p.el.querySelector("button:not([disabled])");
      if (first) first.focus({ preventScroll: true });
    };

    panels.forEach(function (p) {
      p.btn.addEventListener("click", function () { openPanel(p); });
    });

    /* outside click and Escape close the open panel */
    doc.addEventListener("click", function (e) {
      if (!openP) return;
      var t = e.target;
      if (!t || !t.closest) return;
      /* a click inside the panel may re-render it (innerHTML), which detaches the target: use the path taken at dispatch time */
      var path = e.composedPath ? e.composedPath() : [];
      if (path.indexOf(openP.el) > -1 || path.indexOf(openP.btn) > -1) return;
      if (!t.isConnected) return;
      if (openP.el.contains(t) || openP.btn.contains(t)) return;
      closeP(false);
    });
    var reposition = function () {
      if (!openP) return;
      var fr = openP.field.getBoundingClientRect();
      var ch = window.innerHeight || doc.documentElement.clientHeight;
      if (fr.bottom < 4 || fr.top > ch - 4) { closeP(false); return; }
      placePanel(openP);
    };
    var posTick = 0;
    var queuePos = function () { if (posTick) return; posTick = requestAnimationFrame(function () { posTick = 0; reposition(); }); };
    window.addEventListener("scroll", queuePos, { passive: true });
    window.addEventListener("resize", queuePos);

    doc.addEventListener("keydown", function (e) {
      if (!openP) return;
      if (e.key === "Escape") { e.preventDefault(); closeP(); return; }
      /* arrow keys on a tab strip move between tabs */
      var tab = e.target.closest && e.target.closest('[role="tab"]');
      if (tab && tab.parentNode && tab.parentNode.getAttribute("role") === "tablist" &&
          (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        var tabs = Array.prototype.slice.call(tab.parentNode.querySelectorAll('[role="tab"]'));
        var ti = tabs.indexOf(tab);
        var nt = tabs[(ti + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        nt.focus({ preventScroll: true }); nt.click();
        return;
      }
      /* keep Tab inside the panel */
      if (e.key === "Tab") {
        var f = Array.prototype.filter.call(openP.el.querySelectorAll("button"), function (b) { return !b.disabled && b.getClientRects().length; });
        if (f.length) {
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
          else if (!openP.el.contains(doc.activeElement)) { e.preventDefault(); first.focus(); }
        }
        return;
      }
      /* arrows walk the destination rows */
      var row = e.target.closest && e.target.closest(".prow");
      if (row) {
        var rows = Array.prototype.slice.call(pLoc.querySelectorAll(".prow"));
        var ri = rows.indexOf(row), rn = -1;
        if (e.key === "ArrowDown") rn = ri + 1;
        else if (e.key === "ArrowUp") rn = ri - 1;
        else if (e.key === "Home") rn = 0;
        else if (e.key === "End") rn = rows.length - 1;
        if (rn >= 0 && rn < rows.length) { e.preventDefault(); rows[rn].focus({ preventScroll: true }); }
        return;
      }
      /* arrows change the guest counters */
      var gs = e.target.closest && e.target.closest(".gs-btn");
      if (gs && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        bumpGuest(gs.getAttribute("data-gs"), e.key === "ArrowUp" ? 1 : -1);
        return;
      }
      /* arrows walk the calendar days */
      var day = e.target.closest && e.target.closest("[data-day]");
      if (day && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) {
        e.preventDefault();
        var days = Array.prototype.filter.call(pDates.querySelectorAll("[data-day]"), function (b) { return !b.disabled; });
        var di = days.indexOf(day);
        if (di === -1) return;
        var step = (e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" ? -7 : 7);
        var ni = Math.max(0, Math.min(days.length - 1, di + step));
        days[ni].focus({ preventScroll: true });
      }
    });

    /* ---------------- Destination ---------------- */
    var ALL_ZONES = ["kalkan", "central", "old-town", "kisla-bay", "kisla", "kalamar", "kordere", "ortaalan", "islamlar"];
    var PLACES = [
      { key: "", name: "Anywhere in Kalkan", sub: "Every villa we list", ic: "i-grid", tabs: ["all"], zones: [] },
      { key: "antalya", name: "Antalya", sub: "Region · Türkiye", ic: "i-pin", tabs: ["all", "region"], zones: ALL_ZONES },
      { key: "kas", name: "Kaş", sub: "City · Antalya", ic: "i-pin", tabs: ["all", "city"], zones: ALL_ZONES },
      { key: "kalkan", name: "Kalkan", sub: "District · Kaş, Antalya", ic: "i-house", tabs: ["all", "district"], zones: ALL_ZONES },
      { key: "central", name: "Central Kalkan", sub: "Area · Kalkan, Kaş", ic: "i-pin", tabs: ["all", "district"], zones: ["central"] },
      { key: "old-town", name: "Kalkan old town", sub: "Area · Kalkan, Kaş", ic: "i-pin", tabs: ["all", "district"], zones: ["old-town"] },
      { key: "kisla-bay", name: "Kışla Bay", sub: "Area · Kalkan, Kaş", ic: "i-pin", tabs: ["all", "district"], zones: ["kisla-bay"] },
      { key: "kisla", name: "Kışla", sub: "Area · Kalkan, Kaş", ic: "i-pin", tabs: ["all", "district"], zones: ["kisla"] },
      { key: "kalamar", name: "Kalamar", sub: "Area · Kalkan, Kaş", ic: "i-pin", tabs: ["all", "district"], zones: ["kalamar"] },
      { key: "kordere", name: "Kördere", sub: "Area · Kalkan, Kaş", ic: "i-pin", tabs: ["all", "district"], zones: ["kordere"] },
      { key: "ortaalan", name: "Ortaalan", sub: "Area · Kalkan, Kaş", ic: "i-pin", tabs: ["all", "district"], zones: ["ortaalan"] },
      { key: "islamlar", name: "İslamlar", sub: "Area · Kalkan, Kaş", ic: "i-pin", tabs: ["all", "district"], zones: ["islamlar"] }
    ];
    var locTab = "all";
    var countFor = function (zones) {
      if (!zones.length) return VILLAS.length;
      return VILLAS.filter(function (v) { return zones.indexOf(v.zone) !== -1; }).length;
    };
    var renderLocList = function () {
      var html = "";
      PLACES.forEach(function (pl) {
        if (pl.tabs.indexOf(locTab) === -1) return;
        var n = countFor(pl.zones);
        if (!n) return; /* a place with no villa is never shown or written */
        var on = locState.key === pl.key;
        html += '<button type="button" class="prow' + (on ? " is-on" : "") + '" data-key="' + pl.key + '" aria-pressed="' + on + '">' +
          '<svg class="prow-ic" aria-hidden="true"><use href="#' + pl.ic + '"/></svg>' +
          '<span class="prow-txt"><span class="prow-name">' + pl.name + '</span><span class="prow-sub">' + pl.sub + '</span></span>' +
          '<span class="prow-n">' + n + "</span></button>";
      });
      locList.innerHTML = html;
    };
    var locTabs = Array.prototype.slice.call(pLoc.querySelectorAll("[data-ptab]"));
    var setLocTab = function (name, focusRow) {
      locTab = name;
      locTabs.forEach(function (t) {
        var on = t.getAttribute("data-ptab") === name;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      renderLocList();
      if (focusRow) { var r = locList.querySelector(".prow"); if (r) r.focus({ preventScroll: true }); }
    };
    locTabs.forEach(function (t) {
      t.addEventListener("click", function () { setLocTab(t.getAttribute("data-ptab"), doc.activeElement === t); });
    });
    locList.addEventListener("click", function (e) {
      var row = e.target.closest ? e.target.closest(".prow") : null;
      if (!row) return;
      var key = row.getAttribute("data-key"), pl = null;
      PLACES.forEach(function (x) { if (x.key === key) pl = x; });
      if (!pl) return;
      locState.key = pl.key; locState.name = pl.name; locState.zones = pl.zones;
      renderLocList();
      closeP();
      applyFilters(false);
    });
    if (clrLoc) clrLoc.addEventListener("click", function () {
      locState.key = ""; locState.zones = []; locState.name = "Anywhere in Kalkan";
      renderLocList();
      applyFilters(false);
    });

    /* ---------------- Dates ---------------- */
    var dView = new Date(pToday.getFullYear(), pToday.getMonth(), 1);
    var dMin = new Date(pToday.getFullYear(), pToday.getMonth(), 1);
    var dMax = new Date(pToday.getFullYear(), pToday.getMonth() + 18, 1);
    var dPend = { start: null, end: null };
    var monthsEl = doc.getElementById("d-months");
    var dTitle = doc.getElementById("d-title");
    var dHint = doc.getElementById("d-hint");

    var monthHTML = function (y, m) {
      var offset = (new Date(y, m, 1).getDay() + 6) % 7;
      var total = new Date(y, m + 1, 0).getDate();
      var cells = "";
      for (var k = 0; k < offset; k++) cells += '<span class="cal-pad" aria-hidden="true"></span>';
      for (var d = 1; d <= total; d++) {
        var date = new Date(y, m, d), iso = isoDate(date);
        var past = date < pToday;
        var isToday = iso === isoDate(pToday);
        var isStart = !!(dPend.start && iso === isoDate(dPend.start));
        var isEnd = !!(dPend.end && iso === isoDate(dPend.end));
        var inRange = !!(dPend.start && dPend.end && date > dPend.start && date < dPend.end);
        var cls = "cal-day" + (isStart ? " is-start" : "") + (isEnd ? " is-end" : "") + (inRange ? " is-in" : "") +
          (isToday ? " is-today" : "") + (past ? " is-past" : "");
        var label = fmtLong.format(date) + (isStart ? ", check-in" : "") + (isEnd ? ", check-out" : "");
        cells += '<button type="button" class="' + cls + '" data-day="' + iso + '"' + (past ? " disabled" : "") +
          (isStart || isEnd ? ' aria-pressed="true"' : "") + ' aria-label="' + label + '">' + d + "</button>";
      }
      return '<div class="cal-mon"><div class="cal-mh">' + MONTHS[m] + " " + y + "</div>" +
        '<div class="cal-week" aria-hidden="true"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div>' +
        '<div class="cal-grid" role="group" aria-label="' + MONTHS[m] + " " + y + '">' + cells + "</div></div>";
    };

    var renderDates = function () {
      var y = dView.getFullYear(), m = dView.getMonth();
      var y2 = m === 11 ? y + 1 : y, m2 = (m + 1) % 12;
      monthsEl.innerHTML = monthHTML(y, m) + monthHTML(y2, m2);
      dTitle.textContent = MONTHS[m] + " " + y + " – " + MONTHS[m2] + " " + y2;
      var nights = dPend.start && dPend.end ? Math.round((dPend.end - dPend.start) / 86400000) : 0;
      dHint.textContent = nights
        ? nights + (nights === 1 ? " night" : " nights") + " · " + fmtRange(dPend.start, dPend.end)
        : dPend.start ? "Now choose your check-out date." : "Choose your check-in date, then check-out.";
      var pv = pDates.querySelector('[data-nav="prev"]'), nx = pDates.querySelector('[data-nav="next"]');
      if (pv) pv.disabled = dView <= dMin;
      if (nx) nx.disabled = dView >= dMax;
    };

    var commitDates = function () {
      if (dPend.start && !dPend.end) dPend.end = addDays(dPend.start, 1);
      dateSel.start = dPend.start; dateSel.end = dPend.end;
      renderDateTrigger();
      applyFilters(false);
    };

    renderDateTrigger = function () {
      if (!txtDates || !btnDates) return;
      txtDates.textContent = fmtRange(dateSel.start, dateSel.end);
      btnDates.classList.toggle("is-set", !!dateSel.start);
      if (clrDates) clrDates.hidden = !dateSel.start;
    };

    var setDTab = function (name) {
      Array.prototype.forEach.call(pDates.querySelectorAll("[data-dtab]"), function (t) {
        var on = t.getAttribute("data-dtab") === name;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      Array.prototype.forEach.call(pDates.querySelectorAll("[data-dpane]"), function (pane) {
        pane.hidden = pane.getAttribute("data-dpane") !== name;
      });
      var act = pDates.querySelector('[data-dtab="' + name + '"]');
      if (act && openP === panels[1]) { var f = pDates.querySelector("[data-dpane]:not([hidden]) button:not([disabled])"); if (f) f.focus({ preventScroll: true }); }
    };

    pDates.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("button") : null;
      if (!t) return;
      if (t.hasAttribute("data-dtab")) { setDTab(t.getAttribute("data-dtab")); return; }
      var nav = t.getAttribute("data-nav");
      if (nav) {
        dView = new Date(dView.getFullYear(), dView.getMonth() + (nav === "prev" ? -1 : 1), 1);
        renderDates();
        var again = pDates.querySelector('[data-nav="' + nav + '"]:not([disabled])');
        if (again) again.focus({ preventScroll: true });
        return;
      }
      if (t.hasAttribute("data-day")) {
        var d = parseISO(t.getAttribute("data-day"));
        if (!d) return;
        if (dPend.start && !dPend.end && d > dPend.start) dPend.end = d;
        else { dPend.start = d; dPend.end = null; }
        renderDates();
        var cell = monthsEl.querySelector('[data-day="' + isoDate(d) + '"]');
        if (cell) cell.focus({ preventScroll: true });
        if (dPend.start && dPend.end) commitDates();
        return;
      }
      var qk = t.getAttribute("data-qk");
      if (qk) {
        dPend.start = pToday; dPend.end = addDays(pToday, Number(qk));
        renderDates();
        commitDates();
        closeP();
        return;
      }
      var act = t.getAttribute("data-dact");
      if (act === "clear") {
        dPend.start = null; dPend.end = null;
        renderDates(); commitDates(); closeP();
      } else if (act === "done") {
        commitDates(); closeP();
        return;
      }
      var flex = t.getAttribute("data-flex");
      if (flex) {
        var on = t.getAttribute("aria-pressed") === "true";
        Array.prototype.forEach.call(pDates.querySelectorAll("[data-flex]"), function (b) { b.setAttribute("aria-pressed", "false"); });
        t.setAttribute("aria-pressed", String(!on));
      }
    });

    if (clrDates) clrDates.addEventListener("click", function () {
      dPend.start = null; dPend.end = null;
      dateSel.start = null; dateSel.end = null;
      renderDates(); renderDateTrigger();
      applyFilters(false);
    });

    /* ---------------- Guests ---------------- */
    var GS_MIN = { adults: 1, children: 0, babies: 0 };
    var GS_MAX = { adults: 16, children: 10, babies: 5 };
    var renderGuests = function () {
      Object.keys(GS_MAX).forEach(function (k) {
        var n = pGuests.querySelector('[data-gsn="' + k + '"]');
        if (n) n.textContent = String(guestState[k]);
        Array.prototype.forEach.call(pGuests.querySelectorAll('[data-gs="' + k + '"]'), function (b) {
          var dir = Number(b.getAttribute("data-dir"));
          b.disabled = dir < 0 ? guestState[k] <= GS_MIN[k] : guestState[k] >= GS_MAX[k];
        });
      });
    };
    var guestLabel = function () {
      var t = guestTotal();
      var s = t + (t === 1 ? " guest" : " guests");
      if (guestState.babies) s += ", " + guestState.babies + (guestState.babies === 1 ? " infant" : " infants");
      return s;
    };
    var guestDirty = function () {
      return guestState.set || guestTotal() !== 2 || guestState.babies !== 0;
    };
    var bumpGuest = function (k, dir) {
      if (!GS_MAX[k]) return;
      var v = guestState[k] + dir;
      if (v < GS_MIN[k] || v > GS_MAX[k]) return;
      guestState[k] = v;
      if (k !== "babies") guestState.set = true;
      renderGuests();
      applyFilters(false);
    };
    pGuests.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("button") : null;
      if (!t) return;
      if (t.classList.contains("gs-btn")) { bumpGuest(t.getAttribute("data-gs"), Number(t.getAttribute("data-dir"))); return; }
      var act = t.getAttribute("data-gact");
      if (act === "clear") {
        guestState.adults = 2; guestState.children = 0; guestState.babies = 0; guestState.set = false;
        renderGuests(); applyFilters(false);
      } else if (act === "done") {
        closeP();
      }
    });
    if (clrGuests) clrGuests.addEventListener("click", function () {
      guestState.adults = 2; guestState.children = 0; guestState.babies = 0; guestState.set = false;
      renderGuests();
      applyFilters(false);
    });

    /* ---------------- Filters (real data only) ---------------- */
    var syncSeg = function () {
      Array.prototype.forEach.call(pFilter.querySelectorAll(".seg"), function (g) {
        var val = g.getAttribute("data-seg") === "beds" ? filtState.beds : filtState.sleeps;
        Array.prototype.forEach.call(g.querySelectorAll("button"), function (b) {
          b.setAttribute("aria-pressed", String(Number(b.getAttribute("data-v")) === val));
        });
      });
      if (btnFilter) btnFilter.classList.toggle("is-on", !!(filtState.beds || filtState.sleeps || (searchState.chips || []).length));
    };
    pFilter.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("button") : null;
      if (!t) return;
      var seg = t.closest ? t.closest(".seg") : null;
      if (seg) {
        var v = Number(t.getAttribute("data-v")) || 0;
        if (seg.getAttribute("data-seg") === "beds") filtState.beds = v; else filtState.sleeps = v;
        syncSeg(); applyFilters(false);
        return;
      }
      var act = t.getAttribute("data-fact");
      if (act === "clear") {
        filtState.beds = 0; filtState.sleeps = 0;
        searchState.chips = [];
        chipBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        syncSeg(); applyFilters(false);
      } else if (act === "done") {
        closeP();
      }
    });

    /* ---------------- one place that redraws every trigger ---------------- */
    syncPanelUI = function () {
      if (txtLoc) txtLoc.textContent = locState.key ? locState.name : "Anywhere in Kalkan";
      if (clrLoc) clrLoc.hidden = !locState.key;
      renderDateTrigger();
      if (txtGuests) txtGuests.textContent = guestLabel();
      if (clrGuests) clrGuests.hidden = !guestDirty();
      renderGuests();
      syncSeg();
    };

    panels[0].onOpen = function () { renderLocList(); };
    panels[1].onOpen = function () {
      dPend.start = dateSel.start; dPend.end = dateSel.end;
      var base = dateSel.start || pToday;
      dView = new Date(base.getFullYear(), base.getMonth(), 1);
      if (dView < dMin) dView = new Date(dMin.getTime());
      if (dView > dMax) dView = new Date(dMax.getTime());
      renderDates();
    };
    panels[2].onOpen = renderGuests;
    panels[3].onOpen = syncSeg;

    renderLocList();
    syncPanelUI();
  }

  /* Card photo gallery: arrows move the picture inside the card */
  doc.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-shot]");
    if (!b) return;
    var box = b.closest(".vcard-media");
    if (!box) return;
    var pics = box.querySelectorAll(".vshots img");
    if (!pics.length) return;
    var now = 0;
    pics.forEach(function (p, i) { if (p.classList.contains("on")) now = i; });
    var next = (now + Number(b.getAttribute("data-shot")) + pics.length) % pics.length;
    pics.forEach(function (p, k) { p.classList.toggle("on", k === next); });
    var count = box.querySelector("[data-shot-count]");
    if (count) count.textContent = (next + 1) + "/" + pics.length;
  });
  var favGrid = doc.getElementById("fav-grid");
  if (favGrid) syncFavUI();

  /* ============================================================
     Hero video: only when the visitor allows motion and is not
     saving data / on a slow connection. Otherwise the still stays.
     ============================================================ */
  var heroVideo = doc.getElementById("hero-video");
  var heroCard = doc.getElementById("hero-card");
  if (heroVideo && heroCard) {
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var slow = !!(conn && (conn.saveData || /^(slow-2g|2g|3g)$/.test(conn.effectiveType || "")));
    var canPlay = typeof heroVideo.canPlayType === "function" && heroVideo.canPlayType("video/mp4");
    if (!reduce && !slow && canPlay) {
      var source = doc.createElement("source");
      source.src = "assets/video/hero-pool.mp4"; source.type = "video/mp4";
      heroVideo.appendChild(source);
      heroVideo.addEventListener("playing", function () { heroCard.classList.add("has-video"); });
      heroVideo.load();
      var tryPlay = function () {
        var p = heroVideo.play();
        if (p && p.catch) p.catch(function () { /* autoplay refused: still image stays */ });
      };
      tryPlay();
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) tryPlay();
            else if (!heroVideo.paused) heroVideo.pause();
          });
        }, { threshold: 0.05 }).observe(heroVideo);
      }
      doc.addEventListener("visibilitychange", function () {
        if (doc.hidden) heroVideo.pause(); else tryPlay();
      });
    }
  }

  /* ============================================================
     Enquiry form (contact section): checks fields, never sends.
     ============================================================ */
  var form = doc.getElementById("enquiry");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var done = doc.getElementById("form-done");
      var bad = Array.prototype.filter.call(form.querySelectorAll("[required]"), function (el) { return !el.checkValidity() || !String(el.value || "").trim(); });
      form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
      done.hidden = false;
      if (bad.length) {
        bad.forEach(function (el) { el.setAttribute("aria-invalid", "true"); });
        done.textContent = "Please add your name, a valid email address and a short message.";
        bad[0].focus();
        return;
      }
      done.textContent = "Nothing was sent: this form is not connected yet. Please message us on WhatsApp, call or email instead.";
    });
  }

  /* ============================================================
     Social links: assets/data/links.json is the single place for the
     social/platform addresses. Every [data-social] anchor is filled
     from it. If the file is missing or broken, the safe "#" defaults
     stay in place and links without a real address remain "#".
     ============================================================ */
  var socialAnchors = doc.querySelectorAll("[data-social]");
  if (socialAnchors.length && window.fetch) {
    var usePlaceholder = function (a) {
      a.setAttribute("href", "#");
      a.removeAttribute("target");
      a.removeAttribute("rel");
      a.setAttribute("data-link-state", "placeholder");
    };
    fetch("assets/data/links.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("links.json " + r.status); return r.json(); })
      .then(function (data) {
        var list = (data && Array.isArray(data.links)) ? data.links : [];
        var byId = {};
        list.forEach(function (item) {
          if (item && item.id) byId[String(item.id)] = item;
        });
        socialAnchors.forEach(function (a) {
          var item = byId[a.getAttribute("data-social")];
          if (!item) return;
          var href = String(item.href == null ? "" : item.href).trim();
          if (!/^(https?:\/\/|mailto:|tel:)/i.test(href)) { usePlaceholder(a); return; }
          var name = String(item.name || "").trim();
          a.setAttribute("href", href);
          a.setAttribute("data-link-state", "set");
          if (name) a.setAttribute("aria-label", "Harbour and Hills on " + name);
          if (/^https?:/i.test(href)) {
            a.setAttribute("target", "_blank");
            a.setAttribute("rel", "noopener");
          } else {
            a.removeAttribute("target");
            a.removeAttribute("rel");
          }
        });
      })
      .catch(function (err) { if (window.console) console.warn("Social links not updated:", err.message); });
  }
  /* Home gallery: tap a photo to open it full screen, arrows / swipe / keys to move */
  var lb = doc.getElementById("lb"), tiles = doc.querySelectorAll("[data-lb]");
  if (lb && tiles.length && typeof lb.showModal === "function") {
    var lbImg = doc.getElementById("lb-img"), lbCap = doc.getElementById("lb-cap"), lbCount = doc.getElementById("lb-count");
    var cur = 0, opener = null, sx = null;
    var show = function (i) {
      cur = (i + tiles.length) % tiles.length;
      var src = tiles[cur].querySelector("img");
      lbImg.src = src.getAttribute("src"); lbImg.alt = src.alt; lbCap.textContent = src.alt;
      lbCount.textContent = (cur + 1) + " / " + tiles.length;
    };
    tiles.forEach(function (t, i) { t.addEventListener("click", function () { opener = t; show(i); lb.showModal(); doc.body.classList.add("locked"); }); });
    doc.getElementById("lb-prev").addEventListener("click", function () { show(cur - 1); });
    doc.getElementById("lb-next").addEventListener("click", function () { show(cur + 1); });
    doc.getElementById("lb-close").addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-fig")) lb.close(); });
    lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1); });
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(dx < 0 ? cur + 1 : cur - 1); sx = null; });
    lb.addEventListener("close", function () { doc.body.classList.remove("locked"); if (opener) opener.focus(); });
  }
  /* v10: review strip — arrow buttons + keyboard, native swipe/scroll-snap */
  var rt = doc.getElementById("rev-track");
  if (rt) {
    var rbtns = doc.querySelectorAll(".rev-btn");
    var step = function () { var c = rt.querySelector(".review"); return c ? c.getBoundingClientRect().width + 16 : rt.clientWidth * .8; };
    var go = function (dir) { rt.scrollBy({ left: dir * step(), behavior: reduce ? "auto" : "smooth" }); };
    var sync = function () {
      var max = rt.scrollWidth - rt.clientWidth - 2;
      rbtns.forEach(function (b) { b.disabled = (+b.dataset.dir < 0) ? rt.scrollLeft <= 2 : rt.scrollLeft >= max; });
      var nav = doc.querySelector(".rev-nav"); if (nav) nav.hidden = max <= 0;
    };
    rbtns.forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.dir); }); });
    rt.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(e.key === "ArrowRight" ? 1 : -1); }
    });
    rt.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }
  /* v14: Home lands at the top; bottom bar = tapped tab, then the last section passed */
  var bar = doc.querySelector(".bottom-bar");
  var isHome = !!(bar && bar.querySelector("[data-home]"));
  if (isHome) {
    var bb = [].slice.call(bar.querySelectorAll("a"));
    var navA = nav ? [].slice.call(nav.querySelectorAll("a")) : [];
    var navFor = function (id) { return navA.filter(function (x) { var h = x.getAttribute("href"); return id === "top" ? h === "index.html" : h === "#" + id; })[0]; };
    var SECS = ["villas", "care", "about", "contact"];
    var barFor = { top: bb[0], villas: bb[1], care: bb[1], about: bb[1], contact: bb[3] };
    /* one active place for both the top menu and the bottom bar */
    var setActive = function (id) {
      var t = barFor[id] || bb[0];
      bb.forEach(function (x) { if (x === t) x.setAttribute("aria-current", x === bb[0] ? "page" : "true"); else if (bb.indexOf(x) !== 2) x.removeAttribute("aria-current"); });
      var n = navFor(id);
      navA.forEach(function (x) { if (x === n) x.setAttribute("aria-current", id === "top" ? "page" : "true"); else if (x.getAttribute("href") !== "favourites.html") x.removeAttribute("aria-current"); });
    };
    var tabFor = { top: "top", villas: "villas", care: "care", about: "about", contact: "contact" };
    var lock = null, lockTimer = 0, idleTimer = 0;
    var release = function () { lock = null; clearTimeout(lockTimer); spySync(); };
    var spySync = function () {
      if (lock) return;
      var de = doc.documentElement, line = Math.min(window.innerHeight * .35, 260), on = "top";
      SECS.forEach(function (id) { var el = doc.getElementById(id); if (el && el.getBoundingClientRect().top <= line) on = id; });
      if (window.scrollY + window.innerHeight >= de.scrollHeight - 4 && window.scrollY > 0) on = "contact";
      setActive(on);
    };
    var hold = function (id) {
      lock = id; setActive(id); clearTimeout(lockTimer);
      lockTimer = setTimeout(function () { if (lock === id) release(); }, 2500);
    };
    var toTop = function () {
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      /* late image/video layout can leave the page a few px down: pin it at 0 once the move ends */
      [reduce ? 120 : 900, reduce ? 500 : 1600].forEach(function (ms) { setTimeout(function () { if (lock === "top" || !lock) { var y = window.scrollY; if (y > 0 && y < 40) window.scrollTo(0, 0); } }, ms); });
    };
    doc.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var h = a.getAttribute("href");
      if (h === "index.html" || h === "#top" || h === "./" || h === "#") { e.preventDefault(); hold("top"); toTop(); return; }
      if (h.charAt(0) === "#" && tabFor[h.slice(1)]) hold(h.slice(1));
    });
    /* the lock ends when the scroll settles or when the visitor scrolls by hand */
    var settle = function () { if (lock) { clearTimeout(idleTimer); idleTimer = setTimeout(release, 160); } };
    ["wheel", "touchstart", "keydown"].forEach(function (t) { window.addEventListener(t, function (e) { if (lock && !(t === "keydown" && (e.key === "Enter" || e.key === " "))) release(); }, { passive: true }); });
    var spyTick = false;
    window.addEventListener("scroll", function () { settle(); if (!spyTick) { spyTick = true; requestAnimationFrame(function () { spyTick = false; spySync(); }); } }, { passive: true });
    window.addEventListener("pageshow", function () { var id = location.hash.slice(1); if (tabFor[id]) hold(id); else spySync(); });
    var startId = location.hash.slice(1);
    if (tabFor[startId]) hold(startId); else spySync();
  }
})();
