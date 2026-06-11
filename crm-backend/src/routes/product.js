const express = require('express');
const router = express.Router();
const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require('../controllers/product');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/')
    .get(protect, getProducts)
    .post(protect, authorize('Admin'), createProduct);

router.route('/:id')
    .get(protect, getProductById)
    .put(protect, authorize('Admin'), updateProduct)
    .delete(protect, authorize('Admin'), deleteProduct);

module.exports = router;
