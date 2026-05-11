const router = require('express').Router()

const { initializePayment, verifyPayment, getAllPaymentsByUser } = require('../controller/payment')
const { authentication } = require('../middlewares/auth')

router.post('/make-payment/:groupId', authentication, initializePayment)
router.get('/verify-payment', authentication, verifyPayment)
router.get('/all-payments', authentication, getAllPaymentsByUser)

module.exports = router