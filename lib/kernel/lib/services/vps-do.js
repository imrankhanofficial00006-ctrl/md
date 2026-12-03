// cr: Abdul MD
// Helper Feature VPS DigitalOcean.

import axios from 'axios'
import crypto from 'crypto'
import * as C from '../panel/core.js'
import { resolve as resolveCred, credCtx } from '../core/usercreds.js'

const API = 'https://api.digitalocean.com/v2'

export const DO = () => global.kdigitalocean || {}
export const LINE = '─────────────────────'
export const B = (t) => `*${t}*`

// Package VPS = command. Sakta added/changed ke zariye global.kdigitalocean.plans mein config.js
const DEFAULT_PLANS = {
    vps1g1c: { size: 's-1vcpu-1gb', ram: '1GB', cpu: '1 vCPU' },
    vps2g1c: { size: 's-1vcpu-2gb', ram: '2GB', cpu: '1 vCPU' },
    vps2g2c: { size: 's-2vcpu-2gb', ram: '2GB', cpu: '2 vCPU' },
    vps4g2c: { size: 's-2vcpu-4gb', ram: '4GB', cpu: '2 vCPU' },
    vps8g4c: { size: 's-4vcpu-8gb', ram: '8GB', cpu: '4 vCPU' }
}
export const plans = () => (DO().plans && Object.keys(DO().plans).length ? DO().plans : DEFAULT_PLANS)

export const sleep = (ms) => new Promise(r => setTimeout(r, ms))

/** Password Random Safe (crypto, nahi Math.random) */
export function genPassword(length = 14) {
    const set = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%'
    const bytes = crypto.randomBytes(length)
    let out = ''
    for (let i = 0; i < length; i++) out += set[bytes[i] % set.length]
    return out
}

/**
 * Access: Bot Owner, role Panel (reseller/admin/pt/owner), ya Number mein
 * global.kdigitalocean.sellers / ownerPanels.
 */
export async function hasAccess(m, ctx) {
    if (ctx.isOwner) return true
    const d = DO()
    const num = String(m.sender || '').split('@')[0].split(':')[0]
    if ([...(d.sellers || []), ...(d.ownerPanels || [])].map(String).includes(num)) return true
    try {
        const role = await C.roleOf(ctx.sock, m.sender, ctx.isOwner)
        return !!role
    } catch { return false }
}

/**
 * Check karein token + Access. Return true agar ijazat continue karein (ho chuka reply kar raha hai khud agar nahi).
 * Token jo used (order):
 * 1. token DigitalOcean ka Sender (.setdo) -> kaun sirf ijazat
 * 2. Bot Owner baghair token Private -> token default config.js
 * 3. seller / role panel baghair token Private -> token default config.js (perilaku purana)
 * Is ke ilawa wo User requested setting token khud.
 */
export async function guard(m, ctx) {
    if (resolveCred('digitalocean').token) return true
    if (DO().token && (await hasAccess(m, ctx))) {
        const st = credCtx.getStore()
        if (st) st.shared = true
        return true
    }
    await ctx.reply(`☾ ${B('TOKEN DIGITALOCEAN ABHI SET NAHI HUA')}\n${LINE}\nOpen karein chat Private bot phir type karein:\n${ctx.prefix || '.'}setdo <token>\n\nKe liye token (Read & Write) mein cloud.digitalocean.com/account/api/tokens`)
    return false
}

const tokenNow = () => resolveCred('digitalocean').token || (credCtx.getStore()?.shared ? DO().token : '')

/** Panggil API DigitalOcean. Return { ok, data, status, error } (nahi kabhi throw). */
export async function call(method, path, body) {
    try {
        const r = await axios({
            method, url: API + path, data: body, timeout: 30000,
            headers: { Authorization: `Bearer ${tokenNow()}`, 'Content-Type': 'application/json' },
            validateStatus: () => true
        })
        const ok = r.status >= 200 && r.status < 300
        return { ok, status: r.status, data: r.data, error: ok ? null : (r.data?.message || `HTTP ${r.status}`) }
    } catch (e) {
        return { ok: false, status: 0, data: null, error: e.message }
    }
}

export const publicIp = (d, v = 'v4') => d?.networks?.[v]?.find(n => n.type === 'public')?.ip_address || '-'

/** Template Message error Uniform (pengganti te() Abdul MD) */
export function errText(prefix, command, r) {
    const hint = r?.status === 401 ? 'Token DigitalOcean galat / Expired.'
        : r?.status === 404 ? 'ID droplet nahi mila.'
        : r?.status === 422 ? 'Request rejected DigitalOcean (check karein region / Package / hostname).'
        : r?.status === 429 ? 'Bohot zyada hai Request, dobara try karein sebentar.'
        : 'Thori der baad dobara try karein. Agar lagatar repeating, Owner se rabta karein.'
    return `☾ ${B('FAILED')}\n${LINE}\nCommand : ${prefix}${command}\nReason : ${r?.error || 'nahi known'}\n\n${hint}`
}

export const fmtDate = (iso) =>
    new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'long', timeStyle: 'medium' }) + ' WIB'

export const validId = (s) => /^\d{4,15}$/.test(String(s || '').trim())
