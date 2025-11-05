const { createAssignmentDetailsQuery, getDtAssignmentDetailsQuery } = require("../query/assignmentDetails.query")



const createAssignmentDetailsController = async (req, res, next) => {
    try {

        if (!req.body.AssignmentDetails || !req.body.AssignmentDetails.DTAssignment) {
            return res.send({
                status: false,
                statusCode: 400,
                message: "DTAssignment is required"
            })
        }

        const response = await createAssignmentDetailsQuery(req.body.AssignmentDetails.DTAssignment || [])
        return res.send(response)
    } catch (error) {
        next(error)
    }
}


const getDtAssignmentDetailsController = async (req, res, next) => {
    try {
        const response = await getDtAssignmentDetailsQuery()
        return res.send(response)
    } catch (error) {
        next(error)
    }
}

module.exports = {
    createAssignmentDetailsController,
    getDtAssignmentDetailsController
}