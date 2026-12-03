// cr: Abdul MD
// tools/carbon — ek file: metadata + code feature (gabungan se engine3/plugins/tools/carbon.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "carbon",
  "command": [
    "carbon",
    "carbonify",
    "carboncode"
  ],
  "category": "tools",
  "desc": "banayein Image code ke sath Display carbon style",
  "usage": ".carbon <kode>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/carbon", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/carbon.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const mql = __hmDef(require("@microlink/mql"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "carbon",
      alias: ["carbonify", "carboncode"],
      category: "tools",
      description: "Bana raha tasveer code ke sath Display carbon style",
      usage: ".carbon <kode>",
      example: '.carbon console.log("Hello World")',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  const THEMES = [
      "dracula-pro", "monokai", "nord", "solarized-dark", "solarized-light",
      "one-dark", "material", "panda-syntax", "night-owl", "cobalt2"
  ]
  
  const FONTS = [
      "Fira Code", "JetBrains Mono", "Hack", "Source Code Pro", "Inconsolata",
      "Droid Sans Mono", "Anonymous Pro"
  ]
  
  function buildCarbonUrl(config) {
      const theme = THEMES.includes(config.theme) ? config.theme : "dracula-pro"
      const font = FONTS.includes(config.font) ? config.font : "Fira Code"
  
      const params = new URLSearchParams({
          bg: config.background,
          t: theme,
          wt: "none",
          l: config.language || "auto",
          ds: "false",
          dsyoff: "20px",
          dsblur: "68px",
          wc: "true",
          wa: "true",
          pv: "56px",
          ph: "56px",
          ln: config.lineNumbers ? "true" : "false",
          fl: "1",
          fm: font,
          fs: config.fontSize || "14px",
          lh: "152%",
          si: "false",
          es: "2x",
          wm: "false"
      })
  
      params.append("code", config.code)
      return `https://carbon.now.sh/?${params.toString()}`
  }
  
  async function handler(m, { sock }) {
      const text = m.text || m.quoted?.text
  
      if (!text) {
          return m.reply(
              `🖥️ *CARBON CODE*\n\n` +
              `Feature ye change text code Program aap ban gaya tasveer khoobsurat ala Carbon\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `> \`${m.prefix}carbon <kode>\`\n` +
              `> Ya aap sakta hai reply paigham jo contains code\n\n` +
              `*Contoh:*\n` +
              `> \`${m.prefix}carbon console.log("Salam")\``
          )
      }
  
      await m.react("🕕")
  
      try {
          const config = {
              code: text,
              language: "auto",
              theme: "dracula-pro",
              font: "Fira Code",
              fontSize: "14px",
              background: "rgba(226,233,239,1)",
              lineNumbers: true,
              width: 1024,
              height: 768,
              waitFor: 3000
          }
  
          const targetUrl = buildCarbonUrl(config)
  
          const res = await mql(targetUrl, {
              screenshot: {
                  element: ".export-container",
                  optimizeForSpeed: true
              },
              viewport: {
                  width: config.width,
                  height: config.height
              },
              waitFor: config.waitFor,
              meta: false
          })
  
          const imageUrl = res.data?.screenshot?.url || null
  
          if (!imageUrl) throw new Error("Nakaam generate carbon tasveer")
  
          await sock.sendMedia(m.chat, imageUrl, null, m, {
              type: "image"
          })
  
      } catch (err) { globalThis.__haimiyaCatch?.(err);
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
