/* Renders the page from content.js. You normally don't need to edit this file. */
(function () {
  "use strict";

  var C = window.CONTENT;
  if (!C) { return; }

  var PREVIEW = /[?&]preview(=|&|$)/.test(location.search);
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var HOVER = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";
  var H = C.hero || {};

  /* ---------- helpers ---------- */
  function isPh(v) { return typeof v === "string" && v.trim().indexOf("[[") === 0; }
  function show(v) { return typeof v === "string" && v.trim() !== "" && (PREVIEW || !isPh(v)); }
  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  function el(tag, opts, kids) {
    var node = document.createElement(tag);
    opts = opts || {};
    if (opts.cls) { node.className = opts.cls; }
    if (opts.text != null) { node.textContent = opts.text; }
    if (opts.attrs) { Object.keys(opts.attrs).forEach(function (k) { node.setAttribute(k, opts.attrs[k]); }); }
    (kids || []).forEach(function (k) { if (k) { node.appendChild(k); } });
    return node;
  }
  function span(value, cls) {
    var s = el("span", { text: value, cls: cls || "" });
    if (isPh(value)) { s.classList.add("ph"); }
    return s;
  }
  function tagList(items) {
    var list = (items || []).filter(show);
    if (!list.length) { return null; }
    return el("div", { cls: "tags" }, list.map(function (t) {
      var n = el("span", { cls: "tag", text: t });
      if (isPh(t)) { n.classList.add("ph"); }
      return n;
    }));
  }
  /* keepReferrer: let the destination see which site the click came from (the origin only, never the page or anything else).
     Used for project repo links, so GitHub's Insights > Traffic > Referring sites lists this portfolio. Every other external link hides it. */
  function link(href, label, cls, external, keepReferrer) {
    if (isPh(href)) { return el("span", { cls: "ph", text: label + " " + href }); }
    var attrs = { href: href };
    if (external) {
      attrs.target = "_blank";
      if (keepReferrer) { attrs.rel = "noopener"; attrs.referrerpolicy = "origin"; }
      else { attrs.rel = "noopener noreferrer"; }
    }
    return el("a", { cls: cls || "", text: label, attrs: attrs });
  }
  function fade(node, d) {
    node.classList.add("fade");
    if (d) { node.style.setProperty("--d", d + "s"); }
    return node;
  }
  function lc(list) { return (list || []).filter(show).join("|").toLowerCase(); }

  document.title = C.name + " | " + C.role.replace(/ · /g, " | ");

  if (PREVIEW) {
    document.body.classList.add("preview");
    var banner = $("preview-banner");
    banner.hidden = false;
    document.documentElement.style.setProperty("--banner-h", banner.offsetHeight + "px");
  }

  /* ---------- nav ---------- */
  $("navResume").setAttribute("href", C.resumeFile);
  var navLinks = $("navLinks"), navToggle = $("navToggle");
  navToggle.addEventListener("click", function () {
    var open = !navLinks.classList.contains("open");
    navLinks.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.textContent = open ? "Close" : "Menu";
  });
  function closeNav() { navLinks.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); navToggle.textContent = "Menu"; }
  navLinks.addEventListener("click", function (e) { if (e.target.closest("a")) { closeNav(); } });
  // A tap or click anywhere outside the header (the whole open menu panel) closes the menu too.
  document.addEventListener("pointerdown", function (e) {
    if (navLinks.classList.contains("open") && !e.target.closest("#nav")) { closeNav(); }
  });
  // Escape closes the open menu and puts focus back on its button.
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navLinks.classList.contains("open")) { closeNav(); navToggle.focus(); }
  });

  /* ---------- hero ---------- */
  $("heroEyebrow").textContent = H.eyebrow || C.role;

  var headline = H.headline || C.name;
  var accentAt = H.accent ? headline.indexOf(H.accent) : -1;
  var title = $("heroTitle");
  title.setAttribute("aria-label", headline);
  var offset = 0, chars = [];
  headline.split(" ").forEach(function (word, i, arr) {
    var inner = el("span", { attrs: { style: "--i:" + i } });
    word.split("").forEach(function (ch) { var c = el("span", { cls: "ch", text: ch }); inner.appendChild(c); chars.push(c); });
    if (accentAt > -1 && offset >= accentAt) { inner.classList.add("accent"); }
    title.appendChild(el("span", { cls: "w", attrs: { "aria-hidden": "true" } }, [inner]));
    if (i < arr.length - 1) { title.appendChild(document.createTextNode(" ")); }
    offset += word.length + 1;
  });

  /* Headline letters get bolder as the cursor comes near (Inter Tight is a variable font) */
  if (HOVER && !REDUCED && chars.length) {
    var W_BASE = 600, W_MAX = 800, W_RADIUS = 170;
    var centres = [], wDirty = true, wx = -1e4, wy = -1e4, wRaf = 0;
    var measureW = function () {
      centres = chars.map(function (c) { var r = c.getBoundingClientRect(); return [r.left + r.width / 2 + window.scrollX, r.top + r.height / 2 + window.scrollY]; });
      wDirty = false;
    };
    var paintW = function () {
      wRaf = 0;
      if (wDirty) { measureW(); }
      chars.forEach(function (c, k) {
        var dx = centres[k][0] - wx, dy = centres[k][1] - wy;
        var t = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / W_RADIUS);
        t = t * t * (3 - 2 * t); // smoothstep: a soft falloff instead of a hard edge
        c.style.fontWeight = t > 0.01 ? String(Math.round(W_BASE + (W_MAX - W_BASE) * t)) : "";
      });
    };
    var queueW = function () { if (!wRaf) { wRaf = requestAnimationFrame(paintW); } };
    $("hero").addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") { return; } wx = e.pageX; wy = e.pageY; queueW(); }, { passive: true });
    $("hero").addEventListener("pointerleave", function () { wx = wy = -1e4; queueW(); });
    window.addEventListener("resize", function () { wDirty = true; });
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { wDirty = true; }); }
    // The words rise in on load (a transform), so measure again once that has finished.
    setTimeout(function () { wDirty = true; }, 1600);
  }

  /* Rotating words (scramble effect) */
  var phrases = (H.rotating || []).filter(function (p) { return typeof p === "string" && p.trim(); });
  var rotateLine = $("rotateLine");
  var liveEl = null, heroOnScreen = true;
  if (phrases.length) {
    // A paragraph may not carry aria-label, so the full list for screen readers is hidden text; the animated words are aria-hidden.
    rotateLine.appendChild(el("span", { cls: "sr-only", text: (H.rotatingPrefix || "") + " " + phrases.join(", ") }));
    rotateLine.appendChild(el("span", { cls: "rot-pre", text: (H.rotatingPrefix || "") + " ", attrs: { "aria-hidden": "true" } }));
    liveEl = el("b", { cls: "rot-live", text: phrases[0], attrs: { "aria-hidden": "true" } });
    var longest = phrases.reduce(function (m, p) { return Math.max(m, p.length); }, 0);
    liveEl.style.display = "inline-block";
    liveEl.style.minWidth = longest + "ch";
    // With reduced motion nothing rotates, so show every phrase at once instead of only the first.
    if (REDUCED && phrases.length > 1) {
      liveEl.textContent = phrases.slice(0, -1).join(", ") + " and " + phrases[phrases.length - 1];
      liveEl.style.display = "inline";
      liveEl.style.minWidth = "0";
    }
    rotateLine.appendChild(liveEl);
    if (!REDUCED) { rotateLine.appendChild(el("span", { cls: "caret", attrs: { "aria-hidden": "true" } })); }
  } else { rotateLine.hidden = true; }

  function scrambleTo(node, from, to, done) {
    var glyphs = "!<>-_\\/[]{}—=+*^?#";
    var len = Math.max(from.length, to.length), queue = [], frame = 0;
    for (var i = 0; i < len; i++) {
      var start = Math.floor(Math.random() * 14);
      queue.push({ from: from[i] || "", to: to[i] || "", start: start, end: start + 10 + Math.floor(Math.random() * 14), ch: "" });
    }
    (function tick() {
      var out = "", complete = 0;
      queue.forEach(function (q) {
        if (frame >= q.end) { complete++; out += q.to; }
        else if (frame >= q.start) { if (!q.ch || Math.random() < 0.28) { q.ch = glyphs[Math.floor(Math.random() * glyphs.length)]; } out += q.ch; }
        else { out += q.from; }
      });
      node.textContent = out;
      if (complete === queue.length) { done(); } else { frame++; requestAnimationFrame(tick); }
    })();
  }
  if (liveEl && phrases.length > 1 && !REDUCED) {
    var pIdx = 0;
    (function cycle() {
      if (document.hidden || !heroOnScreen) { setTimeout(cycle, 700); return; }
      var next = (pIdx + 1) % phrases.length;
      scrambleTo(liveEl, phrases[pIdx], phrases[next], function () { pIdx = next; setTimeout(cycle, 2400); });
    })();
  }

  if (show(C.status)) {
    var st = $("heroStatus");
    st.textContent = C.status;
    if (isPh(C.status)) { st.classList.add("ph"); }
    st.hidden = false;
  }

  /* Cursor-lit dot grid */
  var heroEl = $("hero");
  if (HOVER && !REDUCED) {
    heroEl.addEventListener("pointermove", function (e) {
      var r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty("--mx", (e.clientX - r.left) + "px");
      heroEl.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
    heroEl.addEventListener("pointerleave", function () { heroEl.style.setProperty("--mx", "-400px"); heroEl.style.setProperty("--my", "-400px"); });
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { heroOnScreen = en[0].isIntersecting; }).observe(heroEl);
  }

  /* ---------- stats (count up) ---------- */
  function parseStat(v) {
    var m = /^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(v);
    if (!m) { return null; }
    return { pre: m[1], num: parseFloat(m[2].replace(/,/g, "")), dec: (m[2].split(".")[1] || "").length, comma: m[2].indexOf(",") > -1, suf: m[3] };
  }
  function fmtStat(p, n) {
    var s = n.toFixed(p.dec);
    if (p.comma) { s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
    return p.pre + s + p.suf;
  }
  var counters = [];
  var statsEl = $("stats");
  (C.stats || []).forEach(function (s) {
    // The real number always stays in the page text (search engines, link previews, print, screen readers).
    // While counting, the animated number is drawn on top from data-live (see ".stat-live" in styles.css).
    var strong = el("strong", { text: s.value });
    var parsed = parseStat(s.value);
    if (parsed && !REDUCED) { strong.classList.add("stat-live"); strong.setAttribute("data-live", fmtStat(parsed, 0)); counters.push({ node: strong, p: parsed }); }
    statsEl.appendChild(el("li", {}, [strong, el("span", { text: s.label })]));
  });
  function setLive(c, text) { c.node.setAttribute("data-live", text); }
  function runCounter(c) {
    var t0 = null, dur = 1400;
    (function step(ts) {
      if (t0 === null) { t0 = ts; }
      var k = Math.min(1, (ts - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
      setLive(c, fmtStat(c.p, c.p.num * eased));
      if (k < 1) { requestAnimationFrame(step); } else { setLive(c, fmtStat(c.p, c.p.num)); }
    })(performance.now());
  }
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) { return; }
          cio.unobserve(en.target);
          runCounter(counters.filter(function (c) { return c.node === en.target; })[0]);
        });
      }, { threshold: 0.6 });
      counters.forEach(function (c) { cio.observe(c.node); });
    } else { counters.forEach(function (c) { c.node.classList.remove("stat-live"); }); }
  }

  /* ---------- about: how I work ---------- */
  // Four step cards on one rail with a line that lights each step in turn (see the two modes below).
  // Lucide icon shapes (ISC licence).
  var HOW_ICONS = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'
  };
  var howList = $("howList"), howFill = $("howFill"), howDot = $("howDot"), howTrack = $("howTrack");
  if (show(C.howIWorkNote)) { $("howNote").textContent = C.howIWorkNote; } else { $("howNote").hidden = true; }
  var howSteps = [];
  (C.howIWork || []).filter(function (h) { return h && show(h.title) && show(h.text); }).forEach(function (h, i) {
    var ico = document.createElementNS(SVGNS, "svg");
    ico.setAttribute("viewBox", "0 0 24 24");
    ico.setAttribute("aria-hidden", "true");
    ico.innerHTML = HOW_ICONS[h.icon] || HOW_ICONS.layers;
    var li = el("li", { cls: "how-step" }, [
      el("span", { cls: "how-node", attrs: { "aria-hidden": "true" } }),
      el("div", { cls: "how-card" }, [
        el("div", { cls: "how-top" }, [el("span", { cls: "how-ico" }, [ico]), el("span", { cls: "how-num", text: pad2(i + 1), attrs: { "aria-hidden": "true" } })]),
        el("p", { cls: "how-kicker", text: "Step " + pad2(i + 1) }),
        el("h4", { text: h.title }),
        el("p", { text: h.text }),
      ]),
    ]);
    howList.appendChild(li);
    howSteps.push(li);
  });

  if (howSteps.length) {
    // Two ways to move the line, picked by the layout:
    // - "time" (cards in a row): a glowing point glides from step to step on a timer, pausing at each.
    // - "scroll" (phones, cards stacked): the line follows the page as you scroll, so it always matches what you are reading.
    var HOW_DWELL = 2200, HOW_TRAVEL = 1100, HOW_HOVER_TRAVEL = 550;
    var HOW_READ_LINE = 0.62; // in scroll mode, a step lights up once its dot passes this point of the screen height
    var howRail = howFill.parentNode, howVertical = false, howLen = 1, howStops = [], howMode = null;
    var howPos = 0, howActive = -2, howAnim = null, howTimer = null, howHeld = false, howVisible = true;
    var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    // Where each node sits along the rail, in px from the rail's start.
    var howMeasure = function () {
      var r = howRail.getBoundingClientRect();
      howVertical = r.height > r.width;
      howLen = (howVertical ? r.height : r.width) || 1;
      howStops = howSteps.map(function (s) {
        var n = s.querySelector(".how-node").getBoundingClientRect();
        return howVertical ? n.top + n.height / 2 - r.top : n.left + n.width / 2 - r.left;
      });
    };
    // Draws with transforms only (scale for the line, translate for the glowing point): no layout work per frame.
    var howDraw = function () {
      var pos = Math.max(0, Math.min(howLen, howPos));
      var p = (pos / howLen).toFixed(4);
      howFill.style.transform = howVertical ? "scaleY(" + p + ")" : "scaleX(" + p + ")";
      howDot.style.transform = howVertical ? "translate3d(0," + pos.toFixed(1) + "px,0)" : "translate3d(" + pos.toFixed(1) + "px,0,0)";
    };
    var howLight = function (i) {
      if (i === howActive) { return; }
      howActive = i;
      howSteps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); s.classList.toggle("is-done", k < i); });
    };
    var howStop = function () { if (howAnim) { cancelAnimationFrame(howAnim); howAnim = null; } clearTimeout(howTimer); howTimer = null; };

    /* --- time mode --- */
    var howGlide = function (to, ms, done) {
      var from = howPos, target = howStops[to], start = null;
      howStop();
      howAnim = requestAnimationFrame(function frame(now) {
        if (start === null) { start = now; }
        var t = Math.min(1, (now - start) / ms);
        howPos = from + (target - from) * ease(t);
        howDraw();
        if (t < 1) { howAnim = requestAnimationFrame(frame); } else { howAnim = null; howLight(to); if (done) { done(); } }
      });
    };
    var howNext = function () {
      howTimer = null;
      if (howMode !== "time") { return; }
      if (howHeld || !howVisible || document.hidden) { howTimer = setTimeout(howNext, 500); return; }
      if (howActive >= howSteps.length - 1) {
        // After the last step: fade the line out, jump back to the start, fade in on step one.
        howRail.classList.add("is-hidden");
        howTimer = setTimeout(function () {
          howPos = howStops[0]; howDraw(); howLight(0);
          howRail.classList.remove("is-hidden");
          howTimer = setTimeout(howNext, HOW_DWELL);
        }, 550);
        return;
      }
      howGlide(howActive + 1, HOW_TRAVEL, function () { howTimer = setTimeout(howNext, HOW_DWELL); });
    };
    // A real mouse holds a step while hovering. A tap (touch or pen) picks a step and holds it for a few seconds,
    // then the tour carries on; a tap must never freeze it for good.
    var howLastPointer = "mouse", howReleaseTimer = null, HOW_TAP_HOLD = 6000;
    howSteps.forEach(function (s, k) {
      s.addEventListener("pointerdown", function (e) { howLastPointer = e.pointerType; });
      s.addEventListener("click", function () {
        if (howMode !== "time" || howLastPointer === "mouse") { return; }
        howHeld = true;
        if (k !== howActive) { howGlide(k, HOW_HOVER_TRAVEL); }
        clearTimeout(howReleaseTimer);
        howReleaseTimer = setTimeout(function () { howHeld = false; howStop(); howTimer = setTimeout(howNext, HOW_DWELL / 2); }, HOW_TAP_HOLD);
      });
      s.addEventListener("pointerenter", function (e) {
        if (howMode !== "time" || e.pointerType !== "mouse") { return; }
        howHeld = true;
        if (k !== howActive) { howGlide(k, HOW_HOVER_TRAVEL); }
      });
      s.addEventListener("pointerleave", function (e) {
        if (howMode !== "time" || e.pointerType !== "mouse") { return; }
        howHeld = false; howStop(); howTimer = setTimeout(howNext, HOW_DWELL / 2);
      });
    });
    if ("IntersectionObserver" in window) {
      // Use the newest entry: after a fast scroll one batch can hold both "left" and "entered".
      new IntersectionObserver(function (en) { howVisible = en[en.length - 1].isIntersecting; }).observe(howTrack);
    }

    /* --- scroll mode --- */
    // The target is where the reading line crosses the rail; the drawn line eases towards it every frame,
    // so fast flicks and small scrolls both look smooth.
    // How far the reading line is past the start of the rail (negative while the section is still below it).
    var howScrollRaw = function () { return window.innerHeight * HOW_READ_LINE - howRail.getBoundingClientRect().top; };
    var howScrollTarget = function () { return Math.max(0, Math.min(howStops[howStops.length - 1], howScrollRaw())); };
    // The lit step follows the scroll position straight away; only the line's movement is eased.
    var howScrollLight = function () {
      var raw = howScrollRaw(), i = -1;
      howStops.forEach(function (stop, k) { if (raw >= stop) { i = k; } });
      howLight(i);
    };
    var howFollow = function () {
      if (howMode !== "scroll") { return; }
      howScrollLight();
      if (howAnim) { return; }
      howAnim = requestAnimationFrame(function step() {
        var target = howScrollTarget(), d = target - howPos;
        howPos = Math.abs(d) < 0.5 ? target : howPos + d * 0.18;
        howDraw();
        howAnim = Math.abs(target - howPos) < 0.5 ? null : requestAnimationFrame(step);
      });
    };
    window.addEventListener("scroll", howFollow, { passive: true });
    window.addEventListener("resize", howFollow, { passive: true });

    /* --- choose the mode for the current layout --- */
    var howSetup = function () {
      var before = howMode;
      howMeasure();
      if (REDUCED) {
        howMode = "static";
        howPos = howStops[howStops.length - 1]; howDraw();
        howSteps.forEach(function (s) { s.classList.add("is-done"); s.classList.remove("is-on"); });
        return;
      }
      howMode = howVertical ? "scroll" : "time";
      if (howMode === before) {
        // Same layout, new sizes (fonts loaded, width changed): keep the step, move the line to match.
        if (howMode === "time" && !howAnim) { howPos = howStops[Math.max(0, howActive)]; howDraw(); }
        if (howMode === "scroll") { howFollow(); }
        return;
      }
      howStop();
      howRail.classList.remove("is-hidden");
      howHeld = false;
      if (howMode === "time") {
        howActive = -2; howLight(0);
        howPos = howStops[0]; howDraw();
        howTimer = setTimeout(howNext, HOW_DWELL);
      } else {
        howPos = howScrollTarget(); howDraw(); howScrollLight();
      }
    };
    howSetup();
    if ("ResizeObserver" in window) { new ResizeObserver(howSetup).observe(howTrack); }
    else { window.addEventListener("resize", howSetup); }
  }

  /* ---------- skills: what I can build (cards) ---------- */
  var ICONS = {
    code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
    bolt: "M13 3L4 14h7l-1 7 9-11h-7l1-7z",
    chart: "M4 20V11M10 20V4M16 20v-6M2 20h20",
    spark: "M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z",
    merge: "M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 9v1a5 5 0 0 1-5 5H9"
  };
  function icon(name) {
    var svg = document.createElementNS(SVGNS, "svg");
    [["viewBox", "0 0 24 24"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "1.7"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["aria-hidden", "true"], ["class", "ico"]].forEach(function (a) { svg.setAttribute(a[0], a[1]); });
    var path = document.createElementNS(SVGNS, "path");
    path.setAttribute("d", ICONS[name] || ICONS.code);
    svg.appendChild(path);
    return svg;
  }
  var coreEl = $("core");
  var coreCards = [];
  (C.core || []).forEach(function (c, i) {
    var card = el("button", { cls: "core-card", attrs: { type: "button", "aria-pressed": "false" } }, [
      icon(c.icon),
      el("strong", { text: c.name }),
      show(c.tagline) ? el("p", { cls: "core-tools" }, [span(c.tagline)]) : null,
      tagList(c.highlights),
    ]);
    card.setAttribute("data-match", (c.match || []).join("|").toLowerCase());
    card.setAttribute("aria-haspopup", "dialog");
    card.addEventListener("click", function () { openSkills(c); });
    coreEl.appendChild(fade(card, i * 0.06));
    coreCards.push(card);
  });

  // Popup that describes every skill behind a card.
  var skillDlg = null, skillTitle = null, skillSub = null, skillList = null;
  function openSkills(c) {
    if (typeof HTMLDialogElement !== "function") { return; }
    if (!skillDlg) {
      skillDlg = el("dialog", { cls: "mail-dialog skill-dialog", attrs: { "aria-labelledby": "skillDlgTitle" } });
      var x = el("button", { cls: "mail-dlg-x", text: "\u00d7", attrs: { type: "button", "aria-label": "Close" } });
      x.addEventListener("click", function () { skillDlg.close(); });
      skillTitle = el("h3", { attrs: { id: "skillDlgTitle" } });
      skillSub = el("p", { cls: "mail-dlg-sub" });
      skillList = el("ul", { cls: "skill-pills" });
      skillDlg.appendChild(el("div", { cls: "mail-dlg-head" }, [skillTitle, x]));
      skillDlg.appendChild(skillSub);
      skillDlg.appendChild(skillList);
      skillDlg.addEventListener("click", function (e) { if (e.target === skillDlg) { skillDlg.close(); } });
      skillDlg.addEventListener("close", function () { clearHighlight(); });
      document.body.appendChild(skillDlg);
    }
    skillTitle.textContent = c.name;
    skillSub.textContent = c.tagline || "";
    skillList.textContent = "";
    (c.skills || []).forEach(function (sk) {
      skillList.appendChild(el("li", { text: sk }));
    });
    skillDlg.showModal();
  }

  /* ---------- projects (bento) ---------- */
  function rng(seed) {
    var a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6d2b79f5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function art(kind, seed) {
    var r = rng(seed * 9973 + 17), svg = svgEl("svg", { viewBox: "0 0 400 210", preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true" });
    var ink = "currentColor", i;
    if (kind === "graph") {
      var L = [], R = [];
      for (i = 0; i < 6; i++) { L.push([96, 30 + i * 30]); }
      for (i = 0; i < 7; i++) { R.push([304, 22 + i * 28]); }
      L.forEach(function (a, ai) { R.forEach(function (b, bi) {
        if (r() < 0.3) { svg.appendChild(svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: ink, "stroke-opacity": 0.2, "stroke-width": 1 })); }
        if ((ai === 2 && bi === 3) || (ai === 4 && bi === 1)) { svg.appendChild(svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: "accl", "stroke-width": 2, "stroke-dasharray": "5 4" })); }
      }); });
      L.forEach(function (p) { svg.appendChild(svgEl("circle", { cx: p[0], cy: p[1], r: 6, fill: ink })); });
      R.forEach(function (p) { svg.appendChild(svgEl("rect", { x: p[0] - 6, y: p[1] - 6, width: 12, height: 12, rx: 3, fill: "none", stroke: ink, "stroke-width": 1.5 })); });
    } else if (kind === "bars") {
      for (i = 0; i < 12; i++) { var h = 30 + r() * 120; svg.appendChild(svgEl("rect", { x: 40 + i * 28, y: 180 - h, width: 18, height: h, rx: 4, class: i === 8 ? "acc" : "", fill: ink, "fill-opacity": i === 8 ? 1 : 0.8 })); }
      svg.appendChild(svgEl("line", { x1: 30, y1: 181, x2: 380, y2: 181, stroke: ink, "stroke-opacity": 0.3 }));
    } else if (kind === "donut") {
      var raw = [0.4 + r() * 0.1, 0.24 + r() * 0.06, 0.18 + r() * 0.05, 0.12 + r() * 0.04], sum = raw.reduce(function (a, b) { return a + b; }, 0);
      var vals = raw.map(function (v) { return v / sum; }), circ = 2 * Math.PI * 58, acc = 0, ops = [1, 0.8, 0.5, 0.25];
      svg.appendChild(svgEl("circle", { cx: 125, cy: 105, r: 58, fill: "none", stroke: ink, "stroke-opacity": 0.08, "stroke-width": 30 }));
      vals.forEach(function (v, k) {
        svg.appendChild(svgEl("circle", {
          cx: 125, cy: 105, r: 58, fill: "none", "stroke-width": 30,
          "stroke-dasharray": (v * circ - 3).toFixed(2) + " " + (circ - v * circ + 3).toFixed(2), "stroke-dashoffset": ((0.25 - acc) * circ).toFixed(2),
          class: k === 0 ? "arc accd" : "arc", stroke: ink, "stroke-opacity": k === 0 ? 1 : ops[k] * 0.8
        }));
        acc += v;
        svg.appendChild(svgEl("rect", { x: 232, y: 58 + k * 30, width: 10, height: 10, rx: 3, class: k === 0 ? "acc" : "", fill: ink, "fill-opacity": k === 0 ? 1 : ops[k] * 0.8 }));
        svg.appendChild(svgEl("rect", { x: 252, y: 61 + k * 30, width: Math.round(v * 150), height: 5, rx: 2.5, fill: ink, "fill-opacity": 0.22 }));
      });
    } else {
      svg.appendChild(svgEl("line", { x1: 40, y1: 190, x2: 40, y2: 24, stroke: ink, "stroke-opacity": 0.25 }));
      svg.appendChild(svgEl("line", { x1: 40, y1: 190, x2: 372, y2: 190, stroke: ink, "stroke-opacity": 0.25 }));
      svg.appendChild(svgEl("line", { x1: 150, y1: 196, x2: 262, y2: 18, class: "accl", "stroke-width": 1.6, "stroke-dasharray": "6 5" }));
      for (i = 0; i < 38; i++) {
        svg.appendChild(svgEl("circle", { cx: 110 + (r() - 0.5) * 130, cy: 120 + (r() - 0.35) * 110, r: 3.4, fill: ink, "fill-opacity": 0.85 }));
        svg.appendChild(svgEl("circle", { cx: 300 + (r() - 0.5) * 130, cy: 85 + (r() - 0.65) * 110, r: 3.4, class: "acc", "fill-opacity": 0.9 }));
      }
    }
    Array.prototype.forEach.call(svg.children, function (n, k) { n.style.setProperty("--k", k); });
    return svg;
  }

  // Each project card has its own accent colour (--pa in styles.css). A project can set "accent" (a #hex colour) in
  // content.js; one without it takes the next colour from this list by position, so a new project is never plain.
  var ACCENTS = ["#7c5cf5", "#10b981", "#f97316", "#f43f5e", "#0ea5e9", "#eab308", "#14b8a6", "#ec4899", "#6366f1", "#84cc16"];
  function accentFor(p, i) {
    return /^#[0-9a-f]{6}$/i.test(p.accent || "") ? p.accent : ACCENTS[i % ACCENTS.length];
  }

  var bento = $("bento");
  var projectList = (C.projects || []).filter(function (p) { return show(p.name); });
  projectList.forEach(function (p, i) {
    var highlights = (p.highlights || []).filter(show);
    var dl = el("dl");
    if (highlights.length) {
      // Short card: the problem as one line, then the highlights as a list (no labels).
      if (show(p.problem)) { dl.appendChild(el("div", {}, [el("dd", { cls: "pcard-problem" }, [span(p.problem)])])); }
    } else {
      [["Problem", p.problem], ["Approach", p.approach]].forEach(function (pair) {
        if (show(pair[1])) { dl.appendChild(el("div", {}, [el("dt", { text: pair[0] }), el("dd", {}, [span(pair[1])])])); }
      });
    }
    var hlList = highlights.length ? el("ul", { cls: "pcard-hl" }, highlights.map(function (h) { return el("li", {}, [span(h)]); })) : null;
    var links = el("div", { cls: "plinks" });
    if (show(p.github)) { links.appendChild(link(p.github, "GitHub ↗", "", true, true)); }
    if (show(p.demo)) { links.appendChild(link(p.demo, "Live demo ↗", "", true)); }

    var artBox = el("div", { cls: "pcard-art" }, [el("span", { cls: "num", text: pad2(i + 1) })]);
    if (show(p.shot)) {
      // A real screenshot in a small browser frame; it replaces the generated artwork.
      artBox.classList.add("has-shot");
      var shotSize = Array.isArray(p.shotSize) && p.shotSize.length === 2 ? p.shotSize : null;
      var shotImg = el("img", { attrs: { src: p.shot, alt: p.shotAlt || (p.name + " screenshot"), width: String(shotSize ? shotSize[0] : 1100), loading: "lazy", decoding: "async" } });
      if (shotSize) { shotImg.setAttribute("height", String(shotSize[1])); }
      // A wide screenshot turns into unreadable text on a phone, so a project may give a closer crop (shotPhone) for narrow screens.
      var picture = p.shotPhone ? el("picture", {}, [el("source", { attrs: { media: "(max-width: 560px)", srcset: p.shotPhone } }), shotImg]) : shotImg;
      var frame = el("div", { cls: "pshot" }, [el("div", { cls: "pshot-bar", attrs: { "aria-hidden": "true" } }, [el("i"), el("i"), el("i")]), picture]);
      artBox.insertBefore(frame, artBox.firstChild);
    } else {
      artBox.insertBefore(art(p.visual || ["scatter", "graph", "bars"][i % 3], i + 1), artBox.firstChild);
    }

    var card = el("article", { cls: "pcard", attrs: { "data-tags": [p.name, p.category].concat(p.stack || []).join("|").toLowerCase() } }, [
      artBox,
      el("div", { cls: "pcard-body" }, [
        el("div", { cls: "pcard-head" }, [
          show(p.logo) ? el("img", { cls: "pcard-logo", attrs: { src: p.logo, alt: "", width: "56", height: "56", loading: "lazy", decoding: "async" } }) : null,
          el("div", {}, [
            show(p.category) ? el("p", { cls: "pcard-cat" }, [span(p.category)]) : null,
            el("h3", {}, [span(p.name)]),
          ]),
        ]),
        dl,
        hlList,
        show(p.metric) ? el("p", { cls: "metric" }, [span(p.metric)]) : null,
        tagList(p.stack),
        links.childNodes.length ? links : null,
      ]),
    ]);
    card.classList.add("wide");
    card.style.setProperty("--pa", accentFor(p, i));
    var slot = el("div", { cls: "pslot" }, [fade(card)]);
    slot.style.setProperty("--i", i);
    bento.appendChild(slot);
  });
  if (!projectList.length) { $("projects").hidden = true; }

  /* ---------- projects: on phones show the first three, a button reveals the rest ----------
     The hiding is CSS only and only at 560px and below (see "Phone: first three projects" in styles.css), so every card
     stays in the page for search engines and the no-JavaScript text; wider screens always show them all. */
  var PHONE_VISIBLE = 3;
  if (projectList.length > PHONE_VISIBLE) {
    var extraCount = projectList.length - PHONE_VISIBLE;
    Array.prototype.slice.call(bento.querySelectorAll(".pslot")).forEach(function (s, i) {
      if (i >= PHONE_VISIBLE) { s.classList.add("phone-extra"); }
    });
    bento.classList.add("has-more");
    var moreBtn = el("button", { cls: "btn btn-line", attrs: { type: "button", "aria-expanded": "false", "aria-controls": "bento" } });
    var moreOpen = false;
    var moreLabel = function () {
      moreBtn.textContent = moreOpen ? "Show fewer projects" : "Show " + extraCount + " more project" + (extraCount === 1 ? "" : "s");
    };
    moreLabel();
    moreBtn.addEventListener("click", function () {
      moreOpen = !moreOpen;
      bento.classList.toggle("show-all", moreOpen);
      moreBtn.setAttribute("aria-expanded", moreOpen ? "true" : "false");
      moreLabel();
      // Collapsing removes cards above the button, so bring the button back into view instead of leaving the reader far below it.
      if (!moreOpen) { moreBtn.scrollIntoView({ block: "center", behavior: REDUCED ? "auto" : "smooth" }); }
    });
    bento.parentNode.insertBefore(el("div", { cls: "pmore" }, [moreBtn]), bento.nextSibling);
  }

  /* ---------- projects: stacked cards ----------
     On big enough screens each card sticks under the nav (CSS) and the next one slides over it.
     Here we work out how far each card is covered (--p, 0 to 1) so it can shrink, lean back and dim. */
  var slots = Array.prototype.slice.call(bento.querySelectorAll(".pslot"));
  var stackMQ = window.matchMedia("(min-width: 900px) and (min-height: 600px)");
  var stackTick = false;
  function stackActive() { return slots.length > 1 && stackMQ.matches; }
  function fitSlots() {
    // Cards in a stack share the tallest card's height, so a covered card never pokes out below the one on top.
    bento.style.removeProperty("--stack-h");
    if (stackActive()) {
      var tallest = slots.reduce(function (m, s) { return Math.max(m, s.firstChild.offsetHeight); }, 0);
      bento.style.setProperty("--stack-h", tallest + "px");
    }
    // A card taller than the space under the nav would hide its own text, so it scrolls normally instead.
    slots.forEach(function (s) {
      s.classList.remove("no-stick");
      if (stackActive() && s.offsetHeight > window.innerHeight - parseFloat(getComputedStyle(s).top || 0) - 24) { s.classList.add("no-stick"); }
    });
    updateStack();
  }
  function updateStack() {
    stackTick = false;
    slots.forEach(function (s, i) {
      var next = slots[i + 1], p = 0;
      if (next && stackActive() && !s.classList.contains("no-stick")) {
        var a = s.getBoundingClientRect(), b = next.getBoundingClientRect();
        p = clamp((a.bottom - b.top) / a.height, 0, 1);
      }
      s.style.setProperty("--p", p.toFixed(3));
      s.style.transform = p > 0 && !REDUCED ? "perspective(1400px) translateY(" + (-p * 6).toFixed(1) + "px) scale(" + (1 - p * 0.05).toFixed(4) + ") rotateX(" + (p * 3).toFixed(2) + "deg)" : "";
    });
  }
  if (slots.length > 1) {
    bento.classList.add("stack");
    // The cards' sticky offsets fan out by a step each. Keep the whole fan within 40px so a long list of projects
    // never pushes the last cards down far enough to stop sticking on a shorter screen.
    bento.style.setProperty("--step", Math.min(18, 40 / (slots.length - 1)).toFixed(1) + "px");
    window.addEventListener("scroll", function () { if (!stackTick) { stackTick = true; requestAnimationFrame(updateStack); } }, { passive: true });
    var fitTimer = 0;
    window.addEventListener("resize", function () {
      fitSlots();
      clearTimeout(fitTimer);
      fitTimer = setTimeout(fitSlots, 200); // again once layout and media queries have settled
    });
    if (stackMQ.addEventListener) { stackMQ.addEventListener("change", fitSlots); }
    if ("ResizeObserver" in window) {
      // Card heights follow the container's width; watch width only, since fitSlots itself changes the height.
      var lastW = 0;
      new ResizeObserver(function () { var w = bento.clientWidth; if (w !== lastW) { lastW = w; fitSlots(); } }).observe(bento);
    }
    window.addEventListener("load", fitSlots); // fonts and layout settle after load
    fitSlots();
  }

  /* ---------- experience ---------- */
  var timeline = $("timeline");
  (C.experience || []).forEach(function (job) {
    if (!show(job.title)) { return; }
    var meta = [job.org, job.type, job.location].filter(show);
    var orgLine = el("p", { cls: "tl-org" });
    meta.forEach(function (m, i) { if (i) { orgLine.appendChild(document.createTextNode(" · ")); } orgLine.appendChild(span(m)); });

    var right = el("div", {}, [el("h3", {}, [span(job.title)]), meta.length ? orgLine : null]);
    var bullets = (job.bullets || []).filter(show);
    if (bullets.length) { right.appendChild(el("ul", { cls: "tl-bullets" }, bullets.map(function (b) { return el("li", {}, [span(b)]); }))); }
    var projects = (job.projects || []).filter(function (p) { return show(p.name); });
    if (projects.length) {
      right.appendChild(el("div", { cls: "mini-grid" }, projects.map(function (p) {
        return el("article", { cls: "mini", attrs: { "data-tags": [p.name].concat(p.tags || []).join("|").toLowerCase() } }, [el("h4", {}, [span(p.name)]), el("p", { text: p.text }), tagList(p.tags)]);
      })));
    }
    timeline.appendChild(fade(el("li", { cls: "tl-item", attrs: job.tags && job.tags.length ? { "data-tags": [job.title].concat(job.tags).join("|").toLowerCase() } : {} }, [el("div", { cls: "tl-when" }, [show(job.period) ? span(job.period) : null, /present/i.test(job.period || "") ? el("span", { cls: "tl-now", text: "now" }) : null]), right])));
  });
  // A line down the left fills as you scroll and each role's node lights when the line reaches it
  // (transform only: scaleY on the line, a class on the nodes). With reduced motion everything is shown lit.
  var tlItems = Array.prototype.slice.call(timeline.children), tlTick = false;
  function updateTimeline() {
    tlTick = false;
    if (REDUCED) { timeline.style.setProperty("--tp", "1"); tlItems.forEach(function (it) { it.classList.add("lit"); }); return; }
    var line = window.innerHeight * 0.62, r = timeline.getBoundingClientRect();
    timeline.style.setProperty("--tp", clamp((line - r.top) / Math.max(1, r.height), 0, 1).toFixed(4));
    tlItems.forEach(function (it) { it.classList.toggle("lit", it.getBoundingClientRect().top + 40 < line); });
  }
  function onTimeline() { if (!tlTick) { tlTick = true; window.requestAnimationFrame(updateTimeline); } }
  window.addEventListener("scroll", onTimeline, { passive: true });
  window.addEventListener("resize", onTimeline);
  updateTimeline();

  /* ---------- about ---------- */
  var aboutText = $("aboutText");
  // **phrase** in content.js becomes bold text. Keep it to a few phrases so they stand out.
  (C.about || []).forEach(function (t) {
    var p = el("p");
    t.split(/\*\*(.+?)\*\*/g).forEach(function (part, i) {
      if (!part) { return; }
      p.appendChild(i % 2 ? el("strong", { text: part }) : document.createTextNode(part));
    });
    aboutText.appendChild(p);
  });

  /* ---------- contact + footer ---------- */
  var email = show(C.links.email) && !isPh(C.links.email) ? C.links.email : null;
  var SUBJECT = "Reaching out via your portfolio";
  var mail = $("contactMail");
  if (email) {
    // A plain email link: clicking opens the visitor's own mail app. The address stays visible and can be copied.
    mail.textContent = email;
    mail.setAttribute("href", "mailto:" + email + "?subject=" + encodeURIComponent(SUBJECT));
  } else { mail.hidden = true; }

  function copyEmail() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () { toast("Email copied"); }, function () { toast(email); });
    } else { toast(email); }
  }
  // Confetti: sparksAt draws a burst at a point; burstAt uses a click (or the element's centre for keyboard clicks)
  function sparksAt(x, y, count) {
    var colors = ["#2f4bff", "#ff9a4d", "#e070dc", "#1fb26b", "#ffd166"], n = count || 18;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = 46 + Math.random() * 60, s = el("i", { cls: "spark" });
      s.style.cssText = "left:" + x + "px;top:" + y + "px;--dx:" + (Math.cos(a) * d).toFixed(1) + "px;--dy:" + (Math.sin(a) * d).toFixed(1) + "px;background:" + colors[i % colors.length];
      document.body.appendChild(s);
      setTimeout((function (node) { return function () { node.remove(); }; })(s), 800);
    }
  }
  function burstAt(e) {
    if (REDUCED) { return; }
    var x = e.clientX, y = e.clientY;
    if (!e.detail && e.currentTarget) { var r = e.currentTarget.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    sparksAt(x, y);
  }

  // "Send me an email": a small dialog with three ways to write: the device's default mail app, a mail service you choose, or copy the address.
  function mailChooser() {
    var to = encodeURIComponent(email), su = encodeURIComponent(SUBJECT);
    var dlg = el("dialog", { cls: "mail-dialog", attrs: { "aria-labelledby": "mailDlgTitle" } });
    var x = el("button", { cls: "mail-dlg-x", text: "×", attrs: { type: "button", "aria-label": "Close" } });
    x.addEventListener("click", function () { dlg.close(); });
    function close() { setTimeout(function () { dlg.close(); }, 60); }
    function row(name, hint, node, mark) {
      node.classList.add("mail-opt");
      node.appendChild(el("div", {}, [el("strong", { text: name }), el("small", { text: hint })]));
      node.appendChild(el("span", { text: mark || "→", attrs: { "aria-hidden": "true" } }));
      return node;
    }
    function webmail(name, url) {
      var a = row(name, "Opens a draft in your browser", el("a", { attrs: { href: url, target: "_blank", rel: "noopener noreferrer" } }));
      a.addEventListener("click", close);
      return el("li", {}, [a]);
    }
    var list = el("ul", { cls: "mail-dlg-list" });

    // 1. default mail app
    var def = row("Open my default mail app", "Your device's own mail app", el("a", { attrs: { href: "mailto:" + email + "?subject=" + su } }));
    def.addEventListener("click", close);
    list.appendChild(el("li", {}, [def]));

    // 2. choose a mail service yourself (expands to Gmail / Outlook / Yahoo)
    var choose = row("Choose a mail service", "Gmail, Outlook or Yahoo Mail", el("button", { attrs: { type: "button", "aria-expanded": "false" } }), "+");
    var subList = el("ul", { cls: "mail-dlg-sub-list" }, [
      webmail("Gmail", "https://mail.google.com/mail/?view=cm&fs=1&to=" + to + "&su=" + su),
      webmail("Outlook", "https://outlook.live.com/mail/0/deeplink/compose?to=" + to + "&subject=" + su),
      webmail("Yahoo Mail", "https://compose.mail.yahoo.com/?to=" + to + "&subject=" + su)
    ]);
    subList.hidden = true;
    choose.addEventListener("click", function () {
      var open = subList.hidden;
      subList.hidden = !open;
      choose.setAttribute("aria-expanded", open ? "true" : "false");
      choose.lastChild.textContent = open ? "−" : "+";
    });
    list.appendChild(el("li", {}, [choose, subList]));

    // 3. copy the address
    var cp = row("Copy email address", "Paste it into any mail app", el("button", { attrs: { type: "button" } }), "⧉");
    cp.addEventListener("click", function () { copyEmail(); close(); });
    list.appendChild(el("li", {}, [cp]));

    dlg.appendChild(el("div", { cls: "mail-dlg-head" }, [el("h3", { text: "Send me an email", attrs: { id: "mailDlgTitle" } }), x]));
    dlg.appendChild(el("p", { cls: "mail-dlg-sub", text: "How do you want to write to " + email + "?" }));
    dlg.appendChild(list);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) { dlg.close(); } });
    document.body.appendChild(dlg);
    return dlg;
  }

  var actions = $("contactActions");
  if (email) {
    var sendBtn = el("button", { cls: "btn btn-light", text: "Send me an email", attrs: { type: "button", "aria-haspopup": "dialog" } });
    var dlg = null;
    sendBtn.addEventListener("click", function (e) {
      if (typeof HTMLDialogElement !== "function") { location.href = "mailto:" + email + "?subject=" + encodeURIComponent(SUBJECT); return; }
      if (!dlg) { dlg = mailChooser(); }
      dlg.showModal();
      burstAt(e);
    });
    actions.appendChild(sendBtn);
  }

  if (show(C.links.linkedin)) { actions.appendChild(link(C.links.linkedin, "LinkedIn", "btn btn-outline-light", true)); }
  if (show(C.links.github)) { actions.appendChild(link(C.links.github, "GitHub", "btn btn-outline-light", true)); }
  actions.appendChild(el("a", { cls: "btn btn-outline-light", text: "View resume", attrs: { href: C.resumeFile, target: "_blank", rel: "noopener noreferrer" } }));
  $("copy").textContent = "© " + new Date().getFullYear() + " " + C.name + " · " + C.location + (C.updated ? " · Updated " + C.updated : "");

  /* ---------- skills <-> projects link ---------- */
  var linkables = document.querySelectorAll("[data-tags]");
  function highlight(card) {
    var words = (card.getAttribute("data-match") || "").split("|").filter(Boolean), hits = 0;
    linkables.forEach(function (n) {
      var tags = n.getAttribute("data-tags"), hit = words.some(function (w) { return tags.indexOf(w) > -1; });
      n.classList.toggle("hit", hit);
      if (hit) { hits++; }
    });
    if (hits) { document.body.classList.add("linking"); }
  }
  function clearHighlight() {
    document.body.classList.remove("linking");
    linkables.forEach(function (n) { n.classList.remove("hit"); });
  }
  coreCards.forEach(function (card) {
    card.addEventListener("mouseenter", function () { highlight(card); });
    card.addEventListener("mouseleave", function () { if (!card.classList.contains("on")) { clearHighlight(); } });
    card.addEventListener("focus", function () { highlight(card); });
    card.addEventListener("blur", function () { if (!card.classList.contains("on")) { clearHighlight(); } });
  });

  /* ---------- theme toggle ---------- */
  var root = document.documentElement;
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("theme", t); } catch (e) { /* storage unavailable: fine */ }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute("content", t === "dark" ? "#11110f" : "#f4f2ec"); }
  }
  function toggleTheme() { setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"); }
  $("themeBtn").addEventListener("click", toggleTheme);

  $("toTop").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" }); });

  /* ---------- scroll progress ---------- */
  var progress = $("progress");
  function onProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    progress.style.transform = "scaleX(" + pct.toFixed(4) + ")";
    $("ring").style.strokeDashoffset = (119.4 * (1 - pct)).toFixed(1);
    $("toTop").classList.toggle("show", window.scrollY > 600);
  }
  window.addEventListener("scroll", onProgress, { passive: true });
  window.addEventListener("resize", onProgress);
  onProgress();

  /* ---------- toast ---------- */
  function toast(msg) {
    var t = el("div", { text: msg, attrs: { role: "status" } });
    t.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:300;padding:10px 18px;border-radius:999px;background:var(--inv-bg);color:var(--inv-ink);font-size:0.9rem;box-shadow:0 10px 30px rgba(0,0,0,.25)";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 1800);
  }

  /* ---------- creative layer ---------- */
  // Every skill, once: the skill cards' lists plus the grouped lists. Both running bars use it.
  var allSkills = [], seenSkills = {};
  function addSkill(n) {
    var key = String(n).toLowerCase();
    if (show(n) && !seenSkills[key]) { seenSkills[key] = true; allSkills.push(n); }
  }
  (C.core || []).forEach(function (c) { (c.skills || []).forEach(addSkill); });
  (C.skills || []).forEach(function (g) { (g.items || []).forEach(addSkill); });

  // Skills ticker: the simple line that keeps moving
  var tickerItems = allSkills.slice();
  var track = $("tickerTrack");
  if (tickerItems.length) {
    for (var rep = 0; rep < 2; rep++) { tickerItems.forEach(function (n) { track.appendChild(el("span", { text: n })); }); }
    track.style.animationDuration = Math.max(48, Math.round(tickerItems.length * 1.8)) + "s";
  } else { track.parentNode.hidden = true; }
  if (REDUCED) { track.style.animation = "none"; }

  // Big outlined marquee band between sections
  var bandTrack = $("bandTrack");
  var bandWords = allSkills.slice();
  if (bandWords.length) {
    // Two copies of the words, plus a few words from the start again so the track is always wider than the screen
    // after it has slid by one whole copy. One copy is the loop length (--band-p), so the jump back is invisible.
    var bandExtra = Math.min(bandWords.length, 8);
    for (var br = 0; br < 2; br++) { bandWords.forEach(function (w, wi) { bandTrack.appendChild(el("span", { cls: wi % 2 ? "solid" : "", text: w })); }); }
    bandWords.slice(0, bandExtra).forEach(function (w, wi) { bandTrack.appendChild(el("span", { cls: wi % 2 ? "solid" : "", text: w })); });
    // The band slides with the scroll position, plus a slow constant drift (CSS "translate") so every word passes by.
    if (REDUCED) { bandTrack.style.animation = "none"; }
    if (!REDUCED) {
      var bandEl = document.querySelector(".band"), bandP = 0, bandTick = false;
      var measureBand = function () {
        // Width of one copy of the words, gap included.
        bandP = bandTrack.children[bandWords.length].offsetLeft - bandTrack.children[0].offsetLeft;
        bandTrack.style.setProperty("--band-p", bandP + "px");
        bandTrack.style.animationDuration = Math.max(40, Math.round(bandP / 70)) + "s"; // about 70px per second
        moveBand();
      };
      var moveBand = function () {
        bandTick = false;
        if (!bandP) { return; }
        var off = (window.innerHeight - bandEl.getBoundingClientRect().top) * 0.5;
        bandTrack.style.transform = "translate3d(" + (-(((off % bandP) + bandP) % bandP)).toFixed(1) + "px,0,0)";
      };
      window.addEventListener("scroll", function () { if (!bandTick) { bandTick = true; requestAnimationFrame(moveBand); } }, { passive: true });
      window.addEventListener("resize", measureBand);
      window.addEventListener("load", measureBand);
      if (document.fonts && document.fonts.ready) { document.fonts.ready.then(measureBand); }
      measureBand();
      // The drift only runs while the band is on screen.
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) { bandTrack.style.animationPlayState = en[en.length - 1].isIntersecting ? "" : "paused"; }).observe(bandEl);
      }
    }
  } else { bandTrack.parentNode.hidden = true; }

  // Floating badges drift with the cursor
  if (HOVER && !REDUCED) {
    heroEl.addEventListener("pointermove", function (e) {
      var r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty("--tx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      heroEl.style.setProperty("--ty", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    }, { passive: true });
  }

  // Big outlined section numbers behind headings
  document.querySelectorAll(".sec-head").forEach(function (h) {
    var n = h.querySelector(".sec-num");
    if (n) { h.setAttribute("data-n", n.textContent.replace(/\D/g, "")); }
  });

  // Word reveal on headings
  document.querySelectorAll(".sec-head h2, .contact-title").forEach(function (h) {
    var text = h.textContent;
    h.setAttribute("aria-label", text);
    h.textContent = "";
    text.split(" ").forEach(function (w, i, arr) {
      h.appendChild(el("span", { cls: "rw", attrs: { "aria-hidden": "true" } }, [el("span", { text: w, attrs: { style: "--k:" + i } })]));
      if (i < arr.length - 1) { h.appendChild(document.createTextNode(" ")); }
    });
  });

  // Spotlight glow under the cursor
  var spots = document.querySelectorAll(".core-card, .pcard, .mini");
  spots.forEach(function (n) { n.classList.add("spot"); });
  if (HOVER && !REDUCED) {
    document.addEventListener("pointermove", function (e) {
      var t = e.target.closest ? e.target.closest(".spot") : null;
      if (!t) { return; }
      var r = t.getBoundingClientRect();
      t.style.setProperty("--sx", (e.clientX - r.left) + "px");
      t.style.setProperty("--sy", (e.clientY - r.top) + "px");
    }, { passive: true });

    // 3D tilt on project cards
    document.querySelectorAll(".pcard").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transition = "transform 0.12s ease-out, border-color 0.3s, box-shadow 0.3s";
        card.style.transform = "perspective(1000px) rotateX(" + (-py * 5).toFixed(2) + "deg) rotateY(" + (px * 6).toFixed(2) + "deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transition = "transform 0.6s var(--ease), border-color 0.3s, box-shadow 0.3s";
        card.style.transform = "";
      });
    });

    // Magnetic buttons
    document.querySelectorAll(".hero-actions .btn, .contact-actions .btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.translate = ((e.clientX - (r.left + r.width / 2)) * 0.22).toFixed(1) + "px " + ((e.clientY - (r.top + r.height / 2)) * 0.32).toFixed(1) + "px";
      });
      btn.addEventListener("pointerleave", function () { btn.style.translate = ""; });
    });

    // Cursor follower
    var cur = $("cursor"), cx = 0, cy = 0, tx = 0, ty = 0, curOn = false;
    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!curOn) { curOn = true; cx = tx; cy = ty; cur.classList.add("show"); requestAnimationFrame(curLoop); }
      cur.classList.toggle("big", !!(e.target.closest && e.target.closest("a, button, .core-card, .pcard, input")));
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", function () { cur.classList.remove("show"); curOn = false; });
    function curLoop() {
      if (!curOn) { return; }
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0) translate(-50%,-50%)";
      requestAnimationFrame(curLoop);
    }
  }

  // Skill cards lean toward the cursor
  if (HOVER && !REDUCED) {
    document.querySelectorAll(".core-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transition = "transform 0.12s ease-out, border-color 0.25s, box-shadow 0.3s";
        card.style.transform = "perspective(700px) rotateX(" + (-py * 8).toFixed(2) + "deg) rotateY(" + (px * 10).toFixed(2) + "deg) translateY(-3px)";
      });
      card.addEventListener("pointerleave", function () { card.style.transition = ""; card.style.transform = ""; });
    });
  }

  // Parallax: the big outlined numbers drift slower than the page
  var secHeads = document.querySelectorAll(".sec-head"), parTick = false;
  function parallax() {
    parTick = false;
    var vh = window.innerHeight;
    secHeads.forEach(function (h) { var r = h.getBoundingClientRect(); h.style.setProperty("--par", ((r.top + r.height / 2 - vh / 2) * -0.14).toFixed(1)); });
  }
  if (!REDUCED) {
    window.addEventListener("scroll", function () { if (!parTick) { parTick = true; requestAnimationFrame(parallax); } }, { passive: true });
    parallax();
  }

  // Nav: a highlight that slides to the hovered or current link
  var navLinksEl = $("navLinks"), ind = null, navHover = false;
  function moveInd(target) {
    if (!ind) { return; }
    if (!target && navHover) { return; }
    var t = target || navLinksEl.querySelector("a.active:not(.nav-cta)");
    if (!t || window.innerWidth <= 720) { ind.style.opacity = "0"; return; }
    ind.style.width = t.offsetWidth + "px";
    ind.style.transform = "translateX(" + t.offsetLeft + "px)";
    ind.style.opacity = "1";
  }
  if (!REDUCED) {
    ind = el("span", { cls: "nav-ind", attrs: { "aria-hidden": "true" } });
    navLinksEl.insertBefore(ind, navLinksEl.firstChild);
    navLinksEl.querySelectorAll("a:not(.nav-cta)").forEach(function (a) {
      a.addEventListener("mouseenter", function () { navHover = true; moveInd(a); });
      a.addEventListener("focus", function () { moveInd(a); });
    });
    navLinksEl.addEventListener("mouseleave", function () { navHover = false; moveInd(null); });
    window.addEventListener("resize", function () { moveInd(null); });
  }

  // Konami code easter egg: a confetti shower
  var konami = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65], kPos = 0;
  document.addEventListener("keydown", function (e) {
    kPos = e.keyCode === konami[kPos] ? kPos + 1 : (e.keyCode === konami[0] ? 1 : 0);
    if (kPos === konami.length) {
      kPos = 0;
      toast("Nice. You found the secret.");
      if (!REDUCED) {
        for (var k = 0; k < 14; k++) {
          (function (kk) { setTimeout(function () { sparksAt(60 + Math.random() * (window.innerWidth - 120), 80 + Math.random() * 220, 14); }, kk * 120); })(k);
        }
      }
    }
  });

  /* ---------- scroll: fades, active nav ---------- */
  var fades = document.querySelectorAll(".fade");
  if ("IntersectionObserver" in window && !REDUCED) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    fades.forEach(function (n) { io.observe(n); });
  } else { fades.forEach(function (n) { n.classList.add("in"); }); }

  // Screenshots load lazily, so fetch any that are still missing before the page is printed or saved as PDF.
  window.addEventListener("beforeprint", function () {
    Array.prototype.forEach.call(document.querySelectorAll("img[loading=lazy]"), function (img) { img.loading = "eager"; });
  });

  if ("IntersectionObserver" in window) {
    var map = {};
    navLinks.querySelectorAll('a[href^="#"]').forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        Object.keys(map).forEach(function (k) { map[k].classList.toggle("active", k === en.target.id); });
        moveInd(null);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).concat(["hero"]).forEach(function (id) { var s = $(id); if (s) { so.observe(s); } });
  }
})();
