// cr: Abdul MD
const https = require("https")

const API_KEY = ((global.apiKeys && global.apiKeys.topmedia) || '')

async function generateCustomTTS(speakerId, text) {
  // Koshish karein topmediai pehle
  try {
    const url = await topMediaTTS(speakerId, text)
    if (url) return url
  } catch (e) {
    console.log('[TTS] topmediai nakaam:', e.message, '— fallback ke nexray...')
  }

  // Fallback ke nexray
  try {
    const res = await fetch(`https://api.nexray.web.id/ai/gemini-tts?text=${encodeURIComponent(text)}`)
    const json = await res.json()
    const url = json?.result
    if (!url) throw new Error('nexray nahi returning URL')
    return url
  } catch (e) {
    throw new Error('Sab TTS provider nakaam: ' + e.message)
  }
}

function topMediaTTS(speakerId, text) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      text: text,
      speaker: speakerId || "001526de-3826-11ee-a861-00163e2ac61b",
      emotion: "Happy"
    })

    const options = {
      hostname: "api.topmediai.com",
      path: "/v1/text2speech",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "Content-Length": Buffer.byteLength(postData)
      }
    }

    const req = https.request(options, res => {
      let data = ""
      res.on("data", chunk => data += chunk)
      res.on("end", () => {
        try {
          const json = JSON.parse(data)
          console.log('[TTS] topmediai response:', JSON.stringify(json))
          const audioUrl = json?.data?.oss_url
          if (!audioUrl) return reject(new Error("No audio URL from topmediai"))
          resolve(audioUrl)
        } catch (e) {
          reject(e)
        }
      })
    })

    req.on("error", reject)
    req.write(postData)
    req.end()
  })
}

module.exports = generateCustomTTS
