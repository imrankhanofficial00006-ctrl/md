// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const fs = require("fs")

let handler = async (m, { KUREZA, isCreator, text, Reply, example }) => {
if (!isCreator) return Reply(global.mess.owner)
if (!text) return m.reply(example("namafile plugins"))
if (!text.endsWith(".js")) return m.reply("Naam file zaroori hai berformat .js")
if (!fs.existsSync("./plugins/" + text.toLowerCase())) return m.reply("File plugins nahi mila!")
await fs.unlinkSync("./plugins/" + text.toLowerCase())
return m.reply(`Kamyab delete kar raha file plugins *${text.toLowerCase()}*`)
}

handler.command = ["delplugins", "delplugin"]

module.exports = handler