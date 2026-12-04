const express = require('express');
const { authenticated, ownChild, ownActivity, professional } = require('../auth/session');
const routes = express.Router();

const ResultController = require('../controllers/ResultController');

//FUNCTIONS
routes.get('/api/kids/:kid_id/activity-results', authenticated, ownChild, ResultController.list);

routes.post('/api/activities/:activity_id/results', authenticated, ownActivity, ResultController.create)

routes.put('/api/activity-results/:id', authenticated, professional, ResultController.update);

routes.delete('/api/activity-results/:id', authenticated, professional, ResultController.delete);

module.exports = routes;