const lines = [
  {
    id: "blue", name: "Blue Line", number: "LINE 1", color: "#0875d1", colorName: "Blue",
    from: "Dakshineswar", to: "Shahid Khudiram", status: "Short-turn", statusKind: "alert",
    stations: ["Dakshineswar", "Baranagar", "Noapara", "Dum Dum", "Belgachia", "Shyambazar", "Shobhabazar Sutanuti", "Girish Park", "Mahatma Gandhi Road", "Central", "Chandni Chowk", "Esplanade", "Park Street", "Maidan", "Rabindra Sadan", "Netaji Bhavan", "Jatin Das Park", "Kalighat", "Rabindra Sarobar", "Mahanayak Uttam Kumar", "Netaji", "Masterda Surya Sen", "Gitanjali", "Kavi Nazrul", "Shahid Khudiram"],
    note: "Blue Line trains currently terminate at Shahid Khudiram. The Kavi Subhash Blue Line station is not in passenger service.",
    source: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/128",
    sourceLabel: "Metro Railway timetable & notice"
  },
  {
    id: "green", name: "Green Line", number: "LINE 2", color: "#07825a", colorName: "Green",
    from: "Howrah Maidan", to: "Salt Lake Sector V", status: "Live updates unavailable", statusKind: "quiet",
    stations: ["Howrah Maidan", "Howrah", "Mahakaran", "Esplanade", "Sealdah", "Phoolbagan", "Salt Lake Stadium", "Bengal Chemical", "City Centre", "Central Park", "Karunamoyee", "Salt Lake Sector V"],
    note: "Connected east–west route with a transfer to the Blue Line at Esplanade.",
    source: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/129",
    sourceLabel: "Metro Railway timetable"
  },
  {
    id: "purple", name: "Purple Line", number: "LINE 3", color: "#7651bb", colorName: "Purple",
    from: "Joka", to: "Majerhat", status: "Live updates unavailable", statusKind: "quiet",
    stations: ["Joka", "Thakurpukur", "Sakherbazar", "Behala Chowrasta", "Behala Bazar", "Taratala", "Majerhat"],
    note: "Passenger service currently runs between Joka and Majerhat.",
    source: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/130",
    sourceLabel: "Metro Railway timetable"
  },
  {
    id: "yellow", name: "Yellow Line", number: "LINE 4", color: "#b88908", colorName: "Yellow",
    from: "Noapara", to: "Jai Hind (Airport)", status: "Live updates unavailable", statusKind: "quiet",
    stations: ["Noapara", "Dum Dum Cantonment", "Jessore Road", "Jai Hind (Airport)"],
    note: "Change to the Blue Line at Noapara.",
    source: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/132",
    sourceLabel: "Metro Railway timetable"
  },
  {
    id: "orange", name: "Orange Line", number: "LINE 6", color: "#dc663d", colorName: "Orange",
    from: "Kavi Subhash", to: "Beleghata", status: "Service status unverified", statusKind: "quiet",
    stations: ["Kavi Subhash", "Satyajit Ray", "Jyotirindra Nandi", "Kavi Sukanta", "Hemanta Mukhopadhyay", "VIP Bazar", "Ritwik Ghatak", "Barun Sengupta", "Beleghata"],
    note: "Metro Railway announced no passenger service on 29–31 December 2026. The official post did not state a reason. No later passenger-service notice is confirmed here.",
    source: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/131",
    sourceLabel: "Official Orange Line timetable",
    noticeSource: "https://x.com/metrorailwaykol"
  }
];

const lineById = Object.fromEntries(lines.map(line => [line.id, line]));
const interchangeNames = new Set(["Noapara", "Esplanade"]);
let routeSubstitution = null;
let latestOfficialUpdates = [];

// Official Metro Railway chainage tables, in kilometres. Blue Line values are
// measured from Dum Dum; the other line tables use their own line references.
// Entries use the names shown in the station picker and route planner.
const lineChainageKm = {
  blue: {
    "Dakshineswar": -6.230, "Baranagar": -4.471, "Noapara": -2.088, "Dum Dum": 0,
    "Belgachia": 2.151, "Shyambazar": 3.776, "Shobhabazar Sutanuti": 4.704,
    "Girish Park": 5.704, "Mahatma Gandhi Road": 6.471, "Central": 7.508,
    "Chandni Chowk": 8.105, "Esplanade": 8.810, "Park Street": 9.618,
    "Maidan": 10.345, "Rabindra Sadan": 11.361, "Netaji Bhavan": 12.209,
    "Jatin Das Park": 13.242, "Kalighat": 13.863, "Rabindra Sarobar": 15.106,
    "Mahanayak Uttam Kumar": 16.450, "Netaji": 18.264, "Masterda Surya Sen": 19.986,
    "Gitanjali": 21.039, "Kavi Nazrul": 22.284, "Shahid Khudiram": 23.559
  },
  green: {
    "Salt Lake Sector V": 0, "Karunamoyee": 1.225, "Central Park": 2.031,
    "City Centre": 2.936, "Bengal Chemical": 4.090, "Salt Lake Stadium": 4.880,
    "Phoolbagan": 6.578, "Sealdah": 8.885, "Esplanade": 11.516,
    "Mahakaran": 12.394, "Howrah": 14.600, "Howrah Maidan": 15.657
  },
  purple: {
    "Joka": -0.005, "Thakurpukur": 1.450, "Sakherbazar": 2.671,
    "Behala Chowrasta": 4.124, "Behala Bazar": 5.459, "Taratala": 6.495,
    "Majerhat": 7.745
  },
  yellow: {
    "Noapara": 0, "Dum Dum Cantonment": 2.835,
    "Jessore Road": 5.125, "Jai Hind (Airport)": 6.249
  },
  orange: {
    "Kavi Subhash": 0.970, "Satyajit Ray": 2.860, "Jyotirindra Nandi": 4.250,
    "Kavi Sukanta": 5.320, "Hemanta Mukhopadhyay": 6.370, "VIP Bazar": 7.650,
    "Ritwik Ghatak": 8.570, "Barun Sengupta": 9.820, "Beleghata": 10.760
  }
};

