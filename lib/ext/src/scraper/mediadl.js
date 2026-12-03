// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const dns = __hmDef(require("node:dns"));

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const API_URL = "https://mediadownloader.web.id/api/download";

const HEADERS = {
  "Content-Type": "application/json",
  "User-Agent":
    "Mozilla/5.0 (Linux; Android 15; SM-F958 Build/AP3A.240905.015) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.6723.86 Mobile Safari/537.36",
};

/**
 * Generic media downloader (YouTube, TikTok, wagera — tergantung platform jo
 * mein-support ki taraf se mediadownloader.web.id).
 *
 * @param {string} url - URL media jo chahte hain downloaded
 * @returns {Promise<{
 *   platform: string,
 *   title: string,
 *   description: string,
 *   owner: string,
 *   thumbnail: string|null,
 *   duration: string|number|null,
 *   kind: string,
 *   sourceUrl: string,
 *   downloads: Array<{ label: string, quality: string, type: string, url: string }>
 * }>}
 */
async function fetchMediaBuffer(url, referer = "https://mediadownloader.web.id/") {
  const dlMod = require("../../../downloader.js");
  const { buffer } = await dlMod.fetchBuffer(url, referer ? { Referer: referer } : {});
  return buffer;
}

async function mediaDownloader(url) {
  if (!url || typeof url !== "string") {
    throw new Error("URL ghalat hai");
  }

  let data;
  try {
    const res = await axios.post(
      API_URL,
      { url },
      { headers: HEADERS, timeout: 30000 },
    );
    data = res.data;
  } catch (err) {
    
    try {
      const res2 = await axios.post(
        API_URL.replace("https://", "https://www."),
        { url },
        { headers: HEADERS, timeout: 30000 },
      );
      data = res2.data;
    } catch (err2) {
      const msg = err2.response?.data?.message || err2.message || err.message;
      throw new Error(`Nakaam contacting API: ${msg}`);
    }
  }

  if (!data?.success || !data?.result) {
    throw new Error(data?.message || "Response API valid nahi hai");
  }

  const r = data.result;

  if (!Array.isArray(r.downloads) || r.downloads.length === 0) {
    throw new Error("Nahi maujood hai link download jo Available ke liye URL ye");
  }

  const resolveUrl = (u) => {
    if (!u) return u;
    if (/^https?:\/\//i.test(u)) return u;
    const base = new URL(API_URL).origin;
    return u.startsWith("/") ? `${base}${u}` : `${base}/${u}`;
  };

  return {
    platform: r.platform || "-",
    title: r.title || "-",
    description: r.description || "-",
    owner: r.owner || "-",
    thumbnail: resolveUrl(r.thumbnail) || null,
    duration: r.duration ?? null,
    kind: r.kind || "video",
    sourceUrl: r.sourceUrl || url,
    downloads: r.downloads.map((d) => ({
      label: d.label || d.quality || "Download",
      quality: d.quality || d.label || "-",
      type: (d.type || "video").toLowerCase(),
      url: resolveUrl(d.url),
    })),
  };
}

Object.defineProperty(__hmExports, "fetchMediaBuffer", { enumerable: true, get: () => fetchMediaBuffer });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => mediaDownloader });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
