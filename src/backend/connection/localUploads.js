const path = require('node:path');
const { localImages } = require('./imageUploads');

const root = path.resolve(__dirname, '../uploads/images');
const kidPhotoDirectory = path.join(root, 'kidPhoto');
const activityImageDirectory = path.join(root, 'activityImage');

module.exports = {
    kidPhotoDirectory,
    activityImageDirectory,
    kidPhotoUpload: localImages(kidPhotoDirectory),
    activityImageUpload: localImages(activityImageDirectory),
};
