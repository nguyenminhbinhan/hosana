import { Router } from 'express';
import env from '../config/env.js';
import authRoutes from './auth.routes.js';
import bookingRoutes from './booking.routes.js';
import contentRoutes from './content.routes.js';
import mediaRoutes from './media.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    status: 'healthy',
    service: 'hosana-studio-api',
    storage: env.db.enabled ? 'tidb' : 'json',
    version: '1.0.0',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/content', contentRoutes);
router.use('/media', mediaRoutes);
router.use('/bookings', bookingRoutes);

export default router;
