import { Router } from 'express';
import { getMatch, startMatch, recordEvent, finishMatch, assignReferee } from '../controllers/matchController.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/:id', asyncHandler(getMatch));
router.post('/:id/start', protect, authorize('referee', 'admin'), asyncHandler(startMatch));
router.post('/:id/events', protect, authorize('referee', 'admin'), asyncHandler(recordEvent));
router.post('/:id/finish', protect, authorize('referee', 'admin'), asyncHandler(finishMatch));
router.put('/:id/assign', protect, authorize('organizer', 'admin'), asyncHandler(assignReferee));

export default router;
