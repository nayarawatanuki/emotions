const { authenticated, ownActivity, ownChild, professional } = require('../auth/session');
const { apiRoutes } = require('../../routes.mjs');
const express = require('express');
const routes = express.Router();

const ResultController = require('../controllers/ResultController');

//FUNCTIONS
routes.get(apiRoutes.kidActivityResults, authenticated, ownChild, ResultController.list);

routes.post(apiRoutes.activityResults, authenticated, ownActivity, ResultController.create)

routes.put(apiRoutes.result, authenticated, professional, ResultController.update);

routes.delete(apiRoutes.result, authenticated, professional, ResultController.delete);

module.exports = routes;