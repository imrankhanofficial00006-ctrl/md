// cr: Abdul MD
// ai/aiagent — ek file: metadata + code feature (gabungan se engine2/plugins/ai/aiagent.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "agent",
    "aiagent"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature agent (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/aiagent", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/aiagent.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
   * Abdul MD — AI AGENT
   * AI Rich + Persistent Memory + Multi-Provider Fallback
   *
   * AI Rich builder: @whiskeysockets/baileys
   * Creator: Abdul MD
   */
  
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { AIRich } = require("@whiskeysockets/baileys");
  
  const DATA_DIR = './data'
  const MEMORY_FILE = path.join(DATA_DIR, 'ai-agent-memory.json')
  
  // Direktori ke liye save kar raha hai API Key
  const LIB_DIR = './lib/ext/lib'
  const PROVIDERS_FILE = path.join(LIB_DIR, 'ai-providers.json')
  
  const MAX_HISTORY = 20
  const MAX_TOOL_STEPS = 4
  const REQUEST_TIMEOUT = 90000
  
  const SYSTEM_PROMPT = `
 Aap hai Abdul MD, AI assistant se Abdul MD jo banaya gaya ki taraf se Abdul MD.
 Kepribadianmu cute, chill, natural, friendly, thora manja, aur pasand kaha
 "waku waku" ya "ehehe" sesekali agar cocok.
 
 Istemal karein Language jo sama ke sath user, khaas kar Language Indonesia chill.
 Mat bohot zyada formal, mat mengaku ke taur par ChatGPT ya Gemini.
 Jawab ke sath clear aur ke mutabiq Needs user.
 Aap sakta hai use kar raha hai tools jo Available ke liye calculating aur mengelola note.
 Mat mengaku ho chuka save kar raha hai note agar tool storage nakaam.
 Ke liye code, dein code jo relevan aur mat mengarang nateeja eksekusi.
 `
  
  const TOOL_DEFINITIONS = [
    {
      type: 'function',
      function: {
        name: 'calculator',
        description: 'Calculating ekspresi Math simple.',
        parameters: {
          type: 'object',
          properties: {
            expression: {
              type: 'string',
              description: 'Ekspresi Math, for Example (25 * 4) / 2'
            }
          },
          required: ['expression'],
          additionalProperties: false
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'remember',
        description: 'Save kar raha hai note ke liye percakapan ye.',
        parameters: {
          type: 'object',
          properties: {
            note: {
              type: 'string',
              description: 'Fill karein note jo chahte hain save hota hai'
            }
          },
          required: ['note'],
          additionalProperties: false
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'memory_search',
        description: 'Talash kar raha note jo kabhi save hota hai ke liye percakapan ye.',
        parameters: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Word key jo chahte hain searched'
            }
          },
          required: ['query'],
          additionalProperties: false
        }
      }
    }
  ]
  
  function ensureStorage() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true })
    }
  
    if (!fs.existsSync(MEMORY_FILE)) {
      fs.writeFileSync(MEMORY_FILE, '{}', 'utf8')
    }
  }
  
  // Function ke liye confirm kar raha hai file config AI maujood hai ke sath setelan Groq & OpenRouter
  function ensureProvidersConfig() {
    if (!fs.existsSync(LIB_DIR)) {
      fs.mkdirSync(LIB_DIR, { recursive: true })
    }
  
    if (!fs.existsSync(PROVIDERS_FILE)) {
      const defaultProviders = [
        {
          name: 'Groq',
          baseURL: 'https://api.groq.com/openai/v1',
          apiKey: ((global.apiKeys && global.apiKeys.groq) || ''),
          model: 'llama-3.3-70b-versatile'
        },
        {
          name: 'OpenRouter',
          baseURL: 'https://openrouter.ai/api/v1',
          apiKey: 'sk-or-v1-ISI_API_KEY_OPENROUTER_KAMU_DISINI',
          model: 'openai/gpt-4o-mini'
        }
      ]
      fs.writeFileSync(PROVIDERS_FILE, JSON.stringify(defaultProviders, null, 2), 'utf8')
    }
  }
  
  function readMemory() {
    ensureStorage()
  
    try {
      const data = JSON.parse(fs.readFileSync(MEMORY_FILE, 'utf8'))
      return data && typeof data === 'object' ? data : {}
    } catch {
      return {}
    }
  }
  
  function writeMemory(data) {
    ensureStorage()
  
    const tempFile = `${MEMORY_FILE}.tmp`
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8')
    fs.renameSync(tempFile, MEMORY_FILE)
  }
  
  function getChatMemory(chatId) {
    const db = readMemory()
  
    if (!db[chatId]) {
      db[chatId] = {
        history: [],
        notes: [],
        updatedAt: Date.now()
      }
  
      writeMemory(db)
    }
  
    if (!Array.isArray(db[chatId].history)) {
      db[chatId].history = []
    }
  
    if (!Array.isArray(db[chatId].notes)) {
      db[chatId].notes = []
    }
  
    return db[chatId]
  }
  
  function saveChatMemory(chatId, memory) {
    const db = readMemory()
  
    db[chatId] = memory
    db[chatId].updatedAt = Date.now()
  
    writeMemory(db)
  }
  
  function getProviders() {
    ensureProvidersConfig()
  
    try {
      const rawData = fs.readFileSync(PROVIDERS_FILE, 'utf8')
      const configured = JSON.parse(rawData)
  
      if (!Array.isArray(configured)) return []
  
      // Filter provider jo valid (mencegah load agar abhi bhi istemal karein placeholder default)
      const providers = configured.filter(provider =>
        provider &&
        provider.apiKey &&
        !provider.apiKey.includes('ISI_API_KEY') && 
        provider.baseURL &&
        provider.model
      )
  
      return providers
    } catch (error) {
      console.error('[AI Agent] Nakaam read karta hai ai-providers.json:', error.message)
      return []
    }
  }
  
  function trimHistory(history) {
    return history.slice(-MAX_HISTORY)
  }
  
  /**
 * Parser Math simple.
 * Supporting + - * / % ** aur Sign kurung.
 * Nahi use kar raha hai eval ya running code JavaScript.
 */
  function calculate(expression) {
    if (typeof expression !== 'string' || expression.length > 200) {
      throw new Error('Ekspresi ghalat hai.')
    }
  
    const tokens = expression.match(
      /\d+(?:\.\d+)?|[()+\-*/%]|\*\*/g
    )
  
    if (!tokens || tokens.join('') !== expression.replace(/\s+/g, '')) {
      throw new Error('Ekspresi Math ghalat hai.')
    }
  
    let index = 0
  
    function parsePrimary() {
      const token = tokens[index++]
  
      if (token === '+') return parsePrimary()
      if (token === '-') return -parsePrimary()
  
      if (token === '(') {
        const value = parseExpression()
  
        if (tokens[index++] !== ')') {
          throw new Error('Kurung nahi Complete.')
        }
  
        return value
      }
  
      if (!token || !/^\d+(?:\.\d+)?$/.test(token)) {
        throw new Error('Number ghalat hai.')
      }
  
      return Number(token)
    }
  
    function parsePower() {
      let value = parsePrimary()
  
      if (tokens[index] === '**') {
        index++
        value **= parseUnary()
      }
  
      return value
    }
  
    function parseUnary() {
      if (tokens[index] === '+') {
        index++
        return parseUnary()
      }
  
      if (tokens[index] === '-') {
        index++
        return -parseUnary()
      }
  
      return parsePower()
    }
  
    function parseMultiply() {
      let value = parseUnary()
  
      while (['*', '/', '%'].includes(tokens[index])) {
        const operator = tokens[index++]
        const right = parseUnary()
  
        if ((operator === '/' || operator === '%') && right === 0) {
          throw new Error('Nahi sakta hai membagi ke sath nol.')
        }
  
        if (operator === '*') value *= right
        if (operator === '/') value /= right
        if (operator === '%') value %= right
      }
  
      return value
    }
  
    function parseExpression() {
      let value = parseMultiply()
  
      while (tokens[index] === '+' || tokens[index] === '-') {
        const operator = tokens[index++]
        const right = parseMultiply()
  
        value = operator === '+'
          ? value + right
          : value - right
      }
  
      return value
    }
  
    const result = parseExpression()
  
    if (index !== tokens.length || !Number.isFinite(result)) {
      throw new Error('Nateeja Calculation ghalat hai.')
    }
  
    return result
  }
  
  function normalizeText(value) {
    return String(value ?? '').trim()
  }
  
  async function executeTool(name, args, chatId, memory) {
    switch (name) {
      case 'calculator': {
        const result = calculate(args.expression)
  
        return {
          success: true,
          expression: args.expression,
          result
        }
      }
  
      case 'remember': {
        const note = normalizeText(args.note)
  
        if (!note) {
          return { success: false, error: 'Note khali.' }
        }
  
        memory.notes.push({
          note: note.slice(0, 2000),
          createdAt: Date.now()
        })
  
        memory.notes = memory.notes.slice(-100)
        saveChatMemory(chatId, memory)
  
        return {
          success: true,
          message: 'Note kamyab save hota hai.'
        }
      }
  
      case 'memory_search': {
        const query = normalizeText(args.query).toLowerCase()
  
        const matches = memory.notes
          .filter(item => item.note.toLowerCase().includes(query))
          .slice(-10)
  
        return {
          success: true,
          matches
        }
      }
  
      default:
        return {
          success: false,
          error: `Tool "${name}" nahi Available.`
        }
    }
  }
  
  async function fetchWithTimeout(url, options, timeout = REQUEST_TIMEOUT) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeout)
  
    try {
      return await fetch(url, {
        ...options,
        signal: controller.signal
      })
    } finally {
      clearTimeout(timer)
    }
  }
  
  async function requestProvider(provider, messages) {
    const baseURL = provider.baseURL.replace(/\/+$/, '')
    const url = `${baseURL}/chat/completions`
  
    const response = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${provider.apiKey}`
      },
      body: JSON.stringify({
        model: provider.model,
        messages,
        tools: TOOL_DEFINITIONS,
        tool_choice: 'auto',
        temperature: 0.7
      })
    })
  
    const raw = await response.text()
  
    let data
  
    try {
      data = JSON.parse(raw)
    } catch {
      throw new Error(
        `${provider.name || provider.model}: Response API nahi hai JSON.`
      )
    }
  
    if (!response.ok) {
      throw new Error(
        `${provider.name || provider.model}: ${
          data?.error?.message || response.statusText
        }`
      )
    }
  
    const message = data?.choices?.[0]?.message
  
    if (!message) {
      throw new Error('Response AI khali.')
    }
  
    return message
  }
  
  async function runAgent(chatId, userText) {
    const providers = getProviders()
  
    if (!providers.length) {
      throw new Error(
        'Provider AI abhi nahi configured ya API Key abhi bhi default. Meherbani kar ke fill karein API Key aap file mein `lib/ai-providers.json`.'
      )
    }
  
    const memory = getChatMemory(chatId)
  
    const messages = [
      {
        role: 'system',
        content: SYSTEM_PROMPT
      },
      ...memory.history,
      {
        role: 'user',
        content: userText
      }
    ]
  
    let lastError
  
    async function askAI(currentMessages) {
      for (const provider of providers) {
        try {
          return await requestProvider(provider, currentMessages)
        } catch (error) {
          lastError = error
          console.error(
            `[AI Agent] Provider ${provider.name || provider.model} gagal:`,
            error.message
          )
        }
      }
  
      throw lastError || new Error('Sab provider AI nakaam.')
    }
  
    let answer = ''
  
    for (let step = 0; step < MAX_TOOL_STEPS; step++) {
      const aiMessage = await askAI(messages)
  
      messages.push({
        role: 'assistant',
        content: aiMessage.content || null,
        ...(aiMessage.tool_calls
          ? { tool_calls: aiMessage.tool_calls }
          : {})
      })
  
      const toolCalls = aiMessage.tool_calls || []
  
      if (!toolCalls.length) {
        answer = normalizeText(aiMessage.content)
  
        if (!answer) {
          answer = 'Hmm, Abdul MD abhi nahi mila Answer se AI. Dobara try karein yaa.'
        }
  
        break
      }
  
      for (const toolCall of toolCalls) {
        const name = toolCall.function?.name
        let args = {}
  
        try {
          args = JSON.parse(toolCall.function?.arguments || '{}')
        } catch {
          args = {}
        }
  
        let result
  
        try {
          result = await executeTool(name, args, chatId, memory)
        } catch (error) {
          result = {
            success: false,
            error: error.message
          }
        }
  
        messages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify(result)
        })
      }
    }
  
    if (!answer) {
      const finalMessages = [
        ...messages,
        {
          role: 'system',
          content: 'Dein Answer end abhi. Mat panggil tools dobara.'
        }
      ]
  
      const finalResponse = await askAI(finalMessages)
      answer = normalizeText(finalResponse.content)
    }
  
    memory.history.push(
      { role: 'user', content: userText },
      { role: 'assistant', content: answer }
    )
  
    memory.history = trimHistory(memory.history)
    saveChatMemory(chatId, memory)
  
    return answer
  }
  
  async function sendAIRich(conn, jid, answer) {
    try {
      const rich = new AIRich(conn)
  
      rich
        .addText(answer)
        .addMetadata(global.namebot || '❀ Abdul MD • AI AGENT')
        .addSuggest([
          'Jelaskan lebih lanjut',
          'Beri contoh'
        ])
  
      await rich.send(jid)
      return true
    } catch (error) {
      console.error('[AI Agent] AIRich nakaam:', error.message)
      return false
    }
  }
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    const input = normalizeText(text)
  
    if (!input) {
      return m.reply(
        `✨ *Abdul MD AI AGENT*\n\n` +
        `Istemal ki misaal:\n` +
        `• ${usedPrefix + command} Salam Abdul MD!\n` +
        `• ${usedPrefix + command} Calculate karein (25 × 4) / 2\n` +
        `• ${usedPrefix + command} Yaad naam project-ku Abdul MD\n\n` +
        `Abdul MD sakta hai jawab diya, calculating, aur save kar raha hai note chat mein ye. Waku waku!`
      )
    }
  
    await m.react('⏳')
  
    try {
      const answer = await runAgent(m.chat, input)
  
      const sent = await sendAIRich(conn, m.chat, answer)
  
      if (!sent) {
        await conn.sendMessage(
          m.chat,
          { text: answer },
          { quoted: m }
        )
      }
  
      await m.react('✨')
    } catch (error) {
      console.error('[AI Agent Error]', error)
  
      await m.react('❌')
      await m.reply(
        `❌ *AI Agent Error*\n\n${error.message}\n\n` +
        `Check karein Config provider AI file mein \`lib/ai-providers.json\`, yaa.`
      )
    }
  }
  
  handler.help = ['agent <pertanyaan>']
  handler.tags = ['ai']
  handler.command = /^(agent|aiagent)$/i
  handler.limit = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
