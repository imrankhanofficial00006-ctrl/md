// cr: Abdul MD
const ytdlp = require('../../lib/ytdlp')

module.exports = {
  name: 'ytdlp',
  command: ['ytdlp', 'dlstatus'],
  category: 'owner',
  desc: 'Status / install karein / update downloader yt-dlp',
  usage: 'status | install | update',
  owner: true,
  run: async ({ args, prefix, reply }) => {
    const sub = (args[0] || 'status').toLowerCase()

    if (sub === 'install' || sub === 'update') {
      await reply('⏳ Download kar raha yt-dlp Latest se GitHub (±35 MB)...')
      try {
        const f = await ytdlp.update()
        return reply(`✅ yt-dlp Installed, Version ${f.version}`)
      } catch (err) {
        return reply(`❌ ${err.message}`)
      }
    }

    if (sub === 'proxy') {
      const fs = require('fs')
      const val = (args[1] || '').trim()
      if (!val) return reply(`Format: ${prefix}ytdlp proxy http://user:pass@host:port\nMatikan: ${prefix}ytdlp proxy off`)
      if (val === 'off') {
        fs.rmSync(ytdlp.paths.PROXY_FILE, { force: true })
        return reply('Proxy turned OFF.')
      }
      if (!/^(https?|socks5h?):\/\/\S+$/i.test(val)) return reply('Address proxy ghalat hai. Misaal: http://user:pass@1.2.3.4:8080')
      fs.mkdirSync(ytdlp.paths.BIN_DIR, { recursive: true })
      fs.writeFileSync(ytdlp.paths.PROXY_FILE, val, { mode: 0o600 })
      return reply('✅ Proxy Saved ke liye yt-dlp. Delete karein paigham ye se chat kyunke contains kredensial.')
    }

    const s = ytdlp.status()
    await reply(
      [
        '*STATUS DOWNLOADER*',
        '',
        `▬ *yt-dlp:* ${s.installed ? `Installed (${s.version})` : s.canInstall ? 'abhi nahi maujood hai — installed automatic waqt pehla istemal hota hai' : 'abhi nahi maujood hai & nahi sakta hai automatic'}`,
        `▬ *ffmpeg:* ${s.ffmpeg ? 'maujood hai (MP3 & video 720p+audio)' : 'maujood nahi hai (audio m4a, video 360p-720p progresif)'}`,
        `▬ *JS runtime:* ${s.js}${s.js === 'tidak ada' ? ' (YouTube sakta Failed; use karein Node 22+ ya install karein deno)' : ''}`,
        `▬ *Cookies:* ${s.cookies ? `Active (${s.cookieEntries} • ${s.cookieSource})` : 'None'} • *Proxy:* ${s.proxy ? 'Active' : 'None'}`,
        '',
        `${prefix}ytdlp install → install karein / update karein yt-dlp`,
        `${prefix}ytdlp proxy <url|off> • ${prefix}ytcookies • ${prefix}ytdebug <link>`,
        'Kalau YouTube minta verifikasi bot: pasang cookies (.ytcookies) atau proxy residensial.'
      ].join('\n')
    )
  }
}
