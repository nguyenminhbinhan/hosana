import { Router } from 'express';
import {
  deleteMedia,
  listMedia,
  signMediaUpload,
  uploadMedia,
} from '../controllers/media.controller.js';
import { requireAuth } from '../middleware/auth.js';
import {
  uploadImageMiddleware,
  validateMediaDelete,
} from '../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/list', listMedia);
router.post('/sign', signMediaUpload);
router.post('/upload', uploadImageMiddleware, uploadMedia);
router.delete('/', validateMediaDelete, deleteMedia);

export default router;
