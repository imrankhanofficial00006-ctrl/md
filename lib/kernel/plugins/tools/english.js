// cr: Abdul MD
// Tarjuma karein text language mein English.
// Sakta hai bhi reply paigham phir type karein .english baghair text. Language asal dideteksi automatic.
import axios from 'axios'

const MAX_CHARS = 3000
const NAMA = {
    id: 'Indonesia', en: 'English', ja: 'Japan', ko: 'Korea', zh: 'Mandarin', 'zh-cn': 'Mandarin', ar: 'Arab',
    ms: 'Melayu', jw: 'Jawa', su: 'Sunda', es: 'Spain', fr: 'Prancis', de: 'Germany', pt: 'Portugis',
    ru: 'Russia', hi: 'Hindi', th: 'Thailand', vi: 'Vietnam', tr: 'Turkey', it: 'Italy', nl: 'Netherlands'
}
const nama = (code) => NAMA[String(code).toLowerCase()] || String(code).toUpperCase()

async function translate(text, to, from = 'auto') {
    const { data } = await axios.get('https://translate.googleapis.com/translate_a/single', {
        params: { client: 'gtx', sl: from, tl: to, dt: 't', q: text },
        headers: { 'user-agent': 'Mozilla/5.0' },
        timeout: 15000
    })
    const out = (data?.[0] || []).map(part => part?.[0] || '').join('').trim()
    if (!out) throw new Error('Nateeja Translation khali')
    return { text: out, from: data?.[2] || from, to }
}

let handler = async (m, { text, command, prefix, reply }) => {
    let input = String(text || '').trim()
    if (!input && m.quoted) input = String(m.quoted.text || '').trim()

    if (!input) {
        return reply(`*▢ TRANSLATE*\n\n${prefix}english <text> → ke English\n\nSakta bhi reply paigham phir type karein ${prefix}${command}`)
    }
    if (input.length > MAX_CHARS) return reply(`Text bohot lamba hai (${input.length} Character, Max ${MAX_CHARS}).`)

    try {
        const result = await translate(input, 'en')
        return reply(`🌐 *Translation* (${nama(result.from)} → ${nama(result.to)})\n\n${result.text}`)
    } catch (e) {
        console.error('[TRANSLATE]', e?.message || e)
        return reply(`Nakaam menerjemahkan: ${e?.response?.status ? `server rejected (HTTP ${e.response.status})` : e?.paigham || 'error'}.\nTry karein dobara thora.`)
    }
}

handler.command = ['english']
handler.help = ['english <teks>']
handler.tags = ['tools']

export default handler
