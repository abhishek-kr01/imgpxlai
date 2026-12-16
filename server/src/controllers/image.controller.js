const { uploadUserImage, listUserImages, getUserImageById } = require('../services/image.service');

async function uploadImage(req, res, next) {
  try {
    const image = await uploadUserImage(req.user._id, req.file);
    return res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      data: { image },
    });
  } catch (err) {
    return next(err);
  }
}

async function getImages(req, res, next) {
  try {
    const result = await listUserImages(req.user._id, {
      page: req.query.page,
      limit: req.query.limit,
    });
    return res.status(200).json({
      success: true,
      message: 'Images retrieved successfully',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

async function getImageById(req, res, next) {
  try {
    const image = await getUserImageById(req.user._id, req.params.imageId);
    return res.status(200).json({
      success: true,
      message: 'Image retrieved successfully',
      data: { image },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { uploadImage, getImages, getImageById };
