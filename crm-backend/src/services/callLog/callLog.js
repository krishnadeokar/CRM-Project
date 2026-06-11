const CallLog = require('../../models/CallLog');

/**
 * Create a new call log
 * @param {Object} callLogData - { leadId, agentId, notes, followupDate, leadProductId }
 * @returns {Object} Created call log
 */
const createCallLog = async ({ leadId, agentId, notes, followupDate, leadProductId }) => {
    return await CallLog.create({
        leadId,
        agentId,
        notes,
        followupDate,
        leadProductId
    });
};

/**
 * Get all call logs for a specific lead
 * @param {string} leadId
 * @returns {Array} List of call logs
 */
const getCallLogsByLead = async (leadId) => {
    return await CallLog.find({ leadId })
        .populate('agentId', 'name')
        .sort({ createdAt: -1 });
};

/**
 * Get all call logs for a specific lead-product
 * @param {string} leadProductId
 * @returns {Array} List of call logs
 */
const getCallLogsByLeadProduct = async (leadProductId) => {
    return await CallLog.find({ leadProductId })
        .populate('agentId', 'name')
        .sort({ createdAt: -1 });
};

/**
 * Update a call log by ID
 * @param {string} id
 * @param {Object} updateData - { notes, followupDate }
 * @returns {Object} Updated call log
 */
const updateCallLog = async (id, updateData) => {
    const callLog = await CallLog.findById(id);
    if (!callLog) {
        const error = new Error('Call log not found');
        error.statusCode = 404;
        throw error;
    }

    if (updateData.notes !== undefined) callLog.notes = updateData.notes;
    if (updateData.followupDate !== undefined) callLog.followupDate = updateData.followupDate;

    await callLog.save();
    return await CallLog.findById(id).populate('agentId', 'name');
};

module.exports = {
    createCallLog,
    getCallLogsByLead,
    getCallLogsByLeadProduct,
    updateCallLog
};
