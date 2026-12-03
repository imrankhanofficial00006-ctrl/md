// cr: Abdul MD
// tools/usernamegen — ek file: metadata + code feature (gabungan se engine7/plugins/tools/usernamegen.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "usernamegen",
  "command": [
    "usernamegen",
    "genuser",
    "username",
    "genusername"
  ],
  "category": "tools",
  "desc": "Generate Options username awesome ki bunyad par Name, mode, & Theme",
  "usage": ".usernamegen <nama> | [theme] | [mode]",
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
module.exports = __hm.plugin("tools/usernamegen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/usernamegen.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "usernamegen",
    alias: ["genuser", "username", "genusername"],
    category: "tools",
    description: "Generate Options username awesome ki bunyad par naam, mode, & Theme",
    usage: ".usernamegen <naam> | [theme] | [mode]",
    cooldown: 5,
    isEnabled: true,
  }
  
  async function handler(m, extra) {
    const fullText = (m.text || m.body || "").trim()
    
    // Lein text baad naam command
    const argsText = fullText.replace(/^[\/.!#]?(usernamegen|genuser|username|genusername)\s*/i, "").trim()
  
    if (!argsText) {
      let guide = `✨ *USERNAME GENERATOR*\n\n`
      guide += `📌 *Method Istemal karein:*\n`
      guide += `• \`.genuser <naam> | <theme> | <mode>\`\n\n`
      guide += `🎮 *Options Theme:* \n`
      guide += `\`action\`, \`adventure\`, \`fantasy\`, \`historical\`, \`horror\`, \`mythology\`, \`nature\`, \`sci-fi\`, \`strategy\`\n\n`
      guide += `⚙️ *Options Mode:*\n`
      guide += `\`instans\` (Default), \`ai\`\n\n`
      guide += `💡 *Misaal:* \`.genuser geto | mythology | instans\``
      return m.reply(guide)
    }
  
    // Split ki bunyad par pipa (|)
    const parts = argsText.split("|").map(v => v.trim()).filter(Boolean)
  
    const name = parts[0] || "geto"
    const theme = (parts[1] || "action").toLowerCase()
    const mode = (parts[2] || "instans").toLowerCase()
  
    try {
      const targetUrl = `https://api.nexray.eu.cc/tools/usernamegen`
  
      const res = await axios.get(targetUrl, {
        params: {
          name: name,
          mode: mode,
          theme: theme
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
        },
        timeout: 10000
      })
  
      const data = res?.data
  
      if (!data) {
        return m.reply("❌ *Nakaam hasil kar raha hai Response se API NexRay!*")
      }
  
      // Ekstrak Array Username
      let usernames = []
      if (Array.isArray(data?.result?.result)) {
        usernames = data.result.result
      } else if (Array.isArray(data?.result)) {
        usernames = data.result
      } else if (Array.isArray(data?.usernames)) {
        usernames = data.usernames
      }
  
      if (usernames.length === 0) {
        return m.reply("❌ *Process karne mein nakami hui list username se server!*")
      }
  
      let resultText = `✨ *USERNAME GENERATOR Nateeja (100 Top)*\n\n`
      resultText += `👤 *Naam Base:* ${name}\n`
      resultText += `🎨 *Theme:* ${theme}\n`
      resultText += `⚙️ *Mode:* ${mode}\n`
      resultText += `───────────────────\n\n`
  
      // Dikhayein 100 username Top
      const limitList = usernames.slice(0, 100)
      limitList.forEach((username, idx) => {
        resultText += `${idx + 1}. \`${username}\`\n`
      })
  
      if (usernames.length > 100) {
        resultText += `\n_...aur ${usernames.length - 100} Options username baqi!_`
      }
  
      resultText += `\n\n💡 *Tips:* Tap/copy karein username jo aap pasand!`
  
      return m.reply(resultText)
  
    } catch (error) {
      console.error("[UsernameGen Error]:", error?.message)
      const errDetail = error?.response?.data?.message || error?.message || "Server Error"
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
