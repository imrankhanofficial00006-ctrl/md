// cr: Abdul MD
import { updateConfigBlock } from '../../lib/core/file.js'
import { describePrefix, getPrefixes, normalizePrefixToken } from '../../lib/engine/plugins.js'

const formatList = (list) => list.map(p => `*${describePrefix(p)}*`).join('  ')

function usage(prefix, command, current) {
    return (
        `Format: *${prefix}${command} <prefix>*\n\n` +
        `Sakta hai zyada se ek sekaligus dipisah spasi, Max 5 Character per prefix.\n` +
        `Ke liye prefix khali (bot sakta hai dipanggil baghair prefix) type karein *""* ya *khali*.\n\n` +
        `Misaal:\n${prefix}${command} #\n${prefix}${command} ""\n${prefix}${command} ! $ /\n\n` +
        `Prefix waqt ye: ${formatList(current)}`
    )
}

function persist(next, previous) {
    global.prefix = next
    if (updateConfigBlock('prefix', next)) return true
    global.prefix = previous
    return false
}

let handler = async (m, { command, text, reply, prefix }) => {
    const current = getPrefixes()
    const tokens = (text || '').trim().split(/\s+/).filter(Boolean)

    if (!tokens.length) return reply(usage(prefix, command, current))

    const parsed = tokens.map(token => ({ token, value: normalizePrefixToken(token) }))
    const invalid = parsed.filter(p => p.value === null).map(p => p.token)

    if (invalid.length) {
        return reply(`[ ! ] Prefix nahi valid: ${invalid.map(t => `*${t}*`).join(', ')}\n\nPrefix Max 5 Character aur baghair spasi.`)
    }

    const requested = [...new Set(parsed.map(p => p.value))]

    if (command === 'addprefix') {
        const added = requested.filter(p => !current.includes(p))
        const existing = requested.filter(p => current.includes(p))

        if (!added.length) return reply(`[ ! ] Prefix ${formatList(existing)} ho chuka maujood hai.\n\nPrefix waqt ye: ${formatList(current)}`)

        const next = [...current, ...added]
        if (!persist(next, current)) return reply('[ ! ] Blok global.prefix nahi mila mein config.js, toh Change cancelled.')

        return reply(
            `Prefix ${formatList(added)} kamyab shamil kiya gaya.` +
            (existing.length ? `\nHo chuka maujood hai pehle wala: ${formatList(existing)}` : '') +
            `\n\nPrefix waqt ye: ${formatList(next)}`
        )
    }

    const removed = requested.filter(p => current.includes(p))
    const missing = requested.filter(p => !current.includes(p))

    if (!removed.length) return reply(`[ ! ] Prefix ${formatList(missing)} nahi maujood hai mein list.\n\nPrefix waqt ye: ${formatList(current)}`)

    const next = current.filter(p => !removed.includes(p))
    if (!next.length) return reply('[ ! ] Nahi sakta hai delete karein sab prefix, Min zaroori hai maujood hai ek.')

    if (!persist(next, current)) return reply('[ ! ] Blok global.prefix nahi mila mein config.js, toh Change cancelled.')

    return reply(
        `Prefix ${formatList(removed)} kamyab delete kiya gaya.` +
        (missing.length ? `\nNahi maujood hai mein list: ${formatList(missing)}` : '') +
        `\n\nPrefix waqt ye: ${formatList(next)}`
    )
}

handler.command = ['prefix', 'addprefix', 'delprefix']
handler.as = 'addprefix'
handler.tags = ['owner']
handler.owner = true

export default handler
