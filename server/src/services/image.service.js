const fileType = require('file-type');
const mongoose = require('mongoose');
const Image = require('../models/Image');
const ImageOperation = require('../models/ImageOperation');
const { uploadImageBuffer, deleteAsset, getSignedDeliveryUrl } = require('../integrations/cloudinary.integration');
const ApiError = require('../utils/ApiError');

const ALLOWED_MIMES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

const MAX_DIMENSION_PX = 10000;
const MAX_TOTAL_PIXELS = 40000000; // 40 MP

function sanitizeFilename(name) {
  return (name || 'image').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
}

async function uploadUserImage(userId, file) {
  if (!file || !file.buffer) {
    throw new ApiError(400, 'NO_FILE_PROVIDED', 'Please select an image file to upload');
  }

  const detected = await fileType.fromBuffer(file.buffer);
  if (!detected || !ALLOWED_MIMES.has(detected.mime)) {
    throw new ApiError(
      415,
      'UNSUPPORTED_FILE_TYPE',
      'Only valid JPG, JPEG, PNG, and WEBP images are supported'
    );
  }

  const folder = `imgpxlai/users/${userId}/originals`;
  const result = await uploadImageBuffer(file.buffer, { folder });

  if (
    !result.width ||
    !result.height ||
    result.width > MAX_DIMENSION_PX ||
    result.height > MAX_DIMENSION_PX ||
    result.width * result.height > MAX_TOTAL_PIXELS
  ) {
    await deleteAsset(result.public_id);
    throw new ApiError(
      400,
      'IMAGE_DIMENSIONS_EXCEEDED',
      `Image dimensions must not exceed ${MAX_DIMENSION_PX}px per side or ${MAX_TOTAL_PIXELS / 1000000}MP`
    );
  }

  try {
    const signedUrl = getSignedDeliveryUrl(result.public_id, result.format);
    const image = await Image.create({
      userId,
      originalName: sanitizeFilename(file.originalname),
      cloudinaryPublicId: result.public_id,
      cloudinaryAssetId: result.asset_id || '',
      secureUrl: signedUrl,
      format: result.format === 'jpeg' ? 'jpg' : result.format,
      mimeType: detected.mime,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
    });
    return image;
  } catch (dbErr) {
    // Compensating cleanup if MongoDB persistence fails after Cloudinary upload
    await deleteAsset(result.public_id);
    throw dbErr;
  }
}

async function listUserImages(userId, { page = 1, limit = 12 } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (safePage - 1) * safeLimit;

  const [images, total] = await Promise.all([
    Image.find({ userId, isDeleted: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Image.countDocuments({ userId, isDeleted: false }),
  ]);

  return {
    images,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  };
}

async function getUserImageById(userId, imageId) {
  if (!mongoose.Types.ObjectId.isValid(imageId)) {
    throw new ApiError(400, 'INVALID_IMAGE_ID', 'Invalid image identifier');
  }
  const image = await Image.findOne({ _id: imageId, isDeleted: false }).lean();
  if (!image) {
    throw new ApiError(404, 'IMAGE_NOT_FOUND', 'Image not found');
  }
  if (image.userId.toString() !== userId.toString()) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have permission to access this image');
  }
  return image;
}

async function listImageHistory(userId, { page = 1, limit = 12, type = 'all', search = '', sort = 'newest' } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (safePage - 1) * safeLimit;
  const sortOrder = sort === 'oldest' ? 1 : -1;

  const opFilter = { userId, status: 'COMPLETED' };
  if (type && type !== 'all') {
    opFilter.operationType = type;
  }

  const [operations, totalOps] = await Promise.all([
    ImageOperation.find(opFilter)
      .populate('sourceImageId', 'originalName format width height bytes secureUrl')
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    ImageOperation.countDocuments(opFilter),
  ]);

  const trimmedSearch = (search || '').trim().toLowerCase();
  const filtered = trimmedSearch
    ? operations.filter((op) =>
        (op.sourceImageId?.originalName || '').toLowerCase().includes(trimmedSearch)
      )
    : operations;

  return {
    operations: filtered,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: trimmedSearch ? filtered.length : totalOps,
      totalPages: Math.ceil((trimmedSearch ? filtered.length : totalOps) / safeLimit) || 1,
    },
  };
}

async function deleteUserImage(userId, imageId) {
  if (!mongoose.Types.ObjectId.isValid(imageId)) {
    throw new ApiError(400, 'INVALID_IMAGE_ID', 'Invalid image identifier');
  }
  const image = await Image.findOne({ _id: imageId, isDeleted: false });
  if (!image) {
    throw new ApiError(404, 'IMAGE_NOT_FOUND', 'Image not found');
  }
  if (image.userId.toString() !== userId.toString()) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have permission to delete this image');
  }

  image.isDeleted = true;
  await image.save();
  await deleteAsset(image.cloudinaryPublicId);

  return { deletedImageId: image._id };
}

module.exports = { uploadUserImage, listUserImages, getUserImageById, listImageHistory, deleteUserImage };
