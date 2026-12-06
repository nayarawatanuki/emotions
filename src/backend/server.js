const activityMedia = require('./connection/activityMedia');
require('dotenv').config();

const express = require('express');
const path = require("path");
const { existsSync } = require('node:fs');
const cors = require('cors');
require('./db');
const { origin, requestOrigin, authenticated, ownMedia, endSession } = require('./auth/session');

const administratorRoutes = require('./routes/Administrators');
const kidRoutes = require("./routes/Kids");
const activityRoutes = require("./routes/Activities");
const activityRewardRoutes = require('./routes/Rewards');
const activityResultRoutes = require('./routes/Results');

const app = express();
const demoMode = process.env.EMOTIONS_DEMO_MODE === 'true';
if (demoMode) {
    if (!origin) throw new Error('LEGACY_FRONTEND_ORIGIN is required for demonstration mode');
    app.set('trust proxy', 'loopback');
}

app.use(demoMode ? cors({ origin: origin || false, credentials: true }) : cors());
if (demoMode) app.use(requestOrigin);
app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
    "/kidPhoto",
    ...(demoMode ? [authenticated, ownMedia] : []),
    express.static(path.resolve(__dirname, "./uploads/images/kidPhoto"))
);
app.use(
    activityMedia.urlPath,
    ...(demoMode ? [authenticated, ownMedia] : []),
    express.static(activityMedia.directory)
);

if (demoMode) app.post('/logout', endSession);

if (demoMode) {
    app.use('/api', require('./routes/Demo'));
} else {
    app.use(administratorRoutes);
    app.use(kidRoutes);
    app.use(activityRoutes);
    app.use(activityRewardRoutes);
    app.use(activityResultRoutes);
}

const frontendBuild = path.resolve(__dirname, '../../build');
const frontendIndex = path.join(frontendBuild, 'index.html');
if (existsSync(frontendIndex)) {
    app.use(express.static(frontendBuild));
    app.get('/{*path}', (req, res, next) => {
        if (req.path.startsWith('/api/') || req.path === '/api' ||
            req.path.startsWith(activityMedia.urlPath + '/') ||
            req.path.startsWith('/kidPhoto/')) return next();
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
})