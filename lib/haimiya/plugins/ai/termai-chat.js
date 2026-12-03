// cr: Abdul MD
// AI chat via Termai: .gpt3 / .deepseek / .bard
const { gpt, deepseek, bard } = require('../../lib/services/termai.cjs')
const { reactTo } = require('../../lib/hitoshi-compat.cjs')

const MODELS = {
  gpt: { title: 'GPT-3', run: gpt },
  gpt3: { title: 'GPT-3', run: gpt },
  deepseek: { title: 'DEEPSEEK-R1', run: deepseek },
  'deepseek-r1': { title: 'DEEPSEEK-R1', run: deepseek },
  bard: { title: 'BARD GOOGLE', run: bard },
  bardai: { title: 'BARD GOOGLE', run: bard }
}

let handler = async (m, { sock, text, prefix, command, reply }) => {
  const model = MODELS[String(command).toLowerCase()]
  const query = String(text || m.quoted?.text || '').trim()
  if (!query) return reply(`Chahte hain Ask kya?\n\n*Misaal:*\n${prefix || '.'}${command} buatkan Poetry ke bare mein Rain`)
  try {
    await reactTo(sock, m, '⏳')
    const answer = String(await model.run(query) || '').trim()
    if (!answer) throw new Error('API nahi returning jawab.')
    await reactTo(sock, m, '✅')
    return reply(`[ ${model.title} ]\n${answer}`)
  } catch (e) {
    console.error('[TERMAI-CHAT]', e)
    await reactTo(sock, m, '❌')
    return reply(`❌ Nakaam: ${e?.message || e}`)
  }
}

handler.command = Object.keys(MODELS)
handler.help = ['gpt3 <pertanyaan>', 'deepseek <pertanyaan>', 'bard <pertanyaan>']
handler.tags = ['ai']
handler.limit = true


module.exports = require('../../lib/hitoshi-compat.cjs').adapt(handler)