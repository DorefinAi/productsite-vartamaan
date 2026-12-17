/* Vartamaan AI · front page components (index.html only).
   Runs after edition.js has set up smooth scrolling (window.vartmaanScroll).
   1. navbar fallback + inert while hidden
   2. desk app window: four states, autoplay while in view
   3. walkthrough: seven steps, scroll-pinned or click-driven
   4. feed switches */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function safe(name, fn) {
    try { return fn(); } catch (e) { if (window.console) console.warn("[front] " + name + " did not start:", e); }
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function scrollTo(y) {
    if (window.vartmaanScroll && window.vartmaanScroll.to) window.vartmaanScroll.to(y);
    else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  }
  function navH() {
    if (window.vartmaanScroll && window.vartmaanScroll.navH) return window.vartmaanScroll.navH();
    var n = $(".sectionnav"); return n ? n.getBoundingClientRect().height : 0;
  }

  /* ---------- 1. navbar ---------- */
  function navbar() {
    var nav = $("#sitenav");
    function sync() {
      if (!nav) return;
      if (root.classList.contains("front-ready")) nav.removeAttribute("inert");
      else nav.setAttribute("inert", "");
    }
    sync();
    if (nav && "MutationObserver" in window) {
      new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["class"] });
    }
    // No 3D intro: the paper is already the hero, so the nav drops in right away.
    if (!root.classList.contains("has-intro")) {
      setTimeout(function () { root.classList.add("front-ready"); sync(); }, 120);
    }
  }

  /* ---------- 2. desk app window ---------- */
  var DESK = {
    received: ["Received / intake", "The story arrives with its source, slug, and first review state."],
    matched: ["Matched / footage", "The slug is read, the district is tagged, and the footage is Found on the FTP."],
    reviewed: ["Reviewed / editor", "The desk edits the story, then rejects it or approves it. A person makes each call."],
    fed: ["Fed / Octopus", "Approved stories move into the feed for Octopus with their state intact."]
  };
  function desk() {
    var app = $(".app[data-desk]");
    var tabs = $$("[data-desk-tab]");
    var section = $("section.desk") || (app && app.closest("section"));
    var credit = $("[data-desk-credit]"), copy = $("[data-desk-copy]");
    if (!app || !tabs.length) return;
    var order = tabs.map(function (t) { return t.getAttribute("data-desk-tab"); });
    var DWELL = 5000;

    function show(state) {
      if (!DESK[state]) return;
      app.setAttribute("data-state", state);
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-desk-tab") === state;
        t.classList.remove("is-active");
        t.setAttribute("aria-pressed", String(on));
      });
      var active = tabs[order.indexOf(state)];
      void active.offsetWidth; // restart the red timer line
      active.classList.add("is-active");
      if (credit) credit.textContent = DESK[state][0];
      if (copy) copy.textContent = DESK[state][1];
    }

    // autoplay: cycles while in view, pauses on hover/focus, stops for good on a click
    var auto = !reduce && !!section, inView = false, hover = false, focus = false;
    var timer = 0, startedAt = 0, remaining = DWELL;
    function current() { return order.indexOf(app.getAttribute("data-state")); }
    function clear() { if (timer) { clearTimeout(timer); timer = 0; } }
    function arm(ms) {
      clear();
      startedAt = Date.now(); remaining = ms;
      timer = setTimeout(function () {
        timer = 0;
        show(order[(current() + 1) % order.length]);
        arm(DWELL);
      }, ms);
    }
    function update() {
      if (!auto) return;
      var run = inView && !hover && !focus;
      section.classList.toggle("is-paused", !run);
      if (run && !timer) arm(remaining);
      else if (!run && timer) { remaining = Math.max(200, remaining - (Date.now() - startedAt)); clear(); }
    }
    function stopAuto() {
      auto = false; clear();
      if (section) section.classList.remove("is-auto", "is-paused");
    }

    tabs.forEach(function (t) {
      t.addEventListener("click", function () { var live = $("[data-desk-live]"); if (live) live.setAttribute("aria-live", "polite"); stopAuto(); show(t.getAttribute("data-desk-tab")); });
    });

    if (auto) {
      section.classList.add("is-auto");
      section.style.setProperty("--desk-dwell", DWELL / 1000 + "s");
      section.addEventListener("pointerenter", function () { hover = true; update(); });
      section.addEventListener("pointerleave", function () { hover = false; update(); });
      section.addEventListener("focusin", function () { focus = true; update(); });
      section.addEventListener("focusout", function (e) {
        if (!section.contains(e.relatedTarget)) { focus = false; update(); }
      });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          inView = entries[0].isIntersecting;
          if (inView && !timer && remaining === DWELL) show(app.getAttribute("data-state")); // fresh timer line
          update();
        }, { threshold: 0.35 }).observe(section);
      } else { inView = true; update(); }
    }
  }

  /* ---------- 3. walkthrough ---------- */
  function walk() {
    var section = $("section[data-walk]");
    if (!section) return;
    var scenes = $$("[data-scene]", section);
    var items = $$(".walklog__item", section);
    var jumps = $$("[data-jump]", section);
    var count = $("[data-walk-count]", section);
    var fill = $(".rail__fill", section);
    var N = scenes.length || 7;
    var step = -1, scrub = false, trigger = null;

    function setFill(p) { if (fill) fill.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)).toFixed(4) + ")"; }
    function setStep(i) {
      i = Math.max(0, Math.min(N - 1, i));
      if (i === step) return;
      step = i;
      scenes.forEach(function (s) { s.classList.toggle("is-active", +s.getAttribute("data-scene") === i); });
      items.forEach(function (li) { li.classList.toggle("is-active", +li.getAttribute("data-step") === i); });
      jumps.forEach(function (b) {
        var k = +b.getAttribute("data-jump");
        b.classList.toggle("is-active", k === i);
        b.classList.toggle("is-done", k < i);
        if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      if (count) count.textContent = pad(i + 1) + " / " + pad(N);
      if (!scrub) setFill((i + 1) / N);
    }

    var gsap = window.gsap, ST = window.ScrollTrigger;
    var tall = window.matchMedia("(min-height: 501px)").matches;
    if (gsap && ST && !reduce && tall) {
      scrub = true;
      section.classList.add("is-scrub");
      var onProgress = function (self) {
        setStep(Math.min(N - 1, Math.floor(self.progress * N)));
        setFill(self.progress);
      };
      trigger = ST.create({
        trigger: section,
        start: function () { return "top top+=" + navH(); },
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onUpdate: onProgress,
        onRefresh: onProgress
      });
    }

    function go(i) {
      if (scrub && trigger) scrollTo(trigger.start + (trigger.end - trigger.start) * ((i + 0.5) / N));
      else setStep(i);
    }
    jumps.forEach(function (b) {
      b.addEventListener("click", function () { go(+b.getAttribute("data-jump")); });
    });
    items.forEach(function (li) {
      var i = +li.getAttribute("data-step");
      li.addEventListener("click", function () { go(i); });
      if (!scrub) {
        li.setAttribute("tabindex", "0");
        li.setAttribute("role", "button");
        li.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(i); }
        });
      }
    });

    setStep(0);
    if (scrub) {
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ST.refresh(); });
      window.addEventListener("load", function () { ST.refresh(); });
    }
  }

  /* ---------- 4. feed switches ---------- */
  function feed() {
    var switches = $$(".feed .switch[role=switch]");
    var countEl = $("[data-feed-count]");
    if (!switches.length) return;
    function recount() {
      if (countEl) countEl.textContent = String(switches.filter(function (s) { return s.getAttribute("aria-checked") === "true"; }).length);
    }
    switches.forEach(function (s) {
      s.addEventListener("click", function () {
        var on = s.getAttribute("aria-checked") !== "true";
        s.setAttribute("aria-checked", String(on));
        var row = s.closest(".feed__row");
        if (row) row.classList.toggle("is-off", !on);
        recount();
      });
    });
    recount();
  }

  function boot() {
    safe("navbar", navbar);
    safe("desk", desk);
    safe("walkthrough", walk);
    safe("feed", feed);
    var ST = window.ScrollTrigger;
    if (ST) {
      if (doc.readyState === "complete") ST.refresh();
      else window.addEventListener("load", function () { ST.refresh(); });
    }
  }
  // Deferred scripts run while readyState is "interactive"; wait for DOMContentLoaded
  // so edition.js's boot (Lenis, window.vartmaanScroll) has run first.
  if (doc.readyState === "complete") boot();
  else doc.addEventListener("DOMContentLoaded", boot);
})();
