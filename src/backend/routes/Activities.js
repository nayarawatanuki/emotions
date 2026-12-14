const { authenticated, ownActivity, ownChild, professional } = require('../auth/session');
const { apiRoutes } = require('../../routes.mjs');
const express = require('express');
const routes = express.Router();

const ActivityController = require('../controllers/ActivityController');
const { uploadActivityFiles, createActivity } = require('./createActivity');

routes.get(apiRoutes.kidActivities, authenticated, ownChild, ActivityController.list);
routes.get(apiRoutes.activity, authenticated, ownActivity, ActivityController.getActivity);

routes.post(apiRoutes.kidActivities, authenticated, professional, uploadActivityFiles, createActivity);

routes.put(apiRoutes.activity, authenticated, professional, ActivityController.update);

routes.delete(apiRoutes.activity, authenticated, professional, ActivityController.delete);

module.exports = routes;
