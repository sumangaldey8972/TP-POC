const shippingBillListModel = require("../models/shippingBillList.model");

const createShippingBillsQuery = async (details) => {
    try {
        // Remove duplicates within the incoming payload (based on shippingBillNo)
        const uniquePayload = Array.from(
            new Map(details.map(item => [item.shippingBillNo, item])).values()
        );

        const billNos = uniquePayload.map(item => item.shippingBillNo);

        // Find existing bills already in DB
        const existing = await shippingBillListModel
            .find({ shippingBillNo: { $in: billNos } })
            .select("shippingBillNo -_id")
            .lean();

        const existingNos = existing.map(item => item.shippingBillNo);

        // Filter only new entries
        const newEntries = uniquePayload.filter(
            item => !existingNos.includes(item.shippingBillNo)
        );

        let insertedDocs = [];
        if (newEntries.length > 0) {
            // Insert new ones only — ignore errors if duplicates slip through (rare race condition)
            insertedDocs = await shippingBillListModel.insertMany(newEntries, { ordered: false });
        }

        // 5️⃣ Summary
        const ignoredFromPayload = details.length - uniquePayload.length;
        const ignoredFromDB = existingNos.length;
        const totalIgnored = ignoredFromPayload + ignoredFromDB;

        return {
            status: true,
            statusCode: 200,
            message: `${insertedDocs.length} entries inserted, ${totalIgnored} ignored (${ignoredFromPayload} duplicates in payload, ${ignoredFromDB} already in DB).`,
            insertedCount: insertedDocs.length,
            ignoredInPayload: ignoredFromPayload,
            ignoredInDB: ignoredFromDB,
            insertedDocs
        };

    } catch (error) {
        console.error("Insert error:", error.message);
        return {
            status: false,
            statusCode: 500,
            message: error.message
        };
    }
};


const getShippingBillsQuery = async (page, limit) => {
    try {

        const options = {
            page: page,
            limit: limit
        }

        const filter = {}

        const shippingBillList = await shippingBillListModel.paginate(filter, options)

        return {
            status: true,
            statusCode: 200,
            message: "Date fetched successfully",
            shippingBillList
        }

    } catch (error) {
        return {
            status: false,
            statusCode: 500,
            message: error.message
        }
    }
}

module.exports = {
    createShippingBillsQuery,
    getShippingBillsQuery
};
