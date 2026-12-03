// cr: Abdul MD
import { adapt, clockString } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, args, usedPrefix }) => {
let user = global.kdb.data.users[m.sender]

if (!args[0]) {
return conn.reply(m.chat, `${(global.namebot || 'BOT').toUpperCase()} TIKTOK RPG ❀

Istemal karein command neeche diye gaye

${usedPrefix}livetiktok banayein <username>
Bana raha Account TikTok

${usedPrefix}livetiktok check karein
Dekh raha hai Account TikTok aap

${usedPrefix}livetiktok live
Start kar raha hai live TikTok

${usedPrefix}livetiktok delete
Delete kar raha Account TikTok`, global.kfstatus)
}

let type = args[0].toLowerCase()

if (type == 'buat') {
if (user.tiktok) return conn.reply(m.chat, `Aap ho chuka rakhta hai Account TikTok.`, global.kfstatus)

if (!args[1]) return conn.reply(m.chat, `Istemal ki misaal

${usedPrefix}livetiktok banayein haimiya_chan`, global.kfstatus)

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

Abhi aap sakta hai live TikTok`, global.kfstatus)
}

if (type == 'cek') {
if (!user.tiktok) return conn.reply(m.chat, `Aap abhi nahi rakhta hai Account TikTok

Istemal karein
${usedPrefix}livetiktok banayein <username>`, global.kfstatus)

let acc = user.tiktok

let teks = `❀ TIKTOK ACCOUNT ❀

👤 Username : ${acc.username}
👥 Followers : ${acc.followers}
❤️ Like : ${acc.like}
${acc.verified ? '✔️ Verified' : '❌ Not Verified'}
`

return conn.reply(m.chat, teks, global.kfstatus)
}

if (type == 'delete') {
if (!user.tiktok) return conn.reply(m.chat, `Aap abhi nahi rakhta hai Account TikTok`, global.kfstatus)

let username = user.tiktok.username

delete user.tiktok

return conn.reply(m.chat, `❀ ACCOUNT TIKTOK Delete kiya gaya ❀

Account @${username} ho chuka delete kiya gaya se System.`, global.kfstatus)
}

if (type == 'live') {
if (!user.tiktok) return conn.reply(m.chat, `Aap abhi nahi rakhta hai Account TikTok

Istemal karein
${usedPrefix}livetiktok banayein <username>`, global.kfstatus)

let acc = user.tiktok

let __timers = (new Date - acc.lastlive)
let _timers = (1800000 - __timers)
let timers = clockString(_timers)

if (new Date - acc.lastlive < 1800000) {
return conn.reply(m.chat, `${(global.namebot || 'BOT').toUpperCase()} TIKTOK LIVE ❀

Aap ho chuka live pehle wala

Koshish karein dobara mein
${timers}`, global.kfstatus)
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

let hasil = `${(global.namebot || 'BOT').toUpperCase()} TIKTOK LIVE ❀

📱 @${acc.username} ho raha live

👥 Viewer : ${viewers}
➕ Followers : +${followers}
❤️ Like : +${like}

🎁 Gift : ${gift} Paise
Exp : +${exp}
`

conn.reply(m.chat, hasil, global.kfstatus)
}
}

handler.help = ['rpg-livetiktok']
handler.tags = ['rpg']
handler.command = ['rpg-livetiktok']
handler.limit = true

export default adapt(handler, { category: 'rpg' })
