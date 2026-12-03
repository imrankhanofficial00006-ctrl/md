// cr: Abdul MD
// maker/fakegroupv2 — ek file: metadata + code feature (gabungan se engine7/plugins/maker/fakegroupv2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakegroupv2",
  "command": [
    "fakegroupv2"
  ],
  "category": "maker",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakegroupv2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakegroupv2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  async function uguu(buffer) {
    try {
      const form = new FormData()
      form.append("files[]", buffer, "image.jpg")
  
      const { data } = await axios.post(
        "https://uguu.se/upload",
        form,
        { headers: form.getHeaders() }
      )
  
      return data?.files?.[0]?.url || null
    } catch {
      return null
    }
  }
  
  const pluginConfig = {
    name: "fakegroupv2",
    alias: [],
    category: "maker",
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
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || ''
  
    if (!text) {
      throw `Misaal:
  ${usedPrefix + command} url|name|members|desc|author|date
  Reply tasveer:
  ${usedPrefix + command} name|members|desc|author|date
 
 Example tez:
 ${usedPrefix}fakegroupv2 Abdul MD|500|Group ytta|Abdul MD|06/03/26 15:31`
    }
  
    await m.react('🕒')
  
    try {
      let url, name, members, desc, author, date
      let args = text.split('|').map(v => v?.trim())
  
      if (args.length === 6) {
        [url, name, members, desc, author, date] = args
      } else if (args.length === 5) {
        if (!mime.startsWith('image/')) {
          throw 'Reply ya send karein Image ke liye Photo Group.'
        }
        ;[name, members, desc, author, date] = args
        let media = await q.download()
        url = await uguu(media)
        if (!url) throw 'Failed upload Image.'
      } else {
        throw `Format ghalat hai.
  Misaal:
  ${usedPrefix}fakegroupv2 Abdul MD|500|Group ytta|Abdul MD|06/03/26 15:31`
      }
  
      let api = `https://api.zenzxz.my.id/maker/fakegroupv2?url=${encodeURIComponent(url)}&name=${encodeURIComponent(name)}&members=${encodeURIComponent(members)}&desc=${encodeURIComponent(desc)}&author=${encodeURIComponent(author)}&date=${encodeURIComponent(date)}`
  
      let { data } = await axios.get(api, { responseType: 'arraybuffer' })
      let buffer = Buffer.from(data)
  
      await conn.sendMessage(m.chat, {
        image: buffer
      }, { quoted: global.fstatus })
  
    } catch (e) {
      m.reply(typeof e === 'string' ? e : '❌ Failed! Create nahi ho saka fake group v2.')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
