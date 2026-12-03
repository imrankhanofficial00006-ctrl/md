// cr: Abdul MD
// tools/vgist — ek file: metadata + code feature (gabungan se engine7/plugins/tools/vgist.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "vgist",
  "command": [
    "vgist"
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
module.exports = __hm.plugin("tools/vgist", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/vgist.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  
  async function getGistFiles(input) {
  	const match = input.match(/([0-9a-f]{20,40})/i)
  	if (!match) throw new Error('ID Gist ghalat hai!')
      const apiUrl = `https://api.github.com/gists/${match[1]}`
      try {
      const res = await axios.get(apiUrl, {
          headers: { 'User-Agent': 'wa-bot-gist' }
      })
  
      const files = res.data.files
      const result = []
  
      for (const fname of Object.keys(files)) {
          const rawUrl = files[fname].raw_url
          const type = files[fname].type
          const bahasa = files[fname].language
          const isi = files[fname].content
          const size = files[fname].size
          result.push({
              fileName: fname,
              url: rawUrl,
              filesType: type,
              language: bahasa,
              fileSize: size,
              content: isi
          })
      }
      return result
      } catch (e) {
      throw new Error(e.message)
      }
  }
  
  const pluginConfig = {
    name: "vgist",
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
  
  async function handler(m, { sock, text }) {
      const conn = sock;
      if (!text) return m.reply(`Misaal:\n.gist https://gist.github.com/user/abc123`)
      await m.reply('⏳ Fetch kar raha hai fill karein Gist...')
      try {
          const files = await getGistFiles(text)
          if (!files.length) return m.reply('Nahi maujood hai file di mein Gist.')
          for (let file of files) {
              let teks = `*GIST GITHUB*\n> *Filename:* ${file.fileName}\n> *Language:* ${file.language}\n> *Size:* ${formatUkuranMedia(file.fileSize)}\n> *Raw:* ${file.url}`
              await conn.sendMessage(
                  m.chat,
                  {
                      document: { url: file.url },
                      fileName: file.fileName,
                      mimetype: file.filesType,
                      caption: teks
                  },
                  { quoted: m }
                 )
          }
      } catch (err) {
          console.error(err)
          m.reply('❌ Nakaam fetch kar raha hai Gist.' + err.message)
      }
  }
  
  
  function formatUkuranMedia(angka) {
      if (angka >= 1024 * 1024 * 1024) {
        return (angka / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
      } else if (angka >= 1024 * 1024) {
        return (angka / (1024 * 1024)).toFixed(2) + ' MB';
      } else if (angka >= 1024) {
        return (angka / 1024).toFixed(2) + ' KB';
      } else {
        return angka + ' B';
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
