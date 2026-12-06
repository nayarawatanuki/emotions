const { randomUUID } = require('node:crypto');
const { mkdir } = require('node:fs');
const path = require('node:path');
const multer = require('multer');

const root = path.resolve(__dirname, '../uploads/images');
const kidPhotoDirectory = path.join(root, 'kidPhoto');
const activityImageDirectory = path.join(root, 'activityImage');
const historicalActivityDirectory = path.join(root, 'taskImage');

const maxImageSize = 5 * 1024 * 1024;

const extensions = new Map([
    ['image/jpeg', '.jpg'],
    ['image/jpg', '.jpg'],
    ['image/pjpeg', '.jpg'],
    ['image/png', '.png'],
    ['image/gif', '.gif'],
]);

function localImages(directory) {
    return {
        limits: { fileSize: maxImageSize },
        storage: multer.diskStorage({
            destination: (_request, _file, done) => {
                mkdir(directory, { recursive: true }, (error) => done(error, directory));
            },
            filename: (_request, file, done) => {
                done(null, randomUUID() + extensions.get(file.mimetype));
            },
        }),
        fileFilter: (_request, file, done) => {
            if (!extensions.has(file.mimetype)) {
                return done(Object.assign(new Error('Invalid file type.'), { status: 415 }));
            }
            return done(null, true);
        },
    };
}

module.exports = {
    kidPhotoDirectory,
    activityImageDirectory,
    historicalActivityDirectory,
    kidPhotoUpload: localImages(kidPhotoDirectory),
    activityImageUpload: localImages(activityImageDirectory),
};
