// cr: Abdul MD
// ───────── dlit ─────────
// Dipecah se plugins/download/instagram.js (pehle digabung ke sath feature doosra mein ek file)

import axios from 'axios'
import * as cheerio from 'cheerio'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const _instatiktok = (() => {
/*
Feature : InstaTiktok download
desk : support fb,ig,tiktok
source : https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
*/

let handler = async (m, { conn, args, usedPrefix, command }) => {
  if (args.length < 2) return m.reply(`Misaal:\n${usedPrefix + command} tiktok https://vt.tiktok.com/ZSBKKk4HS/`)

  const platform = args[0].toLowerCase()
  const inputUrl = args[1]

  if (!['instagram', 'tiktok', 'facebook'].includes(platform))
    return m.reply('Platform ghalat hai! Istemal karein: instagram, tiktok, ya facebook')

  const SITE_URL = 'https://instatiktok.com/'
  const form = new URLSearchParams()
  form.append('url', inputUrl)
  form.append('platform', platform)
  form.append('siteurl', SITE_URL)

  try {
    const res = await axios.post(`${SITE_URL}api`, form.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Origin': SITE_URL,
        'Referer': SITE_URL,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'X-Requested-With': 'XMLHttpRequest'
      }
    })

    const html = res?.data?.html
    if (!html || res?.data?.status !== 'success') throw 'Failed lein data'

    const $ = cheerio.load(html)
    const links = []

    $('a.btn[href^="http"]').each((_, el) => {
      const link = $(el).attr('href')
      if (link && !links.includes(link)) links.push(link)
    })

    if (links.length === 0) throw 'Link download nahi mila'

    let download
    if (platform === 'instagram') {
      download = links
    } else if (platform === 'tiktok') {
      download = links.find(link => /hdplay/.test(link)) || links[0]
    } else if (platform === 'facebook') {
      download = links.at(-1)
    }

    if (Array.isArray(download)) {
      for (let link of download) {
        await conn.sendFile(m.chat, link, 'media.mp4', `✅ Nateeja download se ${platform}`, m)
      }
    } else {
      await conn.sendFile(m.chat, download, 'media.mp4', `✅ Kamyab download se ${platform}`, m)
    }
  } catch (e) {
    m.reply(`❌ Nakaam: ${e.message || e}`)
  }
}

handler.help = ['dlit <platform> <url>']
handler.tags = ['download']
handler.command = ['dlit']
handler.limit = true

const __plugin = wrapClassic(handler)

  return __plugin
})()

_instatiktok.tags = ['download']   // category menu (pehle se mergePlugins)

// ek command = naam file
export default oneCommand(_instatiktok, 'dlit')
