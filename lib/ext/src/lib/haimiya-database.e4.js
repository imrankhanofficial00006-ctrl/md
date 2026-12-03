// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
// getDatabase() -> instance database Abdul MD jo Ho chuka mein-init (istemal hota hai saath engine 3, ek Source data: database/haimiya/*.json).
// Pehle wala file ye contains class asli jo nahi kabhi mein-init -> error "Database abhi nahi diinisialisasi".
const __hmm0 = require("./haimiya-database.js"); __hmExports["getDatabase"] = __hmm0["getDatabase"]; __hmExports["initDatabase"] = __hmm0["initDatabase"]; __hmExports["Database"] = __hmm0["Database"];
const __hmm1 = require("./haimiya-database.js"); __hmExports["default"] = __hmDef(__hmm1);


Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
