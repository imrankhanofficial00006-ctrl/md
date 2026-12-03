// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const fs = __hmDef(require("node:fs"));
const path = __hmDef(require("node:path"));

// Legacy quote data is optional. Maujood nahi or ghalat files return null so the
// command handler can use its existing online fallback instead of crashing.
function readRandomQuote(filename, mapper) {
  try {
    const filePath = path.join(process.cwd(), 'database', filename);
    const raw = fs.readFileSync(filePath, 'utf8');
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || items.length === 0) return null;
    const item = items[Math.floor(Math.random() * items.length)];
    return item && typeof item === 'object' ? mapper(item) : null;
  } catch {
    return null;
  }
}

async function quotesnime() {
  return readRandomQuote('quotesnime.json', item => ({
    quote: item.quote || item.message || '',
    character: item.character || '',
    anime: item.anime || '',
    episode: item.episode || '',
  }));
}

async function quotes() {
  return readRandomQuote('quote.json', item => ({
    quote: item.quote || item.message || '',
    by: item.by || item.author || '',
  }));
}

const __hmDefault = { quotesnime, quotes };

Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
