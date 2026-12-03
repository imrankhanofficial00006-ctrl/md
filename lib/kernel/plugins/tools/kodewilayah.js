// cr: Abdul MD
import {
    FriendlyError, guard, titleCase, bestMatches,
    getProvinces, getAllRegencies, getDistricts, getVillages
} from '../../lib/services/scraper.js'

const MAX_LIST = 40

const fmt = (x) => `${x.code}  ${titleCase(x.name)}`

function more(total) {
    return total > MAX_LIST ? `\n...aur ${total - MAX_LIST} baqi` : ''
}

// "City|kecamatan" -> list kelurahan/Village
// "naam" -> talash karein Province + District/City, agar hasilnya ek dikhayein kecamatannya
let handler = guard(async (m, { text, reply, example }) => {
    const input = String(text || '').trim()
    if (!input) return example('bogor (ya: City bogor|bogor West)')

    const parts = input.split('|').map(s => s.trim()).filter(Boolean)
    const regencies = await getAllRegencies()

    // ── City|kecamatan → kelurahan/Village ──
    if (parts.length >= 2) {
        const regs = bestMatches(regencies, parts[0])
        if (!regs.length) return reply(`District/City *${parts[0]}* nahi mila.`)
        if (regs.length > 1) {
            return reply(`Maujood hai kuch District/City named *${parts[0]}*, likhein zyada spesifik:\n\n${regs.slice(0, 10).map(fmt).join('\n')}`)
        }

        const reg = regs[0]
        const districts = await getDistricts(reg.code)
        const dis = bestMatches(districts, parts[1])
        if (!dis.length) return reply(`Kecamatan *${parts[1]}* nahi mila di ${titleCase(reg.name)}.`)

        const dist = dis[0]
        const villages = await getVillages(dist.code)
        if (!villages.length) throw new FriendlyError('Data kelurahan/Village ke liye kecamatan ye abhi available nahi hai.')

        return reply(
            `📍 *KELURAHAN / VILLAGE*\n` +
            `${titleCase(dist.name)}, ${titleCase(reg.name)}\n` +
            `Code kecamatan: ${dist.code}\n\n` +
            villages.slice(0, MAX_LIST).map(fmt).join('\n') + more(villages.length) +
            `\n\n_Sumber: data Region Kemendagri_`
        )
    }

    // ── naam → Province + District/City ──
    const provinces = await getProvinces()
    const provHit = bestMatches(provinces, input).slice(0, 5)
    const regHit = bestMatches(regencies, input)

    if (!provHit.length && !regHit.length) {
        return reply(`Region *${input}* nahi mila.\n\nMisaal: kodewilayah jawa West, kodewilayah City bandung`)
    }

    const out = []
    if (provHit.length) out.push(`*Provinsi*\n${provHit.map(fmt).join('\n')}`)
    if (regHit.length) {
        out.push(`*District / City*\n${regHit.slice(0, MAX_LIST).map(fmt).join('\n')}${more(regHit.length)}`)
    }

    // ek District/City sirf → dikhayein bhi kecamatannya
    if (regHit.length === 1) {
        const districts = await getDistricts(regHit[0].code).catch(() => [])
        if (districts.length) {
            out.push(`*Kecamatan di ${titleCase(regHit[0].name)}*\n${districts.slice(0, MAX_LIST).map(fmt).join('\n')}${more(districts.length)}`)
            out.push(`_Untuk list kelurahan: kodewilayah ${input}|naam kecamatan_`)
        }
    }

    return reply(`📍 *CODE REGION*\n\n${out.join('\n\n')}\n\n_Sumber: data Region Kemendagri_`)
})

handler.command = ['kodewilayah']
handler.help = ['kodewilayah']
handler.tags = ['tools']

export default handler
