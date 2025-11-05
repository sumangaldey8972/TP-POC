
const mongoose = require('mongoose');
const sbDetails = require('../models/sbDetails');
const invoiceModel = require('../models/invoice.model');

/**
 * Insert shipping bills + invoices.
 * - details: array of shipping bill objects (each may have invoiceList array)
 * Returns summary object with counts and inserted docs (IDs).
 */
async function upsertShippingBillsWithInvoices(details = []) {

    console.log({ details })

    if (!Array.isArray(details) || details.length === 0) {
        return { status: true, insertedBills: 0, insertedInvoices: 0, ignoredBills: 0, ignoredInvoices: 0 };
    }

    // 1. Normalize / dedupe incoming payload by shippingBillNo
    const shippingBillMap = new Map(); // shippingBillNo => shippingBillObj (last wins)
    for (const item of details) {
        if (!item || !item.shippingBillNo) continue;
        const normalize = { ...item };
        normalize.shippingBillDate = item.shippingBillDate;
        normalize.leoDate = item.leoDate;
        normalize.dueDate = item.dueDate;
        // normalize invoices
        if (Array.isArray(item.invoiceList)) {
            normalize.invoiceList = item.invoiceList.map(inv => ({
                ...inv,
                invoiceDate: inv.invoiceDate,
                exportBillValue: inv.exportBillValue
            }));
        } else {
            normalize.invoiceList = [];
        }

        // keep first occurrence (or last if you prefer)
        if (!shippingBillMap.has(item.shippingBillNo)) {
            shippingBillMap.set(item.shippingBillNo, normalize);
        }
    }

    const uniqueBills = Array.from(shippingBillMap.values());
    const billNos = uniqueBills.map(b => b.shippingBillNo);

    // 2. Query DB for existing shipping bills
    const existingBills = await sbDetails.find({ shippingBillNo: { $in: billNos } })
        .select('shippingBillNo -_id')
        .lean();
    const existingBillNos = new Set(existingBills.map(b => b.shippingBillNo));

    // 3. Prepare new shipping bills for insert
    const billsToInsert = uniqueBills.filter(b => !existingBillNos.has(b.shippingBillNo))
        .map(b => ({
            shippingBillNo: b.shippingBillNo,
            shippingBillDate: b.shippingBillDate,
            leoDate: b.leoDate,
            dueDate: b.dueDate,
            portCode: b.portCode,
            exportAgency: b.exportAgency,
            formNo: b.formNo,
            adCode: b.adCode,
            ieCode: b.ieCode,
            message: b.message
        }));

    // 4. Prepare invoices payload (dedupe by shippingBillNo + invoiceNo within payload)
    const invoiceKeySet = new Set(); // "shippingBillNo|invoiceNo"
    const allIncomingInvoices = []; // candidates to insert
    for (const bill of uniqueBills) {
        if (!Array.isArray(bill.invoiceList)) continue;
        for (const inv of bill.invoiceList) {
            if (!inv || !inv.invoiceNo) continue;
            const key = `${bill.shippingBillNo}|${inv.invoiceNo}`;
            if (invoiceKeySet.has(key)) continue; // duplicate in payload
            invoiceKeySet.add(key);
            allIncomingInvoices.push({
                shippingBillNo: bill.shippingBillNo,
                invoiceNo: inv.invoiceNo,
                fobCurrencyCode: inv.fobCurrencyCode,
                exportBillValue: inv.exportBillValue,
                exportType: inv.exportType,
                invoiceDate: inv.invoiceDate
            });
        }
    }

    // 5. Query DB for existing invoices for the keys we have
    const invoiceFilters = allIncomingInvoices.map(inv => ({
        shippingBillNo: inv.shippingBillNo,
        invoiceNo: inv.invoiceNo
    }));
    // To avoid a huge $or, query by grouped shippingBillNo and invoiceNo using $in pairs: use a single query with $or only when small,
    // Otherwise query all existing invoice docs where shippingBillNo in set and then filter client-side.
    const shippingBillNosForInvoices = [...new Set(allIncomingInvoices.map(i => i.shippingBillNo))];
    const existingInvoices = await invoiceModel.find({ shippingBillNo: { $in: shippingBillNosForInvoices } })
        .select('shippingBillNo invoiceNo -_id')
        .lean();

    const existingInvoiceKeySet = new Set(existingInvoices.map(i => `${i.shippingBillNo}|${i.invoiceNo}`));

    // 6. Filter new invoices (not existing)
    const invoicesToInsert = allIncomingInvoices.filter(inv => !existingInvoiceKeySet.has(`${inv.shippingBillNo}|${inv.invoiceNo}`));

    // 7. Insert using transaction if available (recommended). Falls back to non-transactional if session not supported.
    const session = await mongoose.startSession();
    let insertedBillsCount = 0;
    let insertedInvoicesCount = 0;
    try {
        session.startTransaction();
        if (billsToInsert.length > 0) {
            const insertedBills = await sbDetails.insertMany(billsToInsert, { ordered: false, session });
            insertedBillsCount = insertedBills.length;
        }

        if (invoicesToInsert.length > 0) {
            // batch insert invoices. Might be large; break into chunks to avoid very large ops.
            const CHUNK = 1000;
            for (let i = 0; i < invoicesToInsert.length; i += CHUNK) {
                const chunk = invoicesToInsert.slice(i, i + CHUNK);
                const inserted = await invoiceModel.insertMany(chunk, { ordered: false, session });
                insertedInvoicesCount += inserted.length;
            }
        }

        await session.commitTransaction();
    } catch (err) {
        // If error occurs, abort transaction and return counts so far as 0 (since transaction aborted).
        await session.abortTransaction();
        // If transaction not supported in your env, insertMany without session was used above and error could be duplicate key due to race.
        session.endSession();
        throw err;
    } finally {
        session.endSession();
    }

    // 8. Compute ignored counts
    const ignoredBills = uniqueBills.length - insertedBillsCount;
    const ignoredInvoices = (allIncomingInvoices.length - insertedInvoicesCount);

    return {
        status: true,
        insertedBills: insertedBillsCount,
        ignoredBills,
        totalUniqueBillsInPayload: uniqueBills.length,
        insertedInvoices: insertedInvoicesCount,
        ignoredInvoices,
        totalUniqueInvoicesInPayload: allIncomingInvoices.length
    };
}


