/* All villas page: Leaflet map, view toggle, filters panel,
   marker <-> card link-up. Runs after site.js (both deferred). */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var doc = document;
  var page = doc.querySelector(".villas-page");
  var mapEl = doc.getElementById("map");
  var split = doc.getElementById("villas-split");
  if (!page || !mapEl) return;

  /* --- View: list only / list + map (mobile switches between the two) --- */
  var viewBtns = [].slice.call(doc.querySelectorAll("[data-view]"));
  var narrow = window.matchMedia("(max-width: 900px)");
  var currentView = "map";
  function setView(v) {
    currentView = v;
    page.classList.toggle("show-map", v === "map");
    if (split) split.classList.toggle("list-only", v === "list");
    viewBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === v)); });
    if (map) window.setTimeout(function () { map.invalidateSize(); }, 60);
  }
  viewBtns.forEach(function (b) { b.addEventListener("click", function () { setView(b.getAttribute("data-view")); }); });
  setView(narrow.matches ? "list" : "map");
  if (narrow.addEventListener) narrow.addEventListener("change", function (e) { setView(e.matches ? "list" : "map"); });

  /* --- Filters panel --- */
  var fBtn = doc.getElementById("filters-btn"), fPanel = doc.getElementById("filters-panel");
  if (fBtn && fPanel) {
    fBtn.addEventListener("click", function () {
      var open = fBtn.getAttribute("aria-expanded") === "true";
      fBtn.setAttribute("aria-expanded", String(!open));
      fPanel.hidden = open;
    });
  }

  /* --- Map --- */
  var fallback = doc.getElementById("map-fallback");
  var showFail = function () { if (fallback) fallback.hidden = false; };
  var hideFail = function () { if (fallback) fallback.hidden = true; };
  if (!window.L) { showFail(); return; }

  var map = window.L.map(mapEl, { scrollWheelZoom: true, attributionControl: true, zoomControl: true })
    .setView([36.1995, 29.637], 13);
  var loaded = false;
  var tiles = window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  });
  tiles.on("tileload", function () { loaded = true; hideFail(); });
  tiles.on("tileerror", function () { if (!loaded) showFail(); });
  tiles.addTo(map);
  window.addEventListener("resize", function () { map.invalidateSize(); });

  var markers = {};
  function pinEl(id) {
    var m = markers[id];
    if (!m) return null;
    var root = m.getElement();
    return root ? root.querySelector(".hh-pin") : null;
  }
  function setPin(id, on) {
    var el = pinEl(id);
    if (el) el.classList.toggle("is-on", on);
    var card = doc.querySelector('#villa-grid .vcard[data-id="' + id + '"]');
    if (card && !on) card.classList.remove("is-picked");
  }
  function pick(id) {
    Object.keys(markers).forEach(function (k) {
      var el = pinEl(k); if (el) el.classList.remove("is-on");
    });
    doc.querySelectorAll("#villa-grid .vcard.is-picked").forEach(function (c) { c.classList.remove("is-picked"); });
    var card = doc.querySelector('#villa-grid .vcard[data-id="' + id + '"]');
    var el = pinEl(id);
    if (el) el.classList.add("is-on");
    if (card) {
      card.classList.add("is-picked");
      if (card.scrollIntoView) card.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    }
  }

  /* card hover -> marker, marker hover -> card, card click -> marker */
  doc.addEventListener("mouseover", function (e) {
    var c = e.target.closest && e.target.closest("#villa-grid .vcard");
    if (c && markers[c.getAttribute("data-id")]) { var el = pinEl(c.getAttribute("data-id")); if (el) el.classList.add("is-on"); }
  });
  doc.addEventListener("mouseout", function (e) {
    var c = e.target.closest && e.target.closest("#villa-grid .vcard");
    if (c && markers[c.getAttribute("data-id")] && !c.classList.contains("is-picked")) setPin(c.getAttribute("data-id"), false);
  });
  doc.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-shot], a, button")) return;
    var c = e.target.closest && e.target.closest("#villa-grid .vcard");
    if (c && markers[c.getAttribute("data-id")]) pick(c.getAttribute("data-id"));
  });

  fetch("assets/data/villa-locations.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("villa-locations.json " + r.status); return r.json(); })
    .then(function (data) {
      var pts = [];
      Object.keys(data.villas || {}).forEach(function (id) {
        var p = data.villas[id];
        if (!p || typeof p.lat !== "number" || typeof p.lng !== "number") return;
        var card = doc.querySelector('#villa-grid .vcard[data-id="' + id + '"]');
        var h = card ? card.querySelector("h3") : null;
        var name = h ? h.textContent : id;
        var label = name;
        if (data.labelMode === "price" && card) {
          var b = card.querySelector(".from b");
          label = b ? b.textContent : name;
        }
        var icon = window.L.divIcon({
          className: "hh-div",
          html: '<span class="hh-pin">' + label + "</span>",
          iconSize: [140, 30], iconAnchor: [70, 15]
        });
        var m = window.L.marker([p.lat, p.lng], { icon: icon, title: name, alt: name + ", approximate area", keyboard: true }).addTo(map);
        markers[id] = m;
        pts.push([p.lat, p.lng]);
        m.on("click", function () { pick(id); });
        m.on("mouseover", function () { var el = pinEl(id); if (el) el.classList.add("is-on"); });
        m.on("mouseout", function () {
          var card2 = doc.querySelector('#villa-grid .vcard[data-id="' + id + '"]');
          if (!card2 || !card2.classList.contains("is-picked")) setPin(id, false);
        });
      });
      if (pts.length) {
        map.fitBounds(window.L.latLngBounds(pts), { padding: [46, 46], maxZoom: 14 });
      }
      window.setTimeout(function () { map.invalidateSize(); }, 120);
    })
    .catch(function () { /* markers missing: the map itself stays usable */ });
})();
