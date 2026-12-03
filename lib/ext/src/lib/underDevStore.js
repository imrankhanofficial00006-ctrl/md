// cr: Abdul MD
/**
 * ✧ lib/underDevStore.js
 * ✧ Function: nyimpen list PRIMARY COMMAND NAME plugin jo dobara
 * ditandain "abhi bhi Brain-atik" alias abhi nahi ijazat dipake user normal.
 *
 * Disimpen ki bunyad par config.name (nahi alias, nahi raw text jo
 * diketik owner) kyunki pluginStore.commands mein lib/plugins.js wo Map
 * jo mein-key use karein Name wo taur par unique — toh nahi hoga kabhi maujood hai
 * dua plugin farq nabrak mein key wohi.
 *
 * FIX: config.name kabhi kabhi berupa array (mis. ['tiktokdl3']). Pehle array wo
 * shamil hon save hota hai raw ke underdev.json, phir x.toLowerCase() meledak mein
 * har Message. Abhi tamam input/fill karein db dinormalisasi toh string.
 */

const fs = require('fs')
const path = require('path')

const DB_PATH = path.join(__dirname, '../data/underdev.json')

function ensureFile() {
    if (!fs.existsSync(DB_PATH)) {
        fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
        fs.writeFileSync(DB_PATH, JSON.stringify({ plugins: [] }, null, 2))
    }
}

// ratakan array bersarang, buang jo nahi hai string / khali, delete karein duplikat
function normalize(input) {
    const out = []
    const seen = new Set()
    for (const item of [].concat(input).flat(Infinity)) {
        if (typeof item !== 'string') continue
        const name = item.trim()
        if (!name) continue
        const key = name.toLowerCase()
        if (seen.has(key)) continue
        seen.add(key)
        out.push(name)
    }
    return out
}

function readAll() {
    ensureFile()
    try {
        const raw = fs.readFileSync(DB_PATH, 'utf-8')
        const data = JSON.parse(raw)
        return Array.isArray(data.plugins) ? normalize(data.plugins) : []
    } catch (e) {
        console.error('[underDevStore] Nakaam read karein db, reset ke khali:', e)
        return []
    }
}

function writeAll(list) {
    ensureFile()
    fs.writeFileSync(DB_PATH, JSON.stringify({ plugins: normalize(list) }, null, 2))
}

// List primary name jo dobara ditandain
function getList() {
    return readAll()
}

// name ijazat string ya array (plugin.config.name), dua-duanya Safe
function isMarked(name) {
    const names = normalize(name).map(x => x.toLowerCase())
    if (!names.length) return false
    const list = readAll().map(x => x.toLowerCase())
    return names.some(n => list.includes(n))
}

function add(name) {
    const names = normalize(name)
    if (!names.length) return false
    const list = readAll()
    const lower = list.map(x => x.toLowerCase())
    let changed = false
    for (const n of names) {
        if (lower.includes(n.toLowerCase())) continue
        list.push(n)
        lower.push(n.toLowerCase())
        changed = true
    }
    if (!changed) return false
    writeAll(list)
    return true
}

function remove(name) {
    const names = normalize(name).map(x => x.toLowerCase())
    if (!names.length) return false
    const list = readAll()
    const filtered = list.filter(x => !names.includes(x.toLowerCase()))
    if (filtered.length === list.length) return false
    writeAll(filtered)
    return true
}

module.exports = {
    getList,
    isMarked,
    add,
    remove
}
