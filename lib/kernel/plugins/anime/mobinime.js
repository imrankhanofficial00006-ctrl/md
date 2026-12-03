// cr: Abdul MD
import { wrapPlugin } from '../../lib/engine/plugins.js'


import axios from 'axios'

/* =========================
 SCRAPE (NAHI CHANGED LOGIC)
========================= */
class Mobinime {
  constructor() {
    this.inst = axios.create({
      baseURL: 'https://air.vunime.my.id/mobinime',
      headers: {
        'accept-encoding': 'gzip',
        'content-type': 'application/x-www-form-urlencoded; charset=utf-8',
        host: 'air.vunime.my.id',
        'user-agent': 'Dart/3.3 (dart:io)',
        'x-api-key': 'ThWmZq4t7w!z%C*F-JaNdRgUkXn2r5u8'
      }
    })
  }

  homepage = async () => {
    const { data } = await this.inst.get('/pages/homepage')
    return data
  }

  animeList = async (type, { page = '0', count = '15', genre = '' } = {}) => {
    const types = {
      series: '1',
      movie: '3',
      ova: '2',
      'live-action': '4'
    }

    if (!types[type]) throw 'Type anime valid nahi hai'

    const genres = await this.genreList()
    const gnr = genres.find(
      g => g.title.toLowerCase().replace(/\s+/g, '-') === genre.toLowerCase()
    )?.id

    if (!gnr) throw 'Genre nahi mila'

    const { data } = await this.inst.post('/anime/list', {
      perpage: count,
      startpage: page,
      userid: '',
      sort: '',
      genre: gnr,
      jenisanime: types[type]
    })

    return data
  }

  genreList = async () => {
    const { data } = await this.inst.get('/anime/genre')
    return data
  }

  search = async (query, { page = '0', count = '25' } = {}) => {
    if (!query) throw 'Query empty'

    const { data } = await this.inst.post('/anime/search', {
      perpage: count,
      startpage: page,
      q: query
    })

    return data
  }

  detail = async (id) => {
    if (isNaN(id)) throw 'ID valid nahi hai'

    const { data } = await this.inst.post('/anime/detail', {
      id: id.toString()
    })

    return data
  }

  stream = async (id, epsid, { quality = 'HD' } = {}) => {
    if (!id || !epsid) throw 'ID anime & episode mandatory'

    const { data: srv } = await this.inst.post('/anime/get-server-list', {
      id: epsid.toString(),
      animeId: id.toString(),
      jenisAnime: '1',
      userId: ''
    })

    const { data } = await this.inst.post('/anime/get-url-video', {
      url: srv.serverurl,
      quality,
      position: '0'
    })

    if (!data?.url) throw 'Link stream nahi mila'
    return data.url
  }
}

/* =========================
   HANDLER
========================= */
const mob = new Mobinime()

const pluginConfig = {
  name: "mobinime",
  alias: [],
  category: "anime",
  usage: "",
  example: "",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

async function run(m, { text, prefix, command }) {
    const usedPrefix = prefix || m.prefix || ".";
  try {
    if (!text)
      return m.reply(
`🎌 *MOBINIME*
Istemal karein:
${usedPrefix + command} talash <unwan>
${usedPrefix + command} detail <id>

Misaal:
${usedPrefix + command} talash naruto`
      )

    const [sub, ...rest] = text.split(' ')
    const q = rest.join(' ')

    // 🔎 Talash
    if (sub === 'search') {
      if (!q) return m.reply('Daalein unwan anime')

      const res = await mob.search(q)
      if (!res?.data?.length) return m.reply('Anime nahi mila')

      let out = `🔎 *Nateeja Talash*\n\n`
      res.data.slice(0, 10).forEach((v, i) => {
        out += `${i + 1}. *${v.title}*\n`
        out += `   ID: ${v.id}\n`
        out += `   Episode: ${v.total_eps}\n\n`
      })

      return m.reply(out.trim())
    }

    // 📄 DETAIL
    if (sub === 'detail') {
      if (!q || isNaN(q)) return m.reply('Daalein ID anime')

      const d = await mob.detail(q)

      let out = `🎬 *${d.title}*\n\n`
      out += `⭐ Rating : ${d.rating}\n`
      out += `📺 Episode : ${d.total_eps}\n`
      out += `📅 Rilis : ${d.release}\n`
      out += `🏷 Genre : ${d.genre?.join(', ') || '-'}\n\n`
      out += `📝 Sinopsis:\n${d.sinopsis || '-'}`

      return m.reply(out)
    }

    m.reply('Sub-command nahi recognized')
  } catch (e) {
    console.error(e)
    m.reply('❌ Occurred error waqt fetch kar raha hai data anime')
  }
}

const handler = wrapPlugin(pluginConfig, (m, ctx) => run(m, { ...ctx, conn: ctx.sock, usedPrefix: ctx.prefix, args: m.args || [] }))

handler.limit = true

export default handler
