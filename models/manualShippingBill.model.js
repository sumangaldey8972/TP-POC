const mongoose = require("mongoose");

const irmLineSchema = new mongoose.Schema({
    irmRefNo: { type: String },
    irmDate: { type: String },
    irmAmount: { type: Number },
    currency: { type: String }
}, { _id: false });

const remittanceSchema = new mongoose.Schema({
    senderRefNo: { type: String },
    remRef: { type: String },
    remitterName: { type: String },
    beneficiaryNameSwift: { type: String },
    net: { type: Number },
    remDate: { type: String },
    remitterRemarks: { type: String },
    detailsOfCharges: { type: String },
    charges: { type: Number },
    beneficiaryBankId: { type: String },
    instructed: { type: Number },
    currency: { type: String },
    irmLines: [irmLineSchema]
}, { _id: false });

const invoiceSchema = new mongoose.Schema({
    fobCurrencyCode: { type: String },
    remittanceList: [remittanceSchema]
}, { _id: false });

const manualShippingBillSchema = new mongoose.Schema({
    shippingBillNo: { type: String, required: true, unique: true },
    isManualUpload: { type: Boolean, default: false },
    bankName: { type: String },
    adCode: { type: String },
    ifscCode: { type: String },
    buyerName: { type: String },
    invoiceList: [invoiceSchema],
}, { timestamps: true });

module.exports = mongoose.model("ManualShippingBill", manualShippingBillSchema);
