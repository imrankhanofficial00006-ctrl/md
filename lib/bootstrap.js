// cr: Abdul MD
// lib/bootstrap.js — Safe dependency guard (never stalls Railway startup healthchecks when build deps are installed)
'use strict'
const fs = require('fs')
const path = require('path')
const cp = require('child_process')

const root = path.join(__dirname, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const installed = (name) => fs.existsSync(path.join(root, 'node_modules', ...name.split('/'), 'package.json'))
const missing = () => Object.keys(pkg.dependencies || {}).filter((n) => !installed(n))
const CRITICAL = ['@whiskeysockets/baileys', '@hapi/boom', 'pino', 'axios']

function npm(args) {
  const r = cp.spawnSync('npm', args, {
    cwd: root,
    stdio: 'ignore',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      npm_config_cache: path.join(root, '.npm-cache'),
      npm_config_loglevel: 'silent',
      npm_config_legacy_peer_deps: 'true',
      npm_config_update_notifier: 'false'
    }
  })
  return r.status === 0
}

function ensure() {
  if (process.env.SKIP_BOOTSTRAP === '1') return
  const isCloud = !!(process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_PROJECT_ID || process.env.RENDER || process.env.FLY_APP_NAME)

  let miss = missing()
  if (!miss.length) return

  const lackCritical = miss.filter((n) => CRITICAL.includes(n))
  // On Railway/cloud platforms, npm install already ran at build time — don't stall healthcheck for non-critical packages
  if (isCloud && !lackCritical.length) {
    console.log(`[Abdul MD] Cloud boot fast-path (${miss.length} non-critical pkg skipped at runtime)`)
    return
  }

  console.log('[Abdul MD] Menyiapkan bot, thora intezar karein...')
  const base = ['install', '--no-audit', '--no-fund', '--legacy-peer-deps']
  if (!npm([...base, '--omit=optional'])) {
    npm(base)
  }

  miss = missing()
  if (miss.length && !isCloud) {
    for (const n of miss) npm(['install', `${n}@${pkg.dependencies[n]}`, '--no-audit', '--no-fund', '--legacy-peer-deps', '--no-save'])
    miss = missing()
  }

  const stillLackCritical = miss.filter((n) => CRITICAL.includes(n))
  if (stillLackCritical.length) {
    console.log('\n[Abdul MD] Package inti abhi nahi Installed: ' + stillLackCritical.join(', '))
    console.log('[Abdul MD] Make sure RAM min 1GB aur internet available hai, phir restart karein.')
    process.exit(1)
  }
}

try {
  ensure()
} catch (err) {
  console.log('[Abdul MD] Nakaam checking dependency:', err.message)
}
