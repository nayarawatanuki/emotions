const { unlink } = require('node:fs/promises');
const multer = require('multer');
const { readActivityFields } = require('../../activity-fields.mjs');
const { activityImageUpload } = require('../connection/localUploads');
const Activity = require('../models/Activity');
const Kid = require('../models/Kid');
const Reward = require('../models/Reward');

const uploadActivityFiles = multer({
    ...activityImageUpload,
    limits: { ...activityImageUpload.limits, files: 2, fields: 7, fieldSize: 2048 },
}).fields([
    { name: 'image', maxCount: 1 },
    { name: 'photo', maxCount: 1 },
]);

const mediaPath = (file) => '/activityImage/' + encodeURIComponent(file.filename);

async function createActivity(req, res, next) {
    const image = req.files?.image?.[0];
    const photo = req.files?.photo?.[0];
    let saved = false;
    try {
        const { error, fields } = readActivityFields(req.body);
        if (error) return res.status(400).json({ error });
        if (!image?.size || !photo?.size) {
            return res.status(400).json({ error: 'Escolha a imagem da atividade e a imagem da recompensa.' });
        }

        const { kid_id } = req.params;
        const { message, ...details } = fields;
        const activity = await Activity.sequelize.transaction(async transaction => {
            const kid = await Kid.findByPk(kid_id, { attributes: ['id'], transaction });
            if (!kid) return null;

            const record = await Activity.create({
                ...details, kid_id, image: mediaPath(image), status: 'Não realizada',
            }, { transaction });
            await Reward.create({
                activity_id: record.id, photo: mediaPath(photo), message,
            }, { transaction });
            return record;
        });
        if (!activity) return res.sendStatus(404);
        saved = true;
        return res.json(activity);
    } catch (error) {
        return next(error);
    } finally {
        if (!saved) {
            await Promise.allSettled([image, photo].filter(Boolean).map(file => unlink(file.path)));
        }
    }
}

module.exports = { uploadActivityFiles, createActivity };
