const express = require('express');
const routes = express.Router();

const multer = require('multer');
const { taskImageUpload, saveWithImage } = require('../connection/localUploads');

const RewardController = require('../controllers/RewardController');
const Task = require('../models/Task');
const Reward = require('../models/Reward');

//FUNCTIONS
routes.get('/tasks/:task_id/listRewards',  RewardController.list);

routes.post('/tasks/:task_id/createdReward', multer(taskImageUpload).single('photo'), async (req, res) => {
    const { message } = req.body;
    const { task_id } = req.params;
    const reward = await saveWithImage(req, '/taskImage', async (photo) => {
        if (!await Task.findByPk(task_id)) {
            throw Object.assign(new Error('Task not found.'), { status: 400 });
        }
        return Reward.create({ task_id, photo, message });
    });
    return res.json(reward);
});

routes.put('/updatedTaskReward/:id', RewardController.update);

routes.delete('/deletedTaskReward/:id', RewardController.delete);

module.exports = routes;
