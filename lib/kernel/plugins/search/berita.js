// cr: Abdul MD
import { dioRun, dioRegister } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = (module, exports, require) => {
        // .berita [category] — 8 News Latest se RSS Darmiyan News (Free, baghair key).
        // Category: terkini (default), politik, Economy, Law, Sports, teknologi, World, hiburan, lifestyle, otomotif
        const axios = require('axios'), { B } = require('../../lib/style')
        const FEED = { terkini: 'terkini', politik: 'politik', ekonomi: 'Economy', hukum: 'Law', olahraga: 'Sports', teknologi: 'tekno', tekno: 'tekno', dunia: 'World', hiburan: 'hiburan', lifestyle: 'lifestyle', otomotif: 'otomotif', bola: 'Ball' }
        const dec = (s) => String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/<[^>]+>/g, '').trim()
        function parseRss(xml, n = 8) {
          return [...String(xml).matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, n).map(([, it]) => {
            const g = (t) => { const r = it.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); return r ? dec(r[1]) : '' }
            return { title: g('title'), link: g('link'), date: g('pubDate') }
          }).filter(x => x.title && x.link)
        }
        const ago = (d) => { const t = Date.parse(d); if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'naya sirf' : m < 60 ? `${m} minute phir` : m < 1440 ? `${Math.round(m / 60)} ghanta phir` : `${Math.round(m / 1440)} din phir` }
        module.exports = {
          name: 'berita', alias: ['news', 'beritaterkini', 'headline'], category: 'search', cmds: ['berita'], noLimit: false,
          desc: 'News Latest Darmiyan: .berita [politik|Economy|Law|Sports|teknologi|World|hiburan|otomotif]',
          run: async ({ text, prefix, reply }) => {
            const k = String(text || 'terkini').trim().toLowerCase()
            if (!FEED[k]) return reply(`Category nahi known.\nSelect karein: ${Object.keys(FEED).filter(x => x !== 'tekno').join(', ')}\nMisaal: ${prefix}News Economy`)
            try {
              const { data } = await axios.get(`https://www.antaranews.com/rss/${FEED[k]}.xml`, { timeout: 15000, responseType: 'text', headers: { 'User-Agent': 'Mozilla/5.0' } })
              const items = parseRss(data); if (!items.length) return reply('Nahi maujood hai News jo terbaca waqt ye.')
              return reply(`${B('NEWS ' + k.toUpperCase())}\n━━━━━━━━━━━━━━━━━━━━\n` + items.map((x, i) => `${i + 1}. *${x.title}*\n   ${ago(x.date)}\n   ${x.link}`).join('\n\n') + '\n\n_Sumber: Darmiyan News_')
            } catch (e) { console.log('[berita]', e.message); return reply('Nakaam fetch kar raha hai News: ' + e.message) }
          },
        }
        module.exports._t = { parseRss }
    }

const libs = {
    style: (module) => {
        const B = (t) => String(t ?? '').replace(/[A-Za-z0-9]/g, (c) => {
            const k = c.charCodeAt(0)
            return String.fromCodePoint(k >= 97 ? 0x1D41A + k - 97 : k >= 65 ? 0x1D400 + k - 65 : 0x1D7CE + k - 48)
        })
        const plain = (t) => String(t ?? '').normalize('NFKC').replace(/[\u{13000}-\u{1342F}]/gu, '').replace(/\s+/g, ' ').trim()
        const cut = (t, n) => { const a = Array.from(String(t ?? '')); return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join('') }
        module.exports = { B, plain, cut, fx: (t) => t, ancientize: (t) => t, content: (c) => c, on: () => false }
    },
}

dioRegister("world/berita", feature, libs)

let handler = (m, ctx) => dioRun("world/berita", m, ctx)

handler.command = ['berita', 'beritaterkini', 'headline', 'news']
handler.hide = ["news", "beritaterkini", "headline"]
handler.help = ["berita"]
handler.tags = ['search']

const __plugin = handler

// ek command = naam file; command purana dibuang (alias)
export default oneCommand(__plugin, 'News', { subs: false })
