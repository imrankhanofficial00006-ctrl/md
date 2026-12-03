// cr: Abdul MD
// Cegah dua Process bot use karta hai folder session jo sama (penyebab bunyadi error "Bad MAC").
const fs = require('fs')

function isBotProcess(pid) {
  try {
    const cmd = fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8')
    return /node|bun|bot\.js/i.test(cmd) // PID istemal hota hai Process doosra = key basi
  } catch {
    return true // nahi sakta hai checking -> anggap abhi bhi Alive (zyada Safe)
  }
}

function alive(pid) {
  try {
    process.kill(pid, 0)
    return isBotProcess(pid)
  } catch (e) {
    return e.code === 'EPERM'
  }
}

// { ok: true } agar kamyab lock kar raha hai; { ok: false, pid } agar maujood hai instance doosra jo abhi bhi Alive
function acquire(file) {
  let other = 0
  try {
    other = Number(fs.readFileSync(file, 'utf8'))
  } catch {}
  if (other && other !== process.pid && alive(other)) return { ok: false, pid: other }

  fs.writeFileSync(file, String(process.pid))
  const release = () => {
    try {
      if (Number(fs.readFileSync(file, 'utf8')) === process.pid) fs.unlinkSync(file)
    } catch {}
  }
  process.on('exit', release)
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(0))
  return { ok: true, release }
}

module.exports = { acquire, alive }
