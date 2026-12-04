const express = require('express');
const { authenticated, ownActivity, professional } = require('../auth/session');
const routes = express.Router();

const multer = require('multer');
const { activityImageUpload } = require('../connection/localUploads');

const RewardController = require('../controllers/RewardController');
const Activity = require('../models/Activity');
const Reward = require('../models/Reward');

//FUNCTIONS
routes.get('/api/activities/:activity_id/rewards', authenticated, ownActivity, RewardController.list);

routes.post('/api/activities/:activity_id/rewards', authenticated, professional, multer(activityImageUpload).single('photo'), async (req, res, next) => {
    try {
        const activity_id = req.params.activity_id;
        if (!await Activity.findByPk(activity_id, { attributes: ['id'] })) return res.sendStatus(404);
        if (!req.file) return res.status(400).json({ error: 'Selecione a imagem.' });

        const { message } = req.body;
        const photo = '/activityImage/' + encodeURIComponent(req.file.filename);
        const record = await Reward.create({ activity_id, photo, message });
        return res.json(record);
    } catch (error) {
        return next(error);
    }
});

routes.put('/api/rewards/:id', authenticated, professional, RewardController.update);

routes.delete('/api/rewards/:id', authenticated, professional, RewardController.delete);

module.exports = routes;