const { registerUser, loginUser, getCurrentUser: getCurrentUserService, forgotPassword: forgotPasswordService, resetPassword: resetPasswordService } = require('../services/auth/auth');

// @desc    Register a new admin user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
    try {
        const result = await registerUser(req.body);
        res.status(201).json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
    try {
        console.log('Login request body:', JSON.stringify(req.body));
        const { email, password } = req.body;
        console.log('Parsed email:', email, '| Parsed password:', password ? '***provided***' : '***MISSING***');
        const result = await loginUser(email, password);
        res.json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getCurrentUser = async (req, res) => {
    try {
        const user = await getCurrentUserService(req.user._id);
        res.json(user);
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Forgot password — send reset link via email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
    try {
        await forgotPasswordService(req.body.email);
        // Always return success (don't reveal if email exists)
        res.json({ message: 'If an account with that email exists, a password reset link has been sent.' });
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        await resetPasswordService(token, password);
        res.json({ message: 'Password has been reset successfully.' });
    } catch (error) {
        res.status(error.statusCode || 500).json({ message: error.message });
    }
};

module.exports = { register, login, getCurrentUser, forgotPassword, resetPassword };
