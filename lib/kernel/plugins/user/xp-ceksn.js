// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
import { kartu } from '../../lib/core/data.js'
import { createHash } from 'crypto'

let handler = async (m) => {
  const sn = createHash('md5').update(m.sender).digest('hex')
  m.reply(kartu('Serial Number', [['SN', sn]], 'Save karein bilkul theek, mat dikasih ke log doosra!'))
}

handler.help = ['xp-ceksn']
handler.tags = ['user']
handler.command = ['xp-ceksn']
handler.register = true

export default adapt(handler, { category: 'user' })
