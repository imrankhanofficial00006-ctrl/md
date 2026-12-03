// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));

/**
 * ytsearch-safe.js
 * Pengganti "yt-search" jo zyada tahan banting.
 *
 * Issue par "yt-search": ia mengasumsikan field `title` par Result
 * pencarian YouTube hamesha berupa string polos, phir seedha memanggil
 * `.trim()` is ke upar. Par kenyataannya YouTube kabhi kabhi returning
 * elemen non-video (shelf, mix, shorts-shelf) jo title- shaped
 * object `{ runs: [...] }` ya `{ simpleText: ... }` — nahi string —
 * is liye `.trim()` melempar TypeError aur mem-bug poora Process parsing.
 *
 * Module ye mem-parsing ytInitialData manually aur hamesha
 * change har possibility Shape Text ban gaya string Safe pehle
 * used, toh nahi kabhi crash gara-gara Shape data jo changed-change karein.
 */

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
};

/** Change karein node Text YouTube (string / simpleText / runs / accessibility) toh string Safe. */
function safeText(node) {
  if (node == null) return "";
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (typeof node.simpleText === "string") return node.simpleText;
  if (Array.isArray(node.runs)) {
    return node.runs
      .map((r) => (typeof r?.text === "string" ? r.text : ""))
      .join("");
  }
  if (typeof node.accessibility?.accessibilityData?.label === "string") {
    return node.accessibility.accessibilityData.label;
  }
  return "";
}

function parseDurationToSeconds(timestamp) {
  if (!timestamp) return 0;
  const parts = String(timestamp)
    .split(":")
    .map((n) => parseInt(n, 10) || 0);
  let seconds = 0;
  for (const p of parts) seconds = seconds * 60 + p;
  return seconds;
}

/** Lein object JSON berimbang start karein se Position `start` (tahan Towards "};" andar string). */
function scanJson(text, start) {
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

function extractInitialData(html) {
  // Method bunyadi: scanner berimbang
  const at = html.indexOf("var ytInitialData");
  const brace = at < 0 ? -1 : html.indexOf("{", at);
  if (brace >= 0) {
    const raw = scanJson(html, brace);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        /* continue karein ke regex neeche */
      }
    }
  }
  const patterns = [
    /var ytInitialData\s*=\s*(\{.*?\});<\/script>/s,
    /ytInitialData"\]\s*=\s*(\{.*?\});/s,
    /ytInitialData\s*=\s*(\{.*?\})\s*;\s*<\/script>/s,
  ];
  for (const re of patterns) {
    const match = html.match(re);
    if (match) {
      try {
        return JSON.parse(match[1]);
      } catch {
        continue;
      }
    }
  }
  return null;
}

/** Search karein tamam node `videoRenderer` andar Tree data, sedalam kya pun bersarangnya. */
function walkVideoRenderers(node, out = [], depth = 0) {
  if (!node || typeof node !== "object" || depth > 40) return out;
  if (node.videoRenderer) out.push(node.videoRenderer);
  for (const key of Object.keys(node)) {
    const val = node[key];
    if (val && typeof val === "object") walkVideoRenderers(val, out, depth + 1);
  }
  return out;
}

// "1,234,567 views" / "1.2M views" -> number (0 agar nahi maujood hai)
function parseViews(text) {
  const m = String(text || "").replace(/,/g, "").match(/([\d.]+)\s*([KMB])?/i);
  if (!m) return 0;
  const mult = { K: 1e3, M: 1e6, B: 1e9 }[(m[2] || "").toUpperCase()] || 1;
  return Math.round(parseFloat(m[1]) * mult) || 0;
}

function mapVideoRenderer(vr) {
  const videoId = vr?.videoId;
  if (!videoId) return null;

  const title = safeText(vr.title).trim();
  const durationTimestamp = safeText(vr.lengthText).trim();
  const author =
    safeText(vr.ownerText) ||
    safeText(vr.longBylineText) ||
    safeText(vr.shortBylineText);
  const viewsText = safeText(vr.viewCountText) || safeText(vr.shortViewCountText);
  const views = parseViews(viewsText);
  const ago = safeText(vr.publishedTimeText).trim();
  const thumbs = vr.thumbnail?.thumbnails || [];
  const thumbnail = thumbs.length ? thumbs[thumbs.length - 1].url : "";

  return {
    videoId,
    title: title || "(baghair Title)",
    url: `https://www.youtube.com/watch?v=${videoId}`,
    thumbnail,
    views,
    ago,
    timestamp: durationTimestamp || "LIVE",
    seconds: parseDurationToSeconds(durationTimestamp),
    author: { name: author || "-" },
    duration: {
      timestamp: durationTimestamp || "LIVE",
      seconds: parseDurationToSeconds(durationTimestamp),
    },
  };
}

/**
 * Search karein video mein YouTube.
 * @param {string} query
 * @returns {Promise<{videos: object[]}>}
 */
async function ytSearch(query) {
  const { data: html } = await axios.get("https://www.youtube.com/results", {
    params: { search_query: query, hl: "en", gl: "US" },
    headers: HEADERS,
    timeout: 20000,
  });

  const initialData = extractInitialData(html);
  if (!initialData) {
    throw new Error("Nakaam mem-parsing nateeja talash YouTube.");
  }

  const renderers = walkVideoRenderers(initialData);
  const videos = renderers.map(mapVideoRenderer).filter(Boolean);

  return { videos };
}

/**
 * Lein metadata ek video (ke liye mode link seedha), ke zariye oEmbed —
 * nahi menyentuh parser ytInitialData bilkul is liye nahi shayad
 * kena bug wohi.
 * @param {string} videoId
 */
async function ytSearchVideo(videoId) {
  const { data } = await axios.get("https://www.youtube.com/oembed", {
    params: {
      url: `https://www.youtube.com/watch?v=${videoId}`,
      format: "json",
    },
    headers: HEADERS,
    timeout: 15000,
  });

  return {
    videoId,
    title: data?.title || "",
    url: `https://www.youtube.com/watch?v=${videoId}`,
    author: { name: data?.author_name || "-" },
    thumbnail: data?.thumbnail_url || "",
  };
}

/**
 * Lein ek video se link / ID (pengganti yts(url) ka yt-search).
 * Searched ke zariye ID taake sakta Duration, views, wagera.; agar nahi mila, use karein oEmbed.
 */
async function ytFindVideo(urlOrId) {
  const m = String(urlOrId || "").match(/(?:[?&]v=|youtu\.be\/|shorts\/|embed\/|live\/|\/v\/)([A-Za-z0-9_-]{11})/);
  const id = m ? m[1] : /^[A-Za-z0-9_-]{11}$/.test(String(urlOrId || "").trim()) ? String(urlOrId).trim() : null;
  if (!id) return null;
  try {
    const { videos } = await ytSearch(id);
    const hit = (videos || []).find((v) => v.videoId === id);
    if (hit) return hit;
  } catch {
    /* continue karein ke oEmbed */
  }
  return ytSearchVideo(id).catch(() => null);
}


const __hmDefault = ytSearch;
Object.defineProperty(__hmExports, "ytSearch", { enumerable: true, get: () => ytSearch });
Object.defineProperty(__hmExports, "ytSearchVideo", { enumerable: true, get: () => ytSearchVideo });
Object.defineProperty(__hmExports, "ytFindVideo", { enumerable: true, get: () => ytFindVideo });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
