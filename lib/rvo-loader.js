// cr: Abdul MD
// Loader Feature RVO: open kar raha hai file code RVO jo terenkripsi (AES-256-GCM) phir menjalankannya
// mein konteks module wohi, toh require() relatif & __dirname Fixed sahi.
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

let KEY = null
function key() {
  if (KEY) return KEY
  const p = path.join(__dirname, '.rvo.key')
  KEY = Buffer.from(fs.readFileSync(p, 'utf8').trim(), 'base64')
  if (KEY.length !== 32) throw new Error('key RVO valid nahi hai: ' + p)
  return KEY
}

function run(mod, filename, payload) {
  const buf = Buffer.from(payload, 'base64')
  const iv = buf.subarray(0, 12)
  const tag = buf.subarray(12, 28)
  const data = buf.subarray(28)
  const d = crypto.createDecipheriv('aes-256-gcm', key(), iv)
  d.setAuthTag(tag)
  const code = Buffer.concat([d.update(data), d.final()]).toString('utf8')
  return mod._compile(code, filename)
}

module.exports = { run }
