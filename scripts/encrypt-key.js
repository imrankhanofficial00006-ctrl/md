// Pemakaian: node scripts/encrypt-key.js <api key>   (opsional: HM_SECRET=rahasiaku node scripts/encrypt-key.js <api key>)
'use strict'
const { encrypt } = require('../lib/secret')
const v = process.argv[2]
if (!v) { console.log('Pemakaian: node scripts/encrypt-key.js <api key>'); process.exit(1) }
console.log(encrypt(v))
