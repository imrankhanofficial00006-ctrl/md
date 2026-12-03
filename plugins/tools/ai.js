// cr: Abdul MD
// Multi-Provider Keyless AI Assistant (.ai / .ask / .gpt / .tanya)
'use strict'
const axios = require('axios')
const { getQuotedText } = require('../../lib/utils')

const history = new Map()
const MAX_TURNS = 6

async function askProviders(messages, promptText, config) {
  const groqKey = global.groqkey || config?.apiKeys?.groq || ''
  // Provider 1: Groq Llama-3 (fast & smart if key active)
  if (groqKey) {
    try {
      const r = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: 'You are Abdul MD, a helpful WhatsApp AI assistant. Reply concisely in the user language (Roman Urdu or English).' }, ...messages],
        max_tokens: 700
      }, { headers: { Authorization: `Bearer ${groqKey}` }, timeout: 15000 })
      const out = r.data?.choices?.[0]?.message?.content?.trim()
      if (out) return out
    } catch {}
  }

  // Provider 2: Pollinations OpenAI-compatible POST (free keyless)
  try {
    const r = await axios.post('https://text.pollinations.ai/openai', {
      model: 'openai',
      messages: [{ role: 'system', content: 'You are Abdul MD, a helpful WhatsApp AI assistant.' }, ...messages]
    }, { timeout: 20000 })
    const out = r.data?.choices?.[0]?.message?.content?.trim()
    if (out) return out
  } catch {}

  // Provider 3: Pollinations GET simple endpoint (free keyless)
  try {
    const r = await axios.get(`https://text.pollinations.ai/${encodeURIComponent(promptText)}`, {
      headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 20000
    })
    const out = String(r.data || '').trim()
    if (out && !out.startsWith('<!DOCTYPE') && !out.startsWith('<html')) return out
  } catch {}

  // Provider 4: gen.pollinations.ai fallback
  try {
    const r = await axios.post('https://gen.pollinations.ai/v1/chat/completions', {
      model: 'openai',
      messages
    }, { timeout: 20000 })
    const out = r.data?.choices?.[0]?.message?.content?.trim()
    if (out) return out
  } catch {}

  return null
}

module.exports = {
  name: 'ai',
  command: ['ai', 'ask', 'gpt', 'tanya'],
  category: 'tools',
  emoji: '🤖',
  plain: true,
  desc: 'Abdul MD AI Assistant se koi bhi sawal poochein (Free Multi-Engine)',
  usage: '<sawal> | reset',
  run: async ({ from, sender, msg, text, config, prefix, reply }) => {
    const p = prefix || '.'
    const key = `${from}:${sender}`
    if (/^(reset|clear|new)$/i.test((text || '').trim())) {
      history.delete(key)
      return reply('🧹 AI chat history clear kar di gayi hai!')
    }
    const quoted = getQuotedText(msg)
    const prompt = [quoted, (text || '').trim()].filter(Boolean).join('\n\n')
    if (!prompt) return reply(`🤖 Koi sawal likhein.\n*Example:* \`${p}ai Pakistan ki history short mein batao\`\n_History reset: \`${p}ai reset\`_`)

    const prev = history.get(key) || []
    const msgs = [...prev.slice(-MAX_TURNS * 2), { role: 'user', content: prompt }]
    const answer = await askProviders(msgs, prompt, config)
    if (!answer) return reply('❌ AI servers abhi busy hain, thori der baad dobara try karein.')

    history.set(key, [...msgs, { role: 'assistant', content: answer }].slice(-MAX_TURNS * 2))
    return reply(answer)
  }
}
