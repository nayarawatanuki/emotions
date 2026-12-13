const { authenticated, limitLogin, professional } = require('../auth/session');
const { apiRoutes } = require('../../routes.mjs');
const express = require('express');
const routes = express.Router();

const Administrator = require('../controllers/AdministratorController');

//FUNCTIONS
routes.get(apiRoutes.administrators, authenticated, professional, Administrator.list);

routes.post(apiRoutes.professionalLogin, limitLogin, Administrator.login);

routes.post(apiRoutes.administrators, authenticated, professional, Administrator.create);

routes.put(apiRoutes.administrator, authenticated, professional, Administrator.update);

routes.delete(apiRoutes.administrator, authenticated, professional, Administrator.delete);

module.exports = routes;