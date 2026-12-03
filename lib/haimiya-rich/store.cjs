// cr: Abdul MD
/**
 * © Kureza MD — Hitoshi MD V1
 * Created by Kureza
 */

// Storage JSON chota ke sath save karein tertunda (debounce). Istemal hota hai feature naya: ban, warn, afk, note, Reminder, wagera.

const fs = require('fs')
const path = require('path')

const dir = path.join(__dirname, '..', '..', 'database')
const stores = new Map()

function createStore(name, defaults = {}) {
  if (stores.has(name)) return stores.get(name)

  const file = path.join(dir, `${name}.json`)
  const data = JSON.parse(JSON.stringify(defaults))
  try {
    Object.assign(data, JSON.parse(fs.readFileSync(file, 'utf8')))
  } catch {}

  let timer = null
  const write = () => {
    try {
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(file, JSON.stringify(data, null, 2))
    } catch (err) {
      console.log(`[STORE:${name}] nakaam save kar raha hai:`, err.message)
    }
  }
  const save = () => {
    clearTimeout(timer)
    timer = setTimeout(write, 1000)
  }

  const store = { data, save, flush: () => { clearTimeout(timer); write() } }
  stores.set(name, store)
  return store
}

// Make sure karein data Saved waqt bot turned OFF/restart (pm2 bhej raha SIGINT)
const flushAll = () => stores.forEach((s) => s.flush())
process.once('exit', flushAll)
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.once(sig, () => {
    flushAll()
    process.exit(0)
  })
}

module.exports = { createStore, flushAll }
