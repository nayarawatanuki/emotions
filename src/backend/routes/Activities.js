const express = require('express');
const { authenticated, ownActivity, ownChild, professional } = require('../auth/session');
const routes = express.Router();

const multer = require('multer');
const { activityImageUpload } = require('../connection/localUploads');

const ActivityController = require('../controllers/ActivityController');
const Activity = require('../models/Activity');
const Kid = require('../models/Kid');

//FUNCTIONS
routes.get('/api/kids/:kid_id/activities', authenticated, ownChild, ActivityController.list);

routes.post('/api/kids/:kid_id/activities', authenticated, professional, multer(activityImageUpload).single('image'), async (req, res, next) => {
    try {
        const kid_id = req.params.kid_id;
        if (!await Kid.findByPk(kid_id, { attributes: ['id'] })) return res.sendStatus(404);
        if (!req.file) return res.status(400).json({ error: 'Selecione a imagem.' });

        const { name, emotion, response1, response2, response3, status, image_description } = req.body;
        const image = '/activityImage/' + encodeURIComponent(req.file.filename);
        const record = await Activity.create({ kid_id, image, name, emotion, response1, response2, response3, status, image_description: image_description?.trim() || null });
        return res.json(record);
    } catch (error) {
        return next(error);
    }
});

routes.get('/api/activities/:activity_id', authenticated, ownActivity, ActivityController.getActivity);

routes.put('/api/activities/:activity_id', authenticated, professional, ActivityController.update);

routes.delete('/api/activities/:activity_id', authenticated, professional, ActivityController.delete);

module.exports = routes;