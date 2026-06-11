const Application = require('../../models/Application');
const Lead = require('../../models/Lead');
const LeadProduct = require('../../models/LeadProduct');
const User = require('../../models/User');
const Document = require('../../models/Document');

/**
 * Create a new application
 * @param {Object} applicationData - { leadProductId, amount, leadId, userId }
 * @returns {Object} Created application
 */
const createApplication = async ({ leadProductId, amount, leadId, userId }) => {
    // Verify lead exists
    const lead = await Lead.findById(leadId);
    if (!lead) {
        const error = new Error('Lead not found');
        error.statusCode = 404;
        throw error;
    }

    // Verify lead-product mapping exists
    const leadProduct = await LeadProduct.findById(leadProductId);
    if (!leadProduct) {
        const error = new Error('LeadProduct not found');
        error.statusCode = 404;
        throw error;
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    // Create the application
    const application = await Application.create({
        leadProductId,
        amount,
        leadId,
        userId
    });

    return application;
};

/**
 * Get all applications (role-filtered)
 * @param {Object} user - The requesting user
 * @returns {Array} List of applications
 */
const getApplications = async (user) => {
    let query = {};

    if (user.role === 'Customer') {
        query.userId = user._id;
    }

    return await Application.find(query)
        .populate('leadId', 'name email phone')
        .populate('userId', 'name email')
        .populate({
            path: 'leadProductId',
            populate: { path: 'productId', select: 'name description' }
        })
        .sort({ createdAt: -1 });
};

/**
 * Get a single application by ID
 * @param {string} id
 * @returns {Object} Application
 */
const getApplicationById = async (id) => {
    const application = await Application.findById(id)
        .populate('leadId', 'name email phone')
        .populate('userId', 'name email')
        .populate({
            path: 'leadProductId',
            populate: { path: 'productId', select: 'name description' }
        });

    if (!application) {
        const error = new Error('Application not found');
        error.statusCode = 404;
        throw error;
    }

    // Fetch associated documents
    const documents = await Document.find({ applicationId: id })
        .sort({ createdAt: -1 });

    // Ensure we can attach documents via toJSON or by spreading
    const appData = application.toJSON();
    appData.documents = documents;

    return appData;
};

/**
 * Update application status
 * @param {string} id
 * @param {string} status
 * @returns {Object} Updated application
 */
const updateApplicationStatus = async (id, status) => {
    const application = await Application.findById(id);

    if (!application) {
        const error = new Error('Application not found');
        error.statusCode = 404;
        throw error;
    }

    // Verify all documents are verified
    const documents = await Document.find({ applicationId: id });
    const allVerified = documents.length > 0 && documents.every(doc => doc.status === 'Verified');

    if (!allVerified) {
        const error = new Error('Application status can only be updated when all documents are verified');
        error.statusCode = 400;
        throw error;
    }

    application.status = status;
    await application.save();

    return application;
};

module.exports = {
    createApplication,
    getApplications,
    getApplicationById,
    updateApplicationStatus
};
