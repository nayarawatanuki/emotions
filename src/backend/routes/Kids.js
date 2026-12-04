const express = require('express');
const { authenticated, professional, ownChild, limitLogin } = require('../auth/session');
const routes = express.Router();

const multer = require('multer');
const { kidPhotoUpload } = require('../connection/localUploads');

const Kids = require('../controllers/KidController');
const Kid = require('../models/Kid');
const { hashPassword } = require('../auth/password');

//FUNCTIONS
routes.get('/api/kids', authenticated, professional, Kids.list);

routes.get('/api/kids/:kid_id', authenticated, ownChild, Kids.listOne);

routes.post('/api/kids/login', limitLogin, Kids.login);

routes.post('/api/kids', authenticated, professional, multer(kidPhotoUpload).single('photo'), async (req, res, next) => {
    const { treatment, name, user, code, rate, birth, parent, note } = req.body;
    if (typeof code !== 'string' || !/^\d{1,10}$/.test(code)) {
        return res.status(400).json({ error: 'Código de acesso inválido.' });
    }

    const key = req.file?.filename;
    const photo = key ? '/kidPhoto/' + encodeURIComponent(key) : null;
    try {
        const kid = await Kid.create({
            treatment, name, user, code: await hashPassword(code), rate, birth, parent, note, key, photo
        });
        const response = kid.toJSON();
        delete response.code;
        return res.json(response);
    } catch (error) {
        return next(error);
    }
});

routes.put('/api/kids/:id', authenticated, professional, Kids.update);

routes.delete('/api/kids/:id', authenticated, professional, Kids.delete);

module.exports = routes;