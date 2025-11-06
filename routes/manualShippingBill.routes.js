
const express = require('express');
const { createManualShippingBillsController, getManualShippingBillController } = require('../controller/manualShippingBill.controller');
const router = express.Router();

router.post('/', createManualShippingBillsController);

router.get('/', getManualShippingBillController)

module.exports = router;
