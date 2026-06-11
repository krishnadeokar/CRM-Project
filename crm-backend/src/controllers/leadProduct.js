const leadProductService = require('../services/lead/leadProduct');

// @desc    Get lead-product list (role-filtered)
// @route   GET /api/lead-products
// @access  Private
const getLeadProductList = async (req, res) => {
    try {
        const list = await leadProductService.getLeadProductList(req.user);
        res.json(list);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get single lead-product detail
// @route   GET /api/lead-products/:id
// @access  Private
const getLeadProductDetail = async (req, res) => {
    try {
        const detail = await leadProductService.getLeadProductDetail(req.params.id);
        res.json(detail);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Update lead-product status
// @route   PUT /api/lead-products/:id/status
// @access  Private
const updateLeadProductStatus = async (req, res) => {
    try {
        const leadProduct = await leadProductService.updateLeadProductStatus(req.params.id, req.body.status);
        res.json(leadProduct);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

module.exports = { getLeadProductList, getLeadProductDetail, updateLeadProductStatus };
