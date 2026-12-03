// cr: Abdul MD
import { rpgPlugin } from '../../lib/rpg/bridge.js'
import { getDatabase } from '../../lib/rpg/bridge.js';
const pluginConfig = {
    name: 'clanpromote',
    alias: [],
    category: 'clan',
    description: 'Raise karein jabatan member (Co-Leader/Elder)',
    usage: '.clanpromote @user <coleader|elder>',
    example: '.clanpromote @user coleader',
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
    let role = args?.find(a => ['coleader', 'elder'].includes(a.toLowerCase()))

    if (!target || !role) {
        return m.reply(`⭐ *ᴄʟᴀɴ ᴘʀᴏᴍᴏᴛᴇ*\n\n> Promote member ke Co-Leader ya Elder\n\n> Misaal:\n> .clanpromote @user coleader\n> .clanpromote @user elder`)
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
        return m.reply(`❌ Sirf *leader* clan jo sakta hai promote member!`)
    }

    if (!clan.members.includes(target)) {
        return m.reply(`❌ Target nahi hai member clan aap!`)
    }

    if (target === m.sender) {
        return m.reply(`❌ Nahi sakta hai promote diri khud!`)
    }

    if (!clan.roles) clan.roles = {}

    clan.roles[target] = role
    await db.save()

    let txt = `⭐ *ᴄʟᴀɴ ᴘʀᴏᴍᴏᴛᴇ!*\n\n`
    txt += `╭┈┈⬡「 📋 *ʜᴀꜱɪʟ* 」\n`
    txt += `┃ 📛 Clan: *${clan.name}*\n`
    txt += `┃ 👤 Member: @${target.split('@')[0]}\n`
    txt += `┃ 🆙 Jabatan naya: *${role === 'coleader' ? 'Co-Leader' : 'Elder'}*\n`
    txt += `┃ 👑 Dipromote ki taraf se: @${m.sender.split('@')[0]}\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡`

    await m.reply(txt, { mentions: [target, m.sender] })
}

export default rpgPlugin(pluginConfig, handler, { tag: 'clan' });
