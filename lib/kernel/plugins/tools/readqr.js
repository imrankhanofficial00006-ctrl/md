// cr: Abdul MD
import { handleApiTool } from '../../lib/services/scraper.js'

// definisi feature API (pehle wala mein lib/services/scraper.js)
const spec = {
    name: 'readqr', title: 'Read karein QR Code', path: 'tools/readqr', kind: 'text', image: ['url'], fields: [] }

// Argumen kam / Photo abhi nahi bheja gaya -> Reply "Command ghalat" contains format & example.
let handler = (m, ctx) => handleApiTool(spec, m, ctx)

handler.command = ['readqr']
handler.help = ['readqr']
handler.tags = ['tools']

export default handler
