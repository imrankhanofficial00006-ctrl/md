// cr: Abdul MD
// ───────── fakecall ─────────
// Plugin canvas: fakecall (ek command)

import axios from 'axios'
import FormData from 'form-data'
import * as _canvas from '@napi-rs/canvas'
import { te, wrapPlugin, mergePlugins, defaultAvatar } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'
// ── fakecall ──
const _fakecall = (() => {
const pluginConfig = {
    name: 'fakecall',
    alias: [],
    category: 'canvas',
    description: 'Bana raha tasveer fake call WhatsApp (Available Version Android aur iOS)',
    usage: '.fakecall [ios] naam | Duration',
    example: '.fakecall Zann | 19:00',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const iosMatch = /^ios\s+/i.exec(String(m.text || ''))
    const isIos = !!iosMatch
    const text = iosMatch ? String(m.text).slice(iosMatch[0].length) : m.text

    if (!text || !text.includes('|')) {
        let helpText = `Salam! Lagta hai format jo aap daalein kam exact.\n\n`
        helpText += `Feature ye istemal hota hai ke liye bana raha tasveer panggilan Fake (Fake Call) seolah-olah koi shakhs ho raha meneleponmu directly.\n\n`
        helpText += `*Version jo Available:*\n`
        helpText += `- *${m.prefix}fakecall* (Ke liye Display panggilan Android)\n`
        helpText += `- *${m.prefix}fakecall ios* (Ke liye Display panggilan iPhone ya iOS)\n\n`
        helpText += `*Use karne ka tareeqa:*\n`
        helpText += `Type karein command followed ke sath *Naam* aur *Duration* jo dipisahkan ki taraf se Sign pipa (|).\n\n`
        helpText += `*Usage Example:*\n`
        helpText += `- *${m.prefix}fakecall Zann | 03:33:33*\n`
        helpText += `- *${m.prefix}fakecall ios Sayangku | 12:00:00*\n\n`
        helpText += `*Tips Izafi:*\n`
        helpText += `Aap sakta hai me-reply (reply kar raha hai) ek tasveer agar chahte hain use kar raha hai Photo wo ke taur par avatar Profile sang penelepon!`

        return m.reply(helpText)
    }

    const [nama, durasi] = text.split('|').map(s => s.trim())

    if (!nama) {
        return m.reply(`Sorry, naam penelepon nahi ijazat dikosongkan. Meherbani kar ke fill karein namanya pehle!`)
    }

    if (!durasi) {
        return m.reply(`Sorry, Duration panggilan nahi ijazat dikosongkan. Meherbani kar ke fill karein durasinya pehle!`)
    }

    await m.react('🕕')

    try {
        let bufferBase

        if (m.isImage) {
            try {
                bufferBase = await m.download()
            } catch (err) {}
        } else if (m.quoted?.isImage) {
            try {
                bufferBase = await m.quoted.download()
            } catch (err) {}
        }

        if (!bufferBase) {
            try {
                const ppUrl = await sock.profilePictureUrl(m.sender, 'image')
                const res = await axios.get(ppUrl, { responseType: 'arraybuffer' })
                bufferBase = Buffer.from(res.data)
            } catch (err) {
                const res = await axios.get('https://files.catbox.moe/nwvkbt.png', { responseType: 'arraybuffer' })
                bufferBase = Buffer.from(res.data)
            }
        }

        const form = new FormData()
        form.append('avatarUrl', bufferBase, { filename: 'avatar.jpg', contentType: 'image/jpeg' })
        form.append('name', nama)
        form.append('duration', durasi)

        let endpoint = 'fakecall-android'
        if (isIos) {
            endpoint = 'fakecall-ios'
        }

        const apiUrl = `https://my.izuka-api.xyz/api/canvas/${endpoint}`

        const response = await axios.post(apiUrl, form, {
            headers: form.getHeaders(),
            responseType: 'arraybuffer'
        })

        await sock.sendMessage(m.chat, { image: Buffer.from(response.data) }, { quoted: m })

        await m.react('📞')
    } catch (err) {
        await m.react('☢')
        return m.reply(te(m.prefix, m.command, m.pushName))
    }
}

  return wrapPlugin(pluginConfig, handler)
})()

const __plugin = mergePlugins(
    'canvas',
    _fakecall
)

// ek command = naam file; command purana toh sub-command
__plugin.limit = true
export default oneCommand(__plugin, 'fakecall')
