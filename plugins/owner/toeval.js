// cr: Abdul MD
// owner/toeval — ek file: metadata + code feature (gabungan se engine1/plugins/owner/toeval.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "toeval",
  "command": ["toeval", "tev", "autoeval", "2eval"],
  "category": "owner",
  "desc": "Reply code plugin (ESM/CJS), auto-convert ke Shape eval-able phir seedha dijalanin exact jaise .ev",
  "usage": ".toeval (reply message par/file contains code)",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/toeval", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/toeval.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
  ‎✧ Name    : toeval
  ‎✧ Category: owner
  **/
  
  'use strict'
  
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  const config = require("../../lib/ext/config.js")
  const util = require('util')
  const { generateWAMessageFromContent, proto } = require("../../lib/baileys-compat.js")
  
  const pluginConfig = {
      name: 'toeval',
      alias: ['tev', 'autoeval', '2eval'],
      category: 'owner',
      description: 'Reply code plugin (ESM/CJS), auto-convert ke Shape eval-able phir seedha dijalanin exact jaise .ev',
      usage: '.toeval (reply ke paigham/file contains code)',
      example: '.toeval',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  /* =========================================================
 * CONVERT ESM -> SHAPE JO SAKTA DIEVAL (require-based)
 * ========================================================= */
  
  function convertEsmToEval(rawCode) {
      let code = rawCode
  
      // import { a, b } from 'x'  ->  const { a, b } = require('x')
      // IMPORTANT: istemal karein [ \t]* (nahi hai \s*) mein end taake newline nahi shamil hon kemakan,
      // agar istemal karein \s* Row import agla / Next sakta hai nempel toh ek Row
      code = code.replace(
          /import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"][ \t]*;?/g,
          (_, names, mod) => `const {${names.trim()}} = require('${mod}')`
      )
  
      // import * as a from 'x'  ->  const a = require('x')
      code = code.replace(
          /import\s*\*\s*as\s+(\w+)\s+from\s*['"]([^'"]+)['"][ \t]*;?/g,
          (_, name, mod) => `const ${name} = require('${mod}')`
      )
  
      // import a from 'x'  ->  const a = require('x')
      code = code.replace(
          /import\s+(\w+)\s+from\s*['"]([^'"]+)['"][ \t]*;?/g,
          (_, name, mod) => `const ${name} = require('${mod}')`
      )
  
      // const { x } = await import('y')  ->  const { x } = require('y')
      code = code.replace(
          /await\s+import\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
          (_, mod) => `require('${mod}')`
      )
  
      // export default <apapun>  ->  const __toevalExport = <apapun>
      code = code.replace(/export\s+default\s+/g, 'const __toevalExport = ')
  
      // badlein sab pemakaian `conn` (whole word) toh `sock`,
      // kyunke eval bot ye nyediain `sock`, nahi hai `conn`
      code = code.replace(/\bconn\b/g, 'sock')
  
      return code
  }
  
  /* =========================================================
 * BUANG METADATA PLUGIN JO NAHI ZAROORAT DIEVAL
 * (handler.help/.tags/.command, module.exports = {...})
   * ========================================================= */
  
  function stripPluginMetadata(code) {
      let out = code
  
      // handler.madad = [...]
      // handler.tags = [...]
      // handler.command = /.../
      // (Row tunggal, kuch bhi isinya baad Sign =)
      out = out.replace(/^\s*handler\s*\.\s*\w+\s*=.*$/gm, '')
  
      // module.exports = { config: pluginConfig, handler }
      // (object literal simple baghair nested braces)
      out = out.replace(/module\.exports\s*=\s*\{[^{}]*\}\s*;?/g, '')
  
      return out
  }
  
  function detectIsEsm(code) {
      return /\bimport\s.+\sfrom\s*['"]/.test(code) ||
             /\bexport\s+default\b/.test(code) ||
             /await\s+import\s*\(/.test(code)
  }
  
  // Lein naam command ASLI se code jo mein-reply (pehle mein-strip),
  // taake paigham error se plugin jo ditest nahi ketuker nyebut ".tev"
  function extractOriginalCommand(rawCode) {
      // \b samne "name" important bohot — baghair wo, regex sakta hai ke-tipu
      // sama Text "__typename:" (mengandung substring "name:") jo
      // aksar appeared mein code HTML rich-response kayak GenAI primitive
      const nameStr = rawCode.match(/\bname\s*:\s*['"`]([^'"`]+)['"`]/)
      if (nameStr) return nameStr[1]
  
      const nameArrItem = rawCode.match(/\bname\s*:\s*\[\s*['"`]([^'"`]+)['"`]/)
      if (nameArrItem) return nameArrItem[1]
  
      const helpArrItem = rawCode.match(/handler\.help\s*=\s*\[\s*['"`]([^'"`]+)['"`]/)
      if (helpArrItem) return helpArrItem[1]
  
      const cmdRegexMatch = rawCode.match(/handler\.command\s*=\s*\/([^/]+)\//)
      if (cmdRegexMatch) {
          // bersihin syntax regex (^ $ ? ( ) |) taake toh naam jo asaan read kiya gaya
          return cmdRegexMatch[1].replace(/[\^$?()|\\]/g, '')
      }
  
      // handler.command = ['Chess'] (array literal, nahi hai regex)
      const cmdArrItem = rawCode.match(/handler\.command\s*=\s*\[\s*['"`]([^'"`]+)['"`]/)
      if (cmdArrItem) return cmdArrItem[1]
  
      return null
  }
  
  // Buang trigger command jo shamil hon ke-quote, Example ".ev ", ".toeval ", "=> "
  // (kejadian agar jo mein-reply wo paigham command asli, nahi hai file raw)
  function stripLeadingCommandPrefix(text) {
      return text.replace(/^\s*(?:\.\S+|=>)\s*/, '')
  }
  
  /* =========================================================
 * LEIN CODE SE QUOTED MESSAGE (milta julta ganticode)
 * ========================================================= */
  
  async function extractCodeFromQuoted(quoted) {
      if (quoted.isDocument) {
          const docFileName =
              quoted.message?.documentMessage?.fileName ||
              quoted.message?.documentWithCaptionMessage?.message?.documentMessage?.fileName ||
              ''
  
          if (docFileName && !docFileName.toLowerCase().endsWith('.js')) {
              throw new Error(`File Detected \`${docFileName}\`, lekin Ai sirf sakta hai Process file \`.js\` ya~`)
          }
  
          const buf = await quoted.download()
          if (!buf || buf.length === 0) throw new Error('Buffer file khali')
          return buf.toString('utf-8')
      }
  
      if (quoted.isImage || quoted.isVideo || quoted.isAudio || quoted.isSticker) {
          throw new Error('Jo di-reply zaroori hai text/file `.js` ya, nahi hai media~')
      }
  
      const text = quoted.text || quoted.body || ''
      if (!text.trim()) throw new Error('Nahi maujood hai code jo sakta hai taken se paigham jo mein-reply~')
      return stripLeadingCommandPrefix(text)
  }
  
  /* =========================================================
 * SEND KAREIN RESULT KE SATH BUTTON COPY (fill karein copy = ".eval <kode>")
   * ========================================================= */
  
  async function sendResultWithCopyButton(sock, m, { bodyText, footerText, copyCode }) {
      const finalCopy = `.eval ${copyCode}`
  
      try {
          const msg = generateWAMessageFromContent(m.chat, {
              viewOnceMessage: {
                  message: {
                      messageContextInfo: {
                          deviceListMetadata: {},
                          deviceListMetadataVersion: 2
                      },
                      interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                          body: proto.Message.InteractiveMessage.Body.fromObject({
                              text: bodyText
                          }),
                          footer: proto.Message.InteractiveMessage.Footer.fromObject({
                              text: footerText || 'Tap ke liye copy ke .eval'
                          }),
                          nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                              buttons: [
                                  {
                                      name: 'cta_copy',
                                      buttonParamsJson: JSON.stringify({
                                          display_text: '📋 Copy .eval',
                                          copy_code: finalCopy
                                      })
                                  }
                              ]
                          }),
                          contextInfo: {
                              mentionedJid: [m.sender]
                          }
                      })
                  }
              }
          }, { userJid: m.sender, quoted: m })
  
          await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
      } catch (e) {
          // fallback: agar interactive button nakaam (device/Version nahi support),
          // tetep bhejein hasilnya ke taur par text normal
          await m.reply(bodyText + `\n\n⚠️ Nakaam bhejein Button copy: ${e.message}`)
      }
  }
  
  /* =========================================================
   * HANDLER
   * ========================================================= */
  
  async function handler(m, { sock, store }) {
      const quoted = m.quoted
  
      if (!quoted) {
          return m.reply(
              `📦 *ᴛᴏᴇᴠᴀʟ* ⚡\n\n` +
              `> Paigham ko reply karein ya file \`.js\` jo isinya code plugin ya~ ✨\n` +
              `> Ai bakal auto-convert se ESM (\`import\`/\`export default\`) ke Shape\n` +
              `> jo sakta hai seedha dieksekusi (sama exact mekanismenya kayak \`.ev\`),\n` +
              `> sekalian badlein \`conn\` → \`sock\`.\n\n` +
              `*ᴄᴏɴᴛᴏʜ:*\n` +
              `> Reply code plugin purana, lagatar type karein \`${m.prefix}toeval\``
          )
      }
  
      await m.react('🕕')
  
      let rawCode
      try {
          rawCode = await extractCodeFromQuoted(quoted)
      } catch (e) {
          await m.react('❌')
          return m.reply(`❌ *ɢᴀɢᴀʟ ᴀᴍʙɪʟ ᴋᴏᴅᴇ*\n\n> ${e.message}`)
      }
  
      const isEsm = detectIsEsm(rawCode)
      const originalCommand = extractOriginalCommand(rawCode) || 'test'
      let converted = isEsm ? convertEsmToEval(rawCode) : rawCode
  
      // Buang metadata plugin (handler.madad/.tags/.command, module.exports)
      // jo aksar shamil hon ke-paste pas reply full file lekin nahi zaroorat hai banayein eval
      converted = stripPluginMetadata(converted)
  
      // Panggil automatic handler/export agar Detected, taake milta julta .ev.
      // Dein bhi alias param General (text, usedPrefix, command, q, args) taake
      // plugin se fork doosra jo nahi istemal karein konvensi m.text/m.prefix Fixed
      // kebagian score — text baad ".toeval <ye>" dineruskan ke taur par `text`.
      // `command` dipaksa use naam ASLI plugin jo ditest (nahi hai "tev"),
      // taake paigham error se plugin wo khud nunjuk command jo sahi.
      converted += `
          const __toevalParams = {
              sock,
              conn: sock,
              text: (typeof m !== 'undefined' && (m.text || m.body)) || '',
              usedPrefix: (typeof m !== 'undefined' && m.prefix) || '.',
              command: ${JSON.stringify(originalCommand)},
              args: (typeof m !== 'undefined' && m.args) || [],
              q: (typeof m !== 'undefined' && (m.quoted || m)) || m
          }
          if (typeof __toevalExport === 'function') {
              return await __toevalExport(m, __toevalParams)
          }
          if (typeof handler === 'function') {
              return await handler(m, __toevalParams)
          }
      `
  
      const db = getDatabase()
  
      let result
      let isError = false
  
      try {
          // Sama exact mekanisme eval.js: new Function + params jo sama
          const fn = new Function(
              'm',
              'sock',
              'store',
              'db',
              'config',
              'util',
              'require',
              `
              return (async () => {
                  ${converted}
              })()
              `
          )
  
          result = await fn(m, sock, store, db, config, util, require)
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
      const type = isError ? (result?.name || 'Error') : typeof result
  
      await m.react(isError ? '❌' : '✅')
  
      let reply =
          `⚙️ *ᴛᴏᴇᴠᴀʟ ʀᴇsᴜʟᴛ*${isEsm ? ' (auto-converted se ESM)' : ''}\n\n` +
          `╭┈┈⬡「 📋 *ɪɴғᴏ* 」\n` +
          `┃ ${status}\n` +
          `┃ Type: ${type}\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `\`\`\`${output}\`\`\``
  
      if (isError && isEsm) {
          reply +=
              `\n\n⚠️ *ᴄᴀᴛᴀᴛᴀɴ:*\n` +
              `> Agar errornya Question \`require('./...')\`/\`require('../...')\` jo nahi mila,\n` +
              `> wo kyunke path relative- diresolve se Location \`toeval.js\` (folder \`owner/\`).\n` +
              `> Aam taur par Fixed koi baat nahi sahi agar file asli bhi maujood hai mein \`plugins/<folder>/\`,\n` +
              `> lekin agar file aslinya zyada mein/different structure, badlein ke path absolut manual.`
      }
  
      return sendResultWithCopyButton(sock, m, {
          bodyText: reply,
          footerText: `Copy banayein re-run tez via .eval`,
          copyCode: converted
      })
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
