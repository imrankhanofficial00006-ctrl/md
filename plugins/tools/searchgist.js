// cr: Abdul MD
// tools/searchgist — ek file: metadata + code feature (gabungan se engine7/plugins/tools/searchgist.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "searchgist",
  "command": [
    "searchgist"
  ],
  "category": "tools",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/searchgist", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/searchgist.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  /**
 * Feature : Search GitHub Gist
 * Type : Plugins ESM
 * Creator : Abdul MD
 */
  
  const pluginConfig = {
    name: "searchgist",
    alias: [],
    category: "tools",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { text, prefix, command }) {
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) throw `${usedPrefix}${command} query`
  
    try {
      let hasil = []
  
      for (let page = 1; page <= 3; page++) {
        let res = await fetch(`https://gist.github.com/search?p=${page}&q=${encodeURIComponent(text)}`)
        let html = await res.text()
  
        let links = [...html.matchAll(/href="(\/[^"]+)"/g)]
          .map(v => 'https://gist.github.com' + v[1])
          .filter(v => /^https:\/\/gist\.github\.com\/[^/]+\/[a-f0-9]+$/.test(v))
  
        hasil.push(...links)
      }
  
      hasil = [...new Set(hasil)]
        .slice(0, 30)
        .map((v, i) => `❀ ${i + 1}. ${v}`)
        .join('\n\n')
  
      m.reply(hasil || 'Nahi mila')
  
    } catch {
      throw 'Error'
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
