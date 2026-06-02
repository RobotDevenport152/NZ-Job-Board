import { Router } from 'express';
import {
  getCandidateApplicationsController,
  getJobApplicationsController,
  submitApplicationController,
} from '../controllers/application.controller';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import { SubmitApplicationSchema } from '../validators/application.validator';

const router = Router();

router.post('/', authenticate, requireRole('candidate'), validate(SubmitApplicationSchema), submitApplicationController);
router.get('/mine', authenticate, requireRole('candidate'), getCandidateApplicationsController);
router.get('/job/:jobId', authenticate, requireRole('employer'), getJobApplicationsController);

export default router;