// Straight-line distances are approximate and OSM-backed via Mapcarta station
// coordinates. These are fallback access estimates, never walking distances.
// References: https://mapcarta.com/N13088485702 (Barun Sengupta),
// https://mapcarta.com/N7976140072 (Phoolbagan), and
// https://mapcarta.com/N7976140069 (Salt Lake Stadium).
const nearestActiveAlternatives = {
  "Kavi Subhash": [{ station: "Shahid Khudiram", km: 0.9 }],
  "Satyajit Ray": [{ station: "Shahid Khudiram", km: 2.1 }],
  "Jyotirindra Nandi": [{ station: "Shahid Khudiram", km: 3.4 }],
  "Kavi Sukanta": [{ station: "Shahid Khudiram", km: 4.5 }],
  "Hemanta Mukhopadhyay": [{ station: "Shahid Khudiram", km: 5.5 }],
  "VIP Bazar": [{ station: "Phoolbagan", km: 5.3 }],
  "Ritwik Ghatak": [{ station: "Phoolbagan", km: 4.4 }],
  "Barun Sengupta": [
    { station: "Salt Lake Stadium", km: 3.282 },
    { station: "Phoolbagan", km: 3.282 }
  ],
  "Beleghata": [{ station: "Salt Lake Stadium", km: 2.5 }]
};

function kolkataDayKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = type => parts.find(item => item.type === type)?.value || "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function isOrangeClosed(date = new Date()) {
  const key = kolkataDayKey(date);
  return key >= "2026-12-29" && key <= "2026-12-31";
}

function orangeServiceWindow(date = new Date()) {
  const key = kolkataDayKey(date);
  if (key >= "2026-12-29" && key <= "2026-12-31") return "suspended";
  if (key > "2026-12-31") return "unverified";
  const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", weekday: "short" }).format(date);
  return weekday === "Sat" || weekday === "Sun" ? "weekend" : "weekday";
}

function lineIsAvailable(line, date = new Date()) {
  if (line.id !== "orange") return true;
  return orangeServiceWindow(date) === "weekday";
}

function formatDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", month: "short", day: "numeric" }).format(date);
}

function initDate() {
  document.querySelector("#today-label").textContent = `Device date · ${formatDay()}`;
  document.querySelector("#year").textContent = new Date().getFullYear();
}

function initThemeToggle() {
  const button = document.querySelector("#theme-toggle");
  if (!button) return;
  const stored = (() => {
    try { return localStorage.getItem("metroline-theme"); }
    catch { return null; }
  })();
  const preferred = window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const applyTheme = theme => {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    button.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
    button.title = `Switch to ${isDark ? "light" : "dark"} mode`;
    button.querySelector(".theme-symbol").textContent = isDark ? "☀" : "☾";
    button.querySelector(".theme-label").textContent = isDark ? "Light" : "Dark";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#111a15" : "#f7f8f5");
  };
  applyTheme(stored === "dark" || stored === "light" ? stored : preferred);
  button.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    try { localStorage.setItem("metroline-theme", theme); } catch {}
  });
}

function renderNotices() {
  const today = kolkataDayKey();
  const notices = [];
  if (isOrangeClosed()) {
    notices.push({
      lineId: "orange", icon: "!", kind: "", title: "Orange Line · no passenger service today",
      text: "Metro Railway announced no passenger service between Kavi Subhash and Beleghata on 29–31 December 2026. The notice gave no reason; check for a newer official update before travelling.",
      date: "Official post · 29–31 Dec 2026",
      source: lineById.orange.noticeSource
    });
  } else if (orangeServiceWindow() === "unverified") {
    notices.push({
      lineId: "orange", icon: "!", kind: "", title: "Orange Line · passenger service not confirmed",
      text: "Metro Railway’s published no-service notice covered 29–31 December 2026. No later passenger-service confirmation is shown here, so this line stays out of route results.",
      date: "Check the official account for a newer notice",
      source: lineById.orange.noticeSource
    });
  }
  notices.push({
      lineId: "blue", icon: "↘", kind: "notice-red", title: "Blue Line · trains turn back at Shahid Khudiram",
      text: "The Shahid Khudiram–Kavi Subhash section is suspended until further notice. Kavi Subhash’s Blue Line platforms are closed.",
      date: "Metro Railway notice · since 28 Jul 2025"
    });
  const root = document.querySelector("#notice-stack");
  root.innerHTML = notices.map(notice => {
    const line = lineById[notice.lineId];
    const extraLine = notice.extraLineId ? lineById[notice.extraLineId] : null;
    return `<article class="notice-card ${notice.kind}">
      <div class="notice-icon" aria-hidden="true">${notice.icon}</div>
      <div class="notice-body"><div class="notice-title"><span class="notice-line" style="background:${line.color}">${line.colorName}</span>${extraLine ? `<span class="notice-line" style="background:${extraLine.color}">${extraLine.colorName}</span>` : ""}${notice.title}</div><p>${notice.text}</p></div>
      <a class="notice-time" href="${notice.source || line.source}" target="_blank" rel="noopener noreferrer">${notice.date} ↗</a>
    </article>`;
  }).join("");
}

