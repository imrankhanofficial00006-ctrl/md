// cr: Abdul MD
// owner/exec — ek file: metadata + code feature (gabungan se engine3/plugins/owner/exec.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "exec",
  "command": [
    "exec",
    "run",
    "execute"
  ],
  "category": "owner",
  "desc": "Run karein code JS se Message jo mein-reply (Owner Only)",
  "usage": ".> (reply Message contains code)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/exec", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/exec.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const axios = __hmDef(require("axios"));
  const os = __hmDef(require("os"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const util = __hmDef(require("util"));
  const pluginConfig = {
      name: 'exec',
      alias: ['>', 'run', 'execute'],
      category: 'owner',
      description: 'Run karein code JS se paigham jo mein-reply (Owner Only)',
      usage: '.> (reply paigham contains code)',
      example: '.> (reply)',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock, store }) {
      if (!config.isOwner(m.sender)) {
          return m.reply('❌ *Owner Only!*')
      }
  
      let code = null
  
      if (m.quoted) {
          code = m.quoted.text || m.quoted.body || m.quoted.caption
      }
  
      if (!code) {
          code = m.fullArgs?.trim() || m.text?.trim()
      }
  
      if (!code) {
          return m.reply(
              `⚙️ *ᴇxᴇᴄ*\n\n` +
              `> Paigham ko reply karein contains code JavaScript!\n\n` +
              `*Atau:*\n` +
              `> .> <code>\n\n` +
              `*Contoh:*\n` +
              `> Paigham ko reply karein: \`return m.chat\`\n` +
              `> Phir type karein: .>`
          )
      }
  
      code = code.trim()
  
      if (code.startsWith('```') && code.endsWith('```')) {
          code = code.slice(3, -3)
          if (code.startsWith('javascript') || code.startsWith('js')) {
              code = code.replace(/^(javascript|js)\n?/, '')
          }
      }
  
      const db = getDatabase()
  
      let result
      let isError = false
  
      try {
          result = await eval(`(async () => { ${code} })()`)
      } catch (e) {
          isError = true
          result = e
      }
  
      let output
      if (typeof result === 'undefined') {
          output = 'undefined'
      } else if (result === null) {
          output = 'null'
      } else if (typeof result === 'object') {
          try {
              output = util.inspect(result, { depth: 2, maxArrayLength: 50 })
          } catch {
              output = String(result)
          }
      } else {
          output = String(result)
      }
  
      if (output.length > 3000) {
          output = output.slice(0, 3000) + '\n\n... (truncated)'
      }
  
      const status = isError ? '❌ Error' : '✅ Success'
      const type = isError ? result?.name || 'Error' : typeof result
  
      const codePreview = code.length > 100 ? code.slice(0, 100) + '...' : code
  
      await m.reply(
          `⚙️ *ᴇxᴇᴄ ʀᴇsᴜʟᴛ*\n\n` +
          `╭┈┈⬡「 📋 *ᴄᴏᴅᴇ* 」\n` +
          `┃ \`${codePreview}\`\n` +
          `├┈┈⬡「 📊 *ʀᴇsᴜʟᴛ* 」\n` +
          `┃ ${status}\n` +
          `┃ Type: ${type}\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `\`\`\`${output}\`\`\``
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
