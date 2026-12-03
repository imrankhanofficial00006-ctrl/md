// cr: Abdul MD
// owner/buatgrup — ek file: metadata + code feature (gabungan se engine8/plugins/owner/buatgrup.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "buatgrup",
  "command": [
    "buatgrup",
    "creategroup",
    "newgroup"
  ],
  "category": "owner",
  "desc": "banayein Group naya",
  "usage": ".buatgrup <nama>|<nomor1,nomor2,...>|<durasi_menit>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/buatgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/buatgrup.js'
  const __hmExports = {};
  const pluginConfig = {
      name: ['buatgrup', 'creategroup', 'newgroup'],
      alias: [],
      category: 'owner',
      description: 'Banayein group naya',
      usage: '.buatgrup <naam>|<nomor1,nomor2,...>|<durasi_menit>',
      example: '.buatgrup Group Naya|628xxx,628yyy|60',
      isOwner: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim() || ''
      const args = text.split('|')
  
      if (args.length < 2) {
          let txt = `👥 *Banayein Group Naya* 👥\n\n`
          txt += `Salam bhai Owner! Chahte hain banayein group naya taur par instan?\n\n`
          txt += `*Method Istemal karein:*\n`
          txt += `👉 \`${m.prefix}buatgrup Naam Group | 628xxx,628yyy | Duration(minute)\`\n\n`
          txt += `*Detail:*\n`
          txt += `• Istemal karein \`|\` ke liye memisahkan naam, Participant, aur Duration\n`
          txt += `• Pisahkan number Participant ke sath koma\n`
          txt += `• Agar Duration filled, bot hoga kicking sab member aur delete kar raha group waqt waqt khatam!\n`
          txt += `• Bot automatic ban gaya admin\n\n`
          txt += `*Example Baghair Duration:*\n`
          txt += `\`${m.prefix}buatgrup Tim Alpha | 628123,628456\`\n\n`
          txt += `*Example Ke sath Duration (Period On 60 Minute):*\n`
          txt += `\`${m.prefix}buatgrup Tim Beta | 628123,628456 | 60\``
          return m.reply(txt)
      }
  
      const name = args[0].trim()
      const participantsStr = args[1].trim()
      const durationStr = args[2] ? args[2].trim() : ''
  
      if (!name || name.length < 2) {
          return m.reply('❌ Waduh bhai, naam grupnya kependekan! Min 2 Character ya.')
      }
  
      const participants = participantsStr
          .split(/[,;\s]+/)
          .map(n => n.replace(/[^0-9]/g, ''))
          .filter(n => n.length >= 5)
          .map(n => n + '@s.whatsapp.net')
  
      if (participants.length === 0) {
          return m.reply('❌ Lho bhai, number pesertanya kahan? Daalein Min 1 number ya.')
      }
  
      let durationMs = 0
      let durationMins = 0
      if (durationStr) {
          durationMins = parseInt(durationStr.replace(/[^0-9]/g, ''))
          if (!isNaN(durationMins) && durationMins > 0) {
              durationMs = durationMins * 60 * 1000
          }
      }
  
      try {
          await m.react('🕕')
          const group = await sock.groupCreate(name, participants)
          
          let successTxt = `👥 *Group Kamyab Banaya gaya* 👥\n\n`
          successTxt += `✨ *Naam:* ${name}\n`
          successTxt += `🆔 *ID:* ${group.id}\n`
          successTxt += `👤 *Participant:* ${participants.length} shakhs\n`
          
          if (durationMs > 0) {
              successTxt += `⏳ *Period On:* ${durationMins} Minute\n`
              successTxt += `\n⚠️ _Grup ye hoga automatic delete kiya gaya aur sab member hoga nikala gaya waqt Period on khatam!_\n`
          }
  
          successTxt += `\n_Bot automatic ban gaya admin group ye ya bhai!_`
          await m.reply(successTxt)
  
          if (durationMs > 0) {
              setTimeout(async () => {
                  try {
                      const groupMeta = await sock.groupMetadata(group.id)
                      const botJid = sock.user.id.split(':')[0] + '@s.whatsapp.net'
                      
                      const membersToKick = groupMeta.participants
                          .map(p => p.id)
                          .filter(id => id !== botJid)
  
                      if (membersToKick.length > 0) {
                          await sock.sendMessage(group.id, { text: `⏳ *PERIOD On Group Khatam* ⏳\n\nKe mutabiq command Owner, waqt group ye ho chuka khatam. Sayonara sab kuch! 👋` })
                          await sock.groupParticipantsUpdate(group.id, membersToKick, 'remove')
                      }
                      
                      await sock.groupLeave(group.id)
                  } catch (e) {
                      console.log(`Nakaam delete kar raha group automatic (${group.id}):`, e)
                  }
              }, durationMs)
          }
  
          await m.react('✅')
      } catch (err) {
          await m.react('❌')
          return m.reply(`❌ Sorry bhai, nakaam bana raha group! 😭\nError: ${err.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
