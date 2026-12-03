// cr: Abdul MD
// rpg/rpg-livetiktok — ek file: metadata + code feature (gabungan se engine2/plugins/rpg/rpg-livetiktok.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "livetiktok"
  ],
  "category": "rpg",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature livetiktok (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/rpg-livetiktok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rpg-livetiktok.js'
  const __hmExports = {};
  let handler = async (m, { conn, args, usedPrefix }) => {
  
  let user = global.db.data.users[m.sender]
  
  if (!args[0]) {
  return conn.reply(m.chat, `🌸 Abdul MD TIKTOK RPG ❀
  
  Istemal karein command neeche diye gaye
  
  ${usedPrefix}livetiktok banayein <username>
 Bana raha Account TikTok
 
 ${usedPrefix}livetiktok check karein
 Dekh raha hai Account TikTok aap
 
 ${usedPrefix}livetiktok live
 Start kar raha hai live TikTok
 
 ${usedPrefix}livetiktok delete
 Delete kar raha Account TikTok`, global.fstatus)
  }
  
  let type = args[0].toLowerCase()
  
  if (type == 'buat') {
  
  if (user.tiktok) return conn.reply(m.chat, `Aap ho chuka rakhta hai Account TikTok.`, global.fstatus)
  
  if (!args[1]) return conn.reply(m.chat, `Istemal ki misaal
  
  ${usedPrefix}livetiktok banayein haimiya_chan`, global.fstatus)
  
  let username = args[1]
  
  user.tiktok = {
  username: username,
  followers: 0,
  like: 0,
  verified: false,
  lastlive: 0
  }
  
  return conn.reply(m.chat, `❀ ACCOUNT TIKTOK Kamyab Banaya gaya ❀
 
 👤 Username : ${username}
  👥 Followers : 0
  ❤️ Like : 0
  
  Abhi aap sakta hai live TikTok`, global.fstatus)
  }
  
  if (type == 'cek') {
  
  if (!user.tiktok) return conn.reply(m.chat, `Aap abhi nahi rakhta hai Account TikTok
 
 Istemal karein
 ${usedPrefix}livetiktok banayein <username>`, global.fstatus)
  
  let acc = user.tiktok
  
  let teks = `❀ TIKTOK ACCOUNT ❀
  
  👤 Username : ${acc.username}
  👥 Followers : ${acc.followers}
  ❤️ Like : ${acc.like}
  ${acc.verified ? '✔️ Verified' : '❌ Not Verified'}
  `
  
  return conn.reply(m.chat, teks, global.fstatus)
  }
  
  if (type == 'delete') {
  
  if (!user.tiktok) return conn.reply(m.chat, `Aap abhi nahi rakhta hai Account TikTok`, global.fstatus)
  
  let username = user.tiktok.username
  
  delete user.tiktok
  
  return conn.reply(m.chat, `❀ ACCOUNT TIKTOK Delete kiya gaya ❀
 
 Account @${username} ho chuka delete kiya gaya se System.`, global.fstatus)
  }
  
  if (type == 'live') {
  
  if (!user.tiktok) return conn.reply(m.chat, `Aap abhi nahi rakhta hai Account TikTok
 
 Istemal karein
 ${usedPrefix}livetiktok banayein <username>`, global.fstatus)
  
  let acc = user.tiktok
  
  let __timers = (new Date - acc.lastlive)
  let _timers = (1800000 - __timers)
  let timers = clockString(_timers)
  
  if (new Date - acc.lastlive < 1800000) {
  return conn.reply(m.chat, `🌸 Abdul MD TIKTOK LIVE ❀
 
 Aap ho chuka live pehle wala
 
 Koshish karein dobara mein
 ${timers}`, global.fstatus)
  }
  
  let viewers = Math.floor(Math.random() * 1000) + 50
  let followers = Math.floor(Math.random() * 200) + 10
  let like = Math.floor(Math.random() * 500) + 50
  let gift = Math.floor(Math.random() * 300000) + 50000
  let exp = Math.floor(Math.random() * 200) + 50
  
  acc.followers += followers
  acc.like += like
  acc.lastlive = new Date * 1
  
  user.money += gift
  user.exp += exp
  
  let hasil = `🌸 Abdul MD TIKTOK LIVE ❀
  
  📱 @${acc.username} ho raha live
 
 👥 Viewer : ${viewers}
  ➕ Followers : +${followers}
  ❤️ Like : +${like}
  
  🎁 Gift : ${gift} Paise
  ✨ Exp : +${exp}
  `
  
  conn.reply(m.chat, hasil, global.fstatus)
  }
  
  }
  
  handler.help = ['livetiktok']
  handler.tags = ['rpg']
  handler.command = /^(livetiktok)$/i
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
