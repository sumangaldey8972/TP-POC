// routes/shippingBillRoutes.js
const express = require('express');
const { importSbDetailsController, getShippingBillsWithInvoicesController } = require('../controller/sbDetails.controller');
const router = express.Router();

router.post('/', importSbDetailsController);

router.get('/', getShippingBillsWithInvoicesController)

module.exports = router;
