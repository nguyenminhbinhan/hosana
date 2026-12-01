import { Router } from 'express';
import {
  createAdmin,
  deleteAdmin,
  getMe,
  listAdmins,
  login,
  logout,
  updateAdmin,
} from '../controllers/auth.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/security.js';
import {
  validateAdminCreate,
  validateAdminUpdate,
  validateLogin,
} from '../middleware/validate.js';

const router = Router();

router.post('/login', loginLimiter, validateLogin, login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);

router.get('/admins', requireAuth, requireRole('super_admin'), listAdmins);
router.post(
  '/admins',
  requireAuth,
  requireRole('super_admin'),
  validateAdminCreate,
  createAdmin
);
router.put(
  '/admins/:id',
  requireAuth,
  requireRole('super_admin'),
  validateAdminUpdate,
  updateAdmin
);
router.delete('/admins/:id', requireAuth, requireRole('super_admin'), deleteAdmin);

export default router;
