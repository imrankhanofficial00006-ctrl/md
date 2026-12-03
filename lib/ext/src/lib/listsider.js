// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const fs = __hmDef(require("fs"));
const path = './database/sider.json'

if (!fs.existsSync('./database')) fs.mkdirSync('./database')

if (!fs.existsSync(path)) {
fs.writeFileSync(path, JSON.stringify({ data: {} }, null, 2))
}

function loadDB(){
return JSON.parse(fs.readFileSync(path))
}

function saveDB(db){
fs.writeFileSync(path, JSON.stringify(db, null, 2))
}

// add karein chat
function addChat(chat,user){

let db = loadDB()

if(!db.data[chat]) db.data[chat] = {}
if(!db.data[chat][user]) db.data[chat][user] = 0

db.data[chat][user]++

saveDB(db)

}

// lein ranking sider (sab se pasif)
function getSiderRank(chat, members, limit = 10){

let db = loadDB()

let list = []

for(let m of members){

if(m.admin) continue

let total = db.data[chat]?.[m.id] || 0

list.push({
id: m.id,
chat: total
})

}

// urut se sab se kam chat
list.sort((a,b) => a.chat - b.chat)

return list.slice(0, limit)

}

// reset sirf group
function resetSider(chat){

let db = loadDB()

db.data[chat] = {}

saveDB(db)

}



Object.defineProperty(__hmExports, "addChat", { enumerable: true, get: () => addChat });
Object.defineProperty(__hmExports, "getSiderRank", { enumerable: true, get: () => getSiderRank });
Object.defineProperty(__hmExports, "resetSider", { enumerable: true, get: () => resetSider });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
