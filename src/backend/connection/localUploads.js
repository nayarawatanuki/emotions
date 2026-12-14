const path = require('node:path');
const { localImages } = require('./imageUploads');

const root = path.resolve(__dirname, '../uploads/images');
const kidPhotoDirectory = path.join(root, 'kidPhoto');
const activityImageDirectory = path.join(root, 'activityImage');
const historicalActivityDirectory = path.join(root, 'taskImage');

module.exports = {
    kidPhotoDirectory,
    activityImageDirectory,
    historicalActivityDirectory,
    kidPhotoUpload: localImages(kidPhotoDirectory),
    activityImageUpload: localImages(activityImageDirectory),
};
