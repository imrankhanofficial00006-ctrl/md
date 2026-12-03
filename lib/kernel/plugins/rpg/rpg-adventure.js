// cr: Abdul MD
import { adapt, clockString } from '../../lib/engine/plugins.js'
let handler = async (m, { conn }) => {
    try {
        if (!global.kdb.data.users[m.sender]) global.kdb.data.users[m.sender] = {}
        const user = global.kdb.data.users[m.sender]

        if (!user.health) user.health = 100
        if (!user.lastadventure) user.lastadventure = 0

        const cooldown = 3600000
        const now = Date.now()

        const diff = now - user.lastadventure
        const timers = clockString(cooldown - diff)

        if (user.health < 80)
            return m.reply(
                'Min 80 Health Ke liye Sakta Berpetualang\nUse karein *.heal*\nYa Buy karein potion ke sath *.buy potion Amount*'
            )

        if (diff < cooldown)
            return m.reply(`Aap Ho chuka Berpetualang, Rest Dauran *${timers}*`)

        const health = Math.floor(Math.random() * 101)
        const exp = Math.floor(Math.random() * 10000)
        const uang = Math.floor(Math.random() * 100000)
        const trash = Math.floor(Math.random() * 10000)
        const emerald = Math.floor(Math.random() * 100)

        const _potion = makeInt('rand', 3)
        const _sampah = makeInt('anu', 50)
        const _diamond = makeInt('anu', 10)
        const _common = makeInt('anu', 3)
        const _uncommon = makeInt('rand', 4)
        const _mythic = makeInt('rand', 5, 3)
        const _legendary = makeInt('rand', 5, 3)

        const potion = pickRandom(_potion)
        const sampah = pickRandom(_sampah)
        const diamond = pickRandom(_diamond)
        const common = pickRandom(_common)
        const uncommon = pickRandom(_uncommon)
        const mythic = pickRandom(_mythic)
        const legendary = pickRandom(_legendary)

        const itemrand = pickRandom([
            `*${mythic} Chest Mythic*`,
            `*${legendary} Chest Legendary*`
        ])

        const str = `
⚔️ *ADVENTURE*

Aap bertarung melawan ${pickRandom(['Raksasa','Bear','Tiger','Tiger','Iblis'])}

❤️ Health Kam ho gaya: -${health}

🎁 Reward:

Exp: ${exp}
💰 Paise: ${uang}
💎 Diamond: ${diamond}
🟢 Emerald: ${emerald}
🗑 Trash: ${sampah}
${potion ? `🧪 Potion: ${potion}` : ''}
${common ? `📦 Common crate: ${common}` : ''}
${uncommon ? `📦 Uncommon crate: ${uncommon}` : ''}

Aur Hasil kar raha hai ${itemrand}
`.trim()

        await conn.sendMessage(
            m.chat,
            {
                text: str
            },
            { quoted: m }
        )

        user.health -= health
        if (user.health < 0) user.health = 0

        user.exp = (user.exp || 0) + exp
        user.money = (user.money || 0) + uang
        user.potion = (user.potion || 0) + potion
        user.diamond = (user.diamond || 0) + diamond
        user.emerald = (user.emerald || 0) + emerald
        user.trash = (user.trash || 0) + sampah
        user.common = (user.common || 0) + common
        user.uncommon = (user.uncommon || 0) + uncommon
        user.mythic = (user.mythic || 0) + mythic
        user.legendary = (user.legendary || 0) + legendary

        user.lastadventure = now
    } catch (e) {
        console.error(e)
        m.reply(String(e))
    }
}

handler.help = ['rpg-adventure']
handler.tags = ['rpg']
handler.command = ['rpg-adventure']
handler.group = true

export default adapt(handler, { category: 'rpg' })

function makeInt(type, total, maxNumber = 3) {
    if (type === 'anu') {
        return Array.from({ length: total }, (_, i) => i + 1)
    }

    if (type === 'rand') {
        return Array.from({ length: total }, () => Math.floor(Math.random() * maxNumber) + 1)
    }
}

function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)]
}
