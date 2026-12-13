/* Checks for the portfolio. No installs needed: run `node tests/check.js`.
   Add --online to also check that every external link responds. */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = path.join(__dirname, "..");
var ONLINE = process.argv.indexOf("--online") > -1;
var failures = 0, passes = 0;

function read(f) { return fs.readFileSync(path.join(ROOT, f), "utf8"); }
function check(name, ok, detail) {
  if (ok) { passes++; } else { failures++; console.log("FAIL  " + name + (detail ? "\n      " + detail : "")); }
}
function isPh(v) { return typeof v === "string" && v.trim().indexOf("[[") === 0; }
function isStr(v) { return typeof v === "string" && v.trim() !== ""; }
function isUrl(v) { return /^https:\/\/[^\s]+$/.test(v); }

/* ---------- syntax ---------- */
var html = read("index.html").replace(/(src|href)="([^"?]+)\?v=\d+"/g, '$1="$2"'); // ignore ?v= cache-busting suffixes
["content.js", "script.js", "hero-gradient.js", "hero-api.js", "hero-dots.js"].forEach(function (f) {
  try { new vm.Script(read(f), { filename: f }); check(f + " parses", true); }
  catch (e) { check(f + " parses", false, e.message); }
});
var inline = html.match(/<script>([\s\S]*?)<\/script>/g) || [];
inline.forEach(function (s, i) {
  try { new vm.Script(s.replace(/<\/?script>/g, "")); check("inline script " + i + " parses", true); }
  catch (e) { check("inline script " + i + " parses", false, e.message); }
});

/* ---------- content.js shape ---------- */
var sandbox = { window: {} };
vm.runInNewContext(read("content.js"), sandbox);
var C = sandbox.window.CONTENT;
check("content.js sets window.CONTENT", !!C);
if (!C) { process.exit(1); }

["name", "role", "location", "resumeFile"].forEach(function (k) { check("CONTENT." + k + " is set", isStr(C[k]) && !isPh(C[k])); });
check("CONTENT.updated is a month and year", /^(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}$/.test(C.updated || ""), C.updated);
check("hero headline contains accent text", C.hero.headline.indexOf(C.hero.accent) > -1);
check("hero has rotating words", Array.isArray(C.hero.rotating) && C.hero.rotating.length > 0);

check("email looks valid", /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(C.links.email), C.links.email);
["linkedin", "github"].forEach(function (k) {
  var v = C.links[k];
  check("links." + k + " is an https URL or placeholder", isPh(v) || isUrl(v), v);
});

check("resume PDF exists", fs.existsSync(path.join(ROOT, C.resumeFile)), C.resumeFile);
if (fs.existsSync(path.join(ROOT, C.resumeFile))) {
  var head = fs.readFileSync(path.join(ROOT, C.resumeFile)).slice(0, 5).toString();
  check("resume file is a real PDF", head === "%PDF-", head);
}

var HOW_ICONS = ["users", "layers", "refresh", "book"];
(C.howIWork || []).forEach(function (h, i) {
  check("howIWork step " + i + " has a title and a line", isStr(h.title) && isStr(h.text));
  check("howIWork step " + i + " has a known icon", HOW_ICONS.indexOf(h.icon) > -1, h.icon);
});
check("script.js draws every howIWork icon", HOW_ICONS.every(function (k) { return read("script.js").indexOf(k + ": '<") > -1; }));

// Stats must be parseable by the count-up (a number somewhere in the value).
C.stats.forEach(function (s) {
  check("stat '" + s.label + "' has a number", /\d/.test(s.value) && isStr(s.label), s.value);
});