function renderLineSchedules(update = null) {
  const root = document.querySelector("#line-schedule-grid");
  if (!root) return;
  const schedules = window.METROLINE_SCHEDULES || [];
  root.innerHTML = schedules.map(schedule => {
    const line = lineById[schedule.lineId];
    if (!line) return "";
    let dayLabel = schedule.dayLabel;
    let first = schedule.first;
    let last = schedule.last;
    let note = schedule.note;
    if (line.id === "orange" && isOrangeClosed()) {
      dayLabel = "Passenger service suspended · 29–31 December";
      first = "No service";
      last = "No service";
      note = "Metro Railway’s notice did not give a reason. Check for a newer official update.";
    } else if (line.id === "orange" && orangeServiceWindow() === "unverified") {
      dayLabel = "Passenger service after the notice is unverified";
      first = "Not confirmed";
      last = "Not confirmed";
      note = "The last published weekday timetable listed 07:40 from Kavi Subhash / 08:10 from Beleghata first, and 20:20 / 20:45 last. Do not treat those as current until Metro Railway confirms service.";
    } else if (line.id === "orange" && orangeServiceWindow() === "weekend") {
      dayLabel = "No Saturday or Sunday service in the published timetable";
      first = "No service today";
      last = "No service today";
      note = "Weekday timetable departures are not shown as operating on weekends.";
    }
    const fresh = update?.timetables?.find(item => item.lineId === line.id);
    const newerReview = fresh?.reviewedAt && schedule.reviewed
      && fresh.reviewedAt > dateForComparison(schedule.reviewed);
    const reviewNote = newerReview
      ? `<p class="schedule-note schedule-warning">Metro Railway’s timetable page was updated ${escapeHtml(fresh.reviewedAt)}. Open the official page to review its latest PDF.</p>`
      : fresh?.ok && !fresh.reviewedAt
        ? `<p class="schedule-note schedule-warning">Official timetable page reached, but no review date was detected. Open its latest PDF before travelling.</p>`
        : fresh && !fresh.ok
          ? `<p class="schedule-note schedule-warning">Could not reach the timetable page. Showing the saved schedule reviewed ${escapeHtml(schedule.reviewed)} · <a href="${schedule.source}" target="_blank" rel="noopener noreferrer">open official page ↗</a></p>`
          : `<p class="schedule-note">Source page reviewed ${escapeHtml(schedule.reviewed)} · <a href="${schedule.source}" target="_blank" rel="noopener noreferrer">${escapeHtml(schedule.sourceLabel)} ↗</a></p>`;
    return `<article class="line-service-hours" style="--line-color:${line.color}">
      <h3>${line.name}</h3><p class="schedule-days">${escapeHtml(dayLabel)}</p>
      <dl><div><dt>First train</dt><dd>${escapeHtml(first)}</dd></div><div><dt>Last train</dt><dd>${escapeHtml(last)}</dd></div></dl>
      <p class="schedule-note">${escapeHtml(note)}</p>${reviewNote}
    </article>`;
  }).join("");
}

function dateForComparison(value) {
  const match = String(value || "").match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);
  if (!match) return "";
  const month = new Date(`${match[2]} 1, ${match[3]}`).getMonth() + 1;
  return `${match[3]}-${String(month).padStart(2, "0")}-${String(match[1]).padStart(2, "0")}`;
}

function safeUpdateUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ["mtp.indianrailways.gov.in", "pib.gov.in", "www.pib.gov.in"].includes(url.hostname)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function formatCheckedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "just now";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short"
  }).format(date) + " IST";
}

function renderOfficialUpdates(payload) {
  const root = document.querySelector("#official-update-feed");
  if (!root) return;
  const articles = Array.isArray(payload.articles) ? payload.articles : [];
  latestOfficialUpdates = articles;
  if (!articles.length) {
    root.hidden = false;
    const successfulSources = (payload.sources || []).filter(source => source.ok).length;
    root.innerHTML = successfulSources
      ? `<p class="official-update-empty">No matching service or project updates appeared in the sources reached. That does not confirm normal service; live train positions are not available.</p>`
      : `<p class="official-update-empty">No official release source could be reached. Saved notices and schedules remain visible; no current service condition can be inferred.</p>`;
  } else {
    root.hidden = false;
    root.innerHTML = `<div class="official-update-heading"><h3>Latest official updates</h3><span>Checked ${escapeHtml(formatCheckedAt(payload.checkedAt))}</span></div><div class="official-update-list">${articles.slice(0, 8).map(article => {
      const url = safeUpdateUrl(article.url);
      const category = { service: "Service", project: "Project", schedule: "Timetable", news: "Metro news" }[article.category] || "Metro news";
      const lineTags = (article.lineIds || []).map(id => lineById[id]).filter(Boolean)
        .map(line => `<span class="update-line-tag" style="--line-color:${line.color}">${line.name}</span>`).join("");
      return `<article class="official-update-card"><div class="official-update-meta"><span class="update-category ${article.category === "service" ? "service" : ""}">${category}</span>${lineTags}<span>${escapeHtml(article.publishedAt || article.source || "Official release")}</span></div><h4>${url ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${escapeHtml(article.title)} ↗</a>` : escapeHtml(article.title)}</h4><p>${escapeHtml(article.excerpt || "Open the official release for details.")}</p>${article.source ? `<small>${escapeHtml(article.source)}</small>` : ""}</article>`;
    }).join("")}</div>`;
  }
  renderStatusCards();
  renderLineCards();
  filterNetwork();
}

function describeRefreshResult(payload) {
  const sources = Array.isArray(payload.sources) ? payload.sources : [];
  const successful = sources.filter(source => source.ok).length;
  const timetables = Array.isArray(payload.timetables) ? payload.timetables : [];
  const scheduleCount = timetables.filter(item => item.ok).length;
  const alertCount = (payload.articles || []).filter(article => article.category === "service").length;
  const checked = formatCheckedAt(payload.checkedAt);
  const partial = successful < sources.length || scheduleCount < timetables.length;
  let message = partial
    ? `Reached ${successful}/${sources.length} official announcement sources and ${scheduleCount}/${timetables.length} timetable pages at ${checked}. Some sources could not be reached.`
    : `Reached ${successful} official announcement sources and ${scheduleCount} timetable pages at ${checked}.`;
  message += alertCount
    ? ` ${alertCount} service notice${alertCount === 1 ? "" : "s"} found in the reached releases.`
    : successful === 0
      ? " No official release source was reachable; saved notices remain visible."
      : " No matching service notice appeared in the reached releases; service is not confirmed normal.";
  return message + " Live train positions are not available.";
}

let xTimelineLoadPromise = null;
function loadOfficialTimeline() {
  const root = document.querySelector("#official-social-feed");
  if (!root) return;
  root.hidden = false;
  root.innerHTML = `<div class="social-feed-status" role="status">Loading the public Metro Railway timeline from X…</div><a class="twitter-timeline" data-dnt="true" data-theme="light" data-chrome="noheader nofooter" data-height="380" href="https://twitter.com/metrorailwaykol">Posts by Metro Railway Kolkata</a>`;
  const loadWidgets = () => {
    if (window.twttr?.widgets?.load) {
      window.twttr.widgets.load(root);
      const status = root.querySelector(".social-feed-status");
      if (status) status.textContent = "The official X timeline was requested. X may limit embedded posts; use the profile link if it stays blank.";
    } else {
      root.innerHTML = `<p class="social-feed-status">X did not load its timeline here. Use the official profile link above.</p>`;
    }
  };
  if (window.twttr?.widgets?.load) return loadWidgets();
  if (!xTimelineLoadPromise) {
    xTimelineLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
      window.setTimeout(() => reject(new Error("X timeline timed out")), 10_000);
    }).catch(() => null);
  }
  xTimelineLoadPromise.then(loadWidgets);
}

function initRefreshUpdates() {
  const button = document.querySelector("#refresh-data");
  const status = document.querySelector("#refresh-status");
  if (!button || !status) return;
  button.addEventListener("click", async () => {
    if (button.disabled) return;
    button.disabled = true;
    button.classList.add("is-refreshing");
    button.setAttribute("aria-busy", "true");
    status.textContent = "Refreshing official Metro Railway and PIB releases, timetable pages, and the X timeline…";
    loadOfficialTimeline();
    const controller = new AbortController();
    const requestTimeout = window.setTimeout(() => controller.abort(), 25_000);
    try {
      const response = await fetch("/api/updates?fresh=1", { cache: "no-store", headers: { Accept: "application/json" }, signal: controller.signal });
      if (response.status === 404) throw new Error("UPDATE_ENDPOINT_MISSING");
      if (!response.ok) throw new Error("UPDATE_ENDPOINT_ERROR");
      if (!response.headers.get("content-type")?.includes("application/json")) throw new Error("UPDATE_ENDPOINT_NOT_JSON");
      const payload = await response.json();
      renderOfficialUpdates(payload);
      renderLineSchedules(payload);
      status.textContent = describeRefreshResult(payload);
    } catch (error) {
      if (error.message === "UPDATE_ENDPOINT_MISSING" || error.message === "UPDATE_ENDPOINT_NOT_JSON") {
        status.textContent = "This deployment has no working /api/updates endpoint. Deploy the latest code as a Render Web Service with npm start; a Static Site can’t retrieve the official updates.";
      } else if (error.name === "AbortError") {
        status.textContent = "The update check timed out. Saved notices and schedules remain visible; try again or check Metro Railway’s official updates.";
      } else if (error.message === "UPDATE_ENDPOINT_ERROR") {
        status.textContent = "The update service returned an error. New information was not retrieved; saved notices and schedules remain visible.";
      } else {
        status.textContent = "Could not connect to /api/updates. New information was not retrieved; saved notices remain visible. Check that the Node Web Service is running.";
      }
    } finally {
      window.clearTimeout(requestTimeout);
      button.disabled = false;
      button.classList.remove("is-refreshing");
      button.removeAttribute("aria-busy");
    }
  });
}

function renderStatusCards() {
  const root = document.querySelector("#line-status-grid");
  root.innerHTML = lines.map(line => {
    const hasAlert = latestOfficialUpdates.some(update => update.category === "service" && update.lineIds?.includes(line.id));
    const state = hasAlert ? "Published notice listed below" : line.id === "orange" && orangeServiceWindow() === "unverified" ? "Passenger service unverified" : line.id === "orange" && !lineIsAvailable(line) ? "No train service today" : "Live status unavailable";
    const kind = hasAlert ? "stop" : line.id === "orange" ? "quiet" : line.statusKind;
    const statusRoute = line.id === "blue" ? "Service to Shahid Khudiram" : `${line.from} ↔ ${line.to}`;
    const statusName = line.id === "blue" ? "Published short-turn" : line.id === "orange" && orangeServiceWindow() === "suspended" ? "No service · Dec 29–31" : line.id === "orange" && orangeServiceWindow() === "unverified" ? "Service not confirmed" : line.id === "orange" && orangeServiceWindow() === "weekend" ? "No weekend service" : line.id === "orange" ? "Published weekday service" : "Listed passenger route";
    return `<a class="status-card" href="#line-${line.id}" style="--line-color:${line.color}">
      <div class="status-top"><span class="line-pill"><i class="line-dot"></i>${line.name}</span><span class="line-number">${line.number}</span></div>
      <div class="status-name">${statusName}</div>
      <div class="status-route">${statusRoute}</div>
      <div class="status-state ${kind}"><i class="state-dot"></i>${state}</div>
    </a>`;
  }).join("");
}

function renderFilters() {
  const root = document.querySelector("#line-filter");
  const chips = [{ id: "all", label: "All lines", count: lines.length }, ...lines.map(line => ({ id: line.id, label: line.name, count: line.stations.length }))];
  root.innerHTML = chips.map((chip, index) => `<button type="button" class="filter-chip ${index === 0 ? "selected" : ""}" data-line-filter="${chip.id}" aria-pressed="${index === 0}">${chip.label}<span class="filter-count">${chip.count}</span></button>`).join("");
  root.addEventListener("click", event => {
    const button = event.target.closest("[data-line-filter]");
    if (!button) return;
    root.querySelectorAll(".filter-chip").forEach(chip => {
      const selected = chip === button;
      chip.classList.toggle("selected", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    filterNetwork();
  });
}

function renderLineCards() {
  const root = document.querySelector("#network-list");
  root.innerHTML = lines.map(line => {
    const lineStops = line.stations.map((station, index) => {
      const endpoint = index === 0 || index === line.stations.length - 1;
      const transfer = interchangeNames.has(station);
      return `<div class="route-stop ${endpoint ? "endpoint" : ""} ${transfer ? "transfer" : ""}" title="${station}${transfer ? " · interchange" : ""}"><i class="route-stop-mark"></i><span class="route-stop-name">${station}</span></div>`;
    }).join("");
    const stationChips = line.stations.map(station => `<span class="station-chip ${interchangeNames.has(station) ? "interchange" : ""}">${station}${interchangeNames.has(station) ? " · change" : ""}</span>`).join("");
    const warning = line.id === "blue"
      ? `<div class="line-card-warning warning-red">Blue Line trains terminate at Shahid Khudiram. Kavi Subhash Blue Line platforms are closed; no Blue ↔ Orange interchange is available there.</div>`
      : line.id === "orange" && isOrangeClosed()
        ? `<div class="line-card-warning">Official notice: no passenger service on 29–31 December 2026. No reason was stated in the post.</div>`
      : line.id === "orange" && orangeServiceWindow() === "unverified"
          ? `<div class="line-card-warning">Passenger service after the published 29–31 December 2026 notice has not been confirmed here, so this line is excluded from route results.</div>` : "";
    const liveStatus = line.id === "blue" ? "Published short-turn · live train positions unavailable" : line.id === "orange" && orangeServiceWindow() === "unverified" ? "Passenger service unverified · not used in route results" : "Live train positions unavailable";
    const hasAlert = latestOfficialUpdates.some(update => update.category === "service" && update.lineIds?.includes(line.id));
    const statusKind = line.id === "orange" ? "quiet" : hasAlert ? "stop" : line.statusKind;
    const lineStatus = hasAlert ? "Notice listed · check date" : line.id === "orange" && orangeServiceWindow() === "unverified" ? "Service unverified" : line.id === "orange" && orangeServiceWindow() === "suspended" ? "No service · Dec 29–31" : line.id === "orange" && orangeServiceWindow() === "weekend" ? "No weekend service" : line.id === "orange" ? "Weekday service listed" : line.status;
    return `<article class="line-card" id="line-${line.id}" data-line-card="${line.id}" data-search-text="${line.name} ${line.stations.join(" ")}" style="--line-color:${line.color}">
      <div class="line-card-top"><div class="line-identity"><i class="line-stripe"></i><div><h3 class="line-card-title">${line.name} <span class="line-number">${line.number}</span></h3><div class="line-card-endpoints">${line.from}<b>→</b>${line.to}</div></div></div><span class="line-status-label ${statusKind}"><i class="state-dot"></i>${lineStatus}</span></div>
      <div class="line-route-scroll" role="img" aria-label="${line.name} station route from ${line.from} to ${line.to}"><div class="line-route-track">${lineStops}</div></div>
      ${warning}
      <details class="line-card-details"><summary>All ${line.stations.length} stations <span>View station list</span></summary><div class="station-list">${stationChips}</div></details>
      <div class="line-card-foot">${liveStatus} · <a class="text-link" href="${line.source}" target="_blank" rel="noopener noreferrer">${line.sourceLabel} ↗</a></div>
    </article>`;
  }).join("");
}

function getAllStations() {
  return [...new Set(lines.flatMap(line => line.stations))];
}

function fillPlannerSelects() {
  const stations = getAllStations().sort((a, b) => a.localeCompare(b, "en"));
  const from = document.querySelector("#from-station");
  const to = document.querySelector("#to-station");
  from.value = "Howrah Maidan";
  to.value = "Salt Lake Sector V";
  attachStationAutocomplete(from, stations);
  attachStationAutocomplete(to, stations);
  document.querySelector("#swap-stations").addEventListener("click", () => {
    const previous = from.value;
    from.value = to.value;
    to.value = previous;
    routeSubstitution = null;
    document.querySelector("#route-result").classList.remove("visible");
    from.focus();
  });
  document.querySelector("#journey-form").addEventListener("submit", event => {
    event.preventDefault();
    routeSubstitution = null;
    from.closeStationSuggestions?.();
    to.closeStationSuggestions?.();
    showJourney(resolveStation(from.value, stations), resolveStation(to.value, stations));
  });
  document.querySelector("#route-result").addEventListener("click", event => {
    const button = event.target.closest("[data-route-origin], [data-route-destination]");
    if (!button) return;
    const isOrigin = button.hasAttribute("data-route-origin");
    const field = isOrigin ? from : to;
    const originalStation = button.dataset.originalStation;
    const replacementStation = isOrigin ? button.dataset.routeOrigin : button.dataset.routeDestination;
    const distanceKm = Number(button.dataset.straightLineKm);
    field.value = replacementStation;
    field.closeStationSuggestions?.();
    routeSubstitution = {
      fieldId: field.id,
      fieldName: isOrigin ? "starting station" : "destination",
      originalStation,
      replacementStation,
      straightLineKm: Number.isFinite(distanceKm) ? distanceKm : null
    };
    showJourney(resolveStation(from.value, stations), resolveStation(to.value, stations));
  });
}

function attachStationAutocomplete(input, stations) {
  const listbox = document.getElementById(input.getAttribute("aria-controls"));
  const field = input.closest(".station-field");
  const toggle = field.querySelector("[data-station-toggle]");
  const journeyForm = input.closest(".journey-form");
  let matches = [];
  let activeIndex = -1;
  const close = () => {
    listbox.hidden = true;
    input.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    activeIndex = -1;
  };
  input.closeStationSuggestions = close;
  const positionPopup = () => {
    if (listbox.hidden) return;
    const rect = input.getBoundingClientRect();
    const edge = 12;
    const gap = 8;
    const topbar = document.querySelector(".topbar");
    const topbarRect = topbar?.getBoundingClientRect();
    const safeTop = topbarRect && topbarRect.bottom > 0 && topbarRect.top <= edge
      ? Math.max(edge, topbarRect.bottom + 8)
      : edge;
    const mobileNav = document.querySelector(".mobile-nav");
    const navVisible = mobileNav && getComputedStyle(mobileNav).display !== "none";
    const navTop = navVisible ? mobileNav.getBoundingClientRect().top : window.innerHeight;
    const safeBottom = Math.min(window.innerHeight - edge, navTop - 8);
    const width = Math.min(Math.max(rect.width, 280), Math.max(220, window.innerWidth - edge * 2));
    const left = Math.max(edge, Math.min(rect.left, window.innerWidth - width - edge));
    const belowViewport = Math.max(0, safeBottom - rect.bottom - gap);
    const aboveViewport = Math.max(0, rect.top - gap - safeTop);
    const submit = journeyForm.querySelector(".button-plan").getBoundingClientRect();
    const overlapsSubmit = left < submit.right && left + width > submit.left;
    const belowSubmit = Math.max(0, submit.top - rect.bottom - gap);
    const below = overlapsSubmit ? Math.min(belowViewport, belowSubmit) : belowViewport;
    const openAbove = below < 176 && aboveViewport > below + 16;
    const available = openAbove ? aboveViewport : below;
    const maxHeight = Math.min(320, Math.max(0, available));

    listbox.style.position = "fixed";
    listbox.style.left = `${left}px`;
    listbox.style.width = `${width}px`;
    listbox.style.maxHeight = `${maxHeight}px`;
    listbox.style.top = `${openAbove ? Math.max(safeTop, rect.top - gap) : Math.min(safeBottom, rect.bottom + gap)}px`;
    listbox.style.bottom = "auto";
    listbox.style.transform = openAbove ? "translateY(-100%)" : "none";
  };
  const choose = station => {
    if (routeSubstitution?.fieldId === input.id && station !== routeSubstitution.replacementStation) {
      routeSubstitution = null;
    }
    input.value = station;
    close();
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const render = (showAll = false) => {
    const query = normalizeStationName(input.value);
    matches = showAll || !query
      ? [...stations]
      : stations.filter(station => normalizeStationName(station).includes(query));
    activeIndex = -1;
    if (!matches.length) {
      listbox.innerHTML = `<span class="station-suggestion-empty">No matching station</span>`;
    } else {
      listbox.innerHTML = matches.map((station, index) => `<button class="station-suggestion" id="${input.id}-option-${index}" type="button" role="option" aria-selected="false" data-station-option="${escapeHtml(station)}">${escapeHtml(station)}</button>`).join("");
    }
    listbox.scrollTop = 0;
    listbox.hidden = false;
    input.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-expanded", "true");
    positionPopup();
  };
  const setActive = index => {
    activeIndex = (index + matches.length) % matches.length;
    listbox.querySelectorAll("[role=option]").forEach((option, optionIndex) => {
      option.setAttribute("aria-selected", String(optionIndex === activeIndex));
    });
    const active = listbox.querySelector(`#${input.id}-option-${activeIndex}`);
    input.setAttribute("aria-activedescendant", active.id);
    active.scrollIntoView({ block: "nearest" });
  };
  input.addEventListener("focus", () => render(true));
  input.addEventListener("input", () => {
    if (routeSubstitution?.fieldId === input.id) routeSubstitution = null;
    render();
  });
  toggle.addEventListener("pointerdown", event => event.preventDefault());
  toggle.addEventListener("click", () => {
    if (listbox.hidden) {
      input.focus({ preventScroll: true });
      render(true);
    } else close();
  });
  input.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (listbox.hidden) render(true);
      if (!matches.length) return;
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActive(activeIndex < 0 ? (direction > 0 ? 0 : matches.length - 1) : activeIndex + direction);
    } else if (event.key === "Enter" && !listbox.hidden && activeIndex >= 0) {
      event.preventDefault();
      choose(matches[activeIndex]);
    } else if (event.key === "Escape") close();
  });
  listbox.addEventListener("pointerdown", event => event.preventDefault());
  listbox.addEventListener("click", event => {
    const option = event.target.closest("[data-station-option]");
    if (option) choose(option.dataset.stationOption);
  });
  document.addEventListener("pointerdown", event => {
    if (!field.contains(event.target)) close();
  }, true);
  window.addEventListener("resize", positionPopup);
  window.addEventListener("scroll", positionPopup, true);
  input.addEventListener("blur", () => window.setTimeout(close, 120));
}

