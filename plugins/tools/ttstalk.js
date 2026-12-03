// cr: Abdul MD
const axios = require('axios')
const zt = require("../../lib/adapter/zt.js")

module.exports = {
  name: 'ttstalk',
  command: ['ttstalk', 'tiktokstalk', 'stalktt'],
  category: 'tools',
  emoji: '🎵',
  desc: 'Dekhein Profile & aadad-o-shumar Account TikTok',
  usage: '<username>',
  run: async ({ sock, msg, from, args, prefix, reply }) => {
    const user = zt.input(msg, args).replace(/^@/, '').split(/\s+/)[0]
    if (!/^[\w.]{1,40}$/.test(user || '')) return reply(`Daalein username TikTok.\nMisaal: ${prefix}ttstalk tiktok`)
    await reply('⏳ Talash kar raha Account TikTok...')
    try {
      const { data } = await axios.get('https://api.deline.web.id/stalker/ttstalk', { params: { username: user }, headers: { 'User-Agent': zt.UA }, timeout: 25000 })
      if (!data?.status || !data?.result) return reply(`❌ Account TikTok *${user}* nahi mila.`)
      const u = data.result.user || {}
      const s = data.result.stats || {}
      await zt.profileCard(sock, from, msg, {
        icon: '🎵', eyebrow: 'Profile TikTok', name: u.nickname || user, sub: `@${u.uniqueId || user}`, photo: u.avatarLarger || u.avatarMedium || u.avatarThumb, text: u.signature || '',
        chips: [u.verified ? '✅ Verified' : '', u.privateAccount ? '🔒 Privat' : ''].filter(Boolean),
        rows: [['Region', u.region], ['Pengikut', zt.n(s.followerCount)], ['Mengikuti', zt.n(s.followingCount)], ['Total like', zt.n(s.heartCount)], ['Total video', zt.n(s.videoCount)], ['Profil', `https://www.tiktok.com/@${u.uniqueId || user}`]],
        copy: [{ label: 'Copy karein link', value: `https://www.tiktok.com/@${u.uniqueId || user}` }]
      })
    } catch (err) {
      await reply(`❌ Nakaam fetch kar raha hai Profile TikTok: ${err.response?.data?.message || err.message}`)
    }
  }
}
