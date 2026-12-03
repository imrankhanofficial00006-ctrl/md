// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const JADIBOT_AUTH_FOLDER = path.join(process.cwd(), 'session', 'jadibot')

const jadibotDatabases = new Map()

function getJadibotDbPath(jadibotId) {
    const id = jadibotId.replace(/@.+/g, '')
    return path.join(JADIBOT_AUTH_FOLDER, id, 'data.json')
}

function loadJadibotDb(jadibotId) {
    const id = jadibotId.replace(/@.+/g, '')
    
    if (jadibotDatabases.has(id)) {
        return jadibotDatabases.get(id)
    }
    
    const dbPath = getJadibotDbPath(id)
    const dir = path.dirname(dbPath)
    
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
    }
    
    let data = {
        owners: [],
        premiums: [],
        settings: {},
        users: {},
        groups: {}
    }
    
    if (fs.existsSync(dbPath)) {
        try {
            const content = fs.readFileSync(dbPath, 'utf8')
            data = JSON.parse(content)
        } catch {}
    }
    
    jadibotDatabases.set(id, data)
    return data
}

function saveJadibotDb(jadibotId) {
    const id = jadibotId.replace(/@.+/g, '')
    const data = jadibotDatabases.get(id)
    if (!data) return
    
    const dbPath = getJadibotDbPath(id)
    const dir = path.dirname(dbPath)
    
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
    }
    
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2))
}

function isJadibotOwner(jadibotId, jid) {
    const db = loadJadibotDb(jadibotId)
    const senderNum = jid?.replace(/[^0-9]/g, '') || ''
    return db.owners.some(o => o.replace(/[^0-9]/g, '') === senderNum)
}

function addJadibotOwner(jadibotId, jid) {
    const db = loadJadibotDb(jadibotId)
    const num = jid.replace(/[^0-9]/g, '')
    if (!db.owners.includes(num)) {
        db.owners.push(num)
        saveJadibotDb(jadibotId)
        return true
    }
    return false
}

function removeJadibotOwner(jadibotId, jid) {
    const db = loadJadibotDb(jadibotId)
    const num = jid.replace(/[^0-9]/g, '')
    const idx = db.owners.indexOf(num)
    if (idx !== -1) {
        db.owners.splice(idx, 1)
        saveJadibotDb(jadibotId)
        return true
    }
    return false
}

function getJadibotOwners(jadibotId) {
    const db = loadJadibotDb(jadibotId)
    return db.owners
}

function isJadibotPremium(jadibotId, jid) {
    const db = loadJadibotDb(jadibotId)
    const senderNum = jid?.replace(/[^0-9]/g, '') || ''
    return db.premiums.some(p => {
        const premNum = typeof p === 'string' ? p.replace(/[^0-9]/g, '') : p.jid?.replace(/[^0-9]/g, '') || ''
        return premNum === senderNum
    })
}

function addJadibotPremium(jadibotId, jid, expiry = null) {
    const db = loadJadibotDb(jadibotId)
    const num = jid.replace(/[^0-9]/g, '')
    const existing = db.premiums.find(p => {
        const premNum = typeof p === 'string' ? p : p.jid?.replace(/[^0-9]/g, '') || ''
        return premNum === num
    })
    
    if (!existing) {
        db.premiums.push({ jid: num, expiry: expiry || null })
        saveJadibotDb(jadibotId)
        return true
    }
    return false
}

function removeJadibotPremium(jadibotId, jid) {
    const db = loadJadibotDb(jadibotId)
    const num = jid.replace(/[^0-9]/g, '')
    const idx = db.premiums.findIndex(p => {
        const premNum = typeof p === 'string' ? p : p.jid?.replace(/[^0-9]/g, '') || ''
        return premNum === num
    })
    
    if (idx !== -1) {
        db.premiums.splice(idx, 1)
        saveJadibotDb(jadibotId)
        return true
    }
    return false
}

function getJadibotPremiums(jadibotId) {
    const db = loadJadibotDb(jadibotId)
    return db.premiums
}

function getJadibotSetting(jadibotId, key) {
    const db = loadJadibotDb(jadibotId)
    return db.settings[key]
}

function setJadibotSetting(jadibotId, key, value) {
    const db = loadJadibotDb(jadibotId)
    db.settings[key] = value
    saveJadibotDb(jadibotId)
}

function getJadibotUser(jadibotId, jid) {
    const db = loadJadibotDb(jadibotId)
    return db.users[jid] || null
}

function setJadibotUser(jadibotId, jid, data) {
    const db = loadJadibotDb(jadibotId)
    db.users[jid] = { ...db.users[jid], ...data }
    saveJadibotDb(jadibotId)
}

function getJadibotGroup(jadibotId, jid) {
    const db = loadJadibotDb(jadibotId)
    return db.groups[jid] || null
}

function setJadibotGroup(jadibotId, jid, data) {
    const db = loadJadibotDb(jadibotId)
    db.groups[jid] = { ...db.groups[jid], ...data }
    saveJadibotDb(jadibotId)
}

function getAllJadibotData(jadibotId) {
    return loadJadibotDb(jadibotId)
}


Object.defineProperty(__hmExports, "loadJadibotDb", { enumerable: true, get: () => loadJadibotDb });
Object.defineProperty(__hmExports, "saveJadibotDb", { enumerable: true, get: () => saveJadibotDb });
Object.defineProperty(__hmExports, "isJadibotOwner", { enumerable: true, get: () => isJadibotOwner });
Object.defineProperty(__hmExports, "addJadibotOwner", { enumerable: true, get: () => addJadibotOwner });
Object.defineProperty(__hmExports, "removeJadibotOwner", { enumerable: true, get: () => removeJadibotOwner });
Object.defineProperty(__hmExports, "getJadibotOwners", { enumerable: true, get: () => getJadibotOwners });
Object.defineProperty(__hmExports, "isJadibotPremium", { enumerable: true, get: () => isJadibotPremium });
Object.defineProperty(__hmExports, "addJadibotPremium", { enumerable: true, get: () => addJadibotPremium });
Object.defineProperty(__hmExports, "removeJadibotPremium", { enumerable: true, get: () => removeJadibotPremium });
Object.defineProperty(__hmExports, "getJadibotPremiums", { enumerable: true, get: () => getJadibotPremiums });
Object.defineProperty(__hmExports, "getJadibotSetting", { enumerable: true, get: () => getJadibotSetting });
Object.defineProperty(__hmExports, "setJadibotSetting", { enumerable: true, get: () => setJadibotSetting });
Object.defineProperty(__hmExports, "getJadibotUser", { enumerable: true, get: () => getJadibotUser });
Object.defineProperty(__hmExports, "setJadibotUser", { enumerable: true, get: () => setJadibotUser });
Object.defineProperty(__hmExports, "getJadibotGroup", { enumerable: true, get: () => getJadibotGroup });
Object.defineProperty(__hmExports, "setJadibotGroup", { enumerable: true, get: () => setJadibotGroup });
Object.defineProperty(__hmExports, "getAllJadibotData", { enumerable: true, get: () => getAllJadibotData });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
