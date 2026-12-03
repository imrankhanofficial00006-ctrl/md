// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const fs = require("fs")

let handler = async (m, { KUREZA, text, example, Reply, qmsg, qlocJpm, mime, isCreator, sleep }) => {
if (!isCreator) return Reply(global.mess.owner)
if (!text) return m.reply(example("Text ke sath send kar raha hai Photo"))
if (!/image/.test(mime)) return m.reply(example("Text ke sath send kar raha hai Photo"))
const allgrup = await KUREZA.groupFetchAllParticipating()
const res = await Object.keys(allgrup)
let count = 0
const teks = text
const jid = m.chat
const rest = await KUREZA.downloadAndSaveMediaMessage(qmsg)
await m.reply(`Processing pengiriman *testimoni* ke mein channel & ${res.length} group chat`)
await KUREZA.sendMessage(global.idSaluran, {image: await fs.readFileSync(rest), caption: teks})
for (let i of res) {
if (global.db.groups[i] && global.db.groups[i].blacklistjpm && global.db.groups[i].blacklistjpm == true) continue
try {
await KUREZA.sendMessage(i, {image: await fs.readFileSync(rest), caption: teks, contextInfo: { isForwarded: true, mentionedJid: [m.sender], businessMessageForwardInfo: { businessOwnerJid: global.owner+"@s.whatsapp.net" }, forwardedNewsletterMessageInfo: { newsletterName: global.namaSaluran, newsletterJid: global.idSaluran }}}, {quoted: qlocJpm})
count += 1
} catch {}
await sleep(global.delayJpm)
}
await fs.unlinkSync(rest)
await KUREZA.sendMessage(jid, {text: `Kamyab bhej raha *testimoni* ke mein channel & ${count} group chat`}, {quoted: m})
}

handler.command = ["sendtesti", "testi"]

module.exports = handler