const leadService = require('../services/lead/lead');

// @desc    Create a lead
// @route   POST /api/leads
// @access  Private
const createLead = async (req, res) => {
    try {
        const lead = await leadService.createLead(req.body);
        res.status(201).json(lead);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get all leads
// @route   GET /api/leads
// @access  Private
const getLeads = async (req, res) => {
    try {
        const leads = await leadService.getLeads(req.user);
        res.json(leads);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get role-specific leads for logged-in user
// @route   GET /api/leads/my-leads
// @access  Private
const getMyLeads = async (req, res) => {
    try {
        const leads = await leadService.getMyLeads(req.user);
        res.json(leads);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get single lead
// @route   GET /api/leads/:id
// @access  Private
const getLeadById = async (req, res) => {
    try {
        const lead = await leadService.getLeadById(req.params.id);
        res.json(lead);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Update a lead
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = async (req, res) => {
    try {
        const updatedLead = await leadService.updateLead(req.params.id, req.body);
        res.json(updatedLead);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Delete a lead
// @route   DELETE /api/leads/:id
// @access  Private/Admin/Manager
const deleteLead = async (req, res) => {
    try {
        await leadService.deleteLead(req.params.id);
        res.json({ message: 'Lead removed' });
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Assign a lead to an agent
// @route   PUT /api/leads/:id/assign
// @access  Private/Admin/Manager
const assignLead = async (req, res) => {
    try {
        const { agentId } = req.body;
        const lead = await leadService.assignLead(req.params.id, agentId, req.user);
        res.json(lead);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get lead with all related data (products, call logs, agent, applications)
// @route   GET /api/leads/:id/details
// @access  Private
const getLeadDetails = async (req, res) => {
    try {
        const lead = await leadService.getLeadDetails(req.params.id);
        res.json(lead);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Update lead status (with conversion trigger)
// @route   PUT /api/leads/:id/status
// @access  Private
const updateLeadStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const lead = await leadService.updateLeadStatus(req.params.id, status);
        res.json(lead);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};



// @desc    Add interested product to lead
// @route   POST /api/leads/:id/products
// @access  Private
const addInterestedProduct = async (req, res) => {
    try {
        const { productId } = req.body;
        const lead = await leadService.addInterestedProduct(req.params.id, productId);
        res.json(lead);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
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