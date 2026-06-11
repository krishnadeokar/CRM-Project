const mongoose = require('mongoose');
const Lead = require('../../models/Lead');

/**
 * Get full lead details with all related data using MongoDB aggregation.
 * Each leadProduct now includes its associated application (if any).
 * @param {string} id - Lead ID
 * @returns {Object} Lead with all related data
 */
const getLeadDetails = async (id) => {
    const leadObjectId = new mongoose.Types.ObjectId(id);

    const result = await Lead.aggregate([
        // Match the specific lead
        { $match: { _id: leadObjectId } },

        // Lookup assigned agent details
        {
            $lookup: {
                from: 'users',
                localField: 'assignedTo',
                foreignField: '_id',
                as: 'assignedAgent',
                pipeline: [
                    { $project: { name: 1, email: 1, role: 1 } }
                ]
            }
        },
        { $unwind: { path: '$assignedAgent', preserveNullAndEmptyArrays: true } },

        // Lookup lead-product mappings with nested product AND application
        {
            $lookup: {
                from: 'leadproducts',
                localField: '_id',
                foreignField: 'leadId',
                as: 'leadProducts',
                pipeline: [
                    // Nested lookup: get product details
                    {
                        $lookup: {
                            from: 'products',
                            localField: 'productId',
                            foreignField: '_id',
                            as: 'product'
                        }
                    },
                    { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
                    // Nested lookup: get application for this lead-product
                    {
                        $lookup: {
                            from: 'applications',
                            localField: '_id',
                            foreignField: 'leadProductId',
                            as: 'application'
                        }
                    },
                    { $unwind: { path: '$application', preserveNullAndEmptyArrays: true } }
                ]
            }
        },

        // Lookup interested products
        {
            $lookup: {
                from: 'products',
                localField: 'interestedProducts',
                foreignField: '_id',
                as: 'interestedProductDetails'
            }
        },

        // Lookup call logs for this lead
        {
            $lookup: {
                from: 'calllogs',
                localField: '_id',
                foreignField: 'leadId',
                as: 'callLogs',
                pipeline: [
                    { $sort: { createdAt: -1 } },
                    {
                        $lookup: {
                            from: 'users',
                            localField: 'agentId',
                            foreignField: '_id',
                            as: 'agent',
                            pipeline: [
                                { $project: { name: 1, email: 1 } }
                            ]
                        }
                    },
                    { $unwind: { path: '$agent', preserveNullAndEmptyArrays: true } }
                ]
            }
        },

        // Lookup applications for this lead (top-level list)
        {
            $lookup: {
                from: 'applications',
                localField: '_id',
                foreignField: 'leadId',
                as: 'applications'
            }
        }
    ]);

    if (!result || result.length === 0) {
        const error = new Error('Lead not found');
        error.statusCode = 404;
        throw error;
    }

    return result[0];
};

module.exports = getLeadDetails;
