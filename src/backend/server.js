require('dotenv').config();

const express = require('express');
const path = require('node:path');
const { existsSync } = require('node:fs');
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
const demoMode = process.env.EMOTIONS_DEMO_MODE === 'true';
if (demoMode) {
    if (!origin) throw new Error('LEGACY_FRONTEND_ORIGIN is required for demonstration mode');
    app.set('trust proxy', 'loopback');
}

app.use(cors({ origin: origin || false, credentials: true }));
app.use(requestOrigin);
app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
});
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
if (demoMode) {
    app.use('/api', require('./routes/Demo'));
} else {
    app.use(administratorRoutes);
    app.use(routesKid);
    app.use(routesActivity);
    app.use(routesActivityReward);
    app.use(routesActivityResult);
}

const frontendBuild = path.resolve(__dirname, '../../build');
const frontendIndex = path.join(frontendBuild, 'index.html');
if (existsSync(frontendIndex)) {
    app.use(express.static(frontendBuild));
    app.get('/{*path}', (req, res, next) => {
        if (/^\/(api|kidPhoto|activityImage|taskImage)(?:\/|$)/.test(req.path)) {
            return next();
        }
        return res.sendFile(frontendIndex);
    });
}

app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === 'LIMIT_FILE_SIZE') return res.sendStatus(413);
    const status = error.status;
    if (Number.isInteger(status) && status >= 400 && status < 500) {
        return res.sendStatus(status);
    }
    return res.sendStatus(500);
});

app.listen(process.env.PORT || 3000, process.env.BIND_HOST || 'localhost', () => {
    console.log('server start');
});