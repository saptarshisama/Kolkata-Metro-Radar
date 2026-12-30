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
    from: "Kavi Subhash", to: "Beleghata", status: "No passenger service · Dec 29–31", statusKind: "stop",
    stations: ["Kavi Subhash", "Satyajit Ray", "Jyotirindra Nandi", "Kavi Sukanta", "Hemanta Mukhopadhyay", "VIP Bazar", "Ritwik Ghatak", "Barun Sengupta", "Beleghata"],
    note: "Temporary passenger-service suspension for safety trials and CRS inspection. Check for a fresh notice before travelling after Dec 31.",
    source: "https://timesofindia.indiatimes.com/city/kolkata/no-orange-line-services-from-dec-29-to-31-2026/articleshow/137090100.cms",
    sourceLabel: "Service notice reported by The Times of India"
  }
];

const lineById = Object.fromEntries(lines.map(line => [line.id, line]));
const interchangeNames = new Set(["Noapara", "Esplanade"]);
const reportStorageKey = "metroline-kolkata-reports-v1";

function kolkataDayKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = type => parts.find(item => item.type === type)?.value || "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function isOrangeClosed(date = new Date()) {
  const key = kolkataDayKey(date);
  return key >= "2026-12-29" && key <= "2026-12-31";
}

function lineIsAvailable(line, date = new Date()) {
  // The published Orange Line suspension ends on 31 Dec 2026. Without a
  // follow-up source, do not infer that passenger service resumed afterward.
  return line.id !== "orange";
}

function formatDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", month: "short", day: "numeric" }).format(date);
}

function initDate() {
  document.querySelector("#today-label").textContent = `Device date · ${formatDay()}`;
  document.querySelector("#year").textContent = new Date().getFullYear();
}

