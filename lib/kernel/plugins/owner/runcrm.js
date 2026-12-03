// cr: Abdul MD
import vm from 'vm'
import { generateWAMessageFromContent, jidNormalizedUser, downloadMediaMessage } from '@whiskeysockets/baileys'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const MAX_CODE = 2 * 1024 * 1024 // 2 MB

// ───────── lein text code se paigham jo mein-reply ─────────

function unwrap(content) {
    if (!content || typeof content !== 'object') return content
    if (content.ephemeralMessage?.message) return unwrap(content.ephemeralMessage.message)
    if (content.viewOnceMessage?.message) return unwrap(content.viewOnceMessage.message)
    if (content.viewOnceMessageV2?.message) return unwrap(content.viewOnceMessageV2.message)
    if (content.viewOnceMessageV2Extension?.message) return unwrap(content.viewOnceMessageV2Extension.message)
    if (content.documentWithCaptionMessage?.message) return unwrap(content.documentWithCaptionMessage.message)
    return content
}

function quotedContent(m) {
    return unwrap(
        m.quoted?.message ||
        m.msg?.contextInfo?.quotedMessage ||
        m.message?.extendedTextMessage?.contextInfo?.quotedMessage ||
        null
    )
}

// code se blok snippet (rich response) nateeja .crm-snipp
function codeFromSnippet(content) {
    const rich =
        content?.botForwardedMessage?.message?.richResponseMessage ||
        content?.richResponseMessage ||
        null
    const sub = rich?.submessages?.find(s => s?.codeMetadata?.codeBlocks?.length)
    if (!sub) return null
    return sub.codeMetadata.codeBlocks.map(b => b?.codeContent ?? '').join('')
}

async function codeFromDocument(m, content) {
    const doc = content?.documentMessage
    if (!doc) return null
    if (Number(doc.fileLength || 0) > MAX_CODE) throw new Error('File code bohot bada hai')

    let buf
    if (typeof m.quoted?.download === 'function') {
        buf = await m.quoted.download()
    } else {
        const key = {
            remoteJid: m.chat,
            id: m.msg?.contextInfo?.stanzaId,
            participant: m.msg?.contextInfo?.participant
        }
        buf = await downloadMediaMessage({ key, message: content }, 'buffer', {})
    }
    if (!buf?.length) throw new Error('Download karne mein nakami hui file')
    if (buf.length > MAX_CODE) throw new Error('File code bohot bada hai')
    return Buffer.from(buf).toString('utf-8')
}

function codeFromText(content) {
    return content?.conversation || content?.extendedTextMessage?.text || null
}

// ───────── parser Safe: sirf object literal ─────────

function parseRelayCode(raw) {
    const code = String(raw || '').trim()

    const mt = code.match(
        /^(?:=>\s*)?(?:sock|conn)\.relayMessage\(\s*(?:jid|m\.chat)\s*,\s*([\s\S]*?)\s*,\s*\{\s*\}\s*\)\s*;?$/
    )
    if (!mt) throw new Error('Format code nahi recognized. Zaroori hai shaped: sock.relayMessage(jid, { ... }, {})')

    const literal = mt[1].trim()
    if (!literal.startsWith('{') && !literal.startsWith('[')) throw new Error('Fill karein relay nahi hai object')

    // buang string, key baghair kutip, aur konstanta; sisanya sirf ijazat Sign read karein/number
    const stripped = literal
        .replace(/"(?:\\.|[^"\\\n])*"/g, '0')
        .replace(/[A-Za-z_$][A-Za-z0-9_$]*(?=\s*:)/g, '0')
        .replace(/\b(?:true|false|null|undefined)\b/g, '0')

    if (!/^[\s{}\[\],:\-+.\d]*$/.test(stripped)) {
        throw new Error('Code rejected: contains ekspresi is ke ilawa object literal')
    }

    const value = vm.runInNewContext(`(${literal})`, Object.create(null), { timeout: 2000 })
    if (!value || typeof value !== 'object' || Array.isArray(value) || !Object.keys(value).length) {
        throw new Error('Fill karein relay khali ya ghalat hai')
    }
    return value
}

// ───────── handler ─────────

let handler = async (m, { conn, isOwner, usedPrefix, command, sender }) => {
    const p = usedPrefix || '.'
    const cmd = String(command || '').toLowerCase()
    const isSnippet = cmd.includes('snipp')
    const reply = text => conn.sendMessage(m.chat, { text: String(text) }, { quoted: m })

    if (!isOwner) return reply('Feature ye sirf sakta hai istemal hota hai ki taraf se owner.')

    const content = quotedContent(m)
    if (!content) {
        return reply(
            isSnippet
                ? `❌ Reply snippet nateeja *${p}crm-snipp* pehle, phir type karein *${p}${cmd}*`
                : `❌ Reply file .js nateeja *${p}crm2* pehle, phir type karein *${p}${cmd}*`
        )
    }

    try {
        // runcrm2 → file .js (ya text code); runcrm2-snipp → snippet (ya text code)
        let code = isSnippet
            ? codeFromSnippet(content) || codeFromText(content)
            : (await codeFromDocument(m, content)) || codeFromText(content)

        if (!code) {
            return reply(
                isSnippet
                    ? '❌ Message jo mein-reply nahi snippet code. Agar jo Aapke paas hai file .js, use karein *' + p + 'runcrm2*.'
                    : '❌ Message jo mein-reply nahi file .js / Text code. Agar jo Aapke paas hai snippet, use karein *' + p + 'runcrm2-snipp*.'
            )
        }

        const relayContent = parseRelayCode(code)

        const botJid = conn.user?.id ? jidNormalizedUser(conn.user.id) : sender
        const relayMsg = generateWAMessageFromContent(m.chat, relayContent, { userJid: botJid, quoted: m })

        await conn.relayMessage(relayMsg.key.remoteJid, relayMsg.message, { messageId: relayMsg.key.id })

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
    } catch (error) {
        console.error('RUNCRM ERROR:', error)
        return reply('❌ Failed running CRM.\n\n' + (error?.message || error))
    }
}

handler.help = ['runcrm']
handler.tags = ['owner']
handler.command = ['runcrm']
handler.owner = true

const __plugin = wrapClassic(handler)
__plugin.tags = ['owner']

// ek command = naam file; runcrm2-snipp toh sub-command (Fixed sakta hai dipanggil seedha)
export default oneCommand(__plugin, 'runcrm')
