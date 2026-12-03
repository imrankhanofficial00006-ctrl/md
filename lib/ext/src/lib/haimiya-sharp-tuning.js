// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const Module = __hmDef(require("module"));

/**
 * Batasi pemakaian Memory native sharp/libvips BAGHAIR loading sharp waqt start.
 *
 * Is File sirf installing hook par loader module. Waise sharp loaded pehla
 * baar ki taraf se kaun pun (import statis, import() dinamis, require, ya library
 * pihak teesra jaise baileys), tuning seedha applied ke instance jo
 * sama. Kyunki sharp hai singleton CJS, tuning valid hai global ke liye tamam
 * pemanggil.
 *
 * Is File zaroori mein-import sab se start mein index.js.
 *
 * Env (opsional):
 * SHARP_CACHE_MB Limit cache operasi libvips, default 16 (default sharp: 50)
 * SHARP_CACHE_ITEMS Limit Amount item cache, default 32 (default sharp: 100)
 * SHARP_CONCURRENCY Amount thread libvips, default 1 (default sharp: Amount core)
 */
const num = (v, d) => (Number.isFinite(Number(v)) && v !== undefined && v !== "" ? Number(v) : d);

const cacheMb = num(process.env.SHARP_CACHE_MB, 16);
const cacheItems = num(process.env.SHARP_CACHE_ITEMS, 32);
const threads = num(process.env.SHARP_CONCURRENCY, 1);

// "sharp" (require/import bare) ya path nateeja resolve ke .../node_modules/sharp/lib/index.js
const SHARP_RE = /^sharp$|[\\/]node_modules[\\/]sharp[\\/]lib[\\/]index\.js$/;

let applied = false;

function applySharpTuning(sharp) {
  if (applied || !sharp || typeof sharp.cache !== "function") return applied;
  sharp.cache({ memory: cacheMb, files: 0, items: cacheItems });
  sharp.concurrency(threads);
  applied = true;
  return true;
}

const originalLoad = Module._load;
if (!originalLoad.__haimiyaSharpTuned) {
  const patched = function (request, ...rest) {
    const exports = originalLoad.call(this, request, ...rest);
    if (!applied && typeof request === "string" && SHARP_RE.test(request)) {
      try {
        applySharpTuning(exports);
      } catch (err) {
        console.error("[sharp-tuning] nakaam menerapkan tuning:", err?.message || err);
      }
    }
    return exports;
  };
  patched.__haimiyaSharpTuned = true;
  Module._load = patched;
}

const sharpTuning = { cacheMb, cacheItems, threads };
const __hmDefault = sharpTuning;

Object.defineProperty(__hmExports, "applySharpTuning", { enumerable: true, get: () => applySharpTuning });
Object.defineProperty(__hmExports, "sharpTuning", { enumerable: true, get: () => sharpTuning });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
