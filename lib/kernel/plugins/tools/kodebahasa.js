// cr: Abdul MD
import { KODE_BAHASA } from '../../lib/core/file.js'
import { sleep } from '../../lib/core/system.js'

let handler = async (m, { reply }) => {
    await reply(KODE_BAHASA)
    await sleep(2500) // pause agar paigham nazar aa raha hai berurutan
    await reply('Code Language ye istemal hota hai ke liye menentukan Translation se Language kya language mein kya. Misaal: id|en berarti se Indonesia ke English.')
}

handler.command = ['kodebahasa']
handler.help = ['kodebahasa']
handler.tags = ['tools']

export default handler
