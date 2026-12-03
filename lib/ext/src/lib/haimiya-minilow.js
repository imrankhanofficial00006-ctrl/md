// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
// Pengganti chota Package "lowdb" (LowSync + JSONFileSync) taake nahi zaroorat hai dependensi naya.
const fs = __hmDef(require("fs"));
class JSONFileSync {
  constructor(file) { this.file = file }
  read() { try { return JSON.parse(fs.readFileSync(this.file, 'utf8')) } catch { return null } }
  write(data) {
    const tmp = this.file + '.tmp'
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2))
    fs.renameSync(tmp, this.file)
  }
}
class LowSync {
  constructor(adapter, defaults) { this.adapter = adapter; this.data = defaults }
  read() { const d = this.adapter.read(); this.data = d === null || d === undefined ? null : d }
  write() { this.adapter.write(this.data) }
}

Object.defineProperty(__hmExports, "JSONFileSync", { enumerable: true, get: () => JSONFileSync });
Object.defineProperty(__hmExports, "LowSync", { enumerable: true, get: () => LowSync });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
