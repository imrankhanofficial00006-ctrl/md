// cr: Abdul MD
// image/fakekartupelajar — dirender LOKAL lewat lib/fakecards.js (baghair API/template luar)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "fakekartupelajar",
  "command": [
    "fakekartupelajar",
    "kartupelajarfake",
    "fakestudentid",
    "fakekps"
  ],
  "category": "image",
  "desc": "Card pelajar FIKTIF (Example hiburan)",
  "usage": ".fakekartupelajar <nama> | <sekolah> (Photo opsional)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/fakekartupelajar", __meta, async function () {
  const fc = require("../../lib/fakecards.js")
  const __hmExports = {}
  const pluginConfig = { name: "fakekartupelajar", alias: ["kartupelajarfake", "fakestudentid", "fakekps"], category: "image", description: "Card pelajar FIKTIF (example hiburan)", usage: ".fakekartupelajar <naam> | <sekolah> (Photo opsional)", example: ".fakekartupelajar <nama> | <sekolah> (Photo opsional)", isOwner: false, isPremium: false, isGroup: false, isPrivate: false, cooldown: 5, energi: 1, isEnabled: true }

  async function fetchBuf(url) {
    const r = await require("axios").get(url, { responseType: "arraybuffer", timeout: 15000 })
    return Buffer.from(r.data)
  }
  async function getPhoto(m) {
    try {
      if (m.quoted && m.quoted.isImage) return await m.quoted.download()
      if (m.isImage) return await m.download()
    } catch {}
    return null
  }

  async function handler(m, { sock }) {
    try {
      m.react("🕕")

    const t = String(m.text||'').trim()
    if (!t) return m.reply(`Istemal ka tareeqa: ${m.prefix}${m.command} <naam> | <sekolah>\nMisaal: ${m.prefix}${m.command} Restu | SMPN 1`)
    const [nama, sekolah] = t.split('|').map(s=>s.trim())
    const photo = await getPhoto(m)
    await sock.sendMessage(m.chat, { image: await fc.studentCard({ nama: nama || 'NAME', sekolah: sekolah || 'SCHOOL EXAMPLE', photo }), caption: '🎓 Card pelajar FIKTIF (example hiburan)' }, { quoted: m })
      m.react("✅")
    } catch (err) {
      globalThis.__haimiyaCatch?.(err)
      m.react("☢")
      m.reply(`❌ Nakaam bana raha tasveer: ${String(err && err.message || err).slice(0, 150)}`)
    }
  }

  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig })
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler })
  return __hmExports
})
