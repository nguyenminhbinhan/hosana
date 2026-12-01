import { Router } from 'express';
import { getMe, login, logout } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/security.js';
import { validateLogin } from '../middleware/validate.js';

const router = Router();

router.post('/login', loginLimiter, validateLogin, login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);

export default router;
