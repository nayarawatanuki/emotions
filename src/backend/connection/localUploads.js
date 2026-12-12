const { randomUUID } = require('node:crypto');
const { mkdir } = require('node:fs');
const { rm } = require('node:fs/promises');
const path = require('node:path');
const multer = require('multer');

const root = path.resolve(__dirname, '../uploads/images');
const kidPhotoDirectory = path.join(root, 'kidPhoto');
const taskImageDirectory = path.join(root, 'taskImage');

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

async function saveWithImage(req, urlPrefix, save) {
    if (!req.file) throw Object.assign(new Error('An image is required.'), { status: 400 });

    try {
        return await save(`${urlPrefix}/${req.file.filename}`);
    } catch (error) {
        await rm(req.file.path, { force: true });
        throw error;
    }
}

module.exports = {
    saveWithImage,
    kidPhotoDirectory,
    taskImageDirectory,
    kidPhotoUpload: localImages(kidPhotoDirectory),
    taskImageUpload: localImages(taskImageDirectory),
};
