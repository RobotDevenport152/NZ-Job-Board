import { Router } from 'express';
import { loginController, meController, registerController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';
import { authLimiter } from '../middleware/authLimiter';
import { validate } from '../middleware/validate';
import { LoginSchema, RegisterSchema } from '../validators/auth.validator';

const router = Router();

router.post('/register', authLimiter, validate(RegisterSchema), registerController);
router.post('/login', authLimiter, validate(LoginSchema), loginController);
router.get('/me', authenticate, meController);

export default router;
