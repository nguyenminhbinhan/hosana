import crypto from 'node:crypto';
import { readDatabase, updateDatabase } from '../services/storage.service.js';

function createNotFound(id) {
  const err = new Error(`Không tìm thấy yêu cầu đặt lịch với ID "${id}".`);
  err.statusCode = 404;
  return err;
}

export async function createBooking(req, res, next) {
  try {
    const now = new Date().toISOString();
    const newBooking = {
      id: `bkg-${crypto.randomUUID().slice(0, 8)}`,
      ...req.validatedBody,
      status: 'new',
      internalNote: '',
      adminNote: '',
      createdAt: now,
      updatedAt: now,
    };

    await updateDatabase((db) => {
      if (!Array.isArray(db.bookings)) {
        db.bookings = [];
      }
      db.bookings.unshift(newBooking);
      return db;
    });

    return res.status(201).json({
      ok: true,
      data: newBooking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listBookings(req, res, next) {
  try {
    const db = await readDatabase();
    let bookings = Array.isArray(db.bookings) ? [...db.bookings] : [];

    const rawStatus = typeof req.query?.status === 'string' ? req.query.status.trim() : '';
    if (rawStatus && rawStatus.toLowerCase() !== 'all') {
      const targetStatus = rawStatus.toLowerCase();
      bookings = bookings.filter(
        (b) => String(b?.status || '').toLowerCase() === targetStatus
      );
    }

    const rawSearch = typeof req.query?.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    if (rawSearch) {
      bookings = bookings.filter((b) => {
        const fields = [
          b?.name,
          b?.phone,
          b?.email,
          b?.message,
          b?.bookingType,
          b?.internalNote,
        ];
        return fields.some((val) => String(val || '').toLowerCase().includes(rawSearch));
      });
    }

    bookings.sort((a, b) =>
      String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
    );

    return res.json({
      ok: true,
      data: bookings,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    let updatedBooking;

    await updateDatabase((db) => {
      const bookings = Array.isArray(db.bookings) ? db.bookings : [];
      const idx = bookings.findIndex((item) => item.id === id);
      if (idx === -1) {
        throw createNotFound(id);
      }
      updatedBooking = {
        ...bookings[idx],
        ...req.validatedBody,
        updatedAt: new Date().toISOString(),
      };
      bookings[idx] = updatedBooking;
      db.bookings = bookings;
      return db;
    });

    return res.json({
      ok: true,
      data: updatedBooking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteBooking(req, res, next) {
  try {
    const { id } = req.params;
    let deletedBooking;

    await updateDatabase((db) => {
      const bookings = Array.isArray(db.bookings) ? db.bookings : [];
      const idx = bookings.findIndex((item) => item.id === id);
      if (idx === -1) {
        throw createNotFound(id);
      }
      deletedBooking = bookings[idx];
      db.bookings = bookings.filter((item) => item.id !== id);
      return db;
    });

    return res.json({
      ok: true,
      data: deletedBooking,
    });
  } catch (err) {
    return next(err);
  }
}
