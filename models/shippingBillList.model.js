const { default: mongoose } = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2")
const mongoosePaginate = require("mongoose-paginate-v2")

const shippingBillList = new mongoose.Schema({
    shippingBillNo: { type: String, required: true, unique: true },
    shippingDate: { type: String, required: true },
    portCode: { type: String, required: true }
})


shippingBillList.plugin(aggregatePaginate)
shippingBillList.plugin(mongoosePaginate)

module.exports = mongoose.model("shipping_bills", shippingBillList)