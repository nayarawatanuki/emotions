const express = require('express');
const routes = express.Router();

const multer = require('multer');
const { taskImageUpload, saveWithImage } = require('../connection/localUploads');

const TaskController = require('../controllers/TaskController');
const Task = require('../models/Task');
const Kid = require('../models/Kid');

//FUNCTIONS
routes.get('/kids/:kid_id/listTasks', TaskController.list);

routes.post('/kids/:kid_id/createdTask', multer(taskImageUpload).single('image'), async (req, res) => {
    const { name, emotion, response1, response2, response3, status } = req.body;
    const { kid_id } = req.params;
    const task = await saveWithImage(req, '/taskImage', async (image) => {
        if (!await Kid.findByPk(kid_id)) {
            throw Object.assign(new Error('Kid not found.'), { status: 400 });
        }
        return Task.create({ kid_id, name, emotion, response1, response2, response3, image, status });
    });
    return res.json(task);
});

routes.put('/updatedTask/:id', TaskController.update);

routes.delete('/deletedTask/:id', TaskController.delete);

module.exports = routes;
