// models/Invoice.model.js
const mongoose = require('mongoose');

const InvoiceSchema = new mongoose.Schema({
    shippingBillNo: { type: String, required: true, index: true },
    invoiceNo: { type: String, required: true, index: true },
    fobCurrencyCode: String,
    exportBillValue: { type: String },
    exportType: String,
    invoiceDate: { type: String }
}, { timestamps: true });

// ensure unique invoice per shipping bill
InvoiceSchema.index({ shippingBillNo: 1, invoiceNo: 1 }, { unique: true });

module.exports = mongoose.model('invoice', InvoiceSchema);
