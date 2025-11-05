// models/ShippingBill.model.js
const mongoose = require('mongoose');

const sbDetailsSchema = new mongoose.Schema({
    shippingBillNo: { type: String, required: true, unique: true, index: true },
    shippingBillDate: { type: String },
    leoDate: { type: String },
    dueDate: { type: String },
    portCode: { type: String, index: true },
    exportAgency: String,
    formNo: String,
    adCode: String,
    ieCode: { type: String, index: true },
    message: String
}, { timestamps: true });

module.exports = mongoose.model('sb_details', sbDetailsSchema);
