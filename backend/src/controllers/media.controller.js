import {
  getUploadSignature,
  listFolderResources,
  uploadImageBuffer,
} from '../services/cloudinary.service.js';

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
