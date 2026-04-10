import { Router } from 'express';
import { getBracket, generate } from '../controllers/bracketController.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/:divisionId', asyncHandler(getBracket));
router.post('/:divisionId/generate', protect, authorize('organizer', 'admin'), asyncHandler(generate));

export default router;