function normalizeStationName(name) {
  return String(name || "").normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en");
}

function resolveStation(value, stations = getAllStations()) {
  const normalized = normalizeStationName(value);
  return stations.find(station => normalizeStationName(station) === normalized) || null;
}

// Only these same-platform connections are confirmed as passenger interchanges.
const interchanges = new Map([
  ["Noapara", new Set(["blue", "yellow"])],
  ["Esplanade", new Set(["blue", "green"])]
]);

function findRoute(origin, destination) {
  if (origin === destination) return { same: true };
  const activeLines = lines.filter(line => lineIsAvailable(line));
  const stationLines = new Map();
  activeLines.forEach(line => line.stations.forEach(station => {
    const ids = stationLines.get(station) || [];
    ids.push(line.id);
    stationLines.set(station, ids);
  }));
  const startLines = stationLines.get(origin) || [];
  if (!startLines.length || !(stationLines.get(destination) || []).length) return null;
  const queue = startLines.map(lineId => ({ station: origin, lineId, steps: [] }));
  let queueIndex = 0;
  const visited = new Set(queue.map(item => `${item.station}:${item.lineId}`));
  while (queueIndex < queue.length) {
    const item = queue[queueIndex++];
    if (item.station === destination) return item;
    const line = lineById[item.lineId];
    const stationIndex = line.stations.indexOf(item.station);
    for (const nextIndex of [stationIndex - 1, stationIndex + 1]) {
      if (nextIndex < 0 || nextIndex >= line.stations.length) continue;
      const nextStation = line.stations[nextIndex];
      const key = `${nextStation}:${line.id}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ ...item, station: nextStation, steps: [...item.steps, { lineId: line.id, from: item.station, to: nextStation }] });
      }
    }
    for (const otherId of interchanges.get(item.station) || []) {
      if (otherId === item.lineId || !(stationLines.get(item.station) || []).includes(otherId)) continue;
      const key = `${item.station}:${otherId}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ ...item, lineId: otherId, steps: [...item.steps, { transfer: true, station: item.station, fromLineId: item.lineId, toLineId: otherId }] });
      }
    }
  }
  return null;
}

