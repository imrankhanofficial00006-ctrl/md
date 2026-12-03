// cr: Abdul MD
import { storeReply, quick, sendBtn, storeDB } from '../../lib/store/merchant.js'
import { seedProducts, autoSeed } from '../../lib/store/catalog.js'
import { homeBtn } from '../../lib/store/toko.js'

// ===== .isitoko (owner) — add karein Product example =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const d = storeDB()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    autoSeed()
    const n = seedProducts()
    return send({
        text: n ? `✅ ${n} Product example shamil kiya gaya.\n\nPrice aur tafseel sakta hai tabdeel kiya gaya ke sath ${p}editproduk. Set karein pengiriman automatic ke sath ${p}setkirim.` : (global.storeProducts && Object.keys(global.storeProducts).length ? 'Katalog ho chuka configured ke zariye config.js (global.storeProducts), toh Product example nahi added. Change karein Product mein config.js.' : 'Tamam Product example pehle se maujood hai mein katalog.'),
        buttons: [quick('📖 Guide Owner', `${p}tokopanduan`), homeBtn(p)]
    })
}

handler.command = ['isitoko']
handler.tags = ['store']
handler.help = ['isitoko']
handler.owner = true

export default handler
