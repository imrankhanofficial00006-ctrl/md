// cr: Abdul MD
const META_AI = '867051314767696@bot'

let handler = async (m, { sock, jid, command, isBotAdmin }) => {
    const add = command === 'addai'

    if (!add && !isBotAdmin) return m.reply(global.mess.botAdmin)

    try {
        await sock.groupParticipantsUpdate(jid, [META_AI], add ? 'add' : 'remove')
        await m.reply(add ? 'Success add Meta AI Group mein.' : 'Success removing Meta AI se Group.')
    } catch (e) {
        console.error(e)
        const msg = String(e?.message || e)
        if (/not-authorized|forbidden|403/i.test(msg)) {
            return m.reply(add
                ? 'Failed: bot ke paas nahi hai Permission add kar raha hai Member. Jadikan bot admin pehle, ya enable karein Permission "tamam Member ijazat add karein Member" mein Group Settings.'
                : global.mess.botAdmin)
        }
        await m.reply(`Nakaam ${add ? 'add' : 'removing'} Meta AI: ${msg}`)
    }
}

handler.command = ['addai', 'delai']
handler.tags = ['ai']
handler.group = true
handler.admin = true


module.exports = require('../../lib/hitoshi-compat.cjs').adapt(handler)