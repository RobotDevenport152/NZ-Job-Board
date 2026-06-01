import { Router } from 'express';
import {
  createJobController,
  deleteJobController,
  getEmployerJobsController,
  getJobByIdController,
  updateJobController,
} from '../controllers/job.controller';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import { CreateJobSchema, UpdateJobSchema } from '../validators/job.validator';

const router = Router();

// /mine must come before /:id to avoid being treated as an id
router.get('/mine', authenticate, requireRole('employer'), getEmployerJobsController);

router.post('/', authenticate, requireRole('employer'), validate(CreateJobSchema), createJobController);
router.get('/:id', getJobByIdController);
router.put('/:id', authenticate, requireRole('employer'), validate(UpdateJobSchema), updateJobController);
router.delete('/:id', authenticate, requireRole('employer'), deleteJobController);

export default router;
