// cr: Abdul MD
import { storeReply, channelJid, notifyChannel, channelReason, makeReceipt, rp, wib } from '../../lib/store/merchant.js'

let handler = async (m, { sock, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    if (!isOwner) return reply(global.mess?.owner || 'Sirf owner.')
    const jid = channelJid()
    if (!jid) return reply('donateChannel mein global.merchantGw (config.js) empty ya formatnya galat.\nFill karein ke sath ID Channel, example: 120363xxxxxxxxxxxx@newsletter')

    const now = Date.now()
    const don = { id: 'DON-TEST', price: 1000, unique: 0, total: 1000, buyer: m.sender, name: m.pushName || 'Tes', note: 'tes notif Channel', paidAt: now }
    const image = await makeReceipt('donate', don, { via: 'gopay-auto', forChannel: true })
    const ok = await notifyChannel(
        `💝 *DONATE Dakhil hon (TES)*\n\n💳 ${rp(don.total)}\n👤 ${don.name}\n🧾 ${don.id}\n🕐 ${wib(now)} WIB\n💬 ${don.note}\n\nYe sirf example notif.`,
        image
    )
    if (ok) return reply(`✅ Sent ke Channel ${jid}${image ? ' (ke sath Receipt)' : ' (Receipt Failed created, Text sirf)'}.\nAgar nahi appeared mein Channel, check karein dobara ID Channel mein config.js.`)
    return reply(`❌ Nahi Sent ke ${jid}.\nAlasan: ${channelReason() || 'nahi known (dekhein log bot, search karein [donate])'}\n\nMake sure karein number bot (${global.nomorbot || '-'}) hai admin/owner Channel wo.`)
}

handler.command = ['tesaluran']
handler.tags = ['store']
handler.help = ['tesaluran']
handler.owner = true

export default handler
