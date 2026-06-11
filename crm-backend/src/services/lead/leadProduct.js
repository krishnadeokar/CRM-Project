const mongoose = require('mongoose');
const LeadProduct = require('../../models/LeadProduct');
const CallLog = require('../../models/CallLog');
const { leadProductStatuses } = require('../../constants/statuses');
const User = require('../../models/User');

/**
 * Get lead-product list with role-based filtering.
 * Admin  → all lead-products
 * Manager → lead-products assigned to their agents
 * Agent  → lead-products assigned to them
 * @param {Object} user - The authenticated user
 * @returns {Array} List of lead-products
 */
const getLeadProductList = async (user) => {
    let matchStage = {};

    if (user.role === 'Agent') {
        matchStage.assignedTo = new mongoose.Types.ObjectId(user._id);
    } else if (user.role === 'Manager') {
        const agents = await User.find({ managerId: user._id, role: 'Agent' }).select('_id');
        const agentIds = agents.map(a => a._id);
        agentIds.push(user._id); // include manager's own lead-products
        matchStage.assignedTo = { $in: agentIds };
    }
    // Admin: no filter

    const results = await LeadProduct.aggregate([
        { $match: matchStage },
        { $sort: { createdAt: -1 } },

        // Populate lead
        {
            $lookup: {
                from: 'leads',
                localField: 'leadId',
                foreignField: '_id',
                as: 'lead',
                pipeline: [
                    { $project: { name: 1, phone: 1, email: 1, source: 1, status: 1 } }
                ]
            }
        },
        { $unwind: { path: '$lead', preserveNullAndEmptyArrays: true } },

        // Populate product
        {
            $lookup: {
                from: 'products',
                localField: 'productId',
                foreignField: '_id',
                as: 'product',
                pipeline: [
                    { $project: { name: 1, price: 1 } }
                ]
            }
        },
        { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },

        // Populate assignedTo
        {
            $lookup: {
                from: 'users',
                localField: 'assignedTo',
                foreignField: '_id',
                as: 'assignedAgent',
                pipeline: [
                    { $project: { name: 1, email: 1 } }
                ]
            }
        },
        { $unwind: { path: '$assignedAgent', preserveNullAndEmptyArrays: true } },

        // Populate application (if exists)
        {
            $lookup: {
                from: 'applications',
                localField: '_id',
                foreignField: 'leadProductId',
                as: 'application',
                pipeline: [
                    { $project: { status: 1, amount: 1 } }
                ]
            }
        },
        { $unwind: { path: '$application', preserveNullAndEmptyArrays: true } },

        // Count call logs + get last one
        {
            $lookup: {
                from: 'calllogs',
                localField: '_id',
                foreignField: 'leadProductId',
                as: 'callLogs',
                pipeline: [
                    { $sort: { createdAt: -1 } }
                ]
            }
        },
        {
            $addFields: {
                callLogCount: { $size: '$callLogs' },
                lastCallLog: { $arrayElemAt: ['$callLogs', 0] }
            }
        },
        {
            $project: {
                callLogs: 0 // drop the full array, keep count + last
            }
        }
    ]);

    return results;
};

/**
 * Get full detail for a single lead-product.
 * Includes lead, product (full), assignedTo, application with documents, and all call logs.
 * @param {string} id - LeadProduct ID
 * @returns {Object} Full lead-product detail
 */
const getLeadProductDetail = async (id) => {
    const leadProductId = new mongoose.Types.ObjectId(id);

    const result = await LeadProduct.aggregate([
        { $match: { _id: leadProductId } },

        // Populate lead
        {
            $lookup: {
                from: 'leads',
                localField: 'leadId',
                foreignField: '_id',
                as: 'lead',
                pipeline: [
                    { $project: { name: 1, phone: 1, email: 1, source: 1, status: 1 } }
                ]
            }
        },
        { $unwind: { path: '$lead', preserveNullAndEmptyArrays: true } },

        // Populate product (full details)
        {
            $lookup: {
                from: 'products',
                localField: 'productId',
                foreignField: '_id',
                as: 'product',
                pipeline: [
                    { $project: { name: 1, price: 1, description: 1, location: 1, address: 1, properties: 1 } }
                ]
            }
        },
        { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },

        // Populate assignedTo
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

        // Populate application with nested documents
        {
            $lookup: {
                from: 'applications',
                localField: '_id',
                foreignField: 'leadProductId',
                as: 'application',
                pipeline: [
                    {
                        $lookup: {
                            from: 'documents',
                            localField: '_id',
                            foreignField: 'applicationId',
                            as: 'documents',
                            pipeline: [
                                { $project: { type: 1, url: 1, status: 1, createdAt: 1 } }
                            ]
                        }
                    }
                ]
            }
        },
        { $unwind: { path: '$application', preserveNullAndEmptyArrays: true } },

        // All call logs with agent info
        {
            $lookup: {
                from: 'calllogs',
                localField: '_id',
                foreignField: 'leadProductId',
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
                                { $project: { name: 1 } }
                            ]
                        }
                    },
                    { $unwind: { path: '$agent', preserveNullAndEmptyArrays: true } }
                ]
            }
        }
    ]);

    if (!result || result.length === 0) {
        const error = new Error('Lead product not found');
        error.statusCode = 404;
        throw error;
    }

    return result[0];
};

/**
 * Update lead-product status
 * @param {string} id - LeadProduct ID
 * @param {string} status - New status
 * @returns {Object} Updated lead-product
 */
const updateLeadProductStatus = async (id, status) => {
    if (!leadProductStatuses.includes(status)) {
        const error = new Error(`Invalid status. Must be one of: ${leadProductStatuses.join(', ')}`);
        error.statusCode = 400;
        throw error;
    }

    const leadProduct = await LeadProduct.findById(id);
    if (!leadProduct) {
        const error = new Error('Lead product not found');
        error.statusCode = 404;
        throw error;
    }

    leadProduct.status = status;
    await leadProduct.save();

    if (status.toLowerCase() === 'converted') {
        const Lead = require('../../models/Lead');
        const Product = require('../../models/Product');
        const { handleLeadConversion } = require('../onboarding/onboarding');
        const { createApplication } = require('../application/application');

        const lead = await Lead.findById(leadProduct.leadId);

        if (lead) {
            // Send onboarding email and ensure user exists
            const user = await handleLeadConversion(lead);

            // Explicitly mark lead as converted if it wasn't already
            if (!lead.convertedToCustomer) {
                lead.status = 'Converted';
                lead.convertedToCustomer = true;
                await lead.save();
            }

            // Get product amount
            let amount = 0;
            if (leadProduct.productId) {
                const product = await Product.findById(leadProduct.productId);
                if (product && product.price) {
                    amount = product.price;
                }
            }

            // Check if application already exists
            const Application = require('../../models/Application');
            const existingApp = await Application.findOne({ leadProductId: leadProduct._id });

            if (!existingApp) {
                // Create application
                await createApplication({
                    leadProductId: leadProduct._id,
                    amount,
                    leadId: lead._id,
                    userId: user._id
                });
            } else if (existingApp.userId?.toString() !== user._id.toString()) {
                // Link orphan application to the new customer user (happens during manual DB testing)
                existingApp.userId = user._id;
                await existingApp.save();
            }
        }
    }

    return leadProduct;
};

module.exports = { getLeadProductList, getLeadProductDetail, updateLeadProductStatus };
