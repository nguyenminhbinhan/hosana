const trimTrailingSlash = (value = '') => String(value).replace(/\/+$/, '');

export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'Hosana Studio',
  apiBaseUrl: trimTrailingSlash(
    import.meta.env.VITE_API_BASE_URL || 'https://hosana-studio-api.onrender.com/api'
  ),
  cloudinaryCloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dtgojgy16',
  cloudinaryFolder: import.meta.env.VITE_CLOUDINARY_FOLDER || 'hosana',
  cloudinaryUploadPreset:
    import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'hosana_unsigned_preset_example'
};

export default env;
