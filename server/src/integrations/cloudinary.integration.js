const { v2: cloudinary } = require('cloudinary');
const ApiError = require('../utils/ApiError');

let isConfigured = false;

function ensureCloudinaryConfigured() {
  if (isConfigured) return;
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new ApiError(500, 'CLOUDINARY_CONFIG_MISSING', 'Cloudinary environment variables are not configured');
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
  isConfigured = true;
}

function uploadImageBuffer(buffer, options = {}) {
  ensureCloudinaryConfigured();
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'imgpxlai/originals',
        asset_folder: options.folder || 'imgpxlai/originals',
        resource_type: 'image',
        type: 'authenticated',
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          return reject(new ApiError(502, 'CLOUDINARY_UPLOAD_FAILED', 'Failed to upload image to storage'));
        }
        return resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
}

async function deleteAsset(publicId) {
  ensureCloudinaryConfigured();
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image', type: 'authenticated' });
  } catch (err) {
    console.error(`[CLEANUP_FAILED] Could not delete Cloudinary asset ${publicId}:`, err.message);
  }
}

function getSignedDeliveryUrl(publicId, format, transformation) {
  ensureCloudinaryConfigured();
  const opts = {
    type: 'authenticated',
    resource_type: 'image',
    format,
    sign_url: true,
    secure: true,
  };
  if (transformation) {
    opts.transformation = transformation;
  }
  return cloudinary.url(publicId, opts);
}

async function transformAndPersistImage({
  sourcePublicId,
  sourceFormat,
  transformation,
  targetFormat,
  folder,
}) {
  ensureCloudinaryConfigured();
  const fmt = targetFormat || sourceFormat;
  const transformUrl = getSignedDeliveryUrl(sourcePublicId, fmt, transformation);
  const res = await fetch(transformUrl);
  if (!res.ok) {
    throw new ApiError(502, 'CLOUDINARY_TRANSFORM_FAILED', `Cloudinary transformation failed with status ${res.status}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  return uploadImageBuffer(buffer, { folder });
}

module.exports = {
  uploadImageBuffer,
  deleteAsset,
  getSignedDeliveryUrl,
  transformAndPersistImage,
};
