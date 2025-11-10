const express = require("express")
const { authController } = require("../controller/auth.controller")
const { commonErrors } = require("../errors/error")
const router = express.Router()

router.post('/sign-in', authController)

router.use(commonErrors)

module.exports = router