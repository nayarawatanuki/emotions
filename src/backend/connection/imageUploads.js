const { randomUUID } = require('node:crypto');
const { mkdir, unlink, writeFile } = require('node:fs/promises');
const path = require('node:path');
const multer = require('multer');
const sharp = require('sharp');

const maxImageSize = 5 * 1024 * 1024;
const maxImagePixels = 16_000_000;

const imageTypes = new Map([
    ['image/jpeg', 'jpeg'],
    ['image/jpg', 'jpeg'],
    ['image/pjpeg', 'jpeg'],
    ['image/png', 'png'],
    ['image/gif', 'gif'],
]);
const extensions = { jpeg: '.jpg', png: '.png', gif: '.gif' };

function unsupportedImage() {
    return Object.assign(new Error('Invalid image.'), { status: 415 });
}

async function validateImage(buffer, mimeType) {
    const expected = imageTypes.get(mimeType);
    if (!expected) throw unsupportedImage();

    let data;
    try {
        const image = sharp(buffer, { animated: expected === 'gif', limitInputPixels: maxImagePixels, failOn: 'warning' });
        const { format } = await image.metadata();
        if (format === expected) {
            if (format !== 'gif') image.autoOrient();
            data = await image.toFormat(format).toBuffer();
        }
    } catch {
        throw unsupportedImage();
    }
    if (!data) throw unsupportedImage();
    if (data.length > maxImageSize) throw new multer.MulterError('LIMIT_FILE_SIZE');

    return { data, extension: extensions[expected] };
}

function localImages(directory) {
    const memory = multer.memoryStorage();
    return {
        limits: { fileSize: maxImageSize },
        fileFilter: (_request, file, done) => {
            if (!imageTypes.has(file.mimetype)) return done(unsupportedImage());
            return done(null, true);
        },
        storage: {
            _handleFile(request, file, done) {
                memory._handleFile(request, file, (error, uploaded) => {
                    if (error) return done(error);
                    persistImage(directory, uploaded.buffer, file.mimetype).then(
                        (saved) => done(null, saved),
                        done,
                    );
                });
            },
            _removeFile(_request, file, done) {
                unlink(file.path).then(() => done(null), done);
            },
        },
    };
}

async function persistImage(directory, buffer, mimeType) {
    const { data, extension } = await validateImage(buffer, mimeType);
    const filename = randomUUID() + extension;
    const destination = path.join(directory, filename);
    await mkdir(directory, { recursive: true });
    try {
        await writeFile(destination, data, { flag: 'wx' });
    } catch (error) {
        if (error.code !== 'EEXIST') await unlink(destination).catch(() => {});
        throw error;
    }
    return { destination: directory, filename, path: destination, size: data.length };
}

module.exports = { localImages };
