// cr: Abdul MD
// ───────── lib/games/othello.js ─────────
// Othello / Reversi 8x8. Side 0 = Black ⚫ (Road duluan), Side 1 = White ⚪.

import { pvpRun } from './pvp.js'
import { fw } from './common.js'

const FILES = 'abcdefgh'
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
const inb = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8
const sqOf = (t) => {
    const m = /^([a-h])([1-8])$/i.exec(String(t || '').trim())
    return m ? { x: FILES.indexOf(m[1].toLowerCase()), y: parseInt(m[2], 10) - 1 } : null
}

export const othelloInit = () => {
    const b = Array.from({ length: 8 }, () => Array(8).fill(-1))
    b[3][3] = 1; b[4][4] = 1; b[3][4] = 0; b[4][3] = 0 // d4,e5 White; e4,d5 Black
    return { b, passes: 0 }
}

// Piece jo terbalik agar `side` taruh mein (x,y)
export const flips = (b, x, y, side) => {
    if (!inb(x, y) || b[y][x] !== -1) return []
    const out = []
    for (const [dx, dy] of DIRS) {
        const line = []
        let cx = x + dx, cy = y + dy
        while (inb(cx, cy) && b[cy][cx] === 1 - side) { line.push([cx, cy]); cx += dx; cy += dy }
        if (line.length && inb(cx, cy) && b[cy][cx] === side) out.push(...line)
    }
    return out
}
export const legal = (b, side) => {
    const out = []
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (flips(b, x, y, side).length) out.push(FILES[x] + (y + 1))
    return out
}
export const score = (b) => {
    let a = 0, z = 0
    for (const r of b) for (const c of r) { if (c === 0) a++; else if (c === 1) z++ }
    return [a, z]
}

export function othelloMove(st, side, args) {
    const t = sqOf(args[0])
    if (!t) return { err: 'Format step: Box Destination, example `d3`.' }
    const f = flips(st.b, t.x, t.y, side)
    if (!f.length) return { err: `Step ${args[0].toLowerCase()} valid nahi hai (zaroori flip Min 1 Piece Opponent). Try karein dekhein Hint ke sath hint.` }
    st.b[t.y][t.x] = side
    for (const [x, y] of f) st.b[y][x] = side
    st.passes = 0
    const foe = 1 - side
    const [a, z] = score(st.b)
    let msg = `🔄 ${f.length} Piece terbalik.`
    let next = foe
    if (!legal(st.b, foe).length) {
        if (!legal(st.b, side).length) {
            return { end: { winner: a === z ? -1 : a > z ? 0 : 1, reason: `Board buntu. Score end ⚫ ${a} - ${z} ⚪.` } }
        }
        next = side
        msg += `\n⏭️ Opponent ke paas nahi hai step, Turn dilewati — aap Road dobara.`
    }
    if (a + z === 64) return { end: { winner: a === z ? -1 : a > z ? 0 : 1, reason: `Board full. Score end ⚫ ${a} - ${z} ⚪.` } }
    return { msg, next }
}

export function othelloRender(st) {
    const hints = new Set()
    const rows = []
    for (let y = 7; y >= 0; y--) {
        let r = fw(String(y + 1))
        for (let x = 0; x < 8; x++) r += st.b[y][x] === 0 ? '⚫' : st.b[y][x] === 1 ? '⚪' : '🟩'
        rows.push(r)
    }
    rows.push('　' + FILES.split('').map(fw).join(''))
    const [a, z] = score(st.b)
    return rows.join('\n') + `\n⚫ Black: ${a} • ⚪ White: ${z}`
}

export const OTHELLO = {
    key: 'othello', title: 'Othello', icon: '⚫', reward: 300,
    sides: ['Hitam ⚫', 'Putih ⚪'], moveHelp: 'd3',
    rules: 'Othello (Reversi) 8x8.\n• Taruh Piece mein Box empty jo mengapit Piece Opponent (straight/diagonal) → Piece jo terapit terbalik toh warnamu.\n• Maujood nahi hai step → Turn automatic dilewati.\n• Win: Piece Most waqt Board full/buntu.',
    extraHelp: ['hint — daftar langkah legal', 'skor — skor sekarang'],
    init: othelloInit, render: othelloRender, move: othelloMove,
    extra: {
        hint: async ({ g, me, reply }) => {
            if (me !== g.turn) return reply('Hint sirf ke liye Player jo ho raha Turn.')
            return reply(`💡 Step legal: ${legal(g.st.b, me).join(', ')}`)
        },
        skor: async ({ g, say }) => {
            const [a, z] = score(g.st.b)
            return say(`📊 Score Othello: ⚫ ${a} - ${z} ⚪`)
        }
    }
}

export const othelloRun = (A, sub) => pvpRun(OTHELLO, A, sub)
