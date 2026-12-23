const {
  uploadUserImage,
  listUserImages,
  getUserImageById,
  listImageHistory,
  deleteUserImage,
} = require('../services/image.service');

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

async function getHistory(req, res, next) {
  try {
    const result = await listImageHistory(req.user._id, {
      page: req.query.page,
      limit: req.query.limit,
      type: req.query.type,
      search: req.query.search,
      sort: req.query.sort,
    });
    return res.status(200).json({
      success: true,
      message: 'Image history retrieved successfully',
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

async function deleteImage(req, res, next) {
  try {
    const result = await deleteUserImage(req.user._id, req.params.imageId);
    return res.status(200).json({
      success: true,
      message: 'Image deleted successfully',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { uploadImage, getImages, getHistory, getImageById, deleteImage };
