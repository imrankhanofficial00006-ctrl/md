// cr: Abdul MD
// rpg/rpg-liveyt — ek file: metadata + code feature (gabungan se engine2/plugins/rpg/rpg-liveyt.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "liveyt"
  ],
  "category": "rpg",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature liveyt (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/rpg-liveyt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rpg-liveyt.js'
  const __hmExports = {};
  let handler = async (m, { conn, args, usedPrefix }) => {
  
  let user = global.db.data.users[m.sender]
  
  if (!args[0]) {
  return conn.reply(m.chat, `🌸 Abdul MD YOUTUBE RPG ❀
  
  Istemal karein command neeche diye gaye
  
  ${usedPrefix}liveyt banayein <channel>
  Bana raha channel YouTube
  
  ${usedPrefix}liveyt check karein
 Dekh raha hai channel YouTube aap
 
 ${usedPrefix}liveyt upload
  Upload video YouTube
  
  ${usedPrefix}liveyt delete
  Delete kar raha channel`, global.fstatus)
  }
  
  let type = args[0].toLowerCase()
  
  if (type == 'buat') {
  
  if (user.youtube) return conn.reply(m.chat, `Aap ho chuka rakhta hai channel YouTube.`, global.fstatus)
  
  if (!args[1]) return conn.reply(m.chat, `Istemal ki misaal
  
  ${usedPrefix}liveyt banayein haimiya_channel`, global.fstatus)
  
  let name = args.slice(1).join(" ")
  
  user.youtube = {
  channel: name,
  subscriber: 0,
  like: 0,
  video: 0,
  verified: false,
  lastupload: 0
  }
  
  return conn.reply(m.chat, `❀ CHANNEL YOUTUBE Kamyab Banaya gaya ❀
  
  📺 Channel : ${name}
  👥 Subscriber : 0
  👍 Like : 0
  🎬 Video : 0
  
  Abhi aap sakta hai upload video`, global.fstatus)
  }
  
  if (type == 'cek') {
  
  if (!user.youtube) return conn.reply(m.chat, `Aap abhi nahi rakhta hai channel YouTube
 
 Istemal karein
 ${usedPrefix}liveyt banayein <channel>`, global.fstatus)
  
  let yt = user.youtube
  
  let teks = `❀ YOUTUBE CHANNEL ❀
  
  📺 Channel : ${yt.channel}
  👥 Subscriber : ${yt.subscriber}
  👍 Like : ${yt.like}
  🎬 Video : ${yt.video}
  ${yt.verified ? '✔️ Verified Channel' : '❌ Not Verified'}
  `
  
  return conn.reply(m.chat, teks, global.fstatus)
  }
  
  if (type == 'delete') {
  
  if (!user.youtube) return conn.reply(m.chat, `Aap abhi nahi rakhta hai channel YouTube`, global.fstatus)
  
  let name = user.youtube.channel
  
  delete user.youtube
  
  return conn.reply(m.chat, `❀ CHANNEL YOUTUBE Delete kiya gaya ❀
  
  Channel ${name} ho chuka delete kiya gaya se System.`, global.fstatus)
  }
  
  if (type == 'upload') {
  
  if (!user.youtube) return conn.reply(m.chat, `Aap abhi nahi rakhta hai channel YouTube
 
 Istemal karein
 ${usedPrefix}liveyt banayein <channel>`, global.fstatus)
  
  let yt = user.youtube
  
  let __timers = (new Date - yt.lastupload)
  let _timers = (3600000 - __timers)
  let timers = clockString(_timers)
  
  if (new Date - yt.lastupload < 3600000) {
  return conn.reply(m.chat, `❀ YOUTUBE UPLOAD ❀
 
 Aap ho chuka upload video pehle wala
 
 Koshish karein dobara mein
 ${timers}`, global.fstatus)
  }
  
  let views = Math.floor(Math.random() * 50000) + 1000
  let subs = Math.floor(Math.random() * 500) + 50
  let like = Math.floor(Math.random() * 1000) + 100
  let money = Math.floor(Math.random() * 400000) + 100000
  let exp = Math.floor(Math.random() * 300) + 50
  
  yt.subscriber += subs
  yt.like += like
  yt.video += 1
  yt.lastupload = new Date * 1
  
  user.money += money
  user.exp += exp
  
  let hasil = `❀ YOUTUBE VIDEO UPLOADED ❀
  
  📺 Channel : ${yt.channel}
  
  👁️ Views : ${views}
  ➕ Subscriber : +${subs}
  👍 Like : +${like}
  
  🎬 Total Video : ${yt.video}
  
  💰 Paise : +${money}
  ✨ Exp : +${exp}
  `
  
  conn.reply(m.chat, hasil, global.fstatus)
  }
  
  }
  
  handler.help = ['liveyt']
  handler.tags = ['rpg']
  handler.command = /^(liveyt)$/i
  handler.limit = true
  
  const __hmDefault = handler
  
  function clockString(ms) {
  let h = Math.floor(ms / 3600000)
  let m = Math.floor(ms / 60000) % 60
  let s = Math.floor(ms / 1000) % 60
  return [h,m,s].map(v => v.toString().padStart(2,0)).join(':')
  }
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
