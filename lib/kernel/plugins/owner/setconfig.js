// cr: Abdul MD
import { updateConfigValue } from '../../lib/core/file.js'

let handler = async (m, { command, text, reply, example }) => {
    if (!text) return example('Name Naya')

    if (command === 'setnamaowner') {
        global.ownername = text.trim()
        updateConfigValue('ownername', text.trim())
        return reply(`Naam owner kamyab tabdeel kiya gaya toh *${text.trim()}*.`)
    }

    if (command === 'setnamabot') {
        global.namebot = text.trim()
        updateConfigValue('namebot', text.trim())
        return reply(`Naam bot kamyab tabdeel kiya gaya toh *${text.trim()}*.`)
    }
}

handler.command = ['setconfig', 'setnamaowner', 'setnamabot']
handler.as = 'setnamaowner'
handler.tags = ['owner']
handler.owner = true

export default handler
