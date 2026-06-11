const express = require('express');
const router = express.Router();
const {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    assignAgent,
    getAgentsByManager
} = require('../controllers/user');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/')
    .post(protect, authorize('Admin'), createUser)
    .get(protect, authorize('Admin', 'Manager'), getUsers);

router.get('/manager/:managerId/agents', protect, authorize('Admin', 'Manager'), getAgentsByManager);

router.route('/:id')
    .get(protect, authorize('Admin'), getUserById)
    .put(protect, authorize('Admin'), updateUser)
    .delete(protect, authorize('Admin'), deleteUser);

router.put('/:id/assign-manager', protect, authorize('Admin'), assignAgent);

module.exports = router;
