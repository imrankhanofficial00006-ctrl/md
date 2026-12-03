// cr: Abdul MD
// .ocr -> tabdeel karein text mein mein tasveer ban gaya text (bhejein / reply Photo)
import { handleApiTool } from '../../lib/services/scraper.js'

// definisi feature API (pehle wala mein lib/services/scraper.js)
const spec = {
    name: 'ocr', title: 'OCR (Tasveer ke Text)', path: 'tools/ocr', kind: 'text', image: ['url'], fields: [] }

let handler = (m, ctx) => handleApiTool(spec, m, ctx)

handler.command = ['ocr']
handler.help = ['ocr']
handler.tags = ['convert']

handler.limit = true

export default handler
