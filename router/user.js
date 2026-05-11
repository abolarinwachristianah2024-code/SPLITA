const router = require("express").Router()
const { createUser, updateProfile, verifyEmail, login, resendEmail, forgotPassword, resetPassword, changePassword, loginWithGoogle, getAllUsers, deleteUser } = require('../controller/user');
const { authentication, adminAuth } = require("../middlewares/auth");
const { profile, loginProfile } = require("../middlewares/passport")

const { upload } = require('../middlewares/multer')
const { signUpValidator, changePasswordValidator, resetPasswordValidator } = require('../middlewares/validator');

router.post("/user", signUpValidator, createUser);
router.put('/users/:id', upload.single('profilePicture'), updateProfile)
router.post('/user/check', verifyEmail)
router.post('/login', login)
router.post('/otp', resendEmail)

router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPasswordValidator, resetPassword)
router.post('/change-password', authentication, changePasswordValidator, changePassword)

router.get('/auth/google', profile)
router.get('/auth/google/callback', loginProfile, loginWithGoogle)

router.get('/users', authentication, adminAuth, getAllUsers)
router.delete('/user/:id', authentication, adminAuth, deleteUser)

module.exports = router

// upload.single('profilePicture')