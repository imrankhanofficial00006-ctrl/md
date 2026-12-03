// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * System Economy — Menu
 * .ekonomi / .eco — list command Economy jo available hai
 */
'use strict'

let handler = async (m, { Reply, prefix }) => {
    const p = prefix || '.'
    const text =
        `\`⌜ 💰 System Economy ⌟\`\n\n` +
        `> ◦ ${p}balance — check karein balance cash & bank\n` +
        `> ◦ ${p}daily — klaim Daily Bonus\n` +
        `> ◦ ${p}weekly — klaim bonus Weekly\n` +
        `> ◦ ${p}monthly — klaim bonus Monthly\n` +
        `> ◦ ${p}Work — Work banayein sakta hai cash\n` +
        `> ◦ ${p}Cylinder <jumlah> — save karein cash Bank mein\n` +
        `> ◦ ${p}withdraw karein <jumlah> — lein balance se bank\n` +
        `> ◦ ${p}transfer <@tag/number> <jumlah> — bhejein cash ke user doosra\n` +
        `> ◦ ${p}Shop — dekhein list Item Shop mein\n` +
        `> ◦ ${p}khareedein <id> [Amount] — khareedein Item\n` +
        `> ◦ ${p}bechein <id> [Amount] — bechein Item (60% qeemat khareedein)\n` +
        `> ◦ ${p}inventory — check karein fill karein Bag/inventory\n` +
        `> ◦ ${p}Rich — leaderboard shakhs terkaya\n` +
        `> ◦ ${p}History — History Transaction 10 aakhri`
    return Reply(text)
}

handler.command = ['ekonomi', 'eco', 'menuekonomi']
handler.help = ['ekonomi']
handler.tags = ['economy']

module.exports = handler
