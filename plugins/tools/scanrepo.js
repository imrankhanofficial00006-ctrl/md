// cr: Abdul MD
// tools/scanrepo — ek file: metadata + code feature (gabungan se engine7/plugins/tools/scanrepo.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "scanrepo",
  "command": [
    "scanrepo",
    "scanrepodev"
  ],
  "category": "tools",
  "desc": "Scan repository GitHub ke liye security risk",
  "usage": ".scanrepo <github-url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 30,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/scanrepo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/scanrepo.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "scanrepo",
    alias: ["scanrepodev"],
    category: "tools",
    description: "Scan repository GitHub ke liye security risk",
    usage: ".scanrepo <github-url>",
    example: ".scanrepo https://github.com/owner/repo",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 2,
    isEnabled: true,
  }
  
  const API_URL = "https://www.scanrepo.dev/api/scan"
  
  function riskEmoji(level) {
    switch (String(level || "").toLowerCase()) {
      case "critical": return "🔴"
      case "high": return "🟠"
      case "medium": return "🟡"
      case "low": return "🟢"
      default: return "⚪"
    }
  }
  
  async function handler(m) {
    let url = m.text?.trim()
    if (!url) return m.reply(`🔍 *SCANREPO*\n\nScan repository GitHub ke liye security risk.\n\nMisaal:\n\`${m.prefix}scanrepo https://github.com/owner/repo\``)
    if (!/^https?:\/\/github\.com\/[^\/]+\/[^\/]+/i.test(url)) {
      if (!url.startsWith("http")) url = `https://${url}`
      if (!/^https?:\/\/github\.com\/[^\/]+\/[^\/]+/i.test(url)) return m.reply("❌ URL GitHub ghalat hai.")
    }
    await m.react("🔍")
    try {
      const res = await axios.post(API_URL, { url }, {
        timeout: 120000,
        headers: { "Content-Type": "application/json", Accept: "text/plain", "User-Agent": "Mozilla/5.0" },
        responseType: "text"
      })
      const raw = String(res.data || "")
      let result = null
      for (const line of raw.split(/\r?\n/)) {
        if (!line.trim()) continue
        try {
          const item = JSON.parse(line)
          if (item.type === "result") result = item.data
          if (item.type === "error") throw new Error(item.error || "scan error")
        } catch (e) {
          if (e?.message === "scan error" || /^HTTP|^scan error/.test(e?.message || "")) throw e
        }
      }
      if (!result) {
        try { result = JSON.parse(raw)?.data || JSON.parse(raw) } catch {}
      }
      if (!result) throw new Error("Koi nateeja nahi mila scan")
      const meta = result.meta || {}
      const findings = (result.categories || []).flatMap(c => (c.findings || []).map(f => ({ ...f, category: c.name })))
      let txt = `╔═ 『 🔍 SCANREPO 』\n║ 📦 *${meta.owner && meta.repo ? `${meta.owner}/${meta.repo}` : url}*\n╠══════════════════════════\n║ ${riskEmoji(result.riskLevel)} *Risk Score:* *${Number(result.riskScore || 0).toFixed(0)} / 100*\n║ ├ Level: *${String(result.riskLevel || "UNKNOWN").toUpperCase()}*\n║ └ Files: *${result.filesScanned ?? 0} / ${result.totalRepoFiles ?? 0}*\n╠══════════════════════════`
      if (findings.length) {
        txt += `\n║ ⚠️ *Findings* (${findings.length})`
        for (const f of findings.slice(0, 8)) {
          txt += `\n║ ├ *${f.title || "Finding"}*\n║ │ ├ ${f.file || "?"}${f.line ? `:${f.line}` : ""}\n║ │ └ +${f.points || 0}pts`
        }
      }
      txt += `\n╚══════════════════════════`
      await m.reply(txt)
      await m.react("✅")
    } catch (e) {
      await m.react("❌")
      return m.reply(`❌ ScanRepo nakaam: ${e.message}`)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
