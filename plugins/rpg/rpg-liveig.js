// cr: Abdul MD
// rpg/rpg-liveig — ek file: metadata + code feature (gabungan se engine2/plugins/rpg/rpg-liveig.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "liveig"
  ],
  "category": "rpg",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature liveig (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/rpg-liveig", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rpg-liveig.js'
  const __hmExports = {};
  let handler = async (m, { conn, args, usedPrefix }) => {
  
  let user = global.db.data.users[m.sender]
  
  if (!args[0]) {
  return conn.reply(m.chat, `🌸 Abdul MD INSTAGRAM RPG ❀
  
  Istemal karein command neeche diye gaye
  
  ${usedPrefix}liveig banayein <username>
 Bana raha Account Instagram
 
 ${usedPrefix}liveig check karein
 Dekh raha hai Account Instagram aap
 
 ${usedPrefix}liveig post
  Upload postingan
  
  ${usedPrefix}liveig delete
 Delete kar raha Account`, global.fstatus)
  }
  
  let type = args[0].toLowerCase()
  
  if (type == 'buat') {
  
  if (user.instagram) return conn.reply(m.chat, `Aap ho chuka rakhta hai Account Instagram.`, global.fstatus)
  
  if (!args[1]) return conn.reply(m.chat, `Istemal ki misaal
  
  ${usedPrefix}liveig banayein haimiya_chan`, global.fstatus)
  
  let username = args[1]
  
  user.instagram = {
  username: username,
  followers: 0,
  like: 0,
  post: 0,
  verified: false,
  lastpost: 0
  }
  
  return conn.reply(m.chat, `❀ ACCOUNT INSTAGRAM Kamyab Banaya gaya ❀
 
 📷 Username : ${username}
  👥 Followers : 0
  ❤️ Like : 0
  📸 Post : 0
  
  Abhi aap sakta hai upload postingan`, global.fstatus)
  }
  
  if (type == 'cek') {
  
  if (!user.instagram) return conn.reply(m.chat, `Aap abhi nahi rakhta hai Account Instagram
 
 Istemal karein
 ${usedPrefix}liveig banayein <username>`, global.fstatus)
  
  let ig = user.instagram
  
  let teks = `❀ INSTAGRAM ACCOUNT ❀
  
  📷 Username : ${ig.username}
  👥 Followers : ${ig.followers}
  ❤️ Like : ${ig.like}
  📸 Post : ${ig.post}
  ${ig.verified ? '✔️ Verified' : '❌ Not Verified'}
  `
  
  return conn.reply(m.chat, teks, global.fstatus)
  }
  
  if (type == 'delete') {
  
  if (!user.instagram) return conn.reply(m.chat, `Aap abhi nahi rakhta hai Account Instagram`, global.fstatus)
  
  let username = user.instagram.username
  
  delete user.instagram
  
  return conn.reply(m.chat, `❀ ACCOUNT INSTAGRAM Delete kiya gaya ❀
 
 Account @${username} ho chuka delete kiya gaya se System.`, global.fstatus)
  }
  
  if (type == 'post') {
  
  if (!user.instagram) return conn.reply(m.chat, `Aap abhi nahi rakhta hai Account Instagram
 
 Istemal karein
 ${usedPrefix}liveig banayein <username>`, global.fstatus)
  
  let ig = user.instagram
  
  let __timers = (new Date - ig.lastpost)
  let _timers = (1800000 - __timers)
  let timers = clockString(_timers)
  
  if (new Date - ig.lastpost < 1800000) {
  return conn.reply(m.chat, `❀ INSTAGRAM POST ❀
 
 Aap ho chuka posting pehle wala
 
 Koshish karein dobara mein
 ${timers}`, global.fstatus)
  }
  
  let like = Math.floor(Math.random() * 2000) + 100
  let followers = Math.floor(Math.random() * 300) + 20
  let money = Math.floor(Math.random() * 200000) + 50000
  let exp = Math.floor(Math.random() * 200) + 50
  
  ig.like += like
  ig.followers += followers
  ig.post += 1
  ig.lastpost = new Date * 1
  
  user.money += money
  user.exp += exp
  
  let hasil = `❀ INSTAGRAM POSTING ❀
  
  📷 @${ig.username} mengupload postingan naya
  
  ❤️ Like : +${like}
  👥 Followers : +${followers}
  
  📸 Total Post : ${ig.post}
  
  💰 Paise : +${money}
  ✨ Exp : +${exp}
  `
  
  conn.reply(m.chat, hasil, global.fstatus)
  }
  
  }
  
  handler.help = ['liveig']
  handler.tags = ['rpg']
  handler.command = /^(liveig)$/i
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
