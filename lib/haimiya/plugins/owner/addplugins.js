// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const fs = require("fs")

let handler = async (m, { KUREZA, isCreator, text, Reply, example }) => {
if (!isCreator) return Reply(global.mess.owner)
if (!text) return m.reply(example("namafile & reply code"))
if (!m.quoted || !m.quoted.text) return m.reply(example("namafile & reply code"))
if (!text.endsWith(".js")) return m.reply("Naam file zaroori hai berformat .js")
let kondisi = "add kar raha hai"
if (fs.existsSync("./plugins/" + text)) return m.reply("Naam file plugins ho chuka Registered mein mein folder plugins!")
let teks = m.quoted.text
await fs.writeFileSync("./plugins/" + text, teks)
return m.reply(`Kamyab ${kondisi} file plugins *${text}*`)
}

handler.command = ["addplugins", "addplugin", "addp", "addplug"]

module.exports = handler