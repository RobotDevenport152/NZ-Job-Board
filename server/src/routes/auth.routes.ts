import { Router } from 'express';
import { loginController, meController, registerController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { LoginSchema, RegisterSchema } from '../validators/auth.validator';

const router = Router();

router.post('/register', validate(RegisterSchema), registerController);
router.post('/login', validate(LoginSchema), loginController);
router.get('/me', authenticate, meController);

export default router;