// Every visible project needs the core fields, valid links and a known artwork.
var VISUALS = ["scatter", "graph", "bars", "donut"];
function jpegSize(rel) { // real [width, height] from the JPEG header
  var d = fs.readFileSync(path.join(ROOT, rel)), i = 2;
  while (i < d.length) {
    if (d[i] !== 0xFF) { i++; continue; }
    var m = d[i + 1];
    if (m === 0xC0 || m === 0xC1 || m === 0xC2) { return [d.readUInt16BE(i + 7), d.readUInt16BE(i + 5)]; }
    i += 2 + d.readUInt16BE(i + 2);
  }
  return [0, 0];
}
var visible = C.projects.filter(function (p) { return !isPh(p.name); });
check("at least one project is visible", visible.length > 0);
visible.forEach(function (p) {
  var n = "project '" + p.name + "'";
  ["category", "problem"].forEach(function (k) { check(n + " has " + k, isStr(p[k]) && !isPh(p[k])); });
  check(n + " has an approach or highlights", (isStr(p.approach) && !isPh(p.approach)) || (Array.isArray(p.highlights) && p.highlights.length > 0 && p.highlights.every(isStr)));
  if (p.shot) { check(n + " screenshot file exists", fs.existsSync(path.join(ROOT, p.shot)), p.shot); }
  if (p.shot && fs.existsSync(path.join(ROOT, p.shot))) {
    var js = jpegSize(p.shot), jw = js[0], jh = js[1];
    check(n + " shotSize matches the screenshot file (keeps the page from jumping)", Array.isArray(p.shotSize) && p.shotSize[0] === jw && p.shotSize[1] === jh, "file is " + jw + "x" + jh + ", shotSize is " + JSON.stringify(p.shotSize));
  }
  if (p.shotPhone) {
    var has = fs.existsSync(path.join(ROOT, p.shotPhone)), ps = has ? jpegSize(p.shotPhone) : [0, 0];
    check(n + " phone screenshot exists and is 16:10", has && Math.abs(ps[0] / ps[1] - 1.6) < 0.01, p.shotPhone + " " + ps.join("x"));
  }
  if (p.logo) { check(n + " logo file exists", fs.existsSync(path.join(ROOT, p.logo)), p.logo); }
  check(n + " has a stack", Array.isArray(p.stack) && p.stack.length > 0);
  if (p.accent !== undefined) { check(n + " accent is a #rrggbb colour", /^#[0-9a-f]{6}$/i.test(p.accent), p.accent); }
  check(n + " github is a URL, a placeholder or left out", p.github == null || isPh(p.github) || isUrl(p.github), p.github);
  check(n + " demo is a URL, a placeholder or left out", p.demo == null || isPh(p.demo) || isUrl(p.demo), p.demo);
  if (p.visual) { check(n + " visual is known", VISUALS.indexOf(p.visual) > -1, p.visual); }
});
// Cards share one height, so screenshots of different shapes leave a different gap under each one.
var shapes = visible.filter(function (p) { return p.shot && Array.isArray(p.shotSize); })
  .map(function (p) { return p.shotSize[0] / p.shotSize[1]; });
check("project screenshots are all 16:10", shapes.every(function (r) { return Math.abs(r - 1.6) < 0.01; }),
  shapes.map(function (r) { return r.toFixed(2); }).join(", "));
var names = visible.map(function (p) { return p.name; });
check("project names are unique", new Set(names).size === names.length);

// Experience: visible jobs need a period and org; nested projects need text.
C.experience.filter(function (j) { return !isPh(j.title); }).forEach(function (j) {
  check("job '" + j.title + "' has org and period", isStr(j.org) && isStr(j.period) && !isPh(j.period));
  (j.projects || []).forEach(function (p) { check("job project '" + p.name + "' has text", isStr(p.text)); });
});

// Each skill area needs a name, a tagline (shown under the buttons) and a non-empty list of skills for the board.
C.core.forEach(function (c) {
  check("core skill '" + c.name + "' has a tagline and skills", isStr(c.tagline) && Array.isArray(c.skills) && c.skills.length > 0 && c.skills.every(isStr));
});
// Each core skill area should highlight at least one project when hovered or picked (same rule as script.js).
var tagSets = [];
visible.forEach(function (p) { tagSets.push([p.name, p.category].concat(p.stack || []).join("|").toLowerCase()); });
C.experience.forEach(function (j) {
  (j.projects || []).forEach(function (p) { tagSets.push([p.name].concat(p.tags || []).join("|").toLowerCase()); });
  if ((j.tags || []).length) { tagSets.push([j.title].concat(j.tags).join("|").toLowerCase()); } // job-level hidden tags, same as script.js
});
C.core.filter(function (c) { return (c.match || []).length; }).forEach(function (c) {
  var hit = (c.match || []).some(function (w) { return tagSets.some(function (t) { return t.indexOf(w.toLowerCase()) > -1; }); });
  check("core skill '" + c.name + "' matches a project", hit, (c.match || []).join(", "));
});

C.skills.forEach(function (g) {
  check("skill group '" + g.group + "' has items", Array.isArray(g.items) && g.items.length > 0);
  check("skill group '" + g.group + "' has no duplicates", new Set(g.items).size === g.items.length);
});

/* ---------- Python-first hero ---------- */
check("role leads with Python, not AI/ML", /^Python Developer/.test(C.role) && C.role.indexOf("AI/ML") === -1, C.role);
check("hero eyebrow leads with Python", /^Python developer/i.test(C.hero.eyebrow), C.hero.eyebrow);
var heroHtml = html;
["apiCard", "apiTabs", "apiPath", "apiTime", "apiBody", "heroDots"].forEach(function (id) {
  check("index.html has #" + id + " for the hero", heroHtml.indexOf('id="' + id + '"') > -1);
});
var scriptSrc = read("script.js");
check("project repo links keep the origin referrer (for GitHub Traffic > Referring sites)", /link\(p\.github, "GitHub[^)]*true, true\)/.test(scriptSrc) && /keepReferrer[\s\S]{0,80}rel = "noopener";[\s\S]{0,60}referrerpolicy = "origin"/.test(scriptSrc));
check("other external links still hide the referrer", /else \{ attrs\.rel = "noopener noreferrer"; \}/.test(scriptSrc) && /link\(C\.links\.github, "GitHub", "btn btn-outline-light", true\)/.test(scriptSrc));
check("phones show the first three projects and a button reveals the rest (CSS only, 560px and below)", /var PHONE_VISIBLE = 3;/.test(scriptSrc) && /@media \(max-width: 560px\) \{\s*\.bento\.has-more:not\(\.show-all\) \.pslot\.phone-extra \{ display: none; \}/.test(read("styles.css")) && /\.pmore \{ display: none; \}/.test(read("styles.css")));
var fontCss = read("styles.css");
check("Inter Tight is a self-hosted variable font (needed for the bolding headline)", /font-family: "Inter Tight"[^}]*font-weight: 300 800[^}]*assets\/fonts\/inter-tight-latin\.woff2/.test(fontCss));
check("JetBrains Mono is self-hosted", /font-family: "JetBrains Mono"[^}]*assets\/fonts\/jetbrains-mono-latin\.woff2/.test(fontCss));
["inter-tight-latin.woff2", "jetbrains-mono-latin.woff2", "OFL-InterTight.txt", "OFL-JetBrainsMono.txt"].forEach(function (f) {
  check("assets/fonts/" + f + " exists", fs.existsSync(path.join(ROOT, "assets", "fonts", f)));
});
["inter-tight-latin.woff2", "jetbrains-mono-latin.woff2"].forEach(function (f) {
  check(f + " is a real woff2 file", fs.readFileSync(path.join(ROOT, "assets", "fonts", f)).slice(0, 4).toString() === "wOF2");
});
["index.html", "404.html", "styles.css"].forEach(function (f) {
  check(f + " makes no request to Google Fonts", !/fonts\.(googleapis|gstatic)\.com/.test(read(f)));
});
check("hero-api.js and hero-dots.js load after content.js", heroHtml.indexOf('src="hero-api.js"') > heroHtml.indexOf('src="content.js"') && heroHtml.indexOf('src="hero-dots.js"') > heroHtml.indexOf('src="content.js"'));

// The API card builds JSON from content.js: run it against the real content and parse what it renders.
(function () {
  var src = read("hero-api.js"), texts = [];
  var stub = function () {
    return { appendChild: function () {}, setAttribute: function () {}, addEventListener: function () {}, classList: { add: function () {}, remove: function () {} }, style: {},
      set textContent(v) { texts.push(v); }, get textContent() { return ""; } };
  };
  var doc = { getElementById: stub, createElement: stub };
  var win = { CONTENT: C, matchMedia: function () { return { matches: true }; } }; // reduced motion: renders instantly
  try {
    vm.runInNewContext(src, { window: win, document: doc, JSON: JSON, Math: Math, setTimeout: setTimeout, requestAnimationFrame: function () {}, cancelAnimationFrame: function () {} });
    var headAt = -1;
    texts.forEach(function (t, i) { if (typeof t === "string" && t.indexOf("HTTP 200 OK") === 0) { headAt = i; } });
    var body = texts.slice(headAt + 1).filter(function (t) { return typeof t === "string"; }).join("");
    var data = JSON.parse(body);
    check("API card 'me' response is valid JSON", true);
    check("API card shows the name from content.js", data.name === C.name, data.name);
    check("API card hides placeholder values", body.indexOf("[[") === -1);
    check("API card stack matches content.js stack", JSON.stringify(data.stack) === JSON.stringify(C.stack));
  } catch (e) { check("API card renders valid JSON from content.js", false, e.message); }
})();

/* ---------- no-JavaScript fallback ---------- */
var noscript = (html.match(/<noscript>([\s\S]*?)<\/noscript>/) || [, ""])[1];
visible.forEach(function (p) { check("noscript lists project " + p.name, noscript.indexOf(p.name) > -1); });
C.experience.filter(function (j) { return !isPh(j.title) && j.org && j.org !== "Professional development"; }).forEach(function (j) {
  check("noscript lists role " + j.title, noscript.indexOf(j.title) > -1);
});
var ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/), ld = null;
try { ld = JSON.parse(ldMatch[1]); } catch (e) { ld = null; }
check("structured data parses", !!ld);
check("structured data email matches content.js", !!ld && ld.mainEntity.email === "mailto:" + C.links.email);
check("structured data links match content.js", !!ld && ld.mainEntity.sameAs.indexOf(C.links.linkedin) > -1 && ld.mainEntity.sameAs.indexOf(C.links.github) > -1);
check("sitemap has a valid lastmod date", /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(read("sitemap.xml")));

/* ---------- stacked project cards ---------- */
var stackCss = read("styles.css");
check("styles.css makes project slots sticky", /\.bento\.stack \.pslot \{[^}]*position: sticky/.test(stackCss));
check("stacking only on large screens", /@media \(min-width: 900px\) and \(min-height: 600px\) \{(?:\s|\/\*[\s\S]*?\*\/)*\.bento\.stack/.test(stackCss));
check("script.js uses the same breakpoint as the CSS", read("script.js").indexOf('matchMedia("(min-width: 900px) and (min-height: 600px)")') > -1);

/* ---------- index.html <-> script.js ---------- */
var script = read("script.js");
var ids = {};
html.replace(/\sid="([^"]+)"/g, function (_, id) { ids[id] = (ids[id] || 0) + 1; });
Object.keys(ids).forEach(function (id) { check("id '" + id + "' is unique", ids[id] === 1); });
var used = {};
script.replace(/\$\("([^"]+)"\)/g, function (_, id) { used[id] = true; });
Object.keys(used).forEach(function (id) { check("index.html has #" + id + " (used by script.js)", !!ids[id]); });
html.replace(/href="#([^"]+)"/g, function (_, id) { check("in-page link #" + id + " has a target", !!ids[id]); });
html.replace(/(?:src|href)="([^"#][^"]*)"/g, function (_, f) {
  if (/^[a-z]+:/i.test(f)) { return; }
  check("local file " + f + " exists", fs.existsSync(path.join(ROOT, f)));
});
check("index.html loads content.js before script.js", html.indexOf('src="content.js"') > -1 && html.indexOf('src="content.js"') < html.indexOf('src="script.js"'));