function renderNotices() {
  const today = kolkataDayKey();
  const notices = [];
  if (today === "2026-12-31") {
    notices.push({
      lineId: "blue", extraLineId: "green", icon: "◷", kind: "",
      title: "Late trains tonight on Blue + Green lines",
      text: "Blue last trains leave Dakshineswar and Shahid Khudiram at 11:30 pm; Green last trains leave Howrah Maidan and Sector V at 11:20 pm. No through-train from Jai Hind to Shahid Khudiram tonight; change at Noapara.",
      date: "31 Dec only · New Year’s Eve",
      source: "https://www.telegraphindia.com/my-kolkata/events/kolkata-metro-to-run-late-night-services-on-blue-green-lines-on-december-31/cid/2196853"
    });
  }
  if (isOrangeClosed()) {
    notices.push({
      lineId: "orange", icon: "!", kind: "", title: "Orange Line · no passenger service today",
      text: "Services between Kavi Subhash and Beleghata are suspended Dec 29–31 for safety trials and a CRS inspection. Confirm the next service date with Metro Railway.",
      date: "Notice issued 27 Dec 2026 · through 31 Dec"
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

function renderStatusCards() {
  const root = document.querySelector("#line-status-grid");
  root.innerHTML = lines.map(line => {
    let state = line.status;
    let kind = line.statusKind;
    if (line.id === "orange" && !isOrangeClosed()) {
      state = "Service status unverified";
      kind = "quiet";
    }
    const statusRoute = line.id === "blue" ? "Service to Shahid Khudiram" : `${line.from} ↔ ${line.to}`;
    const statusLabel = line.id === "orange" && !isOrangeClosed() ? "Service status unverified" : state;
    return `<a class="status-card" href="#line-${line.id}" style="--line-color:${line.color}">
      <div class="status-top"><span class="line-pill"><i class="line-dot"></i>${line.name}</span><span class="line-number">${line.number}</span></div>
      <div class="status-name">${line.id === "blue" ? "Partly open" : line.id === "orange" && isOrangeClosed() ? "Temporarily closed" : line.id === "orange" ? "Status to confirm" : "Scheduled route"}</div>
      <div class="status-route">${statusRoute}</div>
      <div class="status-state ${kind}"><i class="state-dot"></i>${statusLabel}</div>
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
        ? `<div class="line-card-warning">The notice says no passenger service Dec 29–31 during trials and a safety inspection. Check Metro Railway for the next service day.</div>`
        : line.id === "orange"
          ? `<div class="line-card-warning">The published no-service notice covered Dec 29–31, 2026. A later passenger-service notice has not been confirmed here, so this line is excluded from route results.</div>` : "";
    const liveStatus = line.id === "blue" ? "Short-turn · service ends at Shahid Khudiram" : line.id === "orange" && isOrangeClosed() ? "Suspended · Dec 29–31" : line.id === "orange" ? "Service status unverified · not used in route results" : "Live train positions unavailable";
    const statusKind = line.id === "orange" && !isOrangeClosed() ? "quiet" : line.statusKind;
    const lineStatus = line.id === "orange" && !isOrangeClosed() ? "Service status unverified" : line.status;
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
    document.querySelector("#route-result").classList.remove("visible");
    from.focus();
  });
  document.querySelector("#journey-form").addEventListener("submit", event => {
    event.preventDefault();
    from.closeStationSuggestions?.();
    to.closeStationSuggestions?.();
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
  input.addEventListener("input", () => render());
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
  return { segments, changes: Math.max(0, segments.length - 1) };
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
    const why = closedLine ? `${closedLine.name} passenger service is unverified after the published 29–31 December 2026 suspension, so it is not included as an available route. Check Metro Railway for a current notice.` : "These stations are not connected by the currently operating passenger network. Check the line cards below for open sections and interchange stations.";
    root.innerHTML = `<strong>No Metro route available for this selection.</strong><br>${why}`;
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
    const transfer = index > 0
      ? `<li class="route-change"><span class="route-change-mark" aria-hidden="true">↪</span><span><strong>Change to ${line.name}</strong> at ${escapeHtml(summary.segments[index - 1].to)}</span></li>`
      : "";
    const leg = `<li class="route-leg"><span class="route-line-chip" style="--line-color:${line.color}"><i></i>${line.name}</span><span class="route-leg-detail"><strong>${segment.from} to ${segment.to}</strong><small>Board towards ${direction} · ${stops} ${stops === 1 ? "stop" : "stops"}</small><span class="route-station-path">${stationPath}</span></span></li>`;
    return [transfer, leg].filter(Boolean);
  }).join("");
  const changeText = summary.changes === 0 ? "No line changes" : `${summary.changes} line ${summary.changes === 1 ? "change" : "changes"}`;
  root.innerHTML = `<strong>${origin} to ${destination}</strong><span class="route-summary-count">${changeText}</span><ol class="route-legs">${routeText}</ol><div class="route-transfer">Route is based on listed stations and confirmed interchanges. Train arrival times aren’t live here.</div>`;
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

function readReports() {
  try {
    const value = JSON.parse(localStorage.getItem(reportStorageKey) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeReports(reports) {
  try {
    localStorage.setItem(reportStorageKey, JSON.stringify(reports.slice(0, 10)));
    return true;
  } catch {
    return false;
  }
}

function fillReportSelects() {
  const lineSelect = document.querySelector("#report-line");
  lineSelect.innerHTML = lines.map(line => `<option value="${line.id}">${line.name}</option>`).join("");
  updateReportStations();
  lineSelect.addEventListener("change", updateReportStations);
}

function updateReportStations() {
  const line = lineById[document.querySelector("#report-line").value] || lines[0];
  const station = document.querySelector("#report-station");
  station.innerHTML = `<option value="">Choose a station (optional)</option>${line.stations.map(name => `<option value="${name}">${name}</option>`).join("")}`;
}

function renderSavedReports() {
  const reports = readReports();
  const root = document.querySelector("#saved-reports");
  if (!reports.length) {
    root.innerHTML = "";
    return;
  }
  root.innerHTML = `<h3>Your saved notes · this device only</h3>${reports.map(report => `<div class="saved-report"><div><strong>${report.lineName}</strong>${report.station ? ` · ${report.station}` : ""}<small>${report.type}${report.delay && report.delay !== "Not sure" ? ` · about ${escapeHtml(report.delay)}` : ""}${report.details ? ` · ${escapeHtml(report.details)}` : ""} · ${report.time}</small></div><button class="delete-report" type="button" data-delete-report="${report.id}" aria-label="Delete report">Delete</button></div>`).join("")}`;
  root.querySelectorAll("[data-delete-report]").forEach(button => button.addEventListener("click", () => {
    const next = readReports().filter(report => report.id !== button.dataset.deleteReport);
    writeReports(next);
    renderSavedReports();
  }));
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function initReportDialog() {
  const dialog = document.querySelector("#report-dialog");
  const typeSelect = document.querySelector("#report-type");
  const delayWrap = document.querySelector("#delay-range-wrap");
  const updateDelayField = () => { delayWrap.hidden = typeSelect.value !== "Delay"; };
  typeSelect.addEventListener("change", updateDelayField);
  updateDelayField();
  document.querySelectorAll("#open-report, [data-open-report]").forEach(button => button.addEventListener("click", () => {
    renderSavedReports();
    dialog.showModal();
  }));
  document.querySelector("#cancel-report").addEventListener("click", () => dialog.close());
  document.querySelector("#report-form").addEventListener("submit", event => {
    event.preventDefault();
    const line = lineById[document.querySelector("#report-line").value];
    const reports = readReports();
    reports.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      lineName: line.name,
      station: document.querySelector("#report-station").value,
      type: document.querySelector("#report-type").value,
      delay: document.querySelector("#report-type").value === "Delay" ? document.querySelector("#report-delay").value : "",
      details: document.querySelector("#report-details").value.trim(),
      time: new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date())
    });
    if (!writeReports(reports)) {
      showToast("Couldn’t save this note in browser storage.");
      return;
    }
    document.querySelector("#report-form").reset();
    updateReportStations();
    updateDelayField();
    renderSavedReports();
    showToast("Saved on this device. This report wasn’t sent.");
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
}

function initSectionNavigation() {
  const links = [...document.querySelectorAll(".nav-link, .mobile-nav-link")];
  const sections = ["service", "planner", "network"]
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
renderNotices();
renderStatusCards();
renderFilters();
renderLineCards();
fillPlannerSelects();
fillReportSelects();
initSearch();
initReportDialog();
initSectionNavigation();
