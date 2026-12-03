// cr: Abdul MD
// group/group-sider — ek file: metadata + code feature (gabungan se engine2/plugins/group/group-sider.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "ceksider",
    "kicksider",
    "resetsider"
  ],
  "category": "group",
  "owner": false,
  "group": true,
  "admin": true,
  "botAdmin": true,
  "desc": "Feature ceksider (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/group-sider", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/group-sider.js'
  const __hmExports = {};
  const { generateWAMessageFromContent, proto } = require("@whiskeysockets/baileys");
  
  const INACTIVE_TIME = 3 * 24 * 60 * 60 * 1000 // 3 din
  
  const cleanJid = jid => {
    if (!jid) return ''
    if (typeof jid !== 'string') jid = String(jid)
    return jid.replace(/:\d+@/g, '@')
  }
  
  const fixJid = async (conn, jid) => {
    jid = cleanJid(jid)
  
    try {
      const data = await conn.findUserId(jid)
      return cleanJid(data?.phoneNumber || data?.jid || jid)
    } catch {
      return jid
    }
  }
  
  const getMemJid = mem => {
    return cleanJid(
      mem?.jid ||
      mem?.phoneNumber ||
      mem?.participant ||
      mem?.id ||
      mem?.lid ||
      ''
    )
  }
  
  const toM = jid => {
    return '@' + cleanJid(jid).split('@')[0]
  }
  
  const clockString = ms => {
    if (!isFinite(ms)) return 'Abhi nahi Kabhi Active'
  
    const h = Math.floor(ms / 3600000)
    const m = Math.floor(ms / 60000) % 60
  
    return `${h}H ${m}J`
  }
  
  const sendForceMention = async (conn, m, text, mentions = {}) => {
    const msg = generateWAMessageFromContent(
      m.chat,
      {
        extendedTextMessage: proto.Message.ExtendedTextMessage.fromObject({
          text,
          contextInfo: {
            mentionedJid: mentions
          }
        })
      },
      {
        quoted: m
      }
    )
  
    await conn.relayMessage(m.chat, msg.message, {
      messageId: msg.key.id
    })
  }
  
  let handler = async (m, { conn, command, groupMetadata }) => {
    const users = global.db.data.users
    const members = groupMetadata.participants || []
  
    const memberData = []
  
    for (const mem of members) {
      const rawJid = getMemJid(mem)
      const jid = await fixJid(conn, rawJid)
  
      if (!jid) continue
  
      memberData.push({
        jid,
        rawJid
      })
    }
  
    // =========================
    // RESET SIDER
    // =========================
    if (command === 'resetsider') {
      let total = 0
  
      for (const mem of memberData) {
        if (!users[mem.jid]) users[mem.jid] = {}
  
        users[mem.jid].lastseen = Date.now()
        total++
      }
  
      return m.reply(`✅ Kamyab reset Activity ${total} member group`)
    }
  
    // =========================
    // Check karein SIDER
    // =========================
    let sider = []
  
    for (const mem of memberData) {
      if (mem.jid === conn.user.jid) continue
  
      const user = users[mem.jid] || {}
      const lastseen = user.lastseen || 0
  
      const inactive =
        !lastseen ||
        (Date.now() - lastseen > INACTIVE_TIME)
  
      if (inactive) {
        sider.push({
          jid: mem.jid,
          lastseen
        })
      }
    }
  
    // =========================
    // KICK SIDER
    // =========================
    if (command === 'kicksider') {
      let kicked = []
  
      for (const user of sider) {
        try {
          await conn.groupParticipantsUpdate(
            m.chat,
            [user.jid],
            'remove'
          )
  
          kicked.push(user.jid)
        } catch {}
      }
  
      if (!kicked.length) {
        return m.reply('Nahi maujood hai sider jo kamyab di kick 🗿')
      }
  
      return sendForceMention(
        conn,
        m,
        `✅ Kamyab kick ${kicked.length} sider`,
        kicked
      )
    }
  
    // =========================
    // LIST SIDER
    // =========================
    if (!sider.length) {
      return m.reply('Nahi maujood hai sider Group mein ye 🗿')
    }
  
    const mentions = []
    const siderList = []
  
    for (const user of sider) {
      const time = user.lastseen
        ? clockString(Date.now() - user.lastseen)
        : 'Abhi nahi Kabhi Active'
  
      siderList.push(`○ ${toM(user.jid)} (${time})`)
      mentions.push(user.jid)
    }
  
    const teks =
  `*${sider.length}/${members.length}* member group *${groupMetadata.subject}* Detected ke taur par *sider*
 
 *Command Admin:*
 🚫 Kick sider
 .kicksider
 
 ♻️ Reset Activity
 .resetsider
 
 _“Meherbani kar ke on Group mein kyunke hoga maujood hai pembersihan member har waqt”_
 
 *LIST SIDER:*
 ${siderList.join('\n')}`
  
    await sendForceMention(conn, m, teks, mentions)
  }
  
  handler.help = ['sider', 'kicksider', 'resetsider']
  handler.tags = ['group']
  handler.command = /^(sider|ceksider|kicksider|resetsider)$/i
  
  handler.group = true
  handler.admin = true
  handler.botAdmin = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
