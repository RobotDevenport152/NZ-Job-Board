import { Router } from 'express';
import {
  getMyProfileController,
  getProfileByIdController,
  upsertProfileController,
} from '../controllers/profile.controller';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import { UpsertProfileSchema } from '../validators/profile.validator';

const router = Router();

// /me must come before /:id
router.get('/me', authenticate, requireRole('candidate'), getMyProfileController);

router.post('/', authenticate, requireRole('candidate'), validate(UpsertProfileSchema), upsertProfileController);
router.get('/:id', authenticate, requireRole('employer'), getProfileByIdController);

export default router;