/* ---------- hero gradient ---------- */
// hero-gradient.js parses these tokens as hex colours, in both themes.
var css = read("styles.css");
["--bg", "--g-a", "--g-b", "--g-c"].forEach(function (t) {
  var re = new RegExp(t + ":\s*([^;]+);", "g"), m, n = 0;
  while ((m = re.exec(css))) { n++; check("styles.css " + t + " is a hex colour", /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(m[1].trim()), m[1]); }
  check("styles.css defines " + t + " for light and dark", n >= 2, n + " definition(s)");
});
check("index.html has the hero gradient canvas", /<canvas[^>]+id="heroGl"/.test(html));
check("hero-gradient.js loads after script.js", html.indexOf('src="hero-gradient.js"') > html.indexOf('src="script.js"'));

check("printing shows the sections that fade in on scroll",
  /@media print \{[\s\S]*?\.fade, \.fade\.in \{ opacity: 1;/.test(read("styles.css")));
check("printing shows the headings that slide in on scroll",
  /@media print \{[\s\S]*?\.rw > span \{ transform: none;/.test(read("styles.css")));

/* ---------- optional: external links ---------- */
function done() {
  console.log((failures ? "\n" : "") + passes + " passed, " + failures + " failed");
  process.exit(failures ? 1 : 0);
}
if (!ONLINE) { done(); }
else {
  var urls = [C.links.github].concat(visible.map(function (p) { return p.github; }), visible.map(function (p) { return p.demo; }))
    .filter(function (u) { return isStr(u) && !isPh(u); });
  Promise.all(urls.map(function (u) {
    return fetch(u, { method: "HEAD", redirect: "follow" })
      .then(function (r) { check("link responds: " + u, r.ok, "HTTP " + r.status); })
      .catch(function (e) { check("link responds: " + u, false, e.message); });
  })).then(done);
  // LinkedIn blocks automated requests (HTTP 999), so it is not checked here.
}
