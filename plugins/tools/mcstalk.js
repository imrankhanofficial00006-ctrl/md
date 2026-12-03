// cr: Abdul MD
// tools/mcstalk — ek file: metadata + code feature (gabungan se engine7/plugins/tools/mcstalk.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mcstalk",
  "command": [
    "mcstalk",
    "minecraftstalk",
    "stalkmc",
    "mcprofile"
  ],
  "category": "tools",
  "desc": "Stalk data Profile / skin player Minecraft ki bunyad par username",
  "usage": ".mcstalk <username>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/mcstalk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mcstalk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "mcstalk",
    alias: ["minecraftstalk", "stalkmc", "mcprofile"],
    category: "tools",
    description: "Stalk data Profile / skin player Minecraft ki bunyad par username",
    usage: ".mcstalk <username>",
    cooldown: 5,
    isEnabled: true,
  }
  
  // 🔑 API Key DashX
  const DASHX_APIKEY = "DHX-5BF50D"
  
  async function handler(m, extra) {
    const fullText = (m.text || m.body || "").trim()
  
    // Lein username baad command
    const username = fullText.replace(/^[\/.!#]?(mcstalk|minecraftstalk|stalkmc|mcprofile)\s*/i, "").trim()
  
    if (!username) {
      let guide = `🎮 *MINECRAFT STALKER*\n\n`
      guide += `📌 *Method Istemal karein:*\n`
      guide += `• \`.mcstalk <username>\`\n\n`
      guide += `💡 *Misaal:* \`.mcstalk Notch\``
      return m.reply(guide)
    }
  
    try {
      const targetUrl = `https://api.dashx.dpdns.org/api/stalk/minecraft`
  
      const res = await axios.get(targetUrl, {
        params: {
          text: username,
          key: DASHX_APIKEY
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
        },
        timeout: 15000
      })
  
      const data = res?.data
  
      if (!data) {
        return m.reply("❌ *Nakaam hasil kar raha hai Response se API DashX!*")
      }
  
      if (data.success === false || data.status === false) {
        return m.reply(`❌ *Nakaam:* ${data.error || data.message || 'Player Minecraft nahi mila ya API Key invalid.'}`)
      }
  
      const result = data.result || data.data || data
  
      let caption = `🎮 *MINECRAFT PLAYER PROFILE*\n\n`
      
      if (typeof result === 'object' && result !== null) {
        if (result.username || result.name) caption += `👤 *Username:* ${result.username || result.name}\n`
        if (result.uuid || result.id) caption += `🆔 *UUID:* \`${result.uuid || result.id}\`\n`
        if (result.skinUrl || result.skin) caption += `👕 *Skin URL:* ${result.skinUrl || result.skin}\n`
      } else {
        caption += `\`\`\`${JSON.stringify(result, null, 2)}\`\`\``
      }
  
      // Check karein agar Available URL Skin/Avatar/Render player ke liye bheja gaya ke taur par tasveer
      const skinPic = result.skinUrl || result.avatar || result.render || result.skin || result.image
  
      const conn = extra?.conn || extra?.client || extra?.sock || m?.conn || this
  
      if (skinPic && typeof skinPic === 'string' && skinPic.startsWith('http')) {
        return await conn.sendMessage(m.chat, { image: { url: skinPic }, caption }, { quoted: m })
      } else {
        return m.reply(caption)
      }
  
    } catch (error) {
      console.error("[MC Stalk Error]:", error?.message)
      const errDetail = error?.response?.data?.error || error?.response?.data?.message || error?.message || "Server Error"
      return m.reply(`❌ *Occurred Error:* ${errDetail}`)
    }
  }
  
  async function before(m) {
    return true
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "before", { enumerable: true, get: () => before });
  return __hmExports
})
