const applicationService = require('../services/application/application');

// @desc    Create an application (converts lead to customer)
// @route   POST /api/applications
// @access  Private/Admin/Manager/Agent
const createApplication = async (req, res) => {
    try {
        const result = await applicationService.createApplication(req.body);
        res.status(201).json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get all applications
// @route   GET /api/applications
// @access  Private
const getApplications = async (req, res) => {
    try {
        const applications = await applicationService.getApplications(req.user);
        res.json(applications);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get single application
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = async (req, res) => {
    try {
        const application = await applicationService.getApplicationById(req.params.id);
        res.json(application);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private/Admin/Manager
const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const application = await applicationService.updateApplicationStatus(req.params.id, status);
        res.json(application);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

module.exports = {
    createApplication,
    getApplications,
    getApplicationById,
    updateApplicationStatus
};
