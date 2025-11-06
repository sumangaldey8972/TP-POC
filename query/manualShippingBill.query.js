const manualShippingBillModel = require("../models/manualShippingBill.model");

const createManualShippingBillsQuery = async (billList) => {
    try {
        console.log("Incoming billList:", billList.length);

        if (!Array.isArray(billList) || billList.length === 0) {
            return {
                status: false,
                statusCode: 400,
                message: "Bill list must be a non-empty array."
            };
        }

        const shippingNos = billList.map(bill => bill.shippingBillNo);
        const existing = await manualShippingBillModel.find({
            shippingBillNo: { $in: shippingNos }
        }).select("shippingBillNo -_id");

        console.log("Existing in DB:", existing);

        const existingNos = new Set(existing.map(e => e.shippingBillNo));
        const newBills = billList.filter(bill => !existingNos.has(bill.shippingBillNo));

        console.log("New bills to insert:", newBills.length);

        let inserted = [];
        if (newBills.length > 0) {
            try {
                inserted = await manualShippingBillModel.insertMany(newBills, { ordered: false });
            } catch (err) {
                console.error("insertMany error:", err);
            }
        }

        return {
            status: true,
            statusCode: 200,
            message: `${inserted.length} new bills inserted, ${existingNos.size} ignored.`,
            insertedCount: inserted.length,
            ignoredCount: existingNos.size,
            inserted
        };
    } catch (error) {
        console.error("Error inserting manual shipping bills:", error);
        return {
            status: false,
            statusCode: 500,
            message: error.message
        };
    }
};



const getManualShippingBillQuery = async () => {
    try {

        const cityBankShippingBills = await manualShippingBillModel.find()

        return {
            status: true,
            statusCode: 200,
            message: "Data Fetched successfully",
            cityBankShippingBills
        }

    } catch (error) {
        return {
            status: false,
            statusCode: 500,
            message: error.message
        }
    }
}


module.exports = { createManualShippingBillsQuery, getManualShippingBillQuery };
