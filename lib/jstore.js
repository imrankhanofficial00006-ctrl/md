// cr: Abdul MD
// lib/jstore.js — Non-blocking async JSON store with debounced saves & sync flush on exit
'use strict'
const fs = require('fs')
const path = require('path')

const dir = process.env.DATA_DIR ? path.join(process.env.DATA_DIR, 'database') : path.join(__dirname, '..', 'database')
const cache = new Map()
let dirReady = false

function open(name, defaults = {}) {
  if (cache.has(name)) return cache.get(name)
  const file = path.join(dir, `${name}.json`)
  let data = JSON.parse(JSON.stringify(defaults))
  try { Object.assign(data, JSON.parse(fs.readFileSync(file, 'utf8'))) } catch {}

  let timer = null
  let writing = false
  let dirty = false

  const flushAsync = async () => {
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
      console.log(`[JSTORE:${name}] nakaam save kar raha hai:`, err.message)
    } finally {
      writing = false
      if (dirty) flushAsync()
    }
  }

  const flush = () => {
    clearTimeout(timer)
    timer = null
    try {
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(file + '.tmp', JSON.stringify(data))
      fs.renameSync(file + '.tmp', file)
    } catch (err) { console.log(`[JSTORE:${name}] nakaam save kar raha hai:`, err.message) }
  }

  const st = {
    get data() { return data },
    save() {
      if (timer) return
      timer = setTimeout(() => {
        timer = null
        flushAsync()
      }, 2000)
      if (timer.unref) timer.unref()
    },
    flush
  }
  cache.set(name, st)
  return st
}

process.once('exit', () => {
  for (const s of cache.values()) { try { s.flush() } catch {} }
})

module.exports = { open }
