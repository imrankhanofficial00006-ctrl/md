// cr: Abdul MD
// main/rss — ek file: metadata + code feature (gabungan se engine8/plugins/main/rss.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "rss",
  "command": [
    "rss",
    "mem",
    "memoribot"
  ],
  "category": "info",
  "desc": "dekhein pemakaian Memory (RSS & heap) bot is waqt",
  "usage": ".rss",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/rss", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rss.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const HaimiyaBuilder = __hmDef(require("../../lib/MessageBuilder.js"));
  const { AIRich } = HaimiyaBuilder;
  const { getMemoryNow } = require("../../lib/ext/src/lib/haimiya-memory-monitor.e8.js");
  const { getPanelMemory } = require("../../lib/ext/src/lib/haimiya-panel-memory.js");
  const { getActiveJadibots } = require("../../lib/ext/src/lib/haimiya-jadibot-manager.e8.js");
  
  const pluginConfig = {
      name: 'rss',
      alias: ['mem', 'memori', 'memoribot'],
      category: 'info',
      description: 'Dekhein pemakaian Memory (RSS & heap) bot waqt ye',
      usage: '.rss',
      example: '.rss',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  function fmt(bytes) {
      if (!bytes || bytes < 0) return '0 MB'
      const mb = bytes / 1024 / 1024
      return mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`
  }
  
  function fmtSigned(bytes) {
      return `${bytes >= 0 ? '+' : '-'}${fmt(Math.abs(bytes))}`
  }
  
  function fmtUptime(seconds) {
      const d = Math.floor(seconds / 86400)
      const h = Math.floor((seconds % 86400) / 3600)
      const m = Math.floor((seconds % 3600) / 60)
      return d > 0 ? `${d}h ${h}j ${m}m` : h > 0 ? `${h}j ${m}m` : `${m}m ${Math.floor(seconds % 60)}s`
  }
  
  function bar(percent, width = 10) {
      const filled = Math.round((Math.min(Math.max(percent, 0), 100) / 100) * width)
      return '█'.repeat(filled) + '░'.repeat(width - filled)
  }
  
  function statusOf(percent) {
      if (percent >= 85) return '🔴 Kritis'
      if (percent >= 60) return '🟡 Ooncha'
      return '🟢 Safe'
  }
  
  function collect() {
      const s = getMemoryNow()
      // percent Towards limit restart; agar nahi maujood hai limit, bandingkan ke sath ambang warning
      const panel = getPanelMemory()
      // number bunyadi = jo dekha gaya mein panel (cgroup container); agar limit panel nahi terbaca istemal karein limit restart
      const ref = panel.limit || s.limit || s.warnAt
      const percent = (panel.used / ref) * 100
  
      const rows = [
          ['Metrik', 'Nilai'],
          ['Panel (RAM)', `${fmt(panel.used)} / ${fmt(ref)} (${percent.toFixed(0)}%)`],
          ['RSS proses bot', fmt(s.rss)],
          ['Heap', `${fmt(s.heapUsed)} / ${fmt(s.heapTotal)}`],
          ['Buffer + ext', fmt(s.external + s.arrayBuffers)],
      ]
      if (s.peakRss) rows.push(['Puncak', fmt(s.peakRss)])
      if (s.startRss) rows.push(['Sejak start', fmtSigned(s.rss - s.startRss)])
      rows.push(['Jadibot', `${getActiveJadibots().length} Session on`])
      rows.push(['Uptime', fmtUptime(process.uptime())])
  
      const note = s.limit
          ? `Bot restart automatic agar RSS mencapai ${fmt(s.limit)}.`
          : `Nahi maujood hai limit restart (warning di ${fmt(s.warnAt)}).`
  
      return { rows, percent, note }
  }
  
  async function handler(m, { sock }) {
      try {
          const { rows, percent, note } = collect()
          const head = `${statusOf(percent)}  ${bar(percent)} ${percent.toFixed(0)}%`
  
          try {
              const rich = new AIRich(sock)
                  .addText(`# 🧠 Memory Bot (RSS)\n${head}`)
                  .addTable(rows)
                  .addText(note)
  
              await rich.send(m.chat, { quoted: m })
          } catch (richError) {
              // rich paigham nakaam Sent → dikhayein Version text normal
              console.error('[RSS] AIRich nakaam, istemal karein text normal:', richError.message)
              const body = rows.slice(1).map(([k, v]) => `> ${k} : ${v}`).join('\n')
              await m.reply(`🧠 *ᴍᴇᴍᴏʀɪ ʙᴏᴛ (ʀss)*\n\n${head}\n${body}\n\n${note}`)
          }
      } catch (error) {
          await m.react('☢')
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
