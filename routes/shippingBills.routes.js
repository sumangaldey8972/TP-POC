const express = require("express")
const { commonErrors } = require("../errors/error")
const { createShippingBillsController, getShippingBillsController } = require("../controller/shippingBills.controller")
const router = express.Router()

router.post('/', createShippingBillsController)

router.get('/', getShippingBillsController)

router.use(commonErrors)

module.exports = router