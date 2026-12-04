require('dotenv').config();

const express = require('express');
const { kidPhotoDirectory, activityImageDirectory, historicalActivityDirectory } = require('./connection/localUploads');
const cors = require('cors');
require('./db');
const { origin, requestOrigin, endSession, authenticated, ownMedia } = require('./auth/session');

const administratorRoutes = require('./routes/Administrators');
const routesKid = require('./routes/Kids');
const routesActivity = require('./routes/Activities');
const routesActivityReward = require('./routes/Rewards');
const routesActivityResult = require('./routes/Results');

const app = express();

app.use(cors({ origin: origin || false, credentials: true }));
app.use(requestOrigin);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
    "/kidPhoto",
    authenticated, ownMedia,
    express.static(kidPhotoDirectory)
);
app.use(
    "/taskImage",
    authenticated, ownMedia,
    express.static(historicalActivityDirectory)
);

app.use('/activityImage', authenticated, ownMedia, express.static(activityImageDirectory));

app.post('/logout', endSession);
app.use(administratorRoutes);
app.use(routesKid);
app.use(routesActivity);
app.use(routesActivityReward);
app.use(routesActivityResult);

app.listen(3000, () => {
    console.log('server start');
})