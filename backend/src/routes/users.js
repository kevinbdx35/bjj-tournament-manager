import { Router } from 'express';
import { getUsers, getUser, updateUser, deleteUser } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', protect, authorize('admin'), asyncHandler(getUsers));
router.get('/:id', protect, asyncHandler(getUser));
router.put('/:id', protect, asyncHandler(updateUser));
router.delete('/:id', protect, authorize('admin'), asyncHandler(deleteUser));

export default router;
