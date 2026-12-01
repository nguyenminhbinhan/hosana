import crypto from 'node:crypto';
import {
  exportDatabase,
  getPublicContent,
  importDatabase,
  previewImportDatabase,
  updateDatabase,
} from '../services/storage.service.js';

function createHttpError(statusCode, message, extra = null) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (extra && typeof extra === 'object') {
    err.extra = extra;
  }
  return err;
}

function assertExpectedVersion(req, db) {
  const rawExpected = req.body?.expectedVersion;
  if (rawExpected !== undefined && rawExpected !== null && rawExpected !== '') {
    if (Number(rawExpected) !== Number(db.version)) {
      throw createHttpError(
        409,
        'Dữ liệu vừa được cập nhật ở phiên khác. Vui lòng tải lại dữ liệu mới nhất.',
        { currentVersion: db.version }
      );
    }
  }
}

function bumpContentMeta(db) {
  const currentVersion =
    Number.isInteger(db.version) && db.version >= 1 ? db.version : 1;
  db.version = currentVersion + 1;
  db.updatedAt = new Date().toISOString();
}

function getCollectionRef(db, pathParts) {
  let target = db;
  for (let i = 0; i < pathParts.length - 1; i += 1) {
    target = target[pathParts[i]];
  }
  const lastKey = pathParts[pathParts.length - 1];
  return { parent: target, key: lastKey, list: target[lastKey] };
}

function makeCollectionHandlers({ pathParts, prefix, label }) {
  return {
    create: async (req, res, next) => {
      try {
        let createdItem;
        const updatedDb = await updateDatabase((db) => {
          const { list } = getCollectionRef(db, pathParts);
          createdItem = {
            id: `${prefix}-${crypto.randomUUID().slice(0, 8)}`,
            ...req.validatedBody,
          };
          list.push(createdItem);
          bumpContentMeta(db);
          return db;
        });

        return res.status(201).json({
          ok: true,
          data: createdItem,
          version: updatedDb.version,
          updatedAt: updatedDb.updatedAt,
        });
      } catch (err) {
        return next(err);
      }
    },

    update: async (req, res, next) => {
      try {
        const { id } = req.params;
        let updatedItem;

        const updatedDb = await updateDatabase((db) => {
          assertExpectedVersion(req, db);
          const { list } = getCollectionRef(db, pathParts);
          const idx = list.findIndex((item) => item.id === id);
          if (idx === -1) {
            throw createHttpError(404, `Không tìm thấy ${label} với ID "${id}".`);
          }
          updatedItem = {
            ...list[idx],
            ...req.validatedBody,
            id,
          };
          list[idx] = updatedItem;
          bumpContentMeta(db);
          return db;
        });

        return res.json({
          ok: true,
          data: updatedItem,
          version: updatedDb.version,
          updatedAt: updatedDb.updatedAt,
        });
      } catch (err) {
        return next(err);
      }
    },

    remove: async (req, res, next) => {
      try {
        const { id } = req.params;
        let removedItem;

        const updatedDb = await updateDatabase((db) => {
          const { parent, key, list } = getCollectionRef(db, pathParts);
          const idx = list.findIndex((item) => item.id === id);
          if (idx === -1) {
            throw createHttpError(404, `Không tìm thấy ${label} với ID "${id}".`);
          }
          removedItem = list[idx];
          parent[key] = list.filter((item) => item.id !== id);
          bumpContentMeta(db);
          return db;
        });

        return res.json({
          ok: true,
          data: removedItem,
          version: updatedDb.version,
          updatedAt: updatedDb.updatedAt,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export async function getContent(_req, res, next) {
  try {
    const data = await getPublicContent();
    return res.json({
      ok: true,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function exportContent(_req, res, next) {
  try {
    const exported = await exportDatabase();
    return res.json({
      ok: true,
      ...exported,
    });
  } catch (err) {
    return next(err);
  }
}

export async function importContent(req, res, next) {
  try {
    const isDryRun =
      req.query?.dryRun === 'true' ||
      req.query?.dryRun === true ||
      req.query?.dryRun === '1';

    if (isDryRun) {
      const preview = await previewImportDatabase(req.body);
      return res.json({
        ok: true,
        dryRun: true,
        data: preview,
      });
    }

    const data = await importDatabase(req.body);
    return res.json({
      ok: true,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateHome(req, res, next) {
  try {
    const updatedDb = await updateDatabase((db) => {
      assertExpectedVersion(req, db);
      db.home = { ...db.home, ...req.validatedBody };
      bumpContentMeta(db);
      return db;
    });
    return res.json({
      ok: true,
      data: updatedDb.home,
      version: updatedDb.version,
      updatedAt: updatedDb.updatedAt,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateStory(req, res, next) {
  try {
    const updatedDb = await updateDatabase((db) => {
      assertExpectedVersion(req, db);
      db.band.story = { ...db.band.story, ...req.validatedBody };
      bumpContentMeta(db);
      return db;
    });
    return res.json({
      ok: true,
      data: updatedDb.band.story,
      version: updatedDb.version,
      updatedAt: updatedDb.updatedAt,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateContact(req, res, next) {
  try {
    const updatedDb = await updateDatabase((db) => {
      assertExpectedVersion(req, db);
      db.contact = { ...db.contact, ...req.validatedBody };
      bumpContentMeta(db);
      return db;
    });
    return res.json({
      ok: true,
      data: updatedDb.contact,
      version: updatedDb.version,
      updatedAt: updatedDb.updatedAt,
    });
  } catch (err) {
    return next(err);
  }
}

const memberHandlers = makeCollectionHandlers({
  pathParts: ['band', 'members'],
  prefix: 'mem',
  label: 'thành viên',
});

const instrumentHandlers = makeCollectionHandlers({
  pathParts: ['instruments'],
  prefix: 'inst',
  label: 'nhạc cụ',
});

const showHandlers = makeCollectionHandlers({
  pathParts: ['shows'],
  prefix: 'show',
  label: 'show diễn',
});

const audioHandlers = makeCollectionHandlers({
  pathParts: ['audio'],
  prefix: 'audio',
  label: 'bản thu',
});

export const createMember = memberHandlers.create;
export const updateMember = memberHandlers.update;
export const deleteMember = memberHandlers.remove;

export const createInstrument = instrumentHandlers.create;
export const updateInstrument = instrumentHandlers.update;
export const deleteInstrument = instrumentHandlers.remove;

export const createShow = showHandlers.create;
export const updateShow = showHandlers.update;
export const deleteShow = showHandlers.remove;

export const createAudio = audioHandlers.create;
export const updateAudio = audioHandlers.update;
export const deleteAudio = audioHandlers.remove;
