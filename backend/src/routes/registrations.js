import { Router } from 'express';
import {
  getRegistrations, getMyRegistrations, createRegistration,
  updateRegistration, cancelRegistration, checkIn
} from '../controllers/registrationController.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', protect, authorize('admin', 'organizer', 'referee'), asyncHandler(getRegistrations));
router.get('/my', protect, asyncHandler(getMyRegistrations));
router.post('/', protect, authorize('athlete'), asyncHandler(createRegistration));
router.put('/:id', protect, asyncHandler(updateRegistration));
router.delete('/:id', protect, asyncHandler(cancelRegistration));
router.post('/:id/checkin', protect, authorize('admin', 'organizer', 'referee'), asyncHandler(checkIn));

export default router;
