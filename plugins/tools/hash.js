// cr: Abdul MD
const crypto = require('crypto')
const { getQuotedText } = require('../../lib/utils')

const ALGO = { md5: 'md5', sha1: 'sha1', sha256: 'sha256', sha512: 'sha512' }

module.exports = {
  name: 'hash',
  command: ['hash', 'checksum'],
  category: 'tools',
  desc: 'Calculate karein hash text (md5, sha1, sha256, sha512)',
  usage: '<algoritma> <text>',
  run: async ({ msg, args, prefix, reply }) => {
    const algo = ALGO[(args[0] || '').toLowerCase()]
    const text = args.slice(1).join(' ') || getQuotedText(msg)
    if (!algo || !text) return reply(`Format: ${prefix}hash <md5|sha1|sha256|sha512> <text>\nMisaal: ${prefix}hash sha256 Salam`)
    await reply(`🔐 *${algo.toUpperCase()}*\n\n${crypto.createHash(algo).update(text).digest('hex')}`)
  }
}
