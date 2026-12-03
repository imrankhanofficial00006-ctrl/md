// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
// Pengganti haimiya-logger asli (baghair chalk/gradient): sab Method (info/kamyab/error/warn/...) mencetak ke konsol bot.
const out = (lvl) => (tag, ...a) => {
  if (lvl === 'debug' && !process.env.HAIMIYA_DEBUG) return
  try { console.log(`[Abdul MD:${tag}]`, ...a) } catch {}
}
const logger = new Proxy({}, { get: (_t, k) => (typeof k === 'string' ? out(k) : undefined) })
const __hmDefault = logger

Object.defineProperty(__hmExports, "logger", { enumerable: true, get: () => logger });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
