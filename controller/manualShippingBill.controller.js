const { createManualShippingBillsQuery, getManualShippingBillQuery } = require("../query/manualShippingBill.query");

const createManualShippingBillsController = async (req, res, next) => {
    try {
        if (!req.body.data) {
            return res.status(400).send({
                status: false,
                statusCode: 400,
                message: "Manual Shipping bill list details is required for this operation"
            });
        }

        const response = await createManualShippingBillsQuery(req.body.data);
        return res.status(response.statusCode).send(response);
    } catch (error) {
        console.error("Controller error:", error);
        next(error);
    }
};


const getManualShippingBillController = async (req, res, next) => {
    try {

        const response = await getManualShippingBillQuery()
        return res.send(response)

    } catch (error) {
        next(error)
    }
}

module.exports = { createManualShippingBillsController, getManualShippingBillController };
