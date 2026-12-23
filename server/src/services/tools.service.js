const ImageOperation = require('../models/ImageOperation');
const IdempotencyRecord = require('../models/IdempotencyRecord');
const { getUserImageById } = require('./image.service');
const { reserveCredits, finalizeReservation, releaseReservation } = require('./credit.service');
const {
  transformAndPersistImage,
  deleteAsset,
  getSignedDeliveryUrl,
} = require('../integrations/cloudinary.integration');

async function executeCloudinaryTool({
  userId,
  imageId,
  operationType,
  parameters,
  transformation,
  targetFormat,
  idempotencyKey,
  idempotencyRecordId,
  description,
}) {
  const sourceImage = await getUserImageById(userId, imageId);
  const referenceId = `${operationType}_${userId}_${idempotencyKey}`;

  await reserveCredits(userId, 1, referenceId, idempotencyKey, description);

  const operation = await ImageOperation.create({
    userId,
    sourceImageId: sourceImage._id,
    operationType,
    parameters,
    creditsUsed: 1,
    idempotencyKey,
    status: 'PROCESSING',
  });

  let uploadedPublicId = '';
  try {
    const folder = `imgpxlai/users/${userId}/processed`;
    const outFormat = targetFormat || sourceImage.format;
    const uploaded = await transformAndPersistImage({
      sourcePublicId: sourceImage.cloudinaryPublicId,
      sourceFormat: sourceImage.format,
      transformation,
      targetFormat: outFormat,
      folder,
    });
    uploadedPublicId = uploaded.public_id;

    const resultFormat = uploaded.format === 'jpeg' ? 'jpg' : uploaded.format;
    const signedUrl = getSignedDeliveryUrl(uploaded.public_id, resultFormat);
    operation.resultPublicId = uploaded.public_id;
    operation.resultUrl = signedUrl;
    operation.resultFormat = resultFormat;
    operation.resultBytes = uploaded.bytes;
    operation.status = 'COMPLETED';
    await operation.save();

    const balance = await finalizeReservation(userId, 1, referenceId, `${description} completed`);

    const responseData = {
      operation,
      credits: balance.credits,
      originalBytes: sourceImage.bytes,
      resultWidth: uploaded.width,
      resultHeight: uploaded.height,
    };

    if (idempotencyRecordId) {
      await IdempotencyRecord.findByIdAndUpdate(idempotencyRecordId, {
        status: 'COMPLETED',
        responseStatus: 200,
        responseBody: {
          success: true,
          message: `${description} completed`,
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
    operation.errorMessage = err.message || `${description} failed`;
    await operation.save();

    await releaseReservation(userId, 1, referenceId, `${description} failed — credit refunded`);
    operation.status = 'REFUNDED';
    await operation.save();

    if (idempotencyRecordId) {
      await IdempotencyRecord.findByIdAndUpdate(idempotencyRecordId, { status: 'FAILED' });
    }
    throw err;
  }
}

function buildFilterTransformation({ preset, brightness, contrast, saturation, blur, sharpen }) {
  const transforms = [];
  if (preset === 'grayscale' || preset === 'bw') transforms.push({ effect: 'grayscale' });
  if (preset === 'sepia') transforms.push({ effect: 'sepia' });
  if (preset === 'vintage') transforms.push({ effect: 'art:incognito' });
  if (brightness) transforms.push({ effect: `brightness:${brightness}` });
  if (contrast) transforms.push({ effect: `contrast:${contrast}` });
  if (saturation) transforms.push({ effect: `saturation:${saturation}` });
  if (blur > 0) transforms.push({ effect: `blur:${blur}` });
  if (sharpen > 0) transforms.push({ effect: `sharpen:${sharpen}` });
  return transforms.length > 0 ? transforms : [{ quality: 'auto' }];
}

module.exports = { executeCloudinaryTool, buildFilterTransformation };
