// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
// getDatabase() -> basis data Abdul MD asli (users/groups/settings/stats/Rent/premium/owner, Coins/taqat/exp/level, cooldown, wagera).
// Code asli maujood hai mein haimiya-database-core.js (sirf lowdb change kiya ja sakta hai haimiya-minilow.js). Data save hota hai database mein/haimiya/*.json.
// Kompatibel ke sath plugin purana: db.db.data.characterai Fixed Available (save hota hai database mein/haimiya.json).
const path = __hmDef(require("path"));
const { createRequire } = require("module");
const { Database } = require("./haimiya-database-core.js");


const inst = new Database(path.resolve(process.cwd(), 'database', 'Abdul MD'))
Promise.resolve(inst.init()).catch((e) => console.log('[ext]', e && e.message))
try {
  const legacy = require("../../../jstore.js").open('Abdul MD', { users: {}, groups: {}, characterai: {} })
  if (!Object.getOwnPropertyDescriptor(inst.db.data, 'characterai')) {
    Object.defineProperty(inst.db.data, 'characterai', { enumerable: false, configurable: true, get: () => legacy.data.characterai || (legacy.data.characterai = {}) })
  }
  const origSave = inst.save.bind(inst)
  inst.save = async () => { legacy.save(); return origSave() }
} catch {}

function getDatabase() { return inst }
async function initDatabase() { return inst }

const __hmDefault = getDatabase

Object.defineProperty(__hmExports, "getDatabase", { enumerable: true, get: () => getDatabase });
Object.defineProperty(__hmExports, "initDatabase", { enumerable: true, get: () => initDatabase });
Object.defineProperty(__hmExports, "Database", { enumerable: true, get: () => Database });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
