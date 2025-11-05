const { upsertShippingBillsWithInvoices, getShippingBillsWithInvoicesQuery } = require("../query/sbDetails.query");

async function importSbDetailsController(req, res, next) {
    try {
        const payload = req.body.fetchSuccess.shippingbillList || req.body.fetchSuccess.shippingBillList || [];
        const result = await upsertShippingBillsWithInvoices(payload);
        res.status(200).json({
            success: true,
            ...result
        });
    } catch (err) {
        console.error('Import error:', err);
        next(err)
    }
}


const getShippingBillsWithInvoicesController = async (req, res, next) => {
    try {
        const response = await getShippingBillsWithInvoicesQuery(req.query)
        return res.send(response)
    } catch (error) {
        next(error)
    }
}


module.exports = {
    importSbDetailsController,
    getShippingBillsWithInvoicesController
};
