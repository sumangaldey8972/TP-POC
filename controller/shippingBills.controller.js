const { createShippingBillsQuery, getShippingBillsQuery } = require("../query/shippingBills.query")


const createShippingBillsController = async (req, res, next) => {
    try {
        console.log(req.body.shippingbillList)
        const response = await createShippingBillsQuery(req.body.shippingbillList)
        return res.send(response)

    } catch (error) {
        next(error)
    }
}


const getShippingBillsController = async (req, res, next) => {
    try {
        const { page, limit } = req.query

        const response = await getShippingBillsQuery(Number(page) || 1, Number(limit) || 10)
        return res.send(response)
    } catch (error) {
        next(error)
    }
}

module.exports = {
    createShippingBillsController,
    getShippingBillsController
}