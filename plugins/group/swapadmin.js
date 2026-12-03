// cr: Abdul MD
// group/swapadmin — ek file: metadata + code feature (gabungan se engine7/plugins/group/swapadmin.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "swapadmin",
  "command": [
    "swapadmin",
    "tukaradmin"
  ],
  "category": "group",
  "desc": "Delete kar raha hai tamam admin is waqt aur menjadikan Bot Owner ke taur par admin tunggal",
  "usage": ".swapadmin",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/swapadmin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/swapadmin.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getParticipantJid } = require("../../lib/ext/src/lib/haimiya-lid.e4.js");
  const { isOwner } = require("../../lib/ext/config.e7.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: 'swapadmin',
      alias: ['swapadmin', 'tukaradmin'],
      category: 'group',
      description: 'Delete kar raha sab admin waqt ye aur menjadikan Bot Owner ke taur par admin tunggal',
      usage: '.swapadmin',
      example: '.swapadmin',
      isOwner: true,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true,
      isBotAdmin: true
  }
  
  async function handler(m, { sock }) {
      try {
          await m.react("🕕")
          
          const groupMeta = m.groupMetadata
          const participants = groupMeta.participants
          const groupCreator = groupMeta.owner || groupMeta.subjectOwner || null
          
          const botJid = sock.user.id.split(':')[0] + '@s.whatsapp.net'
          
          let currentAdmins = []
          let ownersInGroup = []
          
          for (const p of participants) {
              const jid = getParticipantJid(p)
              
              if (p.admin === 'admin' || p.admin === 'superadmin') {
                  currentAdmins.push(jid)
              }
              
              if (isOwner(jid)) {
                  ownersInGroup.push(jid)
              }
          }
          
          if (ownersInGroup.length === 0) {
              await m.reply(
                  `❌ *ɢᴀɢᴀʟ ᴍᴇʟᴀᴋᴜᴋᴀɴ ꜱᴡᴀᴘ ᴀᴅᴍɪɴ*\n\n` +
                  `Salam! Sorry bohot ya, feature ye nahi sakta hai executed kyunke *nahi maujood hai satupun Bot Owner* jo Detected mein mein group ye.\n\n` +
                  `Feature ye needs Min ek Bot Owner jo maujood hai Group mein ke liye banaya gaya admin naya baad sab admin purana diturunkan.`
              )
              return
          }
          
          let toDemote = []
          for (const adminJid of currentAdmins) {
              if (adminJid === botJid) continue
              if (adminJid === groupCreator) continue
              
              const participantData = participants.find(p => getParticipantJid(p) === adminJid)
              if (participantData && participantData.admin === 'superadmin') continue
              
              if (ownersInGroup.includes(adminJid)) continue
              
              toDemote.push(adminJid)
          }
          
          let toPromote = []
          for (const ownerJid of ownersInGroup) {
              if (!currentAdmins.includes(ownerJid)) {
                  toPromote.push(ownerJid)
              }
          }
          
          if (toDemote.length > 0) {
              await sock.groupParticipantsUpdate(m.chat, toDemote, 'demote')
          }
          
          if (toPromote.length > 0) {
              await sock.groupParticipantsUpdate(m.chat, toPromote, 'promote')
          }
          
          let replyText = `✅ *ꜱᴡᴀᴘ ᴀᴅᴍɪɴ ʙᴇʀʜᴀꜱɪʟ ᴅɪʟᴀᴋᴜᴋᴀɴ*\n\n`
          replyText += `Salam sab kuch! System ho chuka kamyab kar raha hai perombakan admin Group mein ye ke mutabiq ke sath command. Neeche diye gaye hai detail Change admin jo naya sirf Occurred:\n\n`
          
          if (toDemote.length > 0) {
              replyText += `*Admin Jo Diturunkan:*\n`
              toDemote.forEach(v => {
                  replyText += `- @${v.split('@')[0]}\n`
              })
              replyText += `\n`
          } else {
              replyText += `*Admin Jo Diturunkan:*\n- Nahi maujood hai admin jo diturunkan\n\n`
          }
          
          replyText += `*Owner Jo Ban gaya Admin:*\n`
          ownersInGroup.forEach(v => {
              replyText += `- @${v.split('@')[0]}\n`
          })
          
          replyText += `\nKe taur par maloomat izafi, *Creator Group* aur *Bot* nahi diturunkan se jabatannya kyunke qawaneen System jo melindunginya. Shukriya upar pengertiannya!`
          
          await m.reply(replyText, { mentions: [...toDemote, ...ownersInGroup] })
          
      } catch (error) {
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
