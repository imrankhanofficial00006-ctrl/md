// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
/**
 * Memory jaise jo show kiya gaya panel (Pterodactyl/Docker): pemakaian cgroup
 * container kam kiya gaya page-cache (inactive_file). Wo mencakup Process bot AUR
 * Process bacha (ffmpeg wagera), toh zyada bada se process.memoryUsage().rss.
 * Read kiya gaya seedha har dipanggil (baghair cache) taake realtime.
 */
const fs = __hmDef(require("fs"));

const readNum = (p) => {
  try {
    const t = fs.readFileSync(p, "utf8").trim();
    if (!t || t === "max") return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
};

const readStat = (p) => {
  const out = {};
  try {
    for (const line of fs.readFileSync(p, "utf8").split("\n")) {
      const [k, v] = line.trim().split(/\s+/);
      if (k && v !== undefined) out[k] = Number(v);
    }
  } catch {}
  return out;
};

// limit > 1 TB dianggap "baghair limit"
const NO_LIMIT = 1024 ** 4;

function fromCgroup() {
  // cgroup v2
  let usage = readNum("/sys/fs/cgroup/memory.current");
  if (usage !== null) {
    const st = readStat("/sys/fs/cgroup/memory.stat");
    const limit = readNum("/sys/fs/cgroup/memory.max");
    return {
      source: "cgroup v2",
      used: Math.max(0, usage - (st.inactive_file || 0)),
      limit: limit && limit < NO_LIMIT ? limit : null,
    };
  }
  // cgroup v1
  usage = readNum("/sys/fs/cgroup/memory/memory.usage_in_bytes");
  if (usage !== null) {
    const st = readStat("/sys/fs/cgroup/memory/memory.stat");
    const limit = readNum("/sys/fs/cgroup/memory/memory.limit_in_bytes");
    return {
      source: "cgroup v1",
      used: Math.max(0, usage - (st.total_inactive_file || st.inactive_file || 0)),
      limit: limit && limit < NO_LIMIT ? limit : null,
    };
  }
  return null;
}

// Reserve agar cgroup nahi terbaca: Amount RSS bot + sab Process anaknya.
function fromProcessTree() {
  try {
    const kb = {};
    const parent = {};
    for (const pid of fs.readdirSync("/proc").filter((x) => /^\d+$/.test(x))) {
      try {
        const stat = fs.readFileSync(`/proc/${pid}/stat`, "utf8");
        const after = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
        parent[pid] = after[1];
        const m = fs.readFileSync(`/proc/${pid}/status`, "utf8").match(/VmRSS:\s+(\d+)/);
        kb[pid] = m ? Number(m[1]) : 0;
      } catch {}
    }
    const me = String(process.pid);
    let total = kb[me] || 0;
    const stack = [me];
    while (stack.length) {
      const cur = stack.pop();
      for (const pid of Object.keys(parent)) {
        if (parent[pid] === cur) {
          total += kb[pid] || 0;
          stack.push(pid);
        }
      }
    }
    return total ? { source: "Process bot + bacha", used: total * 1024, limit: null } : null;
  } catch {
    return null;
  }
}

function getPanelMemory() {
  return (
    fromCgroup() ||
    fromProcessTree() || { source: "process.rss", used: process.memoryUsage().rss, limit: null }
  );
}

Object.defineProperty(__hmExports, "getPanelMemory", { enumerable: true, get: () => getPanelMemory });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