function summarizeJourney(result, origin, destination) {
  const segments = [];
  for (const step of result.steps) {
    if (step.transfer) continue;
    const last = segments.at(-1);
    if (last && last.lineId === step.lineId && last.to === step.from) last.to = step.to;
    else segments.push({ lineId: step.lineId, from: step.from, to: step.to });
  }
  const stopCount = segments.reduce((total, segment) => {
    const line = lineById[segment.lineId];
    return total + Math.abs(line.stations.indexOf(segment.to) - line.stations.indexOf(segment.from));
  }, 0);
  const legDistances = segments.map(segment => {
    const chainage = lineChainageKm[segment.lineId];
    const from = chainage?.[segment.from];
    const to = chainage?.[segment.to];
    return Number.isFinite(from) && Number.isFinite(to) ? Math.abs(to - from) : null;
  });
  const totalDistanceKm = legDistances.every(Number.isFinite)
    ? legDistances.reduce((total, distance) => total + distance, 0)
    : null;
  return { segments, changes: Math.max(0, segments.length - 1), stopCount, legDistances, totalDistanceKm };
}

function metroCoordinate(station) {
  const coordinate = window.KOLKATA_METRO_STATION_COORDINATES?.[station];
  if (!Array.isArray(coordinate) || coordinate.length < 2) return null;
  const [latitude, longitude] = coordinate.map(Number);
  return Number.isFinite(latitude) && Number.isFinite(longitude) ? { latitude, longitude } : null;
}

