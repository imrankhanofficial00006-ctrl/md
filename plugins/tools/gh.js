// cr: Abdul MD
// tools/gh — ek file: metadata + code feature (gabungan se engine7/plugins/tools/gh.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ghuser",
  "command": [
    "ghuser",
    "ghsearch",
    "ghgist"
  ],
  "category": "tools",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/gh", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gh.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  /**
 * Feature : GitHub Tools
 * Type : Plugins ESM
 * Creator : Abdul MD
 */
  
  const pluginConfig = {
    name: "ghuser",
    alias: ["ghsearch", "ghgist"],
    category: "tools",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { text, prefix, command }) {
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) throw `${usedPrefix}${command} query`
  
    try {
  
      if (command === 'ghuser') {
        let res = await fetch(`https://api.github.com/users/${text}`)
        let json = await res.json()
  
        return m.reply(`👤 ${json.login}
  📦 Repo: ${json.public_repos}
  👥 Followers: ${json.followers}
  🔗 ${json.html_url}`)
      }
  
      if (command === 'ghsearch') {
        let res = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(text)}`)
        let json = await res.json()
  
        let hasil = json.items.slice(0, 5).map(v => `
  ${v.full_name}
  ⭐ ${v.stargazers_count}
  🔗 ${v.html_url}`).join('\n')
  
        return m.reply(hasil)
      }
  
      if (command === 'ghgist') {
        let url = text.trim()
  
        if (url.includes('gist.github.com')) {
          let id = url.split('/').pop()
          let res = await fetch(`https://api.github.com/gists/${id}`)
          let json = await res.json()
  
          for (let x in json.files) {
            let f = json.files[x]
            await m.reply('```' + f.content + '```')
          }
  
          return
        }
  
        if (url.includes('github.com')) {
          url = url.replace('github.com', 'raw.githubusercontent.com').replace('/blob/', '/')
        }
  
        let res = await fetch(url)
        let textFile = await res.text()
  
        return m.reply('```' + textFile + '```')
      }
  
    } catch {
      throw 'Error'
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
