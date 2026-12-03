// cr: Abdul MD
// tools/cekusername — ek file: metadata + code feature (gabungan se engine1/plugins/tools/cekusername.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "cekusername",
  "command": [
    "cekusername",
    "checkusername",
    "usernamewa"
  ],
  "category": "tools",
  "desc": "check karein ketersediaan username WhatsApp",
  "usage": ".cekusername <username>",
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
module.exports = __hm.plugin("tools/cekusername", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekusername.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
  ‎✧ Name    : cekusername
  ‎✧ Category: tools
  **/
  
  const config = require("../../lib/ext/config.js")
  const crypto = require('crypto')
  
  const pluginConfig = {
      name: 'cekusername',
      alias: ['checkusername', 'usernamewa'],
      category: 'tools',
      description: 'Check karein ketersediaan username WhatsApp',
      usage: '.cekusername <username>',
      example: '.cekusername abdulai',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  const USERNAME_QUERY_IDS = {
      CHECK: '26124072630599518'
  }
  
  const USERNAME_CHECK_RESULT = {
      SUCCESS: 'SUCCESS'
  }
  
  const USERNAME_SOURCE = {
      USER_INPUT: 'USER_INPUT'
  }
  
  const wMexQuery = (sock, variables, queryId) => {
      return sock.query({
          tag: 'iq',
          attrs: {
              id: sock.generateMessageTag(),
              type: 'get',
              to: 's.whatsapp.net',
              xmlns: 'w:mex'
          },
          content: [
              {
                  tag: 'query',
                  attrs: { query_id: queryId },
                  content: Buffer.from(JSON.stringify({ variables }), 'utf-8')
              }
          ]
      })
  }
  
  const executeWMexQuery = async (sock, variables, queryId, dataPath) => {
      const result = await wMexQuery(sock, variables, queryId)
      const child = result?.content?.[0]
      if (child?.content) {
          const data = JSON.parse(child.content.toString())
          if (data.errors && data.errors.length > 0) {
              throw new Error(data.errors.map(err => err.message).join(', '))
          }
          const response = dataPath ? data?.data?.[dataPath] : data?.data
          if (typeof response !== 'undefined') {
              return response
          }
      }
      throw new Error('Nakaam lein data se server WhatsApp')
  }
  
  const checkUsername = async (sock, username, includeSuggestions = true, sessionId) => {
      const session_id = sessionId || crypto.randomUUID()
      const data = await executeWMexQuery(
          sock,
          {
              username,
              include_suggestions: includeSuggestions,
              session_id,
              source: USERNAME_SOURCE.USER_INPUT
          },
          USERNAME_QUERY_IDS.CHECK,
          'xwa2_username_check'
      )
      if (data?.result === USERNAME_CHECK_RESULT.SUCCESS) {
          return { available: true, username, session_id }
      }
      return {
          available: false,
          username,
          session_id,
          suggestions: data?.suggestions ?? [],
          rejectionReasons: data?.rejection_reasons ?? [],
          suggestionsEligible: data?.suggestions_eligible ?? true
      }
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim()
  
      if (!text) {
          return m.reply(
              `╭┈┈⬡「 🔎 ᴄᴇᴋᴜsᴇʀɴᴀᴍᴇ 」\n` +
              `┃ Dein Ai username jo chahte hain checked pehle~ ✨\n` +
              `┃\n` +
              `┃ ᴜsᴀɢᴇ:\n` +
              `┃ ${m.prefix}cekusername <username>\n` +
              `┃\n` +
              `┃ ᴄᴏɴᴛᴏʜ:\n` +
              `┃ ${m.prefix}cekusername Abdul MD\n` +
              `╰┈┈┈┈┈┈┈┈⬡`
          )
      }
  
      await m.react('🕕')
  
      try {
          const username = text.replace(/\s+/g, '')
          const result = await checkUsername(sock, username)
  
          if (result.available) {
              await m.react('✅')
              return m.reply(
                  `╭┈┈⬡「 ✅ ᴛᴇʀsᴇᴅɪᴀ! 」\n` +
                  `┃ Username *${result.username}* abhi bhi available~ 🎤✨\n` +
                  `┃\n` +
                  `┃ 🆔 Session : ${result.session_id}\n` +
                  `╰┈┈┈┈┈┈┈┈⬡`
              )
          }
  
          const suggestionText = result.suggestions.length
              ? result.suggestions.map(s => `┃ • ${s}`).join('\n')
              : `┃ (nahi maujood hai suggestion ye)`
  
          const reasonText = result.rejectionReasons.length
              ? result.rejectionReasons.join(', ')
              : 'Ho chuka used log doosra'
  
          await m.react('❌')
          return m.reply(
              `╭┈┈⬡「 ❌ ᴛɪᴅᴀᴋ ᴛᴇʀsᴇᴅɪᴀ 」\n` +
              `┃ Username *${result.username}* nahi sakta hai istemal hota hai.\n` +
              `┃ Reason: ${reasonText}\n` +
              `┃\n` +
              `┃ 💡 sᴀʀᴀɴ ʟᴀɪɴ:\n` +
              `${suggestionText}\n` +
              `╰┈┈┈┈┈┈┈┈⬡`
          )
      } catch (error) {
          console.error('[cekusername] Error:', error)
          await m.react('❌')
          return m.reply(
              `╭┈┈⬡「 ❌ ᴀᴅᴜʜ, ɢᴀɢᴀʟ 」\n` +
              `┃ ${error.message}\n` +
              `┃\n` +
              `┃ Koshish karein dobara ya, Ai wada next take bakal zyada accha~\n` +
              `╰┈┈┈┈┈┈┈┈⬡`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
