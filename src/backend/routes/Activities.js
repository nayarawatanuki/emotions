const { authenticated, ownActivity, ownChild, professional } = require('../auth/session');
const { apiRoutes } = require('../../routes.mjs');
const express = require('express');
const routes = express.Router();

const multer = require('multer');
const { activityImageUpload } = require('../connection/localUploads');

const ActivityController = require("../controllers/ActivityController");
const Activity = require("../models/Activity");
const Kid = require("../models/Kid");

//FUNCTIONS
routes.get(apiRoutes.kidActivities, authenticated, ownChild, ActivityController.list);
routes.get(apiRoutes.activity, authenticated, ownActivity, ActivityController.getActivity);

routes.post(apiRoutes.kidActivities, authenticated, professional, multer(activityImageUpload).single("image"), async (req, res) => {

    const { filename: key } = req.file || {};
    const image = (key && `/activityImage/${encodeURIComponent(key)}`);
    if (!image) return res.status(400).json({ error: 'Image required' });
    const { name, emotion, response1, response2, response3, status, image_description } = req.body;
    const { kid_id: kidId } = req.params;

    try {
        if (!await Kid.findByPk(kidId)) return res.status(404).json({ error: 'Kid not found' });
        const activity = await Activity.create({
            kid_id: kidId, name, emotion, response1, response2, response3, image, status,
            image_description: image_description?.trim() || null,
        });
        return res.json(activity);
    } catch {
        return res.status(400).json({ error: 'Could not save activity' });
    }
})

routes.put(apiRoutes.activity, authenticated, professional, ActivityController.update);

routes.delete(apiRoutes.activity, authenticated, professional, ActivityController.delete);

module.exports = routes;
