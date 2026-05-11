const router = require("express").Router()

const { createRequest, rejectRequest, acceptRequest, allRequestForAdmin } = require("../controller/groupRequest")
const { authentication } = require("../middlewares/auth")

router.post('/request/:groupId', authentication, createRequest)
router.put('/request/:requestId', authentication, acceptRequest)
router.put('/request-decline/:requestId', authentication, rejectRequest)
router.put('/request-all/:groupId', authentication, allRequestForAdmin)

module.exports = router