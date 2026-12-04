const express = require('express');
const { limitLogin, authenticated, professional } = require('../auth/session');
const routes = express.Router();

const Administrator = require('../controllers/AdministratorController');

//FUNCTIONS
routes.get('/api/administrators', authenticated, professional, Administrator.list);

routes.post('/api/administrators/login', limitLogin, Administrator.login);

routes.post('/api/administrators', authenticated, professional, Administrator.create);

routes.put('/api/administrators/:id', authenticated, professional, Administrator.update);

routes.delete('/api/administrators/:id', authenticated, professional, Administrator.delete);

module.exports = routes;