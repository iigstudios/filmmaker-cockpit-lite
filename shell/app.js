// Filmmaker Cockpit demo shell.
//
// Renders window.COCKPIT_DATA (snapshots.js) into the page skeleton:
// headline stats, approvals strip, one card per system, North Star.
// Check-off state is kept as an append-only event log in localStorage,
// mirroring the item-state shape in ../snapshot-contract.md section 6:
// the current state of an item is its latest event, keyed to the item
// itself, never to a list position.

(function () {
  "use strict";

  var DATA = window.COCKPIT_DATA;
  var STORE_KEY = "filmmaker-cockpit-item-events-v1";
  var STALE_HOURS = DATA.staleAfterHours || 24;

  // ---------- item state (append-only events) ----------

  function loadEvents() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function appendEvent(ev) {
    var events = loadEvents();
    events.push(ev);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(events)); } catch (e) {}
  }

  function latestState(key) {
    var events = loadEvents();
    var state = "active";
    for (var i = 0; i < events.length; i++) {
      if (events[i].key === key) state = events[i].state;
    }
    return state;
  }

  function normalize(text) {
    return String(text).toLowerCase().trim().replace(/\s+/g, " ");
  }

  function waitingKey(systemKey, text) {
    return "waiting:" + systemKey + ":" + normalize(text);
  }

  function actionKey(text) {
    return "action:" + normalize(text);
  }

  function setItemState(key, kind, label, state) {
    appendEvent({ key: key, kind: kind, state: state, label: label, at: new Date().toISOString() });
    render();
  }

  // ---------- formatting helpers ----------

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ageHours(iso) {
    return (Date.now() - new Date(iso).getTime()) / 3600000;
  }

  function ageLabel(iso) {
    var h = ageHours(iso);
    if (h < 1) return Math.max(1, Math.round(h * 60)) + "m ago";
    if (h < 48) return Math.round(h) + "h ago";
    return Math.round(h / 24) + "d ago";
  }

  function fmtTime(iso) {
    var d = new Date(iso);
    return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  function isStale(sys) {
    return ageHours(sys.takenAt) > STALE_HOURS;
  }

  function parseNum(v) {
    if (typeof v !== "string") return null;
    var m = v.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }

  function deltaHtml(current, previousList, label) {
    if (!previousList) return "";
    var prev = null;
    for (var i = 0; i < previousList.length; i++) {
      if (previousList[i].label === label) { prev = previousList[i]; break; }
    }
    if (!prev) return "";
    var c = parseNum(current), p = parseNum(prev.value);
    if (c === null || p === null) return "";
    var diff = c - p;
    if (diff === 0) return '<span class="delta same">no change since last snapshot</span>';
    var cls = diff > 0 ? "up" : "down";
    var arrow = diff > 0 ? "&#9650;" : "&#9660;";
    var mag = Math.abs(diff);
    var magStr = (mag % 1 === 0) ? String(mag) : mag.toFixed(1);
    return '<span class="delta ' + cls + '">' + arrow + " " + esc(magStr) + " since last snapshot</span>";
  }

  function money(n) {
    return "$" + n.toLocaleString("en-US");
  }

  // ---------- approvals strip ----------

  function allWaiting() {
    var items = [];
    DATA.systems.forEach(function (sys, si) {
      (sys.waiting || []).forEach(function (w, wi) {
        items.push({
          text: w.text, due: w.due || null, dueLabel: w.dueLabel || null,
          systemKey: sys.systemKey, systemLabel: sys.label,
          key: waitingKey(sys.systemKey, w.text), order: si * 100 + wi
        });
      });
    });
    items.sort(function (a, b) {
      if (a.due && b.due) return a.due < b.due ? -1 : (a.due > b.due ? 1 : a.order - b.order);
      if (a.due) return -1;
      if (b.due) return 1;
      return a.order - b.order;
    });
    return items;
  }

  function activeWaiting() {
    return allWaiting().filter(function (it) { return latestState(it.key) === "active"; });
  }

  // ---------- render ----------

  function renderHeadline() {
    var systems = DATA.systems;
    var stale = systems.filter(isStale);
    var waiting = activeWaiting();
    var ns = DATA.northStar;
    var pct = ns.goalMonthly > 0 ? Math.round((ns.currentMonthly / ns.goalMonthly) * 1000) / 10 : 0;

    var stats = [
      { big: String(systems.length), lbl: "systems reporting; " + (systems.length - stale.length) + " fresh, " + stale.length + " stale" },
      { big: String(waiting.length), lbl: "items waiting on you, all systems", alert: waiting.length > 0 },
      { big: String(stale.length), lbl: stale.length ? "stale: " + stale.map(function (s) { return s.label; }).join(", ") : "nothing stale", alert: stale.length > 0 },
      { big: pct + "%", lbl: "of the North Star goal; " + money(ns.currentMonthly) + " of " + money(ns.goalMonthly) + " a month" }
    ];

    document.getElementById("headline").innerHTML = stats.map(function (s) {
      return '<div class="stat' + (s.alert ? " alert" : "") + '"><span class="big">' + esc(s.big) +
        '</span><span class="lbl">' + esc(s.lbl) + "</span></div>";
    }).join("");

    var newest = systems.reduce(function (acc, s) {
      return new Date(s.takenAt) > new Date(acc) ? s.takenAt : acc;
    }, systems[0].takenAt);
    if (new Date(ns.takenAt) > new Date(newest)) newest = ns.takenAt;
    document.getElementById("last-refreshed").textContent =
      "Last refreshed " + fmtTime(newest) + " · " + ageLabel(newest);
  }

  function checkboxLi(item, kind) {
    var state = latestState(item.key);
    var done = state !== "active";
    var li = document.createElement("li");
    if (done) li.className = "done";
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = done;
    cb.setAttribute("aria-label", "Mark done: " + item.text);
    cb.addEventListener("change", function () {
      setItemState(item.key, kind, item.text, cb.checked ? "done" : "active");
    });
    li.appendChild(cb);
    var span = document.createElement("span");
    span.className = "item-text";
    span.textContent = item.text;
    li.appendChild(span);
    return { li: li, span: span };
  }

  function renderStrip() {
    var strip = document.getElementById("approvals-strip");
    strip.innerHTML = "";
    var items = allWaiting();
    var visible = 0;
    items.forEach(function (it) {
      if (latestState(it.key) !== "active") return;
      visible++;
      var built = checkboxLi(it, "waiting");
      var sys = document.createElement("span");
      sys.className = "sys";
      sys.textContent = it.systemLabel;
      built.li.appendChild(sys);
      if (it.due) {
        var due = document.createElement("span");
        due.className = "due";
        due.textContent = it.dueLabel || it.due;
        built.li.appendChild(due);
      }
      strip.appendChild(built.li);
    });
    document.getElementById("strip-count").textContent = visible ? String(visible) : "";
    document.getElementById("strip-empty").hidden = visible !== 0;
  }

  function metricHtml(m, previousMetrics) {
    var sub = m.sub ? '<span class="ms">' + esc(m.sub) + "</span>" : "";
    var delta = deltaHtml(m.value, previousMetrics, m.label);
    return '<div class="metric"><span class="mv">' + esc(m.value) + '</span><span class="ml">' +
      esc(m.label) + "</span>" + sub + (delta ? "<span>" + delta + "</span>" : "") + "</div>";
  }

  function renderCards() {
    var wrap = document.getElementById("cards");
    wrap.innerHTML = "";
    DATA.systems.forEach(function (sys) {
      var stale = isStale(sys);
      var card = document.createElement("article");
      card.className = "card" + (stale ? " stale" : "");

      var head = '<div class="card-head"><h3>' + esc(sys.label) + '</h3><div class="badges">' +
        '<span class="badge status-' + esc(sys.status) + '">' + esc(sys.status) + "</span>" +
        (sys.evidence ? '<span class="badge">' + esc(sys.evidence) + "</span>" : "") +
        (stale ? '<span class="badge stale-badge">STALE</span>' : "") +
        "</div></div>";
      var html = head +
        '<p class="status-label">' + esc(sys.statusLabel) + "</p>" +
        '<div class="metrics">' + sys.metrics.map(function (m) {
          return metricHtml(m, sys.previousMetrics);
        }).join("") + "</div>";

      var lines = [];
      if (sys.cost) lines.push('<p><span class="k">Cost</span>' + esc(sys.cost) + "</p>");
      if (sys.queue) lines.push('<p><span class="k">In flight</span>' + esc(sys.queue) + "</p>");
      if (sys.risk) lines.push('<p><span class="k">Risk</span>' + esc(sys.risk) + "</p>");
      if (lines.length) html += '<div class="lines">' + lines.join("") + "</div>";
      if (sys.note) html += '<p class="note">' + esc(sys.note) + "</p>";
      card.innerHTML = html;

      if (sys.waiting && sys.waiting.length) {
        var ul = document.createElement("ul");
        ul.className = "waiting-list";
        sys.waiting.forEach(function (w) {
          var item = { text: w.text, key: waitingKey(sys.systemKey, w.text) };
          ul.appendChild(checkboxLi(item, "waiting").li);
        });
        card.appendChild(ul);
      }

      var asof = document.createElement("p");
      asof.className = "asof";
      asof.textContent = "As of " + fmtTime(sys.takenAt) + " · " + ageLabel(sys.takenAt) +
        (stale ? " · STALE, older than the " + STALE_HOURS + "h threshold" : "") +
        " · Source: " + sys.source;
      card.appendChild(asof);
      wrap.appendChild(card);
    });
  }

  function renderNorthStar() {
    var ns = DATA.northStar;
    var pct = ns.goalMonthly > 0 ? (ns.currentMonthly / ns.goalMonthly) * 100 : 0;
    var pctLabel = (Math.round(pct * 10) / 10) + "%";
    var el = document.getElementById("north-star");

    var html =
      '<p class="ns-goal">' + esc(ns.goalLabel) + "</p>" +
      '<div class="ns-progress-track"><div class="ns-progress-fill" style="width:' +
        Math.min(100, Math.max(0, pct)) + '%"></div></div>' +
      '<p class="ns-meta">' + money(ns.currentMonthly) + " verified this month · " + pctLabel +
        " of " + money(ns.goalMonthly) + " · " + esc(ns.targetLabel) +
        " · As of " + fmtTime(ns.takenAt) + " (" + ageLabel(ns.takenAt) + ") · Source: " + esc(ns.source) + "</p>" +
      '<div class="ns-indicators">' + ns.leadingIndicators.map(function (m) {
        return metricHtml(m, null);
      }).join("") + "</div>" +
      (ns.note ? '<p class="note">' + esc(ns.note) + "</p>" : "");
    el.innerHTML = html;

    var ul = document.createElement("ul");
    ul.className = "ns-actions";
    ns.dailyActions.forEach(function (a) {
      var item = { text: a.text, key: actionKey(a.text) };
      var built = checkboxLi(item, "action");
      var cat = document.createElement("span");
      cat.className = "cat";
      cat.textContent = a.category;
      built.li.appendChild(cat);
      if (a.detail) {
        var det = document.createElement("span");
        det.className = "detail";
        det.textContent = a.detail;
        built.span.appendChild(document.createElement("br"));
        built.span.appendChild(det);
      }
      ul.appendChild(built.li);
    });
    el.appendChild(ul);
  }

  function renderArchive() {
    var list = document.getElementById("archive-list");
    list.innerHTML = "";
    var events = loadEvents();
    var latest = {};
    events.forEach(function (ev) { latest[ev.key] = ev; });
    var cleared = Object.keys(latest).filter(function (k) { return latest[k].state !== "active"; });
    document.getElementById("archive-empty").hidden = cleared.length !== 0;
    cleared.forEach(function (key) {
      var ev = latest[key];
      var li = document.createElement("li");
      var span = document.createElement("span");
      span.className = "item-text";
      span.textContent = ev.label + "  (" + ev.state + ")";
      li.appendChild(span);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Restore";
      btn.addEventListener("click", function () {
        setItemState(ev.key, ev.kind, ev.label, "active");
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function render() {
    renderHeadline();
    renderStrip();
    renderCards();
    renderNorthStar();
    renderArchive();
  }

  document.getElementById("studio-name").textContent = DATA.studioName + " · Filmmaker Cockpit";
  document.getElementById("archive-toggle").addEventListener("click", function () {
    var main = document.getElementById("main-view");
    var arch = document.getElementById("archive-view");
    var showingArchive = !arch.hidden;
    arch.hidden = showingArchive;
    main.hidden = !showingArchive;
    this.textContent = showingArchive ? "Archive view" : "Back to panel";
  });

  render();
})();
