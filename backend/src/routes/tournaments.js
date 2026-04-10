import { Router } from 'express';
import {
  getTournaments, getTournament, createTournament, updateTournament, deleteTournament
} from '../controllers/tournamentController.js';
import { getDivisions } from '../controllers/divisionController.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(getTournaments));
router.get('/:id', asyncHandler(getTournament));
router.post('/', protect, authorize('organizer', 'admin'), asyncHandler(createTournament));
router.put('/:id', protect, authorize('organizer', 'admin'), asyncHandler(updateTournament));
router.delete('/:id', protect, authorize('organizer', 'admin'), asyncHandler(deleteTournament));

// Divisions nested under tournament
router.get('/:tournamentId/divisions', asyncHandler(getDivisions));

export default router;
