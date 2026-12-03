// cr: Abdul MD
// group/kickall — ek file: metadata + code feature (gabungan se engine1/plugins/group/kickall.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "removeall",
  "command": [
    "removeall"
  ],
  "category": "group",
  "desc": "Kick tamam member sekaligus (Instan)",
  "usage": ".kickall",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/kickall", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kickall.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
   * 🌟 Abdul MD - Group Cleaner (Instant Mode) 🌟
   * * Purge all non-admin members in one single request.
   */
  
  const pluginConfig = {
      name: ['kickall', 'kickall_confirm', 'kickall_cancel'],
      alias: ['removeall'],
      category: 'group',
      description: 'Kick sab member sekaligus (Instan)',
      usage: '.kickall',
      example: '.kickall',
      isOwner: true, 
      isGroup: true,
      isAdmin: true,
      isBotAdmin: true,
      isEnabled: true,
      cooldown: 60
  }
  
  const session = {}
  
  async function handler(m, { sock }) {
      const id = m.chat
      const sender = m.sender
      const command = m.command
  
      // 1. Logika Pembatalan
      if (command === 'kickall_cancel') {
          if (!session[id]) return m.reply('❌ *Ehh~* Nahi maujood hai Session jo on~ 🥺')
          delete session[id]
          return m.reply('✅ *Kickall cancelled.*')
      }
  
      // 2. Logika Eksekusi (INSTAN)
      if (command === 'kickall_confirm') {
          if (!session[id]) return m.reply('❌ *Ehh~* Session Expired~ 🥺')
          if (session[id].user !== sender) return m.reply('❌ *Ehh~* Nahi hai aap jo start kar raha hai~ 🥺')
  
          const groupMeta = await sock.groupMetadata(id)
          const botNumber = sock.user.id.split(':')[0] + '@s.whatsapp.net'
          
          // Lein sab JID member non-admin
          const targets = groupMeta.participants
              .filter(p => !p.admin && p.id !== botNumber)
              .map(p => p.id)
  
          if (targets.length === 0) {
              delete session[id]
              return m.reply('🎤 Nahi maujood hai member non-admin ke liye dikick.')
          }
  
          await m.reply(`🚀 *Abdul MD: INSTANT PURGE!*\n\n> 👥 Mengeksekusi ${targets.length} member...`);
  
          try {
              // Bhej raha ARRAY TARGET SEKALIGUS (Nahi hai PER USER)
              await sock.groupParticipantsUpdate(id, targets, 'remove')
              
              m.reply(`✨ *KICK ALL Kamyab* ✨\n───────────────\n> ✅ Total: ${targets.length} member ho chuka nikala gaya.\n───────────────\n🌟 *Group saaf seketika!*`)
          } catch (e) {
              console.error(e)
              m.reply(`⚠️ *Nakaam mengeksekusi massal.*\nDetail: _${e.message}_`)
          }
  
          delete session[id]
          return
      }
  
      // 3. Logika Shuru karein
      if (command === 'kickall') {
          session[id] = { user: sender }
  
          const text = `🌟 *𝗞𝗜𝗖𝗞 𝗔𝗟𝗟 𝗜𝗡𝗦𝗧𝗔𝗡* 🌟\n` +
                       `───────────────\n` +
                       `⚠️ *Warning SAKHT!*\n` +
                       `Bot hoga removing Sab member sekaligus baghair pause.\n\n` +
                       `> ❓ Yaqeen Producer-san?`;
  
          return sock.sendMessage(id, {
              text: text,
              buttons: [
                  { buttonId: `.kickall_confirm`, buttonText: { displayText: '✅ Eksekusi Abhi!' }, type: 1 },
                  { buttonId: `.kickall_cancel`, buttonText: { displayText: '❌ Cancel' }, type: 1 }
              ],
              viewOnce: true
          }, { quoted: m })
      }
  }
  
  module.exports = { config: pluginConfig, handler };
  return module.exports
})