async function getShippingBillsWithInvoicesQuery(filters = {}) {
    try {
        // Build filter query for shipping bills
        const query = {};

        // Aggregation pipeline
        const data = await sbDetails.aggregate([
            { $match: query },
            {
                $lookup: {
                    from: invoiceModel.collection.name, // dynamically get invoices collection name
                    localField: "shippingBillNo",
                    foreignField: "shippingBillNo",
                    as: "invoiceList"
                }
            },
            {
                $project: {
                    _id: 0,
                    adCode: 1,
                    ieCode: 1,
                    exportAgency: 1,
                    portCode: 1,
                    formNo: 1,
                    shippingBillNo: 1,
                    shippingBillDate: 1,
                    leoDate: 1,
                    dueDate: 1,
                    message: 1,
                    invoiceList: {
                        invoiceNo: 1,
                        fobCurrencyCode: 1,
                        exportBillValue: 1,
                        exportType: 1,
                        invoiceDate: 1
                    }
                }
            },
            { $sort: { shippingBillDate: -1 } } // latest first
        ]);

        return {
            status: true,
            statusCode: 200,
            count: data.length,
            data
        };
    } catch (error) {
        console.error("getShippingBillsWithInvoices error:", error);
        return {
            status: false,
            statusCode: 500,
            message: error.message
        };
    }
}


module.exports = {
    upsertShippingBillsWithInvoices,
    getShippingBillsWithInvoicesQuery
};
