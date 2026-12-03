// cr: Abdul MD
// owner/systemstats — ek file: metadata + code feature (gabungan se engine8/plugins/owner/systemstats.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "systemstats",
  "command": [
    "systemstats",
    "sysstats",
    "healthbot",
    "cekbersih"
  ],
  "category": "owner",
  "desc": "Dashboard Complete: memory, temp cleaner, pruner, jadibot, database, aur cache",
  "usage": ".systemstats",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/systemstats", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/systemstats.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const os = __hmDef(require("os"));
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { getMemoryStats } = require("../../lib/ext/src/lib/haimiya-memory-monitor.e8.js");
  const { getTempCleanerStats } = require("../../lib/ext/src/lib/haimiya-temp-cleaner.e8.js");
  const { getPrunerStats } = require("../../lib/ext/src/lib/haimiya-data-pruner.e8.js");
  const { getActiveJadibots } = require("../../lib/ext/src/lib/haimiya-jadibot-manager.e8.js");
  const { groupCache } = require("../../lib/ext/src/lib/haimiya-group-cache.js");
  
  const pluginConfig = {
      name: 'systemstats',
      alias: ['sysstats', 'healthbot', 'cekbersih'],
      category: 'owner',
      description: 'Dashboard Complete: memory, temp cleaner, pruner, jadibot, database, aur cache',
      usage: '.systemstats',
      example: '.systemstats',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function formatBytes(bytes) {
      if (!bytes) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }
  
  function fmtUptime(seconds) {
      const d = Math.floor(seconds / 86400)
      const h = Math.floor((seconds % 86400) / 3600)
      const m = Math.floor((seconds % 3600) / 60)
      return d > 0 ? `${d}h ${h}j ${m}m` : `${h}j ${m}m`
  }
  
  function fmtAgo(ts) {
      if (!ts) return 'abhi nahi kabhi'
      const diff = Date.now() - ts
      const m = Math.floor(diff / 60000)
      if (m < 1) return 'naya sirf'
      if (m < 60) return `${m}m phir`
      const h = Math.floor(m / 60)
      if (h < 24) return `${h}j phir`
      return `${Math.floor(h / 24)}h phir`
  }
  
  function fmtNext(ts, intervalMs) {
      if (!ts) return 'nunggu 1st run'
      const diff = ts + intervalMs - Date.now()
      if (diff <= 0) return 'sebentar dobara'
      const m = Math.floor(diff / 60000)
      return m < 60 ? `~${m}m dobara` : `~${Math.floor(m / 60)}j dobara`
  }
  
  function bar(percent, width = 10) {
      const filled = Math.round((Math.min(percent, 100) / 100) * width)
      return '█'.repeat(filled) + '░'.repeat(width - filled)
  }
  
  function statusIcon(active) {
      return active ? '🟢' : '🔴'
  }
  
  function getDirSize(dir) {
      let total = 0
      let count = 0
      try {
          for (const file of fs.readdirSync(dir)) {
              const p = path.join(dir, file)
              const st = fs.statSync(p)
              if (st.isDirectory()) {
                  const sub = getDirSize(p)
                  total += sub.size
                  count += sub.count
              } else {
                  total += st.size
                  count++
              }
          }
      } catch {}
      return { size: total, count }
  }
  
  function getFileSize(filePath) {
      try {
          return fs.statSync(filePath).size
      } catch {
          return 0
      }
  }
  
  async function handler(m) {
      try {
          const mem = getMemoryStats()
          const temp = getTempCleanerStats()
          const pruner = getPrunerStats()
  
          const cwd = process.cwd()
          const tempNow = getDirSize(path.join(cwd, 'temp'))
          const tmpNow = getDirSize(path.join(cwd, 'tmp'))
          const dbDir = path.join(cwd, 'database', 'main')
          const dbSize =
              getFileSize(path.join(dbDir, 'Abdul MD.db')) +
              getFileSize(path.join(dbDir, 'Abdul MD.db-wal'))
  
          const activeJadibot = getActiveJadibots().length
          const cacheStats = groupCache.getStats()
  
          const text =
              `「 SYSTEM STATS 」\n\n` +
              `「 Bot 」\n` +
              `▸ uptime  : ${fmtUptime(process.uptime())}\n` +
              `▸ node    : ${process.version}\n` +
              `▸ platform : ${os.platform()} (${os.arch()})\n` +
              `▸ jadibot  : ${activeJadibot} Session on\n\n` +
              `「 Memory 」 ${statusIcon(mem.active)}\n` +
              `▸ istemal karein   : ${formatBytes(mem.rss)} / ${formatBytes(mem.limit)}\n` +
              `▸ bar     : ${bar(mem.percent)} ${mem.percent.toFixed(1)}%\n` +
              `▸ heap    : ${formatBytes(mem.heapUsed)} / ${formatBytes(mem.heapTotal)}\n` +
              `▸ check karein     : ${fmtAgo(mem.lastCheck)}\n\n` +
              `「 Disk (real-time) 」\n` +
              `▸ temp/   : ${formatBytes(tempNow.size)} (${tempNow.count} file)\n` +
              `▸ tmp/    : ${formatBytes(tmpNow.size)} (${tmpNow.count} file)\n` +
              `▸ database : ${formatBytes(dbSize)}\n\n` +
              `「 Temp Cleaner 」 ${statusIcon(temp.active)}\n` +
              `▸ aakhri : ${fmtAgo(temp.lastRun)}, ${temp.lastCleaned} file\n` +
              `▸ total    : ${temp.totalCleanedAllTime} file (${temp.totalRuns}x)\n` +
              `▸ Road lg : ${fmtNext(temp.lastRun, temp.intervalMs)}\n\n` +
              `「 Data Pruner 」 ${statusIcon(pruner.active)}\n` +
              `▸ aakhri : ${fmtAgo(pruner.lastRun)}, ${pruner.lastPrunedUsers} user, ${pruner.lastPrunedGroups} group\n` +
              `▸ total    : ${pruner.totalPrunedAllTime} entry (${pruner.totalRuns}x)\n` +
              `▸ ambang   : ${pruner.thresholdMs / 86400000} din band hai\n` +
              `▸ Road lg : ${fmtNext(pruner.lastRun, pruner.intervalMs)}\n\n` +
              `「 Group Cache 」\n` +
              `▸ Saved : ${cacheStats.keys} group\n` +
              `▸ hit/miss  : ${cacheStats.hits}/${cacheStats.misses}`
  
          await m.reply(text, {
              footer: `${config.bot?.name || 'Abdul MD'} • System Health`,
          })
      } catch (error) {
          await m.react('☢')
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
