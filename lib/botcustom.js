// cr: Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')

const st = require('./jstore.js').open('botcustom', {
  botname: '',
  ownername: '',
  botdesc: '',
  bio: '',
  footer: '',
  menuPromo: '',
  menuWithAudio: null,
  menuAudio: ''
})

function apply() {
  const d = st.data || {}
  if (d.botname) {
    global.botname = d.botname
    global.namaBot = d.botname
  }
  if (d.ownername) {
    global.ownername = d.ownername
    global.namaOwner = d.ownername
  }
  if (d.footer) global.footer = d.footer
  if (d.menuPromo) global.menuPromo = d.menuPromo
  if (typeof d.menuWithAudio === 'boolean') global.menuWithAudio = d.menuWithAudio
  if (d.menuAudio && String(d.menuAudio).trim()) {
    global.menuAudio = String(d.menuAudio).trim()
    global.music = String(d.menuAudio).trim()
    if (d.menuWithAudio === null) global.menuWithAudio = true
  }
}

function savePatch(patch) {
  const prevAudio = st.data.menuAudio || ''
  if (typeof patch.menuAudio === 'string') {
    patch.menuAudio = patch.menuAudio.trim()
    if (/^files\.catbox\.moe\//i.test(patch.menuAudio)) {
      patch.menuAudio = 'https://' + patch.menuAudio
    }
    if (patch.menuAudio && patch.menuAudio !== prevAudio && patch.menuWithAudio === undefined) {
      patch.menuWithAudio = true
    }
  }
  Object.assign(st.data, patch)
  if (typeof st.flush === 'function') st.flush()
  else st.save()
  apply()
  if (typeof patch.menuAudio === 'string') {
    try { require('./menuflow.js').clearAudioCache() } catch {}
  }
}

function saveBannerBuffer(buf) {
  const targets = [
    path.join(__dirname, '..', 'media', 'thumbnail.jpg'),
    path.join(__dirname, 'media', 'menu_banner.jpg')
  ]
  for (const p of targets) {
    fs.mkdirSync(path.dirname(p), { recursive: true })
    fs.writeFileSync(p, buf)
  }
  try { require('./modernmenu.js').clearBannerCache() } catch {}
  try { require('./thumb.js').reset() } catch {}
}

module.exports = { st, apply, savePatch, saveBannerBuffer }
