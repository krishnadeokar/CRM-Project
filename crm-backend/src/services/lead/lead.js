const Lead = require('../../models/Lead');
const Product = require('../../models/Product');
const LeadProduct = require('../../models/LeadProduct');
const Application = require('../../models/Application');
const User = require('../../models/User');

/**
 * Create a new lead with a mandatory product association.
 * If productId is provided, uses that product.
 * If not, defaults to the oldest product in the system.
 * Also creates a LeadProduct mapping.
 * @param {Object} leadData - Lead fields + optional productId
 * @returns {Object} Created lead with leadProduct
 */
const createLead = async (leadData) => {
    const { productId, ...leadFields } = leadData;

    let selectedProductId = productId;

    // If no product specified, pick the oldest product
    if (!selectedProductId) {
        const oldestProduct = await Product.findOne({}).sort({ createdAt: 1 });
        if (!oldestProduct) {
            const error = new Error('No products exist. Please create a product first.');
            error.statusCode = 400;
            throw error;
        }
        selectedProductId = oldestProduct._id;
    } else {
        // Verify the provided product exists
        const product = await Product.findById(selectedProductId);
        if (!product) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
    }

    // Create the lead
    const lead = await Lead.create(leadFields);

    // Create LeadProduct mapping
    const leadProduct = await LeadProduct.create({
        leadId: lead._id,
        productId: selectedProductId
    });

    return { lead, leadProduct };
};

/**
 * Get all leads, optionally filtered by assignedTo for Agents
 * @param {Object} user - The requesting user (from auth middleware)
 * @returns {Array} List of leads
 */
const getLeads = async (user) => {
    let query = {};

    if (user.role === 'Agent') {
        query.assignedTo = user._id;
    }

    return await Lead.find(query)
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 });
};

/**
 * Get role-specific leads for the logged-in user.
 * Admin  → all leads
 * Manager → leads assigned to agents under them
 * Agent  → leads assigned to them
 * @param {Object} user - The authenticated user
 * @returns {Array} List of leads
 */
const getMyLeads = async (user) => {
    let query = {};

    if (user.role === 'Agent') {
        query.assignedTo = user._id;
    } else if (user.role === 'Manager') {
        // Find all agents under this manager
        const agents = await User.find({ managerId: user._id, role: 'Agent' }).select('_id');
        const agentIds = agents.map(a => a._id);
        agentIds.push(user._id); // include manager's own leads
        query.assignedTo = { $in: agentIds };
    }
    // Admin: no filter — returns all leads

    return await Lead.find(query)
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 });
};

/**
 * Get a single lead by ID
 * @param {string} id
 * @returns {Object|null} Lead or null
 */
const getLeadById = async (id) => {
    const lead = await Lead.findById(id)
        .populate('assignedTo', 'name email');

    if (!lead) {
        const error = new Error('Lead not found');
        error.statusCode = 404;
        throw error;
    }

    return lead;
};

/**
 * Update a lead by ID
 * @param {string} id
 * @param {Object} updateData
 * @returns {Object} Updated lead
 */
const updateLead = async (id, updateData) => {
    const lead = await Lead.findById(id);

    if (!lead) {
        const error = new Error('Lead not found');
        error.statusCode = 404;
        throw error;
    }

    // Evaluate the boolean explicitly
    const isConverted = updateData.status === 'Converted' || updateData.status === 'converted';

    // Construct the explicit payload manually to guarantee Mongoose triggers the boolean update
    const finalUpdate = { ...updateData };

    // Mongoose enum strictly expects "Converted" with a capital C
    if (isConverted) {
        finalUpdate.status = 'Converted';
        finalUpdate.convertedToCustomer = true;
    } else {
        finalUpdate.convertedToCustomer = false;
    }

    const updatedLead = await Lead.findByIdAndUpdate(
        id,
        { $set: finalUpdate },
        { new: true, runValidators: true }
    );

    return updatedLead;
};

/**
 * Delete a lead by ID
 * @param {string} id
 * @returns {void}
 */
const deleteLead = async (id) => {
    const lead = await Lead.findById(id);

    if (!lead) {
        const error = new Error('Lead not found');
        error.statusCode = 404;
        throw error;
    }

    await lead.deleteOne();
};

/**
 * Assign a lead to an agent
 * @param {string} leadId
 * @param {string} agentId
 * @param {Object} requestingUser - The user making the request
 * @returns {Object} Updated lead
 */
const assignLead = async (leadId, agentId, requestingUser) => {
    const lead = await Lead.findById(leadId);

    if (!lead) {
        const error = new Error('Lead not found');
        error.statusCode = 404;
        throw error;
    }

    // Validate the agent exists and is an Agent
    const agent = await User.findById(agentId);
    if (!agent) {
        const error = new Error('Agent not found');
        error.statusCode = 404;
        throw error;
    }
    if (agent.role !== 'Agent') {
        const error = new Error('User is not an Agent');
        error.statusCode = 400;
        throw error;
    }

    // Manager can only assign to their own agents
    if (requestingUser.role === 'Manager') {
        if (!agent.managerId || agent.managerId.toString() !== requestingUser._id.toString()) {
            const error = new Error('You can only assign leads to your own agents');
            error.statusCode = 403;
            throw error;
        }
    }

    lead.assignedTo = agentId;
    await lead.save();

    return await Lead.findById(leadId).populate('assignedTo', 'name email');
};

const getLeadDetails = require('./getLeadDetails');

/**
 * Update lead status
 * @param {string} id - Lead ID
 * @param {string} status - New status
 * @returns {Object} Updated lead details
 */
const updateLeadStatus = async (id, status) => {
    const lead = await Lead.findById(id);
    if (!lead) {
        const error = new Error('Lead not found');
        error.statusCode = 404;
        throw error;
    }

    lead.status = status;

    if (status === 'Converted') {
        lead.convertedToCustomer = true;
    }

    await lead.save();
    return await getLeadDetails(id);
};

/**
 * Add an interested product to a lead
 * @param {string} leadId
 * @param {string} productId
 * @returns {Object} Updated lead
 */
const addInterestedProduct = async (leadId, productId) => {
    const lead = await Lead.findById(leadId);
    if (!lead) {
        const error = new Error('Lead not found');
        error.statusCode = 404;
        throw error;
    }

    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    const exists = lead.interestedProducts.some(id => id.toString() === productId);
    if (!exists) {
        lead.interestedProducts.push(productId);
        await lead.save();
    }

    // Create LeadProduct entry if not exists
    const existingLeadProduct = await LeadProduct.findOne({ leadId, productId });
    if (!existingLeadProduct) {
        await LeadProduct.create({
            leadId,
            productId,
            status: 'New'
        });
    }

    return await getLeadDetails(leadId);
};

module.exports = {
    createLead,
    getLeads,
    getMyLeads,
    getLeadById,
    updateLead,
    deleteLead,
    assignLead,
    getLeadDetails,
    updateLeadStatus,
    addInterestedProduct
};

