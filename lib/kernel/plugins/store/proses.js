// cr: Abdul MD
const jamNow = () => new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }) + ' WIB'
const hariNow = () => new Date().toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })

// ===== .proses Item | nominal (owner) =====
let handler = async (m, { sock, text, prefix, isOwner, reply: baseReply }) => {
    const p = prefix || '.'
    const body = String(text || '').trim()
    const at = body.indexOf('|')
    const barang = (at < 0 ? body : body.slice(0, at)).trim()
    const nominal = at < 0 ? '' : body.slice(at + 1).trim()

    if (!barang || !nominal) {
        return baseReply(`Format: ${p}Process Item | nominal\nMisaal: ${p}Process Script Abdul MD Premium | Rp 50.000`)
    }

    const teks =
        `🛠️ *TRANSACTION PROCESS*\n\n` +
        `🧾 ${barang}\n` +
        `🛍️ ${nominal}\n` +
        `🕐 ${jamNow()}\n` +
        `📅 ${hariNow()}\n\n` +
        `Awaited ya bhai, Order process ho raha hai 🙏`

    return sock.sendMessage(m.chat, { text: teks }, { quoted: m })
}

handler.command = ['proses']
handler.tags = ['store']
handler.help = ['proses']
handler.owner = true

export default handler
