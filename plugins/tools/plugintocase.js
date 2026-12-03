// cr: Abdul MD
// tools/plugintocase — ek file: metadata + code feature (gabungan se engine1/plugins/tools/plugintocase.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "plugintocase",
  "command": [
    "plugintocase",
    "plugin2case",
    "pluginconvert"
  ],
  "category": "tools",
  "desc": "Convert format plugin Baileys ke switch-case",
  "usage": ".plugintocase <reply kode plugin>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/plugintocase", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/plugintocase.js'
  const module = { exports: {} }; const exports = module.exports;
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'plugintocase',
      alias: ['plugin2case', 'pluginconvert'],
      category: 'tools',
      description: 'Convert format plugin Baileys ke switch-case',
      usage: '.plugintocase <reply kode plugin>',
      example: '.plugintocase',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  function convertPluginToCase(code) {
      let commandName = 'command'
      let aliases = []
  
      const helpMatch = code.match(/handler\.help\s*=\s*\[([^\]]+)\]/)
      if (helpMatch) {
          const helps = helpMatch[1].match(/['"]([^'"]+)['"]/g)?.map(h => h.replace(/['"]/g, '')) || []
          if (helps.length > 0) {
              commandName = helps[0]
              aliases = helps.slice(1)
          }
      }
  
      const tagsMatch = code.match(/handler\.tags\s*=\s*\[([^\]]+)\]/)
      const tags = tagsMatch ? tagsMatch[1].replace(/['"]/g, '').trim() : 'general'
  
      // Lein sab match, istemal karein jo AAKHRI (handler asli hamesha sab se neeche)
      const arrowRegex = /(?:let|const|var)\s+handler\s*=\s*async\s*\([^)]*\)\s*=>\s*\{/g
      const allMatches = [...code.matchAll(arrowRegex)]
      if (allMatches.length === 0) throw new Error('Format handler nahi mila')
  
      const lastMatch = allMatches[allMatches.length - 1]
      const braceStart = lastMatch.index + lastMatch[0].length - 1
  
      // Calculate karein brace manually
      let depth = 0
      let i = braceStart
      for (; i < code.length; i++) {
          if (code[i] === '{') depth++
          else if (code[i] === '}') {
              depth--
              if (depth === 0) break
          }
      }
  
      let body = code.slice(braceStart + 1, i).trim()
      body = body.replace(/\n{3,}/g, '\n\n').trim()
      body = body.replace(/usedPrefix/g, 'prefix')
  
      if (!body) throw new Error('Fill karein body handler nahi mila')
  
      const allCommands = [commandName, ...aliases]
      let result = `// tags: ${tags}\n`
      allCommands.forEach((cmd) => {
          result += `case "${cmd}": {\n`
          result += body.split('\n').map(l => '    ' + l).join('\n')
          result += '\n}\nbreak\n\n'
      })
  
      return result.trim()
  }
  
  async function handler(m, { sock }) {
      let code = m.quotedBody || m.text?.trim()
  
      if (!code) {
          return m.reply(
              `🔄 *ᴘʟᴜɢɪɴ ᴛᴏ ᴄᴀsᴇ ᴄᴏɴᴠᴇʀᴛᴇʀ*\n\n` +
              `> Convert format plugin Baileys ke switch-case\n\n` +
              `> *Istemal ka tareeqa:*\n` +
              `> Reply code plugin ke sath ${m.prefix}plugintocase\n\n` +
              `> *Example input:*\n` +
              `> \`let handler = async (m, { conn, text }) => { ... }\`\n` +
              `> \`handler.command = /^namacommand$/i\`\n` +
              `> \`export default handler\``
          )
      }
  
      try {
          const converted = convertPluginToCase(code)
  
          const saluranId = config.saluran?.id || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
          const saluranName = config.saluran?.name || config.bot?.name || 'Abdul MD'
  
          await sock.sendMessage(m.chat, {
              text: `✅ *ᴄᴏɴᴠᴇʀᴛᴇᴅ ᴛᴏ sᴡɪᴛᴄʜ-ᴄᴀsᴇ*\n\n\`\`\`${converted}\n\`\`\``,
              contextInfo: {
                  forwardingScore: 9999,
                  isForwarded: true,
                  forwardedNewsletterMessageInfo: {
                      newsletterJid: saluranId,
                      newsletterName: saluranName,
                      serverMessageId: 127
                  }
              }
          }, { quoted: m })
  
      } catch (error) {
          await m.reply(`❌ *Gomen ne~* ✦\n\n> ${error.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
