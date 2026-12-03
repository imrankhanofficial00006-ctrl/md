// cr: Abdul MD
// info/info-runtime — ek file: metadata + code feature (gabungan se engine2/plugins/info/info-runtime.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "alive",
    "infobot",
    "statusbot"
  ],
  "category": "info",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature statusbot (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/info-runtime", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/info-runtime.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const sharp = __hmDef(require("sharp"));
  
  let handler = async (m, { conn }) => {
    if (!global.bootTime) global.bootTime = Date.now()
  
    async function getThumb(input) {
      try {
        let buffer
  
        if (Buffer.isBuffer(input)) {
          buffer = input
        } else if (typeof input === 'string' && /^https?:\/\//i.test(input)) {
          let res = await fetch(input)
          buffer = Buffer.from(await res.arrayBuffer())
        } else {
          let res = await fetch('https://u.pone.rs/arpqzmrr.jpg')
          buffer = Buffer.from(await res.arrayBuffer())
        }
  
        return await sharp(buffer)
          .resize(300, 300, { fit: 'cover' })
          .jpeg({ quality: 80 })
          .toBuffer()
      } catch (e) {
        return Buffer.alloc(0)
      }
    }
  
    const thumb = await getThumb(global.thumb)
  
    const runtime = Math.floor((Date.now() - global.bootTime) / 1000)
    const days = Math.floor(runtime / 86400)
    const hours = Math.floor((runtime % 86400) / 3600)
    const minutes = Math.floor((runtime % 3600) / 60)
    const seconds = runtime % 60
  
    const runtimeText = [
      days ? `${days} Din` : '',
      hours ? `${hours} Ghanta` : '',
      minutes ? `${minutes} Minute` : '',
      `${seconds} Second`
    ].filter(Boolean).join(' ')
  
    const mode = (global.self ?? global.opts?.self) ? 'SELF' : 'PUBLIC'
  
    const totalUsers = global.db && global.db.data && global.db.data.users
      ? Object.keys(global.db.data.users).length
      : 0
  
    const totalChats = global.db && global.db.data && global.db.data.chats
      ? Object.keys(global.db.data.chats).length
      : 0
  
    const start = Date.now()
    const ping = Date.now() - start
  
    await conn.relayMessage(m.chat, {
      buttonsMessage: {
        locationMessage: {
          degreesLatitude: 0,
          degreesLongitude: 0,
          name: global.wm || '❀ Abdul MD ᴍᴅ ❀',
          address: global.ownerName || global.ownername || 'Abdul MD',
          jpegThumbnail: thumb
        },
  
        contentText:
  `🌸 「 Abdul MD SYSTEM STATUS 」 🌸
  
  🤖 Bot     : ${global.wm || 'Abdul MD'}
  📡 Mode    : ${mode}
  ⚡ Ping    : ${ping} ms
  ⏳ Runtime : ${runtimeText}
  👥 Users   : ${totalUsers}
  💬 Chats   : ${totalChats}
 ✅ Status : Online
 
 ✨ Abdul MD abhi bhi on aur Ready helping~`,
  
        footerText: global.wm || '❀ Abdul MD ᴍᴅ ❀',
  
        buttons: [
          {
            buttonId: '.menu',
            buttonText: {
              displayText: '📋 Menu'
            },
            type: 1
          },
          {
            buttonId: '.owner',
            buttonText: {
              displayText: '👑 Owner'
            },
            type: 1
          }
        ],
  
        headerType: 6
      }
    }, {})
  }
  
  handler.help = ['statusbot', 'botinfo', 'infobot', 'runtime', 'alive']
  handler.tags = ['info']
  handler.command = /^(statusbot|botinfo|infobot|runtime|alive)$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
