// cr: Abdul MD
// =====================================================================
// play2 — pemutar Music RICH (Card HTML) by Abdul MD — Theme INK (Black-White Comic + Ink donghua)
//
//  .play2 <unwan gana | link youtube>
//
// • Gana seedha bunyi mein mein Card (audio DITANAM mein Card, baghair tunnel/server) + seek, ±10 second, repeat, mute
// • Lyrics karaoke SINKRON (LRC se lrclib.net): Row on menyala Black, ketuk Row = loncat ke situ
// • Source audio jo damaged (nahi hai audio) automatic dilewati -> nahi maujood hai dobara "Audio nakaam: EncodingError"
//
// Settings opsional settings.js mein:
//    global.play2 = { clipSec: 30, kbps: 0, maxKB: 48, fallbackAudio: false, textDelay: 1.2 }
// clipSec = second cuplikan mein Card (default 30 -> Card halka & tez Sent; 0 = gana Bhara hua, Card toh BHAARI aur aksar sirf unwan jo appeared)
// maxKB = limit Size audio mein Card, mein KB raw pehle base64 (default 48 -> ±64 KB mein Card; makin bada makin bhaari)
// fallbackAudio = true -> bhejein bhi audio normal (gana bhara hua) baad Card -> Method Safe sunein gana Complete baghair banayein Card bhaari
// =====================================================================
'use strict'

const lazy = (p) => { try { return require(p) } catch { return null } }
const richui = lazy('../../lib/richui')
const lm = require('../../lib/livemedia')
const { buildCard } = require('../../lib/livecard')
const { splitTitle, findVideo, getAudio, makeClip, getCover, getLyrics, toSec } = lm

// default halka: cuplikan 30 second, audio dibatasi ±48 KB raw (Card HTML zyada bada se wo cenderung macet / sirf unwan jo show mein WhatsApp)
const cfg = () => Object.assign({ clipSec: 30, kbps: 0, maxKB: 48, fallbackAudio: true }, global.play2 || {})

// ---------------------------------------------------------------- mode text: sampul + gana + Lyrics "live"
// Lyrics bheja gaya ke taur par ek paigham jo MEIN-EDIT following second gana (calculated jab se audio Sent).
// Kyunke mein mode text nahi maujood hai pemutar, waktunya perkiraan: press karein play waise audio dakhil hon.
async function textMode({ sock, msg, from, video, track, artist, cover, audioBuf, lyrics, fullSec }) {
  const name = track || video.title
  const caption = `*${name}*\n${artist || video.channel}${video.duration ? ` • ${video.duration}` : ''}\n\nLirik: ${{ sync: 'sinkron (Message neeche shamil hon change ho gaya)', plain: 'Text normal', none: 'nahi mila' }[lyrics.mode]}`
  if (cover) await sock.sendMessage(from, { image: Buffer.from(cover.split(',')[1], 'base64'), caption }, { quoted: msg })
  else await sock.sendMessage(from, { text: caption }, { quoted: msg })

  await sock.sendMessage(from, { audio: audioBuf, mimetype: 'audio/mpeg', ptt: false, fileName: `${name.slice(0, 80)}.mp3` }, { quoted: msg })
  const t0 = Date.now()
  const L = lyrics.lines

  if (lyrics.mode === 'plain') {
    const txt = L.map((x) => x.s).join('\n').replace(/\n{3,}/g, '\n\n').slice(0, 3500)
    return sock.sendMessage(from, { text: `*LIRIK*\n\n${txt}` })
  }
  if (lyrics.mode !== 'sync') return sock.sendMessage(from, { text: 'Lyrics nahi mila ke liye gana ye.' })

  const render = (i) => {
    const g = (k) => (L[k] && L[k].s) || ''
    const rows = []
    if (g(i - 1)) rows.push(`_${g(i - 1)}_`)
    rows.push(`*▶ ${g(i) || '♪'}*`)
    for (const k of [i + 1, i + 2]) if (g(k)) rows.push(g(k))
    return `*LYRICS* • ${name}\n\n${rows.join('\n')}`
  }
  const sent = await sock.sendMessage(from, { text: `*LYRICS* • ${name}\n\nPress karein play par audio upar, Lyrics shamil hon walking...` })
  const delay = Number((global.play2 || {}).textDelay) || 1.2 // second, perkiraan purana audio pahunch gaya Open
  let shownIdx = -1, lastEdit = 0
  await new Promise((resolve) => {
    const iv = setInterval(async () => {
      const t = (Date.now() - t0) / 1000 - delay
      if (t > (fullSec || L[L.length - 1].t + 15) + 10) { clearInterval(iv); return resolve() }
      let i = -1
      for (let k = 0; k < L.length && L[k].t <= t; k++) i = k
      if (i < 0 || i === shownIdx || Date.now() - lastEdit < 2200) return
      shownIdx = i; lastEdit = Date.now()
      try { await sock.sendMessage(from, { text: render(i), edit: sent.key }) } catch (e) { console.log('[PLAY2] edit Lyrics nakaam:', e.message) }
    }, 400)
  })
}

