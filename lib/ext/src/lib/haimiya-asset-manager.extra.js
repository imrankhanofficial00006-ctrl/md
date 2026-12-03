// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const { logger } = require("./haimiya-logger.e8.js");
const config = __hmDef(require("../../config.e8.js"));

// Cache Memory dibatasi per total byte (LRU). Asset se link save hota hai bhi mein
// disk (database/asset-cache) is liye nahi zaroorat hai fetch repeat har restart aur
// nahi zaroori hai ditahan mein RAM. Set karein limit RAM ke zariye env ASSET_CACHE_MB (default 8).
const CACHE_DIR = path.join(process.cwd(), 'database', 'asset-cache');
const MAX_CACHE_BYTES = (Number(process.env.ASSET_CACHE_MB) || 8) * 1024 * 1024;

const memCache = new Map();
let memBytes = 0;

const assetCache = {
  get(key) {
    const buf = memCache.get(key);
    if (!buf) return undefined;
    memCache.delete(key);
    memCache.set(key, buf);
    return buf;
  },
  set(key, buf) {
    const old = memCache.get(key);
    if (old) {
      memBytes -= old.length;
      memCache.delete(key);
    }
    if (!buf || buf.length > MAX_CACHE_BYTES / 2) return; // bohot bada hai, sirf se disk
    memCache.set(key, buf);
    memBytes += buf.length;
    while (memBytes > MAX_CACHE_BYTES && memCache.size > 1) {
      const oldestKey = memCache.keys().next().value;
      memBytes -= memCache.get(oldestKey).length;
      memCache.delete(oldestKey);
    }
  },
};

const diskPath = (key) => path.join(CACHE_DIR, String(key).replace(/[^a-zA-Z0-9._-]/g, '_') + '.bin');

function diskRead(key) {
  try {
    const f = diskPath(key);
    return fs.existsSync(f) ? fs.readFileSync(f) : null;
  } catch {
    return null;
  }
}

function diskWrite(key, buf) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(diskPath(key), buf);
  } catch {}
}

const ASSET_FETCH_TIMEOUT_MS = 15000;
const MAX_ASSET_BYTES = 25 * 1024 * 1024; 

function isUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value);
}

function toSources(source) {
  if (Array.isArray(source)) return source.filter((v) => typeof v === 'string' && v);
  return typeof source === 'string' && source ? [source] : [];
}

/**
 * Lein 1 asset se list Source (link / path local), tried berurutan.
 * Example config: "Abdul MD": ["https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg", "https://kappa.lol/xxxx"]
 * Link pehla jo Success used, sisanya toh Reserve.
 */
async function loadFromSources(key, source, attempts = 3) {
  const sources = toSources(source);
  let lastErr = new Error('nahi maujood hai Source');
  for (const src of sources) {
    try {
      if (isUrl(src)) {
        const fetched = await fetchWithRetry(src, key, attempts);
        diskWrite(key, fetched);
        return fetched;
      }
      const fullPath = path.resolve(process.cwd(), src);
      if (!fs.existsSync(fullPath)) throw new Error(`file nahi mila: ${fullPath}`);
      return fs.readFileSync(fullPath);
    } catch (e) {
      lastErr = e;
      logger.warn('Asset', `${key}: Source ${src} nakaam (${e.message})${sources.length > 1 ? ', try karein Reserve' : ''}`);
    }
  }
  // sab Source nakaam: istemal karein salinan aakhri mein disk agar maujood hai
  const fromDisk = diskRead(key);
  if (fromDisk) {
    logger.warn('Asset', `${key}: istemal karein salinan cache disk kyunke sab Source nakaam`);
    return fromDisk;
  }
  throw lastErr;
}

/**
 * Download asset se URL ke Buffer, ke sath timeout & Limit Size.
 */
async function fetchAssetBuffer(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ASSET_FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (/text\/html/i.test(res.headers.get('content-type') || '')) {
      throw new Error('link returning Page web, nahi hai file seedha');
    }

    const declaredLength = Number(res.headers.get('content-length') || 0);
    if (declaredLength && declaredLength > MAX_ASSET_BYTES) {
      throw new Error(`File bohot bada hai (${(declaredLength / 1024 / 1024).toFixed(1)}MB, Max ${MAX_ASSET_BYTES / 1024 / 1024}MB)`);
    }

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > MAX_ASSET_BYTES) {
      throw new Error(`File bohot bada hai (${(buf.length / 1024 / 1024).toFixed(1)}MB, Max ${MAX_ASSET_BYTES / 1024 / 1024}MB)`);
    }
    return buf;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWithRetry(url, key, attempts = 3) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fetchAssetBuffer(url);
    } catch (e) {
      lastErr = e;
      if (i < attempts) {
        logger.warn('Asset', `fetch ${key} nakaam (${e.message}), koshish karein dobara ${i}/${attempts - 1}`);
        await new Promise((r) => setTimeout(r, 1500 * i));
      }
    }
  }
  throw lastErr;
}

/**
 * Preload all assets into memory at startup. Supporting path local ("./assets/...")
 * ya link ("https://..."), link mein-fetch paralel taake boot nahi molor.
 * @param {Object} configAssets - botConfig.assets ya config.assets
 */
