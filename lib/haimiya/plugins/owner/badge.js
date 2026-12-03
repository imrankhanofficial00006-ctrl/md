// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

// .badge — badlein Sticker badge (reply Sticker) / .badge on | off | status

const { downloadContentFromMessage } = require('@whiskeysockets/baileys')
const { saveBadge, setAuto, getAuto } = require('../../lib/autobadge.cjs')

let handler = async (m, { KUREZA, text, isCreator, prefix, Reply }) => {
    if (!isCreator) return Reply('*Sirf Owner*')
    const arg = String(text || '').trim().toLowerCase()

    if (/^(on|off|status)$/.test(arg)) {
        if (arg === 'on') setAuto(KUREZA, true)
        else if (arg === 'off') setAuto(KUREZA, false)
        const st = getAuto(KUREZA) ? 'ON' : 'OFF'
        return Reply(arg === 'status' ? `ℹ️ *Auto Badge:* ${st}` : `✅ *Auto Badge ${st}*\nSettings sirf valid hai ke liye bot ye.`)
    }

    const sticker = m.msg?.contextInfo?.quotedMessage?.stickerMessage || m.quoted?.msg?.stickerMessage || (m.quoted?.mtype === 'stickerMessage' ? m.quoted.msg || m.quoted : null)
    if (!sticker) return Reply(`❌ Reply ek Sticker ke liye change kar raha hai badge.\n\nSettings: ${prefix}badge on / off / status`)

    const react = (e) => KUREZA.sendMessage(m.chat, { react: { text: e, key: m.key } }).catch(() => {})
    await react('⏱️')
    try {
        const stream = await downloadContentFromMessage(sticker, 'sticker')
        const chunks = []
        for await (const c of stream) chunks.push(c)
        const buf = Buffer.concat(chunks)
        if (!buf.length) throw new Error('Download karne mein nakami hui file Sticker.')

        const animated = !!sticker.isAnimated
        saveBadge(buf, animated)
        await react('✅')
        return Reply(`✅ *Badge kamyab change kiya ja sakta hai!*\n\n*Type:* ${animated ? 'Animation 🎞️' : 'Statis 🖼️'}\n*Ukuran:* ${(buf.length / 1024).toFixed(1)} KB\n\nSettings Auto Badge: ${prefix}badge on / off / status`)
    } catch (e) {
        console.error('[badge] Error:', e)
        await react('❌')
        return Reply(`❌ Nakaam save kar raha hai badge: ${e.message}`)
    }
}

handler.command = ['badge']
handler.help = ['badge on|off|status']
handler.tags = ['owner']
handler.owner = true

module.exports = handler
