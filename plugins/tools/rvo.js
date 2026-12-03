// cr: Abdul MD
// .vv — View-Once photo/video/audio ko seedha (You) personal chat mein upload karein (open chat mein nahi!)
'use strict'
const vo = require('../../lib/viewonce')

module.exports = {
  name: 'vv',
  command: vo.BUILTIN,
  category: 'tools',
  emoji: '🔓',
  plain: true,
  desc: 'View-Once media ko seedha aap ke (You) personal chat mein save/upload karein (open chat mein forward nahi hota)',
  usage: '(View-Once par reply karein)',
  run: async ({ sock, msg, command, config }) => {
    await vo.runVV({ sock, msg, config, cmdName: command === 'vv' ? vo.vvName() : command })
  }
}