async function preloadAssets(configAssets) {
  if (!configAssets) return;

  let cached = 0;
  let failed = 0;
  const jobs = [];

  for (const [key, source] of Object.entries(configAssets)) {
    const srcs = toSources(source);
    if (!srcs.length) continue;
    // Asset jo ke paas hai file local nahi zaroorat hai mein-preload: read kiya gaya on-demand
    // ki taraf se getAssetBuffer aur dibatasi LRU, toh nahi menetap mein RAM.
    if (srcs.some((x) => !isUrl(x) && fs.existsSync(path.resolve(process.cwd(), x)))) continue;
    jobs.push(
      loadFromSources(key, source)
        .then((buf) => {
          assetCache.set(key, buf);
          cached++;
        })
        .catch((e) => {
          failed++;
          logger.warn('Asset', `nakaam load karein ${key}: ${e.message}`);
        }),
    );
  }

  await Promise.all(jobs);
  logger.success('Asset', `${cached} aset link di-cache (disk+LRU)${failed ? `, ${failed} Failed` : ''}; aset local read kiya gaya waqt istemal hota hai`);
}

/**
 * Get the cached asset buffer by key (e.g. 'Abdul MD', 'haimiya2').
 * Agar abhi nahi ke-cache aur sumbernya file local, read kiya gaya sync ke taur par fallback.
 * Agar sumbernya link aur abhi nahi ke-cache (mis. naya added pehle restart
 * agla / Next), NAHI fetch sync yahan (taake nahi block event loop) — panggil
 * refreshAsset(key) pehle, ya wait karein next boot.
 *
 * @param {string} key - The asset key defined in config.assets
 * @param {Object} [configAssets] - Optional config.assets reference for fallback
 * @returns {Buffer | null} The asset as a Buffer, or null if missing.
 */
function getAssetBuffer(key, configAssets = null) {
  const hit = assetCache.get(key);
  if (hit) return hit;

  const assets = configAssets || config?.assets;
  const source = assets?.[key];
  if (!source) {
    for (const ext of ['jpg', 'png']) {
      const legacy = path.resolve(process.cwd(), `./assets/images/${key}.${ext}`);
      if (fs.existsSync(legacy)) {
        const legacyBuf = fs.readFileSync(legacy);
        assetCache.set(key, legacyBuf);
        return legacyBuf;
      }
    }
    return null;
  }

  const srcList = toSources(source);
  if (srcList.some(isUrl) && !srcList.some((x) => !isUrl(x) && fs.existsSync(path.resolve(process.cwd(), x)))) {
    const onDisk = diskRead(key);
    if (onDisk) {
      assetCache.set(key, onDisk);
      return onDisk;
    }
    logger.warn('Asset', `${key} istemal karein link lekin abhi nahi ke-cache, panggil refreshAsset("${key}") pehle`);
    return null;
  }

  try {
    const localSrc = srcList.find((x) => !isUrl(x) && fs.existsSync(path.resolve(process.cwd(), x)));
    if (localSrc) {
      const buf = fs.readFileSync(path.resolve(process.cwd(), localSrc));
      assetCache.set(key, buf);
      return buf;
    }
  } catch (e) {
    console.error(`[AssetManager] Nakaam to read ${key} from disk:`, e.message);
  }

  return null;
}

/**
 * Fetch repeat 1 asset (local ya link) aur seedha update cache-.
 * Used owner command ke baad change karein link, taake zaroorat nahi hai restart bot
 * pehle ke liye dekhein hasilnya.
 */
async function refreshAsset(key, configAssets = null) {
  const assets = configAssets || config?.assets;
  const source = assets?.[key];
  if (!source) throw new Error(`Asset "${key}" nahi mila di config`);

  const buf = await loadFromSources(key, source);
  assetCache.set(key, buf);
  return buf;
}

/**
 * Fetch ek link aur save karein ke cache neeche key khaas, baghair zaroorat
 * link wo pehle se registered hai mein config.assets. Used waqt Process change karein-asset
 * memvalidasi link naya pehle config.js likha gaya.
 */
async function fetchAndCacheAsset(key, url) {
  const buf = await fetchAssetBuffer(url);
  if (config?.assets?.[key]) diskWrite(key, buf);
  assetCache.set(key, buf);
  return buf;
}

/**
 * Update an asset buffer in memory and save it to disk (useful for owner commands that change assets).
 *
 * @param {string} key - Asset key
 * @param {Buffer} buffer - New asset buffer
 * @param {string} filepath - The path where it should be saved
 */
function updateAssetAndSave(key, buffer, filepath) {
  assetCache.set(key, buffer);
  if (filepath && !filepath.startsWith('http')) {
    try {
      const fullPath = path.resolve(process.cwd(), filepath);
      fs.writeFileSync(fullPath, buffer);
    } catch (e) {
      console.error(`[AssetManager] Nakaam to write updated asset ${key} to disk:`, e.message);
    }
  }
}

/**
 * Lein asset ke taur par Buffer taur par async: use karein cache agar maujood hai, agar abhi nahi
 * mein-fetch se link (ya read kiya gaya se file local) phir mein-cache. Return null
 * agar Failed, toh pemanggil rehta hai dein fallback.
 */
async function loadAssetBuffer(key, configAssets = null) {
  const hit = assetCache.get(key);
  if (hit) return hit;
  try {
    return await refreshAsset(key, configAssets);
  } catch (e) {
    logger.warn('Asset', `nakaam load ${key}: ${e.message}`);
    return null;
  }
}

Object.defineProperty(__hmExports, "preloadAssets", { enumerable: true, get: () => preloadAssets });
Object.defineProperty(__hmExports, "getAssetBuffer", { enumerable: true, get: () => getAssetBuffer });
Object.defineProperty(__hmExports, "refreshAsset", { enumerable: true, get: () => refreshAsset });
Object.defineProperty(__hmExports, "fetchAndCacheAsset", { enumerable: true, get: () => fetchAndCacheAsset });
Object.defineProperty(__hmExports, "updateAssetAndSave", { enumerable: true, get: () => updateAssetAndSave });
Object.defineProperty(__hmExports, "loadAssetBuffer", { enumerable: true, get: () => loadAssetBuffer });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
