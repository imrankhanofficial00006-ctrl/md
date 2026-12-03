// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js'
import config from '../../lib/rpg/bridge.js'
const pluginConfig = {
    name: 'birthdaylist',
    alias: [],
    category: 'user',
    description: 'Dekhein list repeat saal member',
    usage: '.birthdaylist',
    example: '.birthdaylist',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const groupMeta = m.groupMetadata
    const participants = groupMeta.participants.map(p => p.id)

    const birthdays = []
    const now = new Date()
    const currentMonth = now.getMonth() + 1
    const currentDay = now.getDate()

    for (const jid of participants) {
        const user = db.getUser(jid)
        if (user?.birthday) {
            const [day, month] = user.birthday.split('-').map(Number)
            birthdays.push({
                jid,
                day,
                month,
                name: user.name || jid.split('@')[0]
            })
        }
    }

    if (birthdays.length === 0) {
        return m.reply(
            `❌ *ᴛɪᴅᴀᴋ ᴀᴅᴀ ᴅᴀᴛᴀ*\n\n` +
            `> Abhi nahi maujood hai member jo set birthday\n\n` +
            `> Istemal karein: .setbirthday DD-MM`
        )
    }

    birthdays.sort((a, b) => {
        const aNext = a.month > currentMonth || (a.month === currentMonth && a.day >= currentDay)
        const bNext = b.month > currentMonth || (b.month === currentMonth && b.day >= currentDay)

        if (aNext && !bNext) return -1
        if (!aNext && bNext) return 1

        if (a.month !== b.month) return a.month - b.month
        return a.day - b.day
    })

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

    let text = `╭━━━━━━━━━━━━━━━━━╮\n`
    text += `┃  🎂 *ᴅᴀғᴛᴀʀ ᴜʟᴛᴀʜ*\n`
    text += `╰━━━━━━━━━━━━━━━━━╯\n\n`
    text += `╭┈┈⬡「 📋 *${birthdays.length} ᴍᴇᴍʙᴇʀ* 」\n`

    const mentions = []

    for (const b of birthdays.slice(0, 15)) {
        const isToday = b.day === currentDay && b.month === currentMonth
        const emoji = isToday ? '🎉' : '🎂'
        text += `┃ ${emoji} ${b.day} ${months[b.month - 1]} - @${b.jid.split('@')[0]}${isToday ? ' *AAJ!*' : ''}\n`
        mentions.push(b.jid)
    }

    if (birthdays.length > 15) {
        text += `┃ ... aur ${birthdays.length - 15} lainnya\n`
    }

    text += `╰┈┈┈┈┈┈┈┈⬡\n\n`
    text += `> Set birthday: .setbirthday DD-MM`

    await m.reply(text, { mentions })
}

export default rpgPlugin(pluginConfig, handler, { tag: 'user' });