function straightLineKilometres(fromStation, toStation) {
  const from = metroCoordinate(fromStation);
  const to = metroCoordinate(toStation);
  if (!from || !to) return null;
  const radians = degrees => degrees * Math.PI / 180;
  const latitudeDelta = radians(to.latitude - from.latitude);
  const longitudeDelta = radians(to.longitude - from.longitude);
  const a = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearbyRouteAlternatives(station, otherStation, field) {
  const candidates = new Map((nearestActiveAlternatives[station] || []).map(choice => [choice.station, choice.km]));
  const activeStations = [...new Set(lines.filter(line => lineIsAvailable(line)).flatMap(line => line.stations))];
  for (const candidate of activeStations) {
    if (candidate === station) continue;
    const km = straightLineKilometres(station, candidate);
    if (km !== null) candidates.set(candidate, km);
  }
  const choices = [...candidates.entries()]
    .map(([candidate, km]) => {
      const route = field === "origin" ? findRoute(candidate, otherStation) : findRoute(otherStation, candidate);
      return route ? { station: candidate, km } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.km - b.km);
  return choices.slice(0, 3);
}

function stationHasActiveService(station) {
  return lines.some(line => lineIsAvailable(line) && line.stations.includes(station));
}

function renderNearbyAlternatives(station, otherStation, field) {
  const choices = findNearbyRouteAlternatives(station, otherStation, field);
  if (!choices.length) return "";
  const label = field === "origin" ? "starting station" : "destination";
  return `<div class="route-alternatives"><p>Closest currently served ${label} options · straight-line estimates, not walking distances:</p><div class="route-alternative-options">${choices.map(choice => {
    const distance = choice.km.toFixed(1);
    const dataName = field === "origin" ? "data-route-origin" : "data-route-destination";
    return `<button type="button" class="route-alternative-button" ${dataName}="${escapeHtml(choice.station)}" data-original-station="${escapeHtml(station)}" data-straight-line-km="${choice.km.toFixed(2)}">${escapeHtml(choice.station)} <span>~${distance} km direct</span></button>`;
  }).join("")}</div></div>`;
}

function showJourney(origin, destination) {
  const root = document.querySelector("#route-result");
  root.classList.add("visible");
  root.setAttribute("role", "status");
  if (!origin || !destination) {
    const fields = [
      ["starting station", document.querySelector("#from-station").value],
      ["destination", document.querySelector("#to-station").value]
    ].filter(([, value]) => !resolveStation(value));
    const entered = fields.map(([label]) => label).join(" and ");
    root.innerHTML = `<strong>Choose a listed ${entered || "station"}.</strong><br>Type a few letters, then pick a station from the suggestions.`;
    return;
  }
  if (origin === destination) {
    root.innerHTML = `<strong>You’re already at ${origin}.</strong> Choose a different destination to plan a trip.`;
    return;
  }
  const result = findRoute(origin, destination);
  if (!result) {
    const closedLine = lines.find(line => !lineIsAvailable(line) && [origin, destination].some(station => line.stations.includes(station)));
    const orangeWindow = orangeServiceWindow();
    const why = closedLine?.id === "orange" && orangeWindow === "suspended"
      ? "Metro Railway announced no Orange Line passenger service on 29–31 December 2026, so it is not included in today’s routes."
      : closedLine?.id === "orange" && orangeWindow === "weekend"
        ? "The published Orange Line timetable has no Saturday or Sunday passenger service."
        : closedLine?.id === "orange"
          ? "Orange Line passenger service after the published 29–31 December 2026 suspension has not been confirmed, so it is not included in available routes."
          : "These stations are not connected by the currently operating passenger network. Check the line cards below for open sections and interchange stations.";
    const originNeedsAlternative = !stationHasActiveService(origin);
    const destinationNeedsAlternative = !stationHasActiveService(destination);
    const originAlternatives = originNeedsAlternative || !destinationNeedsAlternative
      ? renderNearbyAlternatives(origin, destination, "origin")
      : "";
    const destinationAlternatives = destinationNeedsAlternative || !originNeedsAlternative
      ? renderNearbyAlternatives(destination, origin, "destination")
      : "";
    const suggestions = `${originAlternatives}${destinationAlternatives}`;
    const noSuggestion = suggestions ? "" : `<p class="route-alternative-note">No distance-ranked alternative is available yet. Choose a served station in the picker to see a route.</p>`;
    root.innerHTML = `<strong>No Metro route available for this selection.</strong><p>${why}</p>${suggestions}${noSuggestion}`;
    return;
  }
  const summary = summarizeJourney(result, origin, destination);
  const routeText = summary.segments.flatMap((segment, index) => {
    const line = lineById[segment.lineId];
    const fromIndex = line.stations.indexOf(segment.from);
    const toIndex = line.stations.indexOf(segment.to);
    const stops = Math.abs(toIndex - fromIndex);
    const direction = toIndex > fromIndex ? line.to : line.from;
    const segmentStations = line.stations.slice(Math.min(fromIndex, toIndex), Math.max(fromIndex, toIndex) + 1);
    if (toIndex < fromIndex) segmentStations.reverse();
    const stationPath = segmentStations.map((station, stationIndex) => stationIndex === 0 ? station : ` ${station}`).join(" → ");
    const previousSegment = summary.segments[index - 1];
    const previousLine = previousSegment ? lineById[previousSegment.lineId] : null;
    const stopsToTransfer = previousSegment
      ? Math.abs(previousLine.stations.indexOf(previousSegment.to) - previousLine.stations.indexOf(previousSegment.from))
      : 0;
    const transfer = previousSegment
      ? `<li class="route-change"><span class="route-change-mark" aria-hidden="true">↪</span><span><strong>Change to ${line.name}</strong> at ${escapeHtml(previousSegment.to)} <small>· ${stopsToTransfer} ${stopsToTransfer === 1 ? "stop" : "stops"} from ${escapeHtml(previousSegment.from)}</small></span></li>`
      : "";
    const endpointText = index < summary.segments.length - 1 ? `to change at ${escapeHtml(segment.to)}` : "to your destination";
    const legDistance = summary.legDistances[index];
    const distanceLabel = legDistance === null ? "" : ` · ${legDistance.toFixed(1)} km on this line`;
    const leg = `<li class="route-leg"><span class="route-line-chip" style="--line-color:${line.color}"><i></i>${line.name}</span><span class="route-leg-detail"><strong>${escapeHtml(segment.from)} to ${escapeHtml(segment.to)}</strong><small>Board towards ${escapeHtml(direction)} · ${stops} ${stops === 1 ? "stop" : "stops"} ${endpointText}${distanceLabel}</small><span class="route-station-path">${stationPath}</span></span></li>`;
    return [transfer, leg].filter(Boolean);
  }).join("");
  const changeText = summary.changes === 0 ? "No line changes" : `${summary.changes} line ${summary.changes === 1 ? "change" : "changes"}`;
  const distanceText = summary.totalDistanceKm === null ? "" : ` · ${summary.totalDistanceKm.toFixed(1)} km on the Metro`;
  const substitutionText = routeSubstitution
    ? `<p class="route-substitution-note">Using ${escapeHtml(routeSubstitution.replacementStation)} instead of ${escapeHtml(routeSubstitution.originalStation)}${routeSubstitution.straightLineKm === null ? "" : ` · about ${routeSubstitution.straightLineKm.toFixed(1)} km straight-line, not a walking distance`}.</p>`
    : "";
  root.innerHTML = `${substitutionText}<strong>${escapeHtml(origin)} to ${escapeHtml(destination)}</strong><span class="route-summary-count">${summary.stopCount} ${summary.stopCount === 1 ? "stop" : "stops"}${distanceText} · ${changeText}</span><ol class="route-legs">${routeText}</ol><div class="route-transfer">Track kilometres use Metro Railway chainage tables; transfer walking distance and travel time aren’t included. Live arrivals aren’t available here.</div>`;
}

function filterNetwork() {
  const selected = document.querySelector(".filter-chip.selected")?.dataset.lineFilter || "all";
  const query = document.querySelector("#station-search").value.trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll("[data-line-card]").forEach(card => {
    const matchesLine = selected === "all" || card.dataset.lineCard === selected;
    const matchesSearch = !query || card.dataset.searchText.toLowerCase().includes(query);
    const show = matchesLine && matchesSearch;
    card.hidden = !show;
    if (show) {
      visible += 1;
      if (query) card.querySelector("details").open = true;
    }
  });
  let empty = document.querySelector(".empty-search");
  if (visible === 0) {
    if (!empty) {
      empty = document.createElement("div");
      empty.className = "empty-search";
      document.querySelector("#network-list").append(empty);
    }
    empty.textContent = `No station or line found for “${query}”. Try a shorter station name.`;
  } else if (empty) empty.remove();
}

function initSearch() {
  document.querySelector("#station-search").addEventListener("input", filterNetwork);
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function initSectionNavigation() {
  const links = [...document.querySelectorAll(".nav-link, .mobile-nav-link")];
  const sections = ["planner", "service", "network"]
    .map(id => document.getElementById(id))
    .filter(Boolean);
  if (!links.length || !sections.length) return;

  let framePending = false;
  const syncActiveLink = () => {
    framePending = false;
    const headerHeight = document.querySelector(".topbar")?.getBoundingClientRect().height || 0;
    const marker = Math.max(headerHeight + 24, Math.min(window.innerHeight * 0.38, 360));
    let currentSection = sections[0];

    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) currentSection = section;
      else break;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      currentSection = sections[sections.length - 1];
    }

    for (const link of links) {
      const selected = link.getAttribute("href") === `#${currentSection.id}`;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };
  const scheduleSync = () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(syncActiveLink);
  };

  window.addEventListener("scroll", scheduleSync, { passive: true });
  window.addEventListener("resize", scheduleSync);
  window.addEventListener("hashchange", scheduleSync);
  syncActiveLink();
}

initDate();
initThemeToggle();
renderNotices();
renderStatusCards();
renderFilters();
renderLineCards();
fillPlannerSelects();
initSearch();
renderLineSchedules();
initRefreshUpdates();
initSectionNavigation();
