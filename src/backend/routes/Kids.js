const express = require('express');
const routes = express.Router();

const multer = require('multer');
const { kidPhotoUpload, saveWithImage } = require('../connection/localUploads');

const Kids = require('../controllers/KidController');
const Kid = require('../models/Kid');

//FUNCTIONS
routes.get('/listKids', Kids.list);

routes.get('/:kid_id/listKid', Kids.listOne);

routes.post('/login', Kids.login);

routes.post('/createdKid', multer(kidPhotoUpload).single('photo'), async (req, res) => {
    const { treatment, name, user, code, rate, birth, parent, note } = req.body;
    const kid = await saveWithImage(req, '/kidPhoto', (photo) => Kid.create({
        treatment, name, user, code, rate, birth, parent, note, key: req.file.filename, photo,
    }));
    return res.json(kid);
});

routes.put('/updatedKid/:id', Kids.update);

routes.delete('/deletedKid/:id', Kids.delete);

module.exports = routes;
