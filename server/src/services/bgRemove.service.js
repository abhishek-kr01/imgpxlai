const ImageOperation = require('../models/ImageOperation');
const IdempotencyRecord = require('../models/IdempotencyRecord');
const { getUserImageById } = require('./image.service');
const { reserveCredits, finalizeReservation, releaseReservation } = require('./credit.service');
const { removeBackgroundWithClearBackdrop } = require('../integrations/clearBackdrop.integration');
const { uploadImageBuffer, deleteAsset, getSignedDeliveryUrl } = require('../integrations/cloudinary.integration');

async function processBackgroundRemoval({ userId, imageId, idempotencyKey, idempotencyRecordId }) {
  if (!process.env.CLEARBACKDROP_API_URL || !process.env.CLEARBACKDROP_API_KEY) {
    throw new (require('../utils/ApiError'))(
      503,
      'CLEARBACKDROP_NOT_CONFIGURED',
      'ClearBackdrop API credentials are not configured'
    );
  }

  const sourceImage = await getUserImageById(userId, imageId);
  const referenceId = `bg_remove_${userId}_${idempotencyKey}`;

  await reserveCredits(userId, 1, referenceId, idempotencyKey, 'AI Background Removal');

  const operation = await ImageOperation.create({
    userId,
    sourceImageId: sourceImage._id,
    operationType: 'bg_remove',
    creditsUsed: 1,
    idempotencyKey,
    status: 'PROCESSING',
  });

  let uploadedPublicId = '';
  try {
    const pngBuffer = await removeBackgroundWithClearBackdrop(sourceImage.secureUrl);
    const folder = `imgpxlai/users/${userId}/processed`;
    const uploaded = await uploadImageBuffer(pngBuffer, { folder });
    uploadedPublicId = uploaded.public_id;

    const signedUrl = getSignedDeliveryUrl(uploaded.public_id, 'png');
    operation.resultPublicId = uploaded.public_id;
    operation.resultUrl = signedUrl;
    operation.resultFormat = 'png';
    operation.resultBytes = uploaded.bytes;
    operation.status = 'COMPLETED';
    await operation.save();

    const balance = await finalizeReservation(userId, 1, referenceId, 'AI Background Removal completed');

    const responseData = {
      operation,
      credits: balance.credits,
    };

    if (idempotencyRecordId) {
      await IdempotencyRecord.findByIdAndUpdate(idempotencyRecordId, {
        status: 'COMPLETED',
        responseStatus: 200,
        responseBody: {
          success: true,
          message: 'Background removed successfully',
          data: responseData,
        },
      });
    }

    return responseData;
  } catch (err) {
    if (uploadedPublicId) {
      await deleteAsset(uploadedPublicId);
    }
    operation.status = 'FAILED';
    operation.errorMessage = err.message || 'Background removal failed';
    await operation.save();

    await releaseReservation(userId, 1, referenceId, 'AI Background Removal failed — credit refunded');
    operation.status = 'REFUNDED';
    await operation.save();

    if (idempotencyRecordId) {
      await IdempotencyRecord.findByIdAndUpdate(idempotencyRecordId, { status: 'FAILED' });
    }
    throw err;
  }
}

module.exports = { processBackgroundRemoval };
