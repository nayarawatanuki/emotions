const express = require('express');
const { authenticated, ownActivity, ownChild, professional } = require('../auth/session');
const routes = express.Router();

const ActivityController = require('../controllers/ActivityController');
const { uploadActivityFiles, createActivity } = require('./createActivity');

routes.get('/api/kids/:kid_id/activities', authenticated, ownChild, ActivityController.list);

routes.post('/api/kids/:kid_id/activities', authenticated, professional, uploadActivityFiles, createActivity);

routes.get('/api/activities/:activity_id', authenticated, ownActivity, ActivityController.getActivity);

routes.put('/api/activities/:activity_id', authenticated, professional, ActivityController.update);

routes.delete('/api/activities/:activity_id', authenticated, professional, ActivityController.delete);

module.exports = routes;