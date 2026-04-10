import { Router } from 'express';
import {
  getDivision, createDivision, updateDivision, deleteDivision
} from '../controllers/divisionController.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/:id', asyncHandler(getDivision));
router.post('/', protect, authorize('organizer', 'admin'), asyncHandler(createDivision));
router.put('/:id', protect, authorize('organizer', 'admin'), asyncHandler(updateDivision));
router.delete('/:id', protect, authorize('organizer', 'admin'), asyncHandler(deleteDivision));

export default router;
