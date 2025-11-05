
const express = require('express');
const { createAssignmentDetailsController, getDtAssignmentDetailsController } = require('../controller/assignmentDetails.controller');
const router = express.Router();

router.post('/', createAssignmentDetailsController);

router.get('/', getDtAssignmentDetailsController)


module.exports = router;
