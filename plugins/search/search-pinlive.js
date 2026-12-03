// cr: Abdul MD
// talash/talash-pinlive — ek file: metadata + code feature (gabungan se engine2/plugins/talash/talash-pinlive.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "pinlive",
    "pinlive2"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature pinlive (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/search-pinlive", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/search-pinlive.js'
  const __hmExports = {};
  // plugins/pinlive.js
  // Pinterest Live Talash
  // ESM Plugin
  
  
  'use strict'
  
  const { pinterest, createHTML, DEFAULT_COUNT, MAX_COUNT } = require("../../lib/ext/lib/scrape/pinlive.js");
  
  async function sendHTML(conn, chat, html, query, m) {
      try {
          const messageContent = {
              aiRichMessage: {
                  template: {
                      body: {
                          text: `Pinterest Talash: ${query}`
                      },
                      header: {
                          title: '📌 PinLive Gallery',
                          subtitle: 'Abdul MD Edition • Pinterest Live'
                      }
                  },
                  buttonParamsJson: JSON.stringify({
                      display_text: 'Open karein PinLive',
                      url: 'about:blank'
                  }),
                  nativeFlowMessage: {
                      messageParamsJson: JSON.stringify({
                          html: html
                      })
                  }
              }
          }
  
          if (typeof conn.generateWAMessageFromContent === 'function') {
              const constWAMessage = await conn.generateWAMessageFromContent(chat, messageContent, { quoted: m })
              await conn.relayMessage(chat, constWAMessage.message, { messageId: constWAMessage.key.id })
              return true
          }
  
          await conn.relayMessage(chat, messageContent, { messageId: `${Date.now()}` })
          return true
  
      } catch (error) {
          console.error('[PINLIVE SEND ERROR]', error?.message || error)
          return false
      }
  }
  
  // ============================================================
  // HANDLER
  // ============================================================
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text?.trim()) {
          return m.reply(
  `📌 *PinLive*
 
 Talash karein tasveer Pinterest mein viewer HTML.
 
 *Usage:*
 ${usedPrefix + command} <query> <jumlah>
  
  *Misaal:*
  ${usedPrefix + command} ryo yamada
  ${usedPrefix + command} Abdul MD forger 20
  ${usedPrefix + command} anime wallpaper 30
 
 ✨ Nateeja sakta hai mein-scroll pahunch gaya neeche.`
          )
      }
  
      let input = text.trim()
      let count = DEFAULT_COUNT
  
      const match = input.match(/\s+(\d+)\s*$/)
      if (match) {
          count = parseInt(match[1], 10)
          input = input.slice(0, match.index).trim()
      }
  
      if (!input) {
          return m.reply(`Query Pinterest- kahan? 🤔`)
      }
  
      if (!Number.isFinite(count) || count < 1) {
          count = DEFAULT_COUNT
      }
      count = Math.min(count, MAX_COUNT)
  
      await m.reply(`📌 *PinLive*\n\n🔎 Talash kar raha *${input}*...\n⏳ Thora intezar karein yaa~`)
  
      try {
          const results = await pinterest(input, count)
  
          if (!results.length) {
              return m.reply(
  `❌ *Koi nateeja nahi mila.*
  
  Query: ${input}
 
 Koshish karein Word key doosra yaa~`
              )
          }
  
          const html = createHTML(input, results)
  
          const sent = await sendHTML(
              conn,
              m.chat,
              html,
              input,
              m
          )
  
          if (!sent) {
              return m.reply(
  `⚠️ *PinLive nakaam opened.*
 
 Pinterest kamyab hasil kar raha hai ${results.length} tasveer, lekin feature Airich response nakaam merespons.`
              )
          }
  
      } catch (error) {
          console.error('[PINLIVE ERROR]', error)
          return m.reply(
  `❌ *Koi error aa gaya hai.*
 
 Pinterest ho raha nahi sakta hai diakses ya responsnya changed.
 Koshish karein kuch waqt dobara yaa~`
          )
      }
  }
  
  // ============================================================
  // COMMAND CONFIG
  // ============================================================
  
  handler.help = ['pinlive <query> <jumlah>']
  handler.tags = ['search']
  handler.command = ['pinlive', 'pinlive2']
  handler.limit = true
  handler.register = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
