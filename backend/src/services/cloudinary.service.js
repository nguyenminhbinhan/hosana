import path from 'node:path';
import env from '../config/env.js';
import {
  cloudinary,
  CLOUDINARY_FOLDER,
  isCloudinaryConfigured,
} from '../config/cloudinary.js';

const PUBLIC_ID_REGEX = /^[a-zA-Z0-9/_-]+$/;

export function isValidCloudinaryPublicId(publicId) {
  if (typeof publicId !== 'string') return false;
  const folderPrefix = `${CLOUDINARY_FOLDER}/`;
  if (
    !publicId ||
    publicId.length <= folderPrefix.length ||
    publicId.length > 255 ||
    !publicId.startsWith(folderPrefix) ||
    publicId.endsWith('/') ||
    publicId.includes('..') ||
    publicId.includes('//') ||
    publicId.includes('\\') ||
    !PUBLIC_ID_REGEX.test(publicId)
  ) {
    return false;
  }
  return true;
}

function mapResource(resource) {
  return {
    publicId: resource.public_id,
    url: resource.secure_url || resource.url,
    width: resource.width ?? null,
    height: resource.height ?? null,
    format: resource.format ?? '',
    createdAt: resource.created_at ?? new Date().toISOString(),
  };
}

function assertCloudinaryConfigured() {
  if (!isCloudinaryConfigured()) {
    const err = new Error('Cloudinary chưa được cấu hình đầy đủ trên máy chủ.');
    err.statusCode = 503;
    throw err;
  }
}

export function getUploadSignature() {
  assertCloudinaryConfigured();

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = {
    timestamp,
    folder: CLOUDINARY_FOLDER,
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    env.cloudinary.apiSecret
  );

  return {
    signature,
    timestamp,
    folder: CLOUDINARY_FOLDER,
    cloudName: env.cloudinary.cloudName,
    apiKey: env.cloudinary.apiKey,
    uploadPreset: env.cloudinary.uploadPreset || undefined,
  };
}

export function uploadImageBuffer(buffer, originalName = 'hosana-upload') {
  assertCloudinaryConfigured();

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    const err = new Error('Tệp hình ảnh tải lên không hợp lệ hoặc rỗng.');
    err.statusCode = 400;
    throw err;
  }

  const parsedName = path.parse(String(originalName)).name;
  const safeBaseName =
    parsedName.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 60) || 'hosana-media';

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: CLOUDINARY_FOLDER,
        resource_type: 'image',
        use_filename: true,
        unique_filename: true,
        filename_override: safeBaseName,
      },
      (error, result) => {
        if (error) {
          const isUpstreamAuthOrServer =
            !error.http_code || error.http_code >= 500 || error.http_code === 401 || error.http_code === 403;
          const uploadErr = new Error(
            env.isProd || isUpstreamAuthOrServer
              ? 'Không thể tải ảnh lên Cloudinary.'
              : error.message || 'Không thể tải ảnh lên Cloudinary.'
          );
          uploadErr.statusCode =
            error.http_code && error.http_code >= 400 && error.http_code < 500 && !isUpstreamAuthOrServer
              ? error.http_code
              : 502;
          return reject(uploadErr);
        }
        return resolve(mapResource(result));
      }
    );

    stream.end(buffer);
  });
}

export async function listFolderResources() {
  if (!isCloudinaryConfigured()) {
    return [];
  }

  try {
    const response = await cloudinary.api.resources({
      type: 'upload',
      resource_type: 'image',
      prefix: `${CLOUDINARY_FOLDER}/`,
      max_results: 100,
    });

    const resources = Array.isArray(response?.resources) ? response.resources : [];
    return resources.map(mapResource);
  } catch (err) {
    console.warn(
      `[Cloudinary] Could not list resources in "${CLOUDINARY_FOLDER}/": ${err?.message || 'Unknown error'}`
    );
    return [];
  }
}

export async function destroyImage(publicId) {
  if (!isValidCloudinaryPublicId(publicId)) {
    const err = new Error(
      `publicId không hợp lệ. Phải bắt đầu bằng "${CLOUDINARY_FOLDER}/" và chỉ chứa chữ cái, số, /, _, -.`
    );
    err.statusCode = 400;
    throw err;
  }

  assertCloudinaryConfigured();

  try {
    const destroyResult = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    });
    return {
      publicId,
      result: destroyResult?.result || 'ok',
    };
  } catch (err) {
    const isUpstreamAuthOrServer =
      !err?.http_code || err.http_code >= 500 || err.http_code === 401 || err.http_code === 403;
    const destroyErr = new Error(
      env.isProd || isUpstreamAuthOrServer
        ? 'Không thể xóa hình ảnh trên Cloudinary.'
        : err?.message || 'Không thể xóa hình ảnh trên Cloudinary.'
    );
    destroyErr.statusCode =
      err?.http_code && err.http_code >= 400 && err.http_code < 500 && !isUpstreamAuthOrServer
        ? err.http_code
        : 502;
    throw destroyErr;
  }
}
