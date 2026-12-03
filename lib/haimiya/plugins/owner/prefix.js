// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const fs = require('fs')
const path = require('path')

const prefixDBPath = './library/database/prefix.json'

function loadPrefix() {
    try {
        if (!fs.existsSync(prefixDBPath)) {
            fs.writeFileSync(prefixDBPath, JSON.stringify({}))
            return {}
        }
        return JSON.parse(fs.readFileSync(prefixDBPath))
    } catch (e) {
        return {}
    }
}

function savePrefix(data) {
    fs.writeFileSync(prefixDBPath, JSON.stringify(data, null, 2))
}

let handler = async (m, { KUREZA, command, args, isCreator, Reply, text }) => {
    if (!isCreator) return Reply('❌ Ye Feature sirf Owner ke liye hai!')

    let prefixData = loadPrefix()
    let cmd = command.toLowerCase()

    if (cmd === 'addprefix') {
        if (!text) {
            return Reply(`📝 *Add karein PREFIX*\n\nPrefix default: *.* (hamesha on)\n\nUse karein: .addprefix [simbol]\nMisaal: .addprefix #\n\nPrefix sakta hai 1-2 Character.`)
        }

        let newPrefix = text.trim()
        if (newPrefix.length > 2) return Reply('❌ Prefix Max 2 Character!')

        if (!prefixData['custom']) prefixData['custom'] = []

        if (prefixData['custom'].includes(newPrefix)) {
            return Reply(`❌ Prefix *${newPrefix}* ho chuka maujood hai!`)
        }

        if (newPrefix === '.') {
            return Reply(`❌ Prefix *.* ho chuka default aur nahi sakta hai added!`)
        }

        prefixData['custom'].push(newPrefix)
        savePrefix(prefixData)

        let allPrefixes = ['.', ...prefixData['custom']].join(', ')
        return Reply(`✅ Prefix *${newPrefix}* kamyab shamil kiya gaya!\n\nPrefix on: ${allPrefixes}`)
    }

    if (cmd === 'delprefix') {
        if (!text) {
            let customPrefixes = prefixData['custom'] || []
            if (customPrefixes.length === 0) {
                return Reply(`📝 *Delete karein PREFIX*\n\nNahi maujood hai prefix izafi.\nPrefix on: .`)
            }
            return Reply(`📝 *Delete karein PREFIX*\n\nPrefix izafi: ${customPrefixes.join(', ')}\n\nUse karein: .delprefix [simbol]\nMisaal: .delprefix #`)
        }

        let hapusPrefix = text.trim()
        let customPrefixes = prefixData['custom'] || []

        if (hapusPrefix === '.') {
            return Reply(`❌ Prefix *.* hai default aur nahi sakta hai delete kiya gaya!`)
        }

        let index = customPrefixes.indexOf(hapusPrefix)
        if (index === -1) {
            return Reply(`❌ Prefix *${hapusPrefix}* nahi mila!`)
        }

        customPrefixes.splice(index, 1)
        prefixData['custom'] = customPrefixes
        savePrefix(prefixData)

        let allPrefixes = ['.', ...customPrefixes].join(', ')
        return Reply(`✅ Prefix *${hapusPrefix}* kamyab delete kiya gaya.\n\nPrefix on: ${allPrefixes}`)
    }

    if (cmd === 'listprefix') {
        let customPrefixes = prefixData['custom'] || []
        let allPrefixes = ['.', ...customPrefixes].join(', ')

        let teks = `📋 *List PREFIX*\n\n`
        teks += `🔹 Default: *.*\n`
        if (customPrefixes.length > 0) {
            teks += `🔸 Izafi: *${customPrefixes.join(', ')}*\n`
        } else {
            teks += `🔸 Izafi: (nahi maujood hai)\n`
        }
        teks += `\nTotal prefix on: *${customPrefixes.length + 1}*\n`
        teks += `Prefix jo sakta hai istemal hota hai: ${allPrefixes}`

        return Reply(teks)
    }
}

handler.command = ['addprefix', 'delprefix', 'listprefix']
module.exports = handler