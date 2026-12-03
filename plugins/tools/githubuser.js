// cr: Abdul MD
// GitHub Developer Profile Lookup
'use strict'
const axios = require('axios')

module.exports = {
  name: 'githubuser',
  command: ['githubuser'],
  category: 'tools',
  emoji: '🐙',
  plain: true,
  desc: 'Kisi bhi GitHub user ki profile, repos, followers aur bio dekhein',
  usage: '<username>',
  run: async ({ args, prefix, reply }) => {
    const p = prefix || '.'
    const u = (args[0] || '').replace(/[^A-Za-z0-9-]/g, '')
    if (!u) return reply(`⚠️ GitHub username likhein.\n*Example:* \`${p}githubuser torvalds\``)
    try {
      const r = await axios.get(`https://api.github.com/users/${encodeURIComponent(u)}`, {
        headers: { 'User-Agent': 'AbdulMD-Bot' }, timeout: 12000
      })
      const d = r.data
      return reply([
        `╭───「 🐙 *GITHUB PROFILE — ${d.login}* 」───╮`,
        `│ 👤 *Name      :* ${d.name || 'N/A'}`,
        `│ 📦 *Repos     :* ${d.public_repos}`,
        `│ 👥 *Followers :* ${d.followers}  |  *Following:* ${d.following}`,
        `│ 📍 *Location  :* ${d.location || 'N/A'}`,
        `│ 📝 *Bio       :* ${d.bio || 'N/A'}`,
        `│ 🔗 *Link      :* ${d.html_url}`,
        '╰──────────────────────────────────────────╯'
      ].join('\n'))
    } catch {
      return reply(`❌ GitHub user *${u}* nahi mila.`)
    }
  }
}
