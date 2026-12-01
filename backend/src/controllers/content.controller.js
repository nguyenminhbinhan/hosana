import crypto from 'node:crypto';
import {
  exportDatabase,
  getPublicContent,
  importDatabase,
  updateDatabase,
} from '../services/storage.service.js';

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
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
        await updateDatabase((db) => {
          const { list } = getCollectionRef(db, pathParts);
          createdItem = {
            id: `${prefix}-${crypto.randomUUID().slice(0, 8)}`,
            ...req.validatedBody,
          };
          list.push(createdItem);
          return db;
        });

        return res.status(201).json({
          ok: true,
          data: createdItem,
        });
      } catch (err) {
        return next(err);
      }
    },

    update: async (req, res, next) => {
      try {
        const { id } = req.params;
        let updatedItem;

        await updateDatabase((db) => {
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
          return db;
        });

        return res.json({
          ok: true,
          data: updatedItem,
        });
      } catch (err) {
        return next(err);
      }
    },

    remove: async (req, res, next) => {
      try {
        const { id } = req.params;
        let removedItem;

        await updateDatabase((db) => {
          const { parent, key, list } = getCollectionRef(db, pathParts);
          const idx = list.findIndex((item) => item.id === id);
          if (idx === -1) {
            throw createHttpError(404, `Không tìm thấy ${label} với ID "${id}".`);
          }
          removedItem = list[idx];
          parent[key] = list.filter((item) => item.id !== id);
          return db;
        });

        return res.json({
          ok: true,
          data: removedItem,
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
      db.home = { ...db.home, ...req.validatedBody };
      return db;
    });
    return res.json({
      ok: true,
      data: updatedDb.home,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateStory(req, res, next) {
  try {
    const updatedDb = await updateDatabase((db) => {
      db.band.story = { ...db.band.story, ...req.validatedBody };
      return db;
    });
    return res.json({
      ok: true,
      data: updatedDb.band.story,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateContact(req, res, next) {
  try {
    const updatedDb = await updateDatabase((db) => {
      db.contact = { ...db.contact, ...req.validatedBody };
      return db;
    });
    return res.json({
      ok: true,
      data: updatedDb.contact,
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
