const { authenticated, limitLogin, ownChild, professional } = require('../auth/session');
const { apiRoutes } = require('../../routes.mjs');
const express = require('express');
const routes = express.Router();

const multer = require('multer');
const { kidPhotoUpload } = require('../connection/localUploads');

const kids = require("../controllers/KidController");

//FUNCTIONS
routes.get(apiRoutes.kids, authenticated, professional, kids.list);

routes.get(apiRoutes.kid, authenticated, ownChild, kids.listOne);

routes.post(apiRoutes.kidLogin, limitLogin, kids.login);

routes.post(apiRoutes.kids, authenticated, professional, multer(kidPhotoUpload).single("photo"), (req, res) => {
    
    const { filename: key } = req.file || {};
    const photo = (key && `/kidPhoto/${encodeURIComponent(key)}`);
    if (!photo) return res.status(400).json({ error: 'Image required' });
    const { treatment: careActive, name, user, code, rate: grade, birth, parent, note } = req.body;

    const Kid = require("../models/Kid");

    const kid = Kid.create(
        { treatment: careActive, name, user, code, rate: grade, birth, parent, note, key, photo }
    ).then((response) => {
        return res.status(201).json({ id: response.id });
        
    }).catch(() => {
            return res.status(400).json({
            err: true,
            message: "erro"
        }) 
    });
})

routes.put(apiRoutes.kid, authenticated, professional, kids.update);

routes.delete(apiRoutes.kid, authenticated, professional, kids.delete);

module.exports = routes;
