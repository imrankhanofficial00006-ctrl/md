// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
/**
 * Library native/bhaari naya wala mein-require waqt pehli baar used,
 * nahi waqt bot start. Used jaise import normal:
 * import { sharp, ffmpeg, archiver } from "./haimiya-lazy.js";
 *   await sharp(buf).resize(...).toBuffer();
 */
const { createRequire } = require("module");
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const { sharpTuning } = require("./haimiya-sharp-tuning.js");



// ── Sharp mode halka ───────────────────────────────────────────────────────
// Save hota hai database mein/sharpmode.json taake Fixed on baad restart.
// On : sharp.cache(false) + sharp.concurrency(1) (sab se hemat RAM/CPU)
// Off: wapis ke tuning default bot (haimiya-sharp-tuning.js:
// cache 16 MB / 32 item, 1 thread; sakta hai tabdeel kiya gaya ke zariye env SHARP_*)
// Default (file abhi nahi maujood hai) = on. Set karein ke zariye command .sharpmode on/off.
const SHARP_MODE_FILE = path.join(process.cwd(), "database", "sharpmode.json");

function getSharpMode() {
  try {
    const data = JSON.parse(fs.readFileSync(SHARP_MODE_FILE, "utf8"));
    return data.light !== false;
  } catch {
    return true;
  }
}

function applySharpMode(sharpModule, light = getSharpMode()) {
  try {
    if (light) {
      sharpModule.cache(false);
      sharpModule.concurrency(1);
    } else {
      sharpModule.cache({
        memory: sharpTuning.cacheMb,
        files: 0,
        items: sharpTuning.cacheItems,
      });
      sharpModule.concurrency(sharpTuning.threads);
    }
  } catch {}
}

let _sharpModule = null;

// Save karein Options file mein, phir seedha terapkan agar sharp ho chuka termuat.
function setSharpMode(light) {
  fs.mkdirSync(path.dirname(SHARP_MODE_FILE), { recursive: true });
  fs.writeFileSync(
    SHARP_MODE_FILE,
    JSON.stringify({ light: !!light, updatedAt: Date.now() }, null, 2),
  );
  applySharpMode(_sharpModule || require("sharp"), !!light);
  return !!light;
}

function lazyRequire(load) {
  let mod;
  const get = () => (mod ??= load());
  return new Proxy(function () {}, {
    apply: (_t, thisArg, args) => Reflect.apply(get(), thisArg, args),
    construct: (_t, args) => Reflect.construct(get(), args),
    get: (_t, prop) => {
      const m = get();
      const v = m[prop];
      return typeof v === "function" ? v.bind(m) : v;
    },
    set: (_t, prop, value) => {
      get()[prop] = value;
      return true;
    },
    has: (_t, prop) => prop in get(),
  });
}

const sharp = lazyRequire(() => {
  _sharpModule = require("sharp");
  applySharpMode(_sharpModule);
  return _sharpModule;
});

const archiver = lazyRequire(() => require("archiver"));

// @napi-rs/canvas (Skia): naya loaded waqt createCanvas/loadImage pehla dipanggil
const canvasLib = lazyRequire(() => require("@napi-rs/canvas"));

// fluent-ffmpeg: path binary ffmpeg mein-set bohot waqt pehla istemal hota hai
const ffmpeg = lazyRequire(() => {
  const f = require("fluent-ffmpeg");
  try {
    f.setFfmpegPath(require("@ffmpeg-installer/ffmpeg").path);
  } catch {}
  return f;
});

// ssh2: sirf istemal hota hai plugin panel (installtema*), toh naya loaded waqt `new Client()` dipanggil
const ssh2Client = lazyRequire(() => require("ssh2").Client);

Object.defineProperty(__hmExports, "getSharpMode", { enumerable: true, get: () => getSharpMode });
Object.defineProperty(__hmExports, "setSharpMode", { enumerable: true, get: () => setSharpMode });
Object.defineProperty(__hmExports, "sharp", { enumerable: true, get: () => sharp });
Object.defineProperty(__hmExports, "archiver", { enumerable: true, get: () => archiver });
Object.defineProperty(__hmExports, "canvasLib", { enumerable: true, get: () => canvasLib });
Object.defineProperty(__hmExports, "ffmpeg", { enumerable: true, get: () => ffmpeg });
Object.defineProperty(__hmExports, "ssh2Client", { enumerable: true, get: () => ssh2Client });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
