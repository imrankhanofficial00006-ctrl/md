// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
const pluginConfig = {
    name: 'clandemote',
    alias: [],
    category: 'clan',
    description: 'Lower karein jabatan member',
    usage: '.clandemote @user',
    example: '.clandemote @user',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true
}

async function handler(m, { mention }) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    const args = m.text?.trim().split(/\s+/)

    let target = mention?.[0] || (args[0] ? (args[0].includes('@') ? args[0] : null) : null)

    if (!target) {
        return m.reply(`📉 *ᴄʟᴀɴ ᴅᴇᴍᴏᴛᴇ*\n\n> Lower karein jabatan member ke member normal\n\n> Misaal: .clandemote @user`)
    }

    target = target.replace('@', '').replace(/[^0-9]/g, '') + '@s.whatsapp.net'

    if (!user.clanId) {
        return m.reply(`❌ Aap abhi nahi ke paas hai clan!`)
    }

    const clan = db.db.data.clans[user.clanId]
    if (!clan) {
        return m.reply(`❌ Clan nahi mila!`)
    }

    if (clan.leader !== m.sender) {
        return m.reply(`❌ Sirf *leader* clan jo sakta hai demote member!`)
    }

    if (!clan.members.includes(target)) {
        return m.reply(`❌ Target nahi hai member clan aap!`)
    }

    if (target === m.sender) {
        return m.reply(`❌ Nahi sakta hai demote diri khud!`)
    }

    if (!clan.roles?.[target]) {
        return m.reply(`❌ Target nahi rakhta hai jabatan sirf!`)
    }

    const oldRole = clan.roles[target]
    delete clan.roles[target]
    await db.save()

    let txt = `📉 *ᴄʟᴀɴ ᴅᴇᴍᴏᴛᴇ!*\n\n`
    txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
    txt += `┃ 📛 Clan: *${clan.name}*\n`
    txt += `┃ 👤 Member: @${target.split('@')[0]}\n`
    txt += `┃ 🔻 Jabatan purana: *${oldRole === 'coleader' ? 'Co-Leader' : 'Elder'}*\n`
    txt += `┃ 📌 Jabatan naya: *Member*\n`
    txt += `┃ 👑 Didemote ki taraf se: @${m.sender.split('@')[0]}\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡`

    await m.reply(txt, { mentions: [target, m.sender] })
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
