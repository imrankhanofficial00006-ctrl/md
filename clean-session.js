// cr: Abdul MD
// Clean karein Session enkripsi jo damaged (penyebab "Bad MAC") Baghair logout. creds.json Fixed Safe.
// Istemal karein waqt bot DEAD: node clean-session.js
const fs = require('fs')
const path = require('path')
const config = require('./config')
const { alive } = require('./lib/singleton')

const dir = path.join(__dirname, config.sessionDir)
const lock = path.join(dir, '.bot.pid')

try {
  const pid = Number(fs.readFileSync(lock, 'utf8'))
  if (pid && alive(pid)) {
    console.log(`Bot abhi bhi walking (PID ${pid}). Stop karein pehle (Ctrl+C / pm2 stop), naya run karein Script ye.`)
    process.exit(1)
  }
} catch {}

if (!fs.existsSync(dir)) {
  console.log('Folder session nahi mila.')
  process.exit(0)
}
const remove = fs.readdirSync(dir).filter((f) => /^(session-|sender-key-|sender-key-memory-).*\.json$/.test(f))
for (const f of remove) fs.rmSync(path.join(dir, f), { force: true })
console.log(`Khatam: ${remove.length} file Session delete kiya gaya. creds.json aur key doosra Fixed utuh.`)
console.log('Run karein bot dobara. Session banaya gaya repeat automatic waqt maujood hai paigham dakhil hon (kuch paigham pehla sakta hai tertunda).')
