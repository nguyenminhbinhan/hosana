import { Router } from 'express';
import {
  createBooking,
  deleteBooking,
  listBookings,
  updateBookingStatus,
} from '../controllers/booking.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { bookingLimiter } from '../middleware/security.js';
import {
  validateBooking,
  validateBookingStatus,
} from '../middleware/validate.js';

const router = Router();

router.post('/', bookingLimiter, validateBooking, createBooking);

router.get('/', requireAuth, listBookings);
router.patch('/:id', requireAuth, validateBookingStatus, updateBookingStatus);
router.delete('/:id', requireAuth, deleteBooking);

export default router;
