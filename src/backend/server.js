require('dotenv').config();

const express = require('express');
const { kidPhotoDirectory, taskImageDirectory } = require("./connection/localUploads");
const cors = require('cors');
require('./db');

const routesAdmin = require('./routes/Admins');
const routesKid = require('./routes/Kids');
const routesTask = require('./routes/Tasks');
const routesTaskView = require('./routes/TaskView');
const routesTaskReward = require('./routes/Rewards');
const routesTaskResult = require('./routes/Results');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3001' }));
app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
    "/kidPhoto",
    express.static(kidPhotoDirectory)
);
app.use(
    "/taskImage",
    express.static(taskImageDirectory)
);

app.use(routesAdmin);
app.use(routesKid);
app.use(routesTask);
app.use(routesTaskView);
app.use(routesTaskReward);
app.use(routesTaskResult);

app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === 'LIMIT_FILE_SIZE') return res.sendStatus(413);
    const status = error.status;
    return res.sendStatus(Number.isInteger(status) && status >= 400 && status < 500 ? status : 500);
});

app.listen(process.env.PORT || 3000, 'localhost', () => {
    console.log('server start');
})
