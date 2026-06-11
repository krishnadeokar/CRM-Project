const Product = require('../../models/Product');

/**
 * Create a new product
 * @param {Object} productData
 * @returns {Object} Created product
 */
const createProduct = async (productData) => {
    return await Product.create(productData);
};

/**
 * Get all products
 * @returns {Array} List of products
 */
const getAllProducts = async () => {
    return await Product.find({});
};

/**
 * Get a single product by ID
 * @param {string} id
 * @returns {Object} Product
 */
const getProductById = async (id) => {
    const product = await Product.findById(id);

    if (!product) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    return product;
};

/**
 * Update a product by ID
 * @param {string} id
 * @param {Object} updateData
 * @returns {Object} Updated product
 */
const updateProduct = async (id, updateData) => {
    const product = await Product.findById(id);

    if (!product) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    return await Product.findByIdAndUpdate(id, updateData, { new: true });
};

/**
 * Delete a product by ID
 * @param {string} id
 * @returns {void}
 */
const deleteProduct = async (id) => {
    const product = await Product.findById(id);

    if (!product) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    await product.deleteOne();
};

module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
};
