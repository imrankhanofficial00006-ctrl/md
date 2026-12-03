// cr: Abdul MD
// lib/store.js — Non-blocking async JSON store with debounced saves
const fs = require('fs')
const path = require('path')

const dir = process.env.DATA_DIR ? path.join(process.env.DATA_DIR, 'database') : path.join(__dirname, '..', 'database')
const stores = new Map()
let dirReady = false

function createStore(name, defaults = {}) {
  if (stores.has(name)) return stores.get(name)

  const file = path.join(dir, `${name}.json`)
  const data = JSON.parse(JSON.stringify(defaults))
  try {
    Object.assign(data, JSON.parse(fs.readFileSync(file, 'utf8')))
  } catch {}

  let timer = null
  let writing = false
  let dirty = false

  const writeAsync = async () => {
    if (writing) { dirty = true; return }
    writing = true
    dirty = false
    try {
      if (!dirReady) {
        await fs.promises.mkdir(dir, { recursive: true })
        dirReady = true
      }
      const tmp = file + '.tmp'
      await fs.promises.writeFile(tmp, JSON.stringify(data))
      await fs.promises.rename(tmp, file)
    } catch (err) {
      console.log(`[STORE:${name}] nakaam save kar raha hai:`, err.message)
    } finally {
      writing = false
      if (dirty) writeAsync()
    }
  }

  const writeSync = () => {
    try {
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(file, JSON.stringify(data))
    } catch (err) {
      console.log(`[STORE:${name}] nakaam save kar raha hai:`, err.message)
    }
  }

  const save = () => {
    if (timer) return
    timer = setTimeout(() => {
      timer = null
      writeAsync()
    }, 2000)
    if (timer.unref) timer.unref()
  }

  const store = { data, save, flush: () => { clearTimeout(timer); timer = null; writeSync() } }
  stores.set(name, store)
  return store
}

const flushAll = () => stores.forEach((s) => s.flush())
process.once('exit', flushAll)
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.once(sig, () => {
    flushAll()
    process.exit(0)
  })
}

module.exports = { createStore, flushAll }
