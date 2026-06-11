const User = require('../../models/User');

/**
 * Create a new user
 * @param {Object} userData - { name, email, password, role, managerId }
 * @returns {Object} Created user data (without password)
 */
const createUser = async ({ name, email, password, role, managerId }) => {
    const userExists = await User.findOne({ email });
    if (userExists) {
        const error = new Error('User already exists');
        error.statusCode = 400;
        throw error;
    }

    const user = await User.create({
        name,
        email,
        password,
        role,
        managerId
    });

    if (!user) {
        const error = new Error('Invalid user data');
        error.statusCode = 400;
        throw error;
    }

    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        managerId: user.managerId
    };
};

/**
 * Get all users (excluding password)
 * @returns {Array} List of users
 */
const getAllUsers = async () => {
    return await User.find({}).select('-password');
};

/**
 * Get a single user by ID
 * @param {string} id
 * @returns {Object} User
 */
const getUserById = async (id) => {
    const user = await User.findById(id).select('-password');

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

/**
 * Update a user by ID
 * @param {string} id
 * @param {Object} updateData
 * @returns {Object} Updated user
 */
const updateUser = async (id, updateData) => {
    const user = await User.findById(id);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
    return updatedUser;
};

/**
 * Delete a user by ID
 * @param {string} id
 * @returns {void}
 */
const deleteUser = async (id) => {
    const user = await User.findById(id);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    await user.deleteOne();
};

/**
 * Assign an agent to a manager
 * @param {string} agentId
 * @param {string} managerId
 * @returns {Object} Updated agent
 */
const assignAgentToManager = async (agentId, managerId) => {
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

    const manager = await User.findById(managerId);
    if (!manager) {
        const error = new Error('Manager not found');
        error.statusCode = 404;
        throw error;
    }
    if (manager.role !== 'Manager') {
        const error = new Error('User is not a Manager');
        error.statusCode = 400;
        throw error;
    }

    agent.managerId = managerId;
    await agent.save();

    return await User.findById(agentId).select('-password').populate('managerId', 'name email');
};

/**
 * Get all agents assigned to a specific manager
 * @param {string} managerId
 * @returns {Array} List of agents
 */
const getAgentsByManager = async (managerId) => {
    return await User.find({ managerId, role: 'Agent' }).select('-password');
};

module.exports = { createUser, getAllUsers, getUserById, updateUser, deleteUser, assignAgentToManager, getAgentsByManager };
