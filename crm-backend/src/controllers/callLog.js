const callLogService = require('../services/callLog/callLog');

// @desc    Create a call log
// @route   POST /api/call-logs
// @access  Private
const createCallLog = async (req, res) => {
    try {
        const { leadId, notes, followupDate, leadProductId } = req.body;

        const callLog = await callLogService.createCallLog({
            leadId,
            agentId: req.user._id,
            notes,
            followupDate,
            leadProductId
        });

        res.status(201).json(callLog);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get call logs for a lead
// @route   GET /api/call-logs/lead/:leadId
// @access  Private
const getCallLogsByLead = async (req, res) => {
    try {
        const logs = await callLogService.getCallLogsByLead(req.params.leadId);
        res.json(logs);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get call logs for a lead-product
// @route   GET /api/call-logs/lead-product/:leadProductId
// @access  Private
const getCallLogsByLeadProduct = async (req, res) => {
    try {
        const logs = await callLogService.getCallLogsByLeadProduct(req.params.leadProductId);
        res.json(logs);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Update a call log
// @route   PUT /api/call-logs/:id
// @access  Private
const updateCallLog = async (req, res) => {
    try {
        const { notes, followupDate } = req.body;
        const callLog = await callLogService.updateCallLog(req.params.id, { notes, followupDate });
        res.json(callLog);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

module.exports = {
    createCallLog,
    getCallLogsByLead,
    getCallLogsByLeadProduct,
    updateCallLog
};
