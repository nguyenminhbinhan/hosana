import { Router } from 'express';
import {
  createAudio,
  createInstrument,
  createMember,
  createShow,
  deleteAudio,
  deleteInstrument,
  deleteMember,
  deleteShow,
  exportContent,
  getContent,
  importContent,
  updateAudio,
  updateContact,
  updateHome,
  updateInstrument,
  updateMember,
  updateShow,
  updateStory,
} from '../controllers/content.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  validateAudio,
  validateContact,
  validateHome,
  validateImport,
  validateInstrument,
  validateMember,
  validateShow,
  validateStory,
} from '../middleware/validate.js';

const router = Router();

router.get('/', getContent);

router.get('/export', requireAuth, exportContent);
router.post(
  '/import',
  requireAuth,
  requireRole('super_admin'),
  validateImport,
  importContent
);

router.put('/home', requireAuth, validateHome, updateHome);
router.put('/band/story', requireAuth, validateStory, updateStory);

router.post('/band/members', requireAuth, validateMember, createMember);
router.put('/band/members/:id', requireAuth, validateMember, updateMember);
router.delete('/band/members/:id', requireAuth, deleteMember);

router.post('/instruments', requireAuth, validateInstrument, createInstrument);
router.put('/instruments/:id', requireAuth, validateInstrument, updateInstrument);
router.delete('/instruments/:id', requireAuth, deleteInstrument);

router.post('/shows', requireAuth, validateShow, createShow);
router.put('/shows/:id', requireAuth, validateShow, updateShow);
router.delete('/shows/:id', requireAuth, deleteShow);

router.post('/audio', requireAuth, validateAudio, createAudio);
router.put('/audio/:id', requireAuth, validateAudio, updateAudio);
router.delete('/audio/:id', requireAuth, deleteAudio);

router.put('/contact', requireAuth, validateContact, updateContact);

export default router;