// ---------------------------------------------------------------- command
module.exports = {
  name: 'play2',
  command: ['play2'],
  category: 'downloader',
  desc: 'Pemutar Music rich: gana seedha ON mein Card + Lyrics sinkron',
  usage: '<unwan gana | link youtube>',
  run: async ({ sock, msg, from, args, prefix, react, reply }) => {
    const query = args.join(' ').trim()
    if (!query) return reply(`Daalein unwan gana.\nMisaal: ${prefix}play2 pyaar le jao duka`)
    const c = cfg()
    react && react('⏳')
    try {
      const video = await findVideo(query)
      const { artist, track } = splitTitle(video.title, video.channel)
      const fullSec = toSec(video.duration)
      const richOk = !!(richui && richui.sendHtml)
      const toClip = (b) => makeClip(b, Number(c.clipSec) > 0 ? Math.max(20, Number(c.clipSec)) : 0, Number(c.kbps) > 0 ? Math.max(12, Number(c.kbps)) : 0, Number(c.maxKB) > 0 ? Number(c.maxKB) : 640)
      const [got, cover, lyrics] = await Promise.all([
        getAudio(video, richOk ? toClip : null),
        getCover(video.id).catch(() => ''),
        getLyrics(video).catch(() => ({ mode: 'none', lines: [] }))
      ])
      const audioBuf = got.buf
      let shown = false
      if (richOk) {
        const clip = got.out
        const title = lyrics.title || track || video.title
        const html = buildCard({
          kind: 'audio', source: 'PLAY', title, artist: lyrics.artist || artist || video.channel, cover,
          media: clip ? `data:${clip.mime};base64,${clip.data.toString('base64')}` : '',
          fullSec, clipSec: clip ? clip.sec : 0, lyrics,
          note: clip && fullSec && clip.sec < fullSec - 3 ? `Cuplikan ${lm.mmss(clip.sec)} se ${lm.mmss(fullSec)}` : '',
          searchCmd: `${prefix}play2`,
          actions: [{ label: 'Bhejein AUDIO CHAT MEIN', cmd: `${prefix}ytmp3 ${video.url}`, id: 'dl' }]
        })
        try {
          await richui.sendHtml(sock, from, html, `Play ${track || video.title}`)
          shown = true
        } catch (e) {
          console.log('[PLAY2] Card nakaam Sent:', e)
          const mb = (Buffer.byteLength(html) / 1048576).toFixed(1)
          await reply(`Card nakaam Sent (Size Card ${mb} MB): ${e.message}\nAgar kyunke bohot bada hai, set karein global.play2 = { kbps: 64 } (ya 32) settings.js mein.`).catch(() => {})
        }
        if (shown && c.fallbackAudio === true) {
          await sock.sendMessage(from, { audio: audioBuf, mimetype: 'audio/mpeg', fileName: `${(track || video.title).slice(0, 80)}.mp3` }, { quoted: msg })
        }
      }
      if (!shown) await textMode({ sock, msg, from, video, track, artist, cover, audioBuf, lyrics, fullSec })
      react && react('✅')
    } catch (err) {
      console.log('[PLAY2]', err)
      react && react('❌')
      reply(`Nakaam playing gana: ${err.message || err}`)
    }
  }
}
