// cr: Abdul MD
import { adapt, clockString } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, args, usedPrefix }) => {
let user = global.kdb.data.users[m.sender]

if (!args[0]) {
return conn.reply(m.chat, `${(global.namebot || 'BOT').toUpperCase()} YOUTUBE RPG ❀

Istemal karein command neeche diye gaye

${usedPrefix}liveyt banayein <channel>
Bana raha channel YouTube

${usedPrefix}liveyt check karein
Dekh raha hai channel YouTube aap

${usedPrefix}liveyt upload
Upload video YouTube

${usedPrefix}liveyt delete
Delete kar raha channel`, global.kfstatus)
}

let type = args[0].toLowerCase()

if (type == 'buat') {
if (user.youtube) return conn.reply(m.chat, `Aap ho chuka rakhta hai channel YouTube.`, global.kfstatus)

if (!args[1]) return conn.reply(m.chat, `Istemal ki misaal

${usedPrefix}liveyt banayein haimiya_channel`, global.kfstatus)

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

Abhi aap sakta hai upload video`, global.kfstatus)
}

if (type == 'cek') {
if (!user.youtube) return conn.reply(m.chat, `Aap abhi nahi rakhta hai channel YouTube

Istemal karein
${usedPrefix}liveyt banayein <channel>`, global.kfstatus)

let yt = user.youtube

let teks = `❀ YOUTUBE CHANNEL ❀

📺 Channel : ${yt.channel}
👥 Subscriber : ${yt.subscriber}
👍 Like : ${yt.like}
🎬 Video : ${yt.video}
${yt.verified ? '✔️ Verified Channel' : '❌ Not Verified'}
`

return conn.reply(m.chat, teks, global.kfstatus)
}

if (type == 'delete') {
if (!user.youtube) return conn.reply(m.chat, `Aap abhi nahi rakhta hai channel YouTube`, global.kfstatus)

let name = user.youtube.channel

delete user.youtube

return conn.reply(m.chat, `❀ CHANNEL YOUTUBE Delete kiya gaya ❀

Channel ${name} ho chuka delete kiya gaya se System.`, global.kfstatus)
}

if (type == 'upload') {
if (!user.youtube) return conn.reply(m.chat, `Aap abhi nahi rakhta hai channel YouTube

Istemal karein
${usedPrefix}liveyt banayein <channel>`, global.kfstatus)

let yt = user.youtube

let __timers = (new Date - yt.lastupload)
let _timers = (3600000 - __timers)
let timers = clockString(_timers)

if (new Date - yt.lastupload < 3600000) {
return conn.reply(m.chat, `❀ YOUTUBE UPLOAD ❀

Aap ho chuka upload video pehle wala

Koshish karein dobara mein
${timers}`, global.kfstatus)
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
Exp : +${exp}
`

conn.reply(m.chat, hasil, global.kfstatus)
}
}

handler.help = ['rpg-liveyt']
handler.tags = ['rpg']
handler.command = ['rpg-liveyt']
handler.limit = true

export default adapt(handler, { category: 'rpg' })
