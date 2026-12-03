// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const axios = (__m => __m.default ?? __m)((await import('axios')))

  const handler = async (m, { text }) => {
    if (!text || !text.includes('|')) {
      return m.reply(
        `📍 *ESTIMASI DISTANCE CITY*\n\n` +
        `Format Usage:\n` +
        `• *.jarak asal | Destination*\n\n` +
        `Contoh:\n` +
        `• *.jarak Jakarta | Bandung*\n` +
        `• *.jarak Surabaya | Yogyakarta*`
      )
    }

    const [from, to] = text.split('|').map(s => s.trim())
    if (!from || !to) return m.reply('❌ Naam likhein City asal aur City Destination ke sath sahi!')

    await m.reply(`⏳ Calculating estimasi route se *${from}* ke *${to}*...`)

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(from)}`
      const urlTo = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(to)}`

      const [res1, res2] = await Promise.all([
        axios.get(url, { headers: { 'User-Agent': `${global.namebot}Bot/1.0` }, timeout: 10000 }),
        axios.get(urlTo, { headers: { 'User-Agent': `${global.namebot}Bot/1.0` }, timeout: 10000 })
      ])

      if (!res1.data?.[0] || !res2.data?.[0]) {
        return m.reply('❌ Ghalat ek ya doosra City nahi mila mein Map!')
      }

      const lat1 = parseFloat(res1.data[0].lat)
      const lon1 = parseFloat(res1.data[0].lon)
      const lat2 = parseFloat(res2.data[0].lat)
      const lon2 = parseFloat(res2.data[0].lon)

      // Haversine formula
      const R = 6371 // radius Earth mein km
      const dLat = ((lat2 - lat1) * Math.PI) / 180
      const dLon = ((lon2 - lon1) * Math.PI) / 180
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      const d = Math.round(R * c)
      const estHours = (d / 60).toFixed(1)

      await m.reply(
        `╭─── ୨୧ ESTIMASI DISTANCE ୨୧ ───╮\n` +
        `│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა route Journey!\n` +
        `╰────────────────────────────╯\n\n` +
        `🚩 Asal     : *${res1.data[0].display_name.split(',')[0]}*\n` +
        `🏁 Destination : *${res2.data[0].display_name.split(',')[0]}*\n` +
        `📏 Distance : *± ${d.toLocaleString('id-ID')} km* (Line straight)\n` +
        `🚗 Estimasi : *± ${estHours} ghanta Journey darat*\n\n` +
        `꒰ა ♡ ໒꒱ Mubarak bepergian ke sath Safe!`
      )
    } catch (e) {
      await m.reply(`❌ Occurred kendala waqt fetch kar raha hai data Distance: ${e.message}`)
    }
  }

  handler.help = ['jarak <asal | tujuan>']
  handler.tags = ['tools']
  handler.command = ['jarak']
  return handler
}

rbRegister("tools/jarak", feature)

let handler = (m, ctx) => rbRun("tools/jarak", m, ctx)

handler.command = ['jarak']
handler.help = ["jarak <asal | tujuan>"]
handler.tags = ['tools']

export default handler
