// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

let handler = async function (m, { command, isCreator, example, text, Reply, capital }) {
if (!isCreator) return Reply(mess.owner)
if (!text) return m.reply(example("on/off"))
if (!/on|off/.test(text)) return m.reply(example("on/off"))
let event
let name
let actions
if (command == "autoread") {
event = global.db.settings.autoread
name = "Autoread"
actions = async (kondisi) => {
global.db.settings.autoread = kondisi
}
}
if (command == "autotyping") {
name = "Autotyping"
event = global.db.settings.autotyping
actions = async (kondisi) => {
global.db.settings.autotyping = kondisi
}
}
if (text == "on") {
if (event == true) return m.reply(`*${name} ho chuka on!*`)
actions(true)
m.reply(`*${name} kamyab di on karein ✅*`)
}
if (text == "off") {
if (event == false) return m.reply(`*${name} ho chuka nahi on!*`)
actions(false)
m.reply(`*${name} kamyab di band karein ✅*`)
}
}

handler.command = ["autoread", "autotyping"]

module.exports = handler