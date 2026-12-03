// cr: Abdul MD
const { make } = require('../../lib/dlplugin')

module.exports = make({
  name: 'dla',
  command: ['dla', 'unduhaudio'],
  desc: 'Download karein audio (MP3) se situs kahan pun jo supported yt-dlp',
  hosts: null,
  example: 'https://situs.com/video',
  label: undefined,
  audio: true
})
