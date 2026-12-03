// cr: Abdul MD
// lib/paircode.js — Reliable 8-char Pairing Code requester with socket-ready check & safe fallback
'use strict'

const DEFAULT_CODE = 'ABDULMD1'

function customCode() {
  const raw = String(process.env.PAIRING_CODE || global.pairingCode || DEFAULT_CODE).trim().toUpperCase()
  if (raw === 'RANDOM' || raw === 'OFF' || raw === 'NONE' || raw === '') return null
  return /^[A-Z0-9]{8}$/.test(raw) ? raw : DEFAULT_CODE
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function waitForSocketOpen(sock, timeoutMs = 12000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    const rs = sock?.ws?.readyState ?? sock?.ws?.socket?.readyState
    // readyState === 1 (OPEN) or ws has already emitted connection events
    if (rs === 1 || sock?.ws?.isOpen === true) {
      await sleep(800)
      return true
    }
    await sleep(250)
  }
  return false
}

async function requestCode(sock, phone, log = () => {}) {
  const cleanPhone = String(phone || '').replace(/\D/g, '')
  if (cleanPhone.length < 10 || cleanPhone.length > 15) {
    throw Object.assign(new Error('Invalid phone number for pairing'), { code: 'INVALID_NUMBER' })
  }

  await waitForSocketOpen(sock, 10000)

  const custom = customCode()
  let lastErr = null

  // Try custom 8-char code first (1 fast attempt) if configured
  if (custom) {
    try {
      const code = await Promise.race([
        sock.requestPairingCode(cleanPhone, custom),
        new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('Pairing code request timed out'), { code: 'TIMEOUT' })), 18000))
      ])
      if (code) return { code: String(code), custom: true }
    } catch (err) {
      lastErr = err
      log(`custom code failed (${err?.message || err}), falling back to official random code`)
      await sleep(1000)
    }
  }

  // Official random WhatsApp pairing code (up to 2 attempts with backoff)
  for (let i = 1; i <= 2; i++) {
    try {
      const code = await Promise.race([
        sock.requestPairingCode(cleanPhone),
        new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('Pairing code request timed out'), { code: 'TIMEOUT' })), 18000))
      ])
      if (code) return { code: String(code), custom: false }
    } catch (err) {
      lastErr = err
      log(`random code attempt ${i} failed: ${err?.message || err}`)
      if (i < 2) await sleep(1500 * i)
    }
  }

  throw lastErr || Object.assign(new Error('Pairing code request failed'), { code: 'WA_REJECTED' })
}

module.exports = { requestCode, customCode, DEFAULT_CODE, waitForSocketOpen }
