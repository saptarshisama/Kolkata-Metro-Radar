const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const port = Number(process.env.PORT) || 10000;
const cacheForMs = 60_000;
const forcedRefreshFloorMs = 15_000;
const maxSourceBytes = 3 * 1024 * 1024;
let updateCache = null;
let refreshInFlight = null;
let lastForcedRefreshAt = 0;
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

const officialSources = [
  {
    id: "press-releases",
    label: "Metro Railway press releases",
    url: "https://mtp.indianrailways.gov.in/documents/press-release"
  },
  {
    id: "announcements",
    label: "Metro Railway news and announcements",
    url: "https://mtp.indianrailways.gov.in/documents/custom/NEWS%20%26%20ANNOUNCEMENT"
  },
  {
    id: "pib-kolkata",
    label: "Press Information Bureau · Kolkata",
    url: "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3",
    format: "rss"
  }
];

const timetableSources = [
  { lineId: "blue", label: "Blue Line timetable", url: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/128" },
  { lineId: "green", label: "Green Line timetable", url: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/129" },
  { lineId: "purple", label: "Purple Line timetable", url: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/130" },
  { lineId: "orange", label: "Orange Line timetable", url: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/131" },
  { lineId: "yellow", label: "Yellow Line timetable", url: "https://mtp.indianrailways.gov.in/offerings/schemes-and-services/preview/132" }
];

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(JSON.stringify(body));
}

function decodeHtml(value) {
  return String(value || "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
    .replace(/&#x([\da-f]+);/gi, (_, number) => String.fromCodePoint(parseInt(number, 16)));
}

function stripTags(value) {
  return decodeHtml(String(value || "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " "))
    .replace(/[\u200b\u200c\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function pageTitle(html) {
  const match = String(html || "").match(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/i);
  return match ? stripTags(match[1]) : "";
}

function pageExcerpt(html, title) {
  const visible = stripTags(html);
  const titleAt = title ? visible.toLocaleLowerCase("en").indexOf(title.toLocaleLowerCase("en")) : -1;
  const base = titleAt >= 0 ? visible.slice(titleAt + title.length) : visible;
  const cleaned = base
    .replace(/^.*?(?:KOLKATA\s+Date\s*:?|PRESS RELEASE)/i, "")
    .replace(/Source\s*:\s*Metro Railway Kolkata.*$/i, "")
    .trim();
  return cleaned.slice(0, 360);
}

function cleanHref(href, baseUrl) {
  try {
    const candidate = new URL(decodeHtml(href), baseUrl);
    if (candidate.protocol !== "https:" || candidate.hostname !== "mtp.indianrailways.gov.in" || (candidate.port && candidate.port !== "443")) return null;
    candidate.hash = "";
    return candidate.href;
  } catch {
    return null;
  }
}

function cleanPublicOfficialHref(href) {
  try {
    const candidate = new URL(decodeHtml(href));
    const officialHost = candidate.hostname === "mtp.indianrailways.gov.in"
      || candidate.hostname === "pib.gov.in"
      || candidate.hostname === "www.pib.gov.in";
    if (candidate.protocol !== "https:" || !officialHost || (candidate.port && candidate.port !== "443")) return null;
    candidate.hash = "";
    return candidate.href;
  } catch {
    return null;
  }
}

function extractArticleLinks(html, baseUrl) {
  const found = [];
  const pattern = /<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/gi;
  for (const match of String(html || "").matchAll(pattern)) {
    const href = cleanHref(match[3], baseUrl);
    const title = stripTags(match[5]);
    if (!href || !title || !/\/documents\/(?:press-release|custom\/NEWS)/i.test(new URL(href).pathname)) continue;
    if (!/\/preview\/\d+(?:\/|$)/i.test(new URL(href).pathname)) continue;
    if (found.some(item => item.url === href)) continue;
    found.push({ title, url: href, index: match.index || 0 });
  }
  return found;
}

function lineIdsFor(text) {
  const value = String(text || "").toLocaleLowerCase("en");
  return ["blue", "green", "purple", "yellow", "orange"].filter(line =>
    new RegExp(`\\b${line}\\b`).test(value) || new RegExp(`${line}\\s+line`).test(value));
}

function classifyUpdate(text) {
  const value = String(text || "").toLocaleLowerCase("en");
  if (/suspend|cancel|disrupt|delay|traffic.{0,20}block|power.{0,20}block|no service|closure/.test(value)) return "service";
  if (/extension|construction|work in progress|project|commission|viaduct|tunnel|trial|inspection|progress/.test(value)) return "project";
  if (/timetable|first train|last train|service hours|metro service/.test(value)) return "schedule";
  return "news";
}

function publishedDate(text) {
  const match = String(text || "").match(/(?:\b|\D)(\d{1,2})[.\-/](\d{1,2})[.\-/](20\d{2})(?:\b|\D)/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? date.toISOString().slice(0, 10)
    : null;
}

async function fetchText(url, allowedHost = "mtp.indianrailways.gov.in") {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9_000);
  try {
    let currentUrl = new URL(url);
    for (let redirects = 0; redirects <= 4; redirects += 1) {
      const allowedHosts = allowedHost === "pib.gov.in" ? ["pib.gov.in", "www.pib.gov.in"] : [allowedHost];
      const allowed = candidate => candidate.protocol === "https:"
        && (!candidate.port || candidate.port === "443")
        && allowedHosts.includes(candidate.hostname);
      if (!allowed(currentUrl)) throw new Error("Official source URL is outside its approved host.");
      const response = await fetch(currentUrl, {
        signal: controller.signal,
        headers: {
          Accept: "text/html,application/xhtml+xml,application/rss+xml,application/xml",
          "User-Agent": "KolkataMetroRadar/1.0 (public service notice reader)"
        },
        redirect: "manual"
      });
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get("location");
        if (!location) throw new Error("Official source redirected without a destination.");
        const nextUrl = new URL(location, currentUrl);
        if (!allowed(nextUrl)) throw new Error("Official source redirect was outside its approved host.");
        if (redirects === 4) throw new Error("Official source redirected too many times.");
        currentUrl = nextUrl;
        continue;
      }
      if (!response.ok) throw new Error(`Official source responded ${response.status}.`);
      const reader = response.body?.getReader();
      if (!reader) return "";
      const decoder = new TextDecoder();
      let output = "";
      let byteCount = 0;
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        byteCount += chunk.value.byteLength;
        if (byteCount > maxSourceBytes) {
          await reader.cancel();
          throw new Error("Official source response exceeded the size limit.");
        }
        output += decoder.decode(chunk.value, { stream: true });
      }
      return output + decoder.decode();
    }
    throw new Error("Official source redirect limit reached.");
  } finally {
    clearTimeout(timer);
  }
}

function xmlText(xml, tagName) {
  const escapedName = tagName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = String(xml || "").match(new RegExp(`<${escapedName}\\b[^>]*>([\\s\\S]*?)<\\/${escapedName}>`, "i"));
  if (!match) return "";
  return stripTags(match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1"));
}

async function readPibRss(source) {
  try {
    const xml = await fetchText(source.url, "pib.gov.in");
    const articles = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)]
      .map(match => {
        const item = match[1];
        const title = xmlText(item, "title");
        const link = cleanPublicOfficialHref(xmlText(item, "link"));
        const description = xmlText(item, "description").slice(0, 360);
        const dateValue = xmlText(item, "pubDate");
        const published = Date.parse(dateValue);
        return { title, link, description, publishedAt: Number.isFinite(published) ? new Date(published).toISOString().slice(0, 10) : null };
      })
      .filter(item => item.title && item.link && /kolkata|metro railway|metro rail|metro line/i.test(`${item.title} ${item.description}`))
      .map(item => ({
        title: item.title,
        url: item.link,
        publishedAt: item.publishedAt,
        excerpt: item.description || "Open the Press Information Bureau release for details.",
        category: classifyUpdate(`${item.title} ${item.description}`),
        lineIds: lineIdsFor(`${item.title} ${item.description}`),
        source: source.label
      }))
      .slice(0, 10);
    return { id: source.id, label: source.label, url: source.url, ok: true, articles };
  } catch (error) {
    return { id: source.id, label: source.label, url: source.url, ok: false, error: error.message, articles: [] };
  }
}

async function readArchive(source) {
  try {
    const html = await fetchText(source.url);
    const candidates = extractArticleLinks(html, source.url).slice(0, 4);
    const articles = await Promise.all(candidates.map(async candidate => {
      try {
        const detail = await fetchText(candidate.url);
        const title = pageTitle(detail) || candidate.title;
        const visible = stripTags(detail);
        const publishedAt = publishedDate(visible) || publishedDate(candidate.title);
        const text = pageExcerpt(detail, title);
        return {
          title,
          url: candidate.url,
          publishedAt,
          excerpt: text,
          category: classifyUpdate(`${title} ${text}`),
          lineIds: lineIdsFor(`${title} ${text}`),
          source: source.label
        };
      } catch {
        return {
          title: candidate.title,
          url: candidate.url,
          publishedAt: null,
          excerpt: "Open the Metro Railway release for the full notice.",
          category: classifyUpdate(candidate.title),
          lineIds: lineIdsFor(candidate.title),
          source: source.label
        };
      }
    }));
    return { id: source.id, label: source.label, url: source.url, ok: true, articles };
  } catch (error) {
    return { id: source.id, label: source.label, url: source.url, ok: false, error: error.message, articles: [] };
  }
}

async function readTimetable(source) {
  try {
    const html = await fetchText(source.url);
    const text = stripTags(html);
    const reviewed = text.match(/Last Reviewed\s*:\s*(\d{1,2})-(\d{1,2})-(20\d{2})/i);
    const reviewedAt = reviewed
      ? `${reviewed[3]}-${String(reviewed[2]).padStart(2, "0")}-${String(reviewed[1]).padStart(2, "0")}`
      : null;
    return { lineId: source.lineId, label: source.label, url: source.url, ok: true, reviewedAt };
  } catch (error) {
    return { lineId: source.lineId, label: source.label, url: source.url, ok: false, reviewedAt: null, error: error.message };
  }
}

async function refreshSources(force = false) {
  const now = Date.now();
  const cacheIsFresh = updateCache && now - updateCache.cachedAt < cacheForMs;
  const forcedRefreshWasRecent = force && now - lastForcedRefreshAt < forcedRefreshFloorMs;
  if (cacheIsFresh && (!force || forcedRefreshWasRecent)) return updateCache.value;
  if (refreshInFlight) return refreshInFlight;
  if (force) lastForcedRefreshAt = now;
  refreshInFlight = (async () => {
    const [archiveResults, timetableResults] = await Promise.all([
      Promise.all(officialSources.map(source => source.format === "rss" ? readPibRss(source) : readArchive(source))),
      Promise.all(timetableSources.map(readTimetable))
    ]);
    const articles = [...new Map(archiveResults.flatMap(result => result.articles).map(article => [article.url, article])).values()]
      .sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""))
      .slice(0, 12);
    const value = {
      checkedAt: new Date().toISOString(),
      officialLiveTrainFeed: false,
      sources: archiveResults,
      timetables: timetableResults,
      articles
    };
    updateCache = { cachedAt: Date.now(), value };
    return value;
  })();
  try {
    return await refreshInFlight;
  } finally {
    refreshInFlight = null;
  }
}

async function serveApi(request, response, url) {
  if (url.pathname === "/api/health") {
    return sendJson(response, 200, { ok: true, service: "kolkata-metro-radar" });
  }
  if (url.pathname === "/api/updates" && request.method === "GET") {
    const updates = await refreshSources(url.searchParams.get("fresh") === "1");
    return sendJson(response, 200, updates);
  }
  return sendJson(response, 404, { error: "API route not found." });
}

function serveStatic(response, pathname, method = "GET") {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    return response.end("Bad request");
  }
  const requested = decodedPath === "/" ? "/index.html" : decodedPath;
  const filePath = path.resolve(root, `.${requested}`);
  if (!filePath.startsWith(`${root}${path.sep}`) && filePath !== root) {
    response.writeHead(403);
    return response.end("Forbidden");
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500, { "Content-Type": "text/plain; charset=utf-8" });
      return response.end(error.code === "ENOENT" ? "Not found" : "Unable to read file");
    }
    const type = mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    response.writeHead(200, { "Cache-Control": "no-cache", "Content-Type": type, "X-Content-Type-Options": "nosniff" });
    response.end(method === "HEAD" ? undefined : data);
  });
}

const server = http.createServer(async (request, response) => {
  let url;
  try {
    url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  } catch {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }
  if (url.pathname.startsWith("/api/")) {
    try {
      await serveApi(request, response, url);
    } catch {
      sendJson(response, 502, { error: "Metro Railway sources could not be checked. Try again shortly." });
    }
    return;
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    return response.end("Method not allowed");
  }
  serveStatic(response, url.pathname, request.method);
});

server.listen(port, "0.0.0.0", () => {
  process.stdout.write(`Kolkata Metro Radar listening on ${port}\n`);
});
