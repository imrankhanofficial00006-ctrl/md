// cr: Abdul MD
// Live Weather Forecast (Open-Meteo Free Keyless API) — .weather / .cuaca / .mausam
'use strict'
const axios = require('axios')

const WMO = {
  0: '☀️ Clear Sky', 1: '🌤️ Mostly Clear', 2: '⛅ Partly Cloudy', 3: '☁️ Overcast',
  45: '🌫️ Fog', 48: '🌫️ Fog', 51: '🌦️ Light Drizzle', 53: '🌦️ Drizzle', 55: '🌧️ Heavy Drizzle',
  61: '🌧️ Light Rain', 63: '🌧️ Rain', 65: '⛈️ Heavy Rain', 71: '❄️ Snow',
  80: '🌦️ Rain Showers', 81: '🌧️ Showers', 82: '⛈️ Heavy Showers', 95: '⛈️ Thunderstorm'
}

module.exports = {
  name: 'weather',
  command: ['weather', 'cuaca', 'mausam'],
  category: 'tools',
  emoji: '🌤️',
  plain: true,
  desc: 'Kisi bhi shehar ka Live Weather (Temp, Humidity, Wind) check karein',
  usage: '[city]',
  run: async ({ text, reply }) => {
    const city = (text || 'Lahore').trim()
    try {
      const geo = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: { name: city, count: 1, language: 'en', format: 'json' }, timeout: 12000
      })
      const loc = geo.data?.results?.[0]
      if (!loc) return reply(`❌ Shehar *${city}* nahi mila. Sahi spelling likhein (e.g. \`.weather Lahore\`).`)
      const w = await axios.get('https://api.open-meteo.com/v1/forecast', {
        params: {
          latitude: loc.latitude,
          longitude: loc.longitude,
          current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m'
        }, timeout: 12000
      })
      const c = w.data?.current
      if (!c) throw new Error('No weather data')
      return reply([
        `╭───「 🌤️ *LIVE WEATHER — ${loc.name.toUpperCase()}* 」───╮`,
        `│ 🌍 *Location   :* ${loc.name}, ${loc.country || ''}`,
        `│ 🌡️ *Temp       :* ${c.temperature_2m}°C (Feels ${c.apparent_temperature}°C)`,
        `│ ☁️ *Condition  :* ${WMO[c.weather_code] || '🌤️ Normal'}`,
        `│ 💧 *Humidity   :* ${c.relative_humidity_2m}%`,
        `│ 💨 *Wind Speed :* ${c.wind_speed_10m} km/h`,
        '╰──────────────────────────────────────────╯'
      ].join('\n'))
    } catch {
      return reply('❌ Weather data fetch karne mein Error aa gaya, dobara try karein.')
    }
  }
}
