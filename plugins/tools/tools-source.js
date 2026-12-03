// cr: Abdul MD
// tools/tools-source — ek file: metadata + code feature (gabungan se engine2/plugins/tools/tools-source.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "source"
  ],
  "category": "tools",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature source (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-source", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-source.js'
  const __hmExports = {};
  const axios = require("axios");
  
  let handler = async (m, { text }) => {
    if (!text) {
      return m.reply("Example:\n.source https://xxxx")
    }
  
    try {
      const url = text.trim()
      if (!/^https?:\/\//i.test(url)) return m.reply("⚠️ Sahi URL dein (http:// ya https:// se shuru ho).")
  
      await m.reply("⏳ Source fetch ho raha hai...")
  
      const res = await axios.get(url, {
        timeout: 20000,
        responseType: "text",
        validateStatus: () => true,
        headers: {
          "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Referer": "https://google.com"
        }
      })
  
      if (res.status !== 200) {
        return m.reply("❌ Fetch failed, status: " + res.status)
      }
  
      let html = typeof res.data === "string" ? res.data : JSON.stringify(res.data, null, 2)
      if (html.length > 4000) {
        html = html.slice(0, 4000) + "\n\n...[HTML cut]"
      }
      const setCookies = Array.isArray(res.headers?.["set-cookie"])
        ? res.headers["set-cookie"].map((c) => c.split(";")[0]).join("; ")
        : "-"
  
      await m.reply(
        `✅ *SCRAPE SOURCE SUCCESS*\n` +
        `🌐 URL: ${url}\n` +
        `📡 Status: ${res.status}\n` +
        `🍪 Cookies: ${setCookies || "-"}\n\n` +
        html
      )
  
    } catch (e) {
      m.reply("❌ Error:\n" + e.message)
    }
  }
  
  handler.help = ['source <url>']
  handler.tags = ['tools']
  handler.command = /^source$/i
  handler.owner = true
  handler.limit = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
