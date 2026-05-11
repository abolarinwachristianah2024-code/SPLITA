const router = require("express").Router()

const { createGroup, getAll, getOne, removeMemberFromGroup } = require('../controller/group');
const { authentication } = require("../middlewares/auth");
const { groupSignUp } = require("../middlewares/validator");

router.post('/', authentication, groupSignUp, createGroup)
router.get('/', authentication, getAll)
router.get('/oneGroup/:id', authentication, getOne)
router.patch('/:groupId/:memberId', authentication, removeMemberFromGroup)


module.exports = router