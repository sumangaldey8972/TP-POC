const assignmentDetailsModel = require("../models/assignmentDetails.model");

const createAssignmentDetailsQuery = async (details) => {
    try {
        if (details.length === 0) {
            return {
                status: false,
                statusCode: 400,
                message: "DTAssignment array is required for this operation"
            }
        }
        const referenceNos = details.map(d => d.GRSReferenceNo);

        // find existing records
        const existing = await assignmentDetailsModel.find({
            GRSReferenceNo: { $in: referenceNos }
        }).select("GRSReferenceNo -_id");

        const existingNos = new Set(existing.map(e => e.GRSReferenceNo));

        const newRecords = details.filter(
            d => !existingNos.has(d.GRSReferenceNo)
        );

        let insertedDocs = [];
        if (newRecords.length > 0) {
            insertedDocs = await assignmentDetailsModel.insertMany(newRecords, { ordered: false });
        }

        return {
            status: true,
            statusCode: 200,
            message: `${insertedDocs.length} new records inserted, ${existingNos.size} ignored.`,
            insertedCount: insertedDocs.length,
            ignoredCount: existingNos.size,
            insertedDocs
        };

    } catch (error) {
        console.error("Error inserting assignment details:", error);
        return {
            status: false,
            statusCode: 500,
            message: error.message
        };
    }
};

const getDtAssignmentDetailsQuery = async () => {
    try {

        const dtAssignmentList = await assignmentDetailsModel.find()

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully",
            dtAssignmentList
        }

    } catch (error) {
        return {
            status: false,
            statusCode: 500,
            message: error.message
        }
    }
}

module.exports = { createAssignmentDetailsQuery, getDtAssignmentDetailsQuery };


