import { Router } from 'express';
import { searchController } from '../controllers/search.controller';
import { optionalAuth } from '../middleware/optionalAuth';

const router = Router();

router.get('/search', optionalAuth, searchController);

export default router;
