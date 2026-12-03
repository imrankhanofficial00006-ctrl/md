// cr: Abdul MD
// Translation tez Indonesia <-> English (bhi Language doosra ke zariye code Language).
//   .translate <text> automatic: text Indonesia -> English, is ke ilawa wo -> Indonesia
//   .translate id|en <text> chunein khud direction Translation (list code: .kodebahasa)
// Ke English sirf: .english Ke Indonesia sirf: .indo
// Sakta hai bhi reply paigham phir type karein .translate baghair text.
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

    let to = null
    let from = 'auto'
    // .translate id|en text (code Language se .kodebahasa)
    const mm = input.match(/^([a-z]{2,3}(?:-[a-z]{2,4})?|auto)\s*[|>]\s*([a-z]{2,3}(?:-[a-z]{2,4})?)\s+([\s\S]+)$/i)
    if (mm) {
        from = mm[1].toLowerCase()
        to = mm[2].toLowerCase()
        input = mm[3].trim()
    }

    if (!input) {
        return reply(
            `*▢ TRANSLATE*\n\n` +
            `${prefix}translate <text> → automatic (Indonesia ⇄ English)\n` +
            `${prefix}translate id|ja <text> → chunein Language khud\n` +
            `${prefix}english <text> → ke English\n` +
            `${prefix}indo <text>  → ke Indonesia\n\n` +
            `Sakta hai bhi reply paigham phir type karein ${prefix}${command}`
        )
    }
    if (input.length > MAX_CHARS) return reply(`Text bohot lamba hai (${input.length} Character, Max ${MAX_CHARS}).`)

    try {
        let result
        if (to) {
            result = await translate(input, to, from)
        } else {
            // automatic: text Indonesia -> English, Language doosra -> Indonesia
            result = await translate(input, 'id')
            if (result.from === 'id') result = await translate(input, 'en', 'id')
        }

        return reply(`🌐 *Translation* (${nama(result.from)} → ${nama(result.to)})\n\n${result.text}`)
    } catch (e) {
        console.error('[TRANSLATE]', e?.message || e)
        return reply(`Nakaam menerjemahkan: ${e?.response?.status ? `server rejected (HTTP ${e.response.status})` : e?.paigham || 'error'}.\nTry karein dobara thora.`)
    }
}

handler.command = ['translate']
handler.help = ['translate <teks>', 'translate id|en <teks>']
handler.tags = ['tools']

export default handler
