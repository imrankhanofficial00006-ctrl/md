// cr: Abdul MD
// Delete karein Reminder milikmu. .delingat <number | all>  (number se .listingat)
import { delReminders, listReminders, userOf } from '../../lib/core/data.js'

const mine = (r, sender) => userOf(r.sender) === userOf(sender)

let handler = async (m, { text, sender, reply, example }) => {
    const input = String(text || '').trim()
    const rows = listReminders().filter(r => mine(r, sender)).sort((a, b) => a.due - b.due)
    if (!rows.length) return reply('Aap abhi nahi ke paas hai Reminder on.')
    if (/^(all|semua)$/i.test(input)) {
        const n = delReminders(r => mine(r, sender))
        return reply(`✅ ${n} Reminder delete kiya gaya.`)
    }
    const no = parseInt(input)
    if (!no || no < 1 || no > rows.length) return example('1 (Number se .listingat) ya all')
    delReminders(r => r.id === rows[no - 1].id)
    return reply(`✅ Reminder no. ${no} delete kiya gaya.`)
}

handler.command = ['delingat']
handler.help = ['delingat <no|all>']
handler.tags = ['tools']

export default handler
