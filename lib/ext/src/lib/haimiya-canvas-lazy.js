// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
/**
 * @napi-rs/canvas loaded waqt pehli baar used, nahi waqt plugin mein-import.
 * Used ke taur par pengganti: import { createCanvas, loadImage, GlobalFonts } from "../../src/lib/haimiya-canvas-lazy.js"
 */
const { createRequire } = require("module");


let _mod;
const lib = () => (_mod ??= require("@napi-rs/canvas"));

const createCanvas = (...args) => lib().createCanvas(...args);
const loadImage = (...args) => lib().loadImage(...args);
const GlobalFonts = new Proxy(
  {},
  {
    get: (_t, prop) => {
      const v = lib().GlobalFonts[prop];
      return typeof v === "function" ? v.bind(lib().GlobalFonts) : v;
    },
  },
);

// Pengganti `import * as _canvas from "@napi-rs/canvas"`: namespace loaded waqt pehla diakses
// (mis. `const { createCanvas, Path2D } = _canvas` di mein handler).
const canvasNs = new Proxy(
  {},
  {
    get: (_t, prop) => {
      const v = lib()[prop];
      return typeof v === "function" && !/^[A-Z]/.test(String(prop)) ? v.bind(lib()) : v;
    },
    has: (_t, prop) => prop in lib(),
  },
);

Object.defineProperty(__hmExports, "createCanvas", { enumerable: true, get: () => createCanvas });
Object.defineProperty(__hmExports, "loadImage", { enumerable: true, get: () => loadImage });
Object.defineProperty(__hmExports, "GlobalFonts", { enumerable: true, get: () => GlobalFonts });
Object.defineProperty(__hmExports, "canvasNs", { enumerable: true, get: () => canvasNs });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
