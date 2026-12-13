const { authenticated, ownActivity, professional } = require('../auth/session');
const { apiRoutes } = require('../../routes.mjs');
const express = require('express');
const routes = express.Router();

const multer = require('multer');
const { activityImageUpload } = require('../connection/localUploads');

const RewardController = require('../controllers/RewardController');
const Activity = require("../models/Activity");
const Reward = require('../models/Reward');

//FUNCTIONS
routes.get(apiRoutes.activityRewards, authenticated, ownActivity, RewardController.list);

routes.post(apiRoutes.activityRewards, authenticated, professional, multer(activityImageUpload).single("photo"), async (req, res) => {

    const { filename: key } = req.file || {};
    const photo = (key && `/activityImage/${encodeURIComponent(key)}`);
    if (!photo) return res.status(400).json({ error: 'Image required' });
    const { activity_id: activityId } = req.params;
    const { message } = req.body;

    try {
        if (!await Activity.findByPk(activityId)) return res.status(404).json({ error: 'Activity not found' });
        return res.json(await Reward.create({ activity_id: activityId, photo, message }));
    } catch {
        return res.status(400).json({ error: 'Could not save reward' });
    }
})

routes.put(apiRoutes.reward, authenticated, professional, RewardController.update);

routes.delete(apiRoutes.reward, authenticated, professional, RewardController.delete);

module.exports = routes;
