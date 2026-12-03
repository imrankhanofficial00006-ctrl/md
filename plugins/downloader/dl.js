// cr: Abdul MD
const { make } = require('../../lib/dlplugin')

module.exports = make({
  name: 'dl',
  command: ['dl', 'download'],
  desc: 'Download karein video se situs kahan pun jo supported yt-dlp',
  hosts: null,
  example: 'https://situs.com/video',
  label: 'DOWNLOADER',
  audio: false
})
