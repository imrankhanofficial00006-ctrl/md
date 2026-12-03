// cr: Abdul MD
// Deteksi website AI slop (sniffslop.com) — scraper asli: dekhein kanal https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
import axios from 'axios'
import { reactTo } from '../../lib/core/file.js'

async function scanWebsite(url) {
    const { data } = await axios.post('https://www.sniffslop.com/api/scan', { url }, {
        headers: {
            accept: '*/*',
            'content-type': 'application/json',
            origin: 'https://www.sniffslop.com',
            referer: 'https://www.sniffslop.com/',
            'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36'
        },
        timeout: 120000
    })
    return data
}

// Shape Response nahi dijamin, toh diratakan toh Row "key: score" (Max 2 level)
function flatten(value, label = '', depth = 0, out = []) {
    if (value === null || value === undefined || value === '') return out
    if (Array.isArray(value)) {
        if (!value.length) return out
        if (value.every(v => typeof v !== 'object')) out.push(`${label}: ${value.join(', ')}`)
        else value.slice(0, 8).forEach((v, i) => flatten(v, `${label} ${i + 1}`.trim(), depth + 1, out))
    } else if (typeof value === 'object') {
        if (depth >= 3) return out
        for (const [k, v] of Object.entries(value)) flatten(v, label ? `${label} › ${k}` : k, depth + 1, out)
    } else {
        out.push(`${label}: ${String(value)}`)
    }
    return out
}

let handler = async (m, { sock, text, prefix, command, reply }) => {
    let url = String(text || m.quoted?.text || '').trim().split(/\s+/)[0]
    if (!url) return reply(`Link daalein website.\n\nMisaal:\n${prefix}${command} https://contoh.com`)
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`
    try {
        new URL(url)
    } catch {
        return reply('❌ Link ghalat hai.')
    }

    try {
        await reactTo(sock, m, '⏳')
        const data = await scanWebsite(url)
        const lines = flatten(data)
        if (!lines.length) throw new Error('Nateeja scan khali.')
        await reply(`*🕵️ SNIFFSLOP SCAN*\n${url}\n\n${lines.join('\n').slice(0, 3500)}`)
        await reactTo(sock, m, '✅')
    } catch (e) {
        await reactTo(sock, m, '❌')
        const d = e.response?.data
        reply(`❌ Nakaam scan website: ${d?.message || (typeof d === 'string' ? d.slice(0, 200) : e.message)}`)
    }
}

handler.command = ['sniffslop']
handler.help = ['sniffslop']
handler.tags = ['tools']

export default handler
