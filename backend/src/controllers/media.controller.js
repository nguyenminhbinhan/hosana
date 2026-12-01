import {
  destroyImage,
  getUploadSignature,
  listFolderResources,
  uploadImageBuffer,
} from '../services/cloudinary.service.js';
import { readDatabase } from '../services/storage.service.js';

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function urlReferencesPublicId(url, publicId) {
  if (typeof url !== 'string' || !url.trim()) {
    return false;
  }
  const trimmed = url.trim();
  const segmentPattern = new RegExp(`(?:^|/)${escapeRegExp(publicId)}(?:$|[.?#/])`);
  if (segmentPattern.test(trimmed)) {
    return true;
  }
  try {
    return segmentPattern.test(decodeURIComponent(trimmed));
  } catch {
    return false;
  }
}

function findPublicIdUsages(db, publicId) {
  const usedIn = [];

  if (urlReferencesPublicId(db?.home?.heroImageUrl, publicId)) {
    usedIn.push('Trang chủ: heroImageUrl');
  }

  const members = Array.isArray(db?.band?.members) ? db.band.members : [];
  for (const member of members) {
    if (urlReferencesPublicId(member?.avatarUrl, publicId)) {
      usedIn.push(`Thành viên: ${member.name || member.id || 'Không rõ'}`);
    }
  }

  const instruments = Array.isArray(db?.instruments) ? db.instruments : [];
  for (const inst of instruments) {
    if (urlReferencesPublicId(inst?.imageUrl, publicId)) {
      usedIn.push(`Nhạc cụ: ${inst.name || inst.id || 'Không rõ'}`);
    }
  }

  const shows = Array.isArray(db?.shows) ? db.shows : [];
  for (const show of shows) {
    if (urlReferencesPublicId(show?.posterUrl, publicId)) {
      usedIn.push(`Show: ${show.title || show.id || 'Không rõ'}`);
    }
  }

  const audio = Array.isArray(db?.audio) ? db.audio : [];
  for (const track of audio) {
    if (urlReferencesPublicId(track?.coverUrl, publicId)) {
      usedIn.push(`Audio: ${track.title || track.id || 'Không rõ'}`);
    }
  }

  return usedIn;
}

export async function listMedia(_req, res, next) {
  try {
    const items = await listFolderResources();
    return res.json({
      ok: true,
      data: items,
    });
  } catch (err) {
    return next(err);
  }
}

export function signMediaUpload(_req, res, next) {
  try {
    const signaturePayload = getUploadSignature();
    return res.json({
      ok: true,
      data: signaturePayload,
    });
  } catch (err) {
    return next(err);
  }
}

export async function uploadMedia(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        ok: false,
        error: 'Vui lòng chọn một tệp hình ảnh để tải lên.',
      });
    }

    const uploaded = await uploadImageBuffer(req.file.buffer, req.file.originalname);
    return res.status(201).json({
      ok: true,
      data: uploaded,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteMedia(req, res, next) {
  try {
    const { publicId, force } = req.validatedMediaDelete;

    if (force && req.admin?.role !== 'super_admin') {
      return res.status(403).json({
        ok: false,
        error: 'Chỉ super_admin mới có quyền xóa bắt buộc hình ảnh đang sử dụng.',
      });
    }

    const db = await readDatabase();
    const usedIn = findPublicIdUsages(db, publicId);

    if (usedIn.length > 0 && !force) {
      return res.status(409).json({
        ok: false,
        error: 'Hình ảnh đang được sử dụng trong nội dung website.',
        usedIn,
      });
    }

    const result = await destroyImage(publicId);
    return res.json({
      ok: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}
