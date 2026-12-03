// cr: Abdul MD
// Indonesian payment methods (QRIS/DANA/OVO/GoPay/AutoOrder) hata diye gaye hain.
// Premium aur 2-Din WhatsApp Connect ab sirf Abdul MD Referral System (.ref / .redeem) se milta hai.
'use strict'

module.exports = {
  enabled: () => false,
  createOrder: async () => { throw new Error('Indonesian payment methods band kar diye gaye hain. Premium ke liye .ref istemal karein.') },
  checkOrder: async () => null,
  cancelOrder: async () => false,
  listPending: () => [],
  startPoller: () => {},
  stopPoller: () => {}
}
