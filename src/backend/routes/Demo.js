const express = require('express');
const Activity = require('../models/Activity');
const Kid = require('../models/Kid');
const Result = require('../models/Result');
const Reward = require('../models/Reward');
const { authenticated, limitLogin, ownActivity, ownChild, professional, startSession } = require('../auth/session');

const routes = express.Router();
const childId = Number(process.env.DEMO_KID_ID);

if (!Number.isSafeInteger(childId) || childId < 1) {
    throw new Error('DEMO_KID_ID must identify a demonstration profile');
}

function handle(fn) {
    return (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
}

function withProgress(activity, session) {
    if (!session.results?.has(activity.id)) return activity;
    return { ...activity.toJSON(), status: 'realizada' };
}

routes.post('/demo/session', limitLogin, handle(async (req, res) => {
    const { role } = req.body;
    if (role !== 'professional' && role !== 'child') return res.sendStatus(400);
    const kid = await Kid.findByPk(childId, { attributes: ['id', 'name'] });
    if (!kid) return res.sendStatus(503);
    return startSession(req, res, role, kid.id, { id: kid.id, name: kid.name });
}));

routes.use(authenticated);
routes.get('/kids', professional, handle(async (_req, res) => {
    const kids = await Kid.findAll({ where: { id: childId }, attributes: { exclude: ['code'] } });
    return res.json(kids);
}));
routes.get('/administrators', professional, (_req, res) => res.json([]));
routes.get('/kids/:kid_id', ownChild, handle(async (req, res) => {
    if (req.params.kid_id !== String(childId)) return res.sendStatus(404);
    const kid = await Kid.findByPk(childId, { attributes: { exclude: ['code'] } });
    return kid ? res.json(kid) : res.sendStatus(404);
}));
routes.get('/kids/:kid_id/activities', ownChild, handle(async (req, res) => {
    if (req.params.kid_id !== String(childId)) return res.sendStatus(404);
    const activities = await Activity.findAll({ where: { kid_id: childId } });
    return res.json(activities.map(activity => withProgress(activity, req.legacySession)));
}));
routes.get('/kids/:kid_id/activity-results', ownChild, handle(async (req, res) => {
    if (req.params.kid_id !== String(childId)) return res.sendStatus(404);
    const results = await Result.findAll({
        include: { association: 'activities', where: { kid_id: childId }, attributes: [] },
    });
    return res.json([...results, ...(req.legacySession.results?.values() || [])]);
}));
routes.get('/activities/:activity_id', handle(async (req, res) => {
    const { role, id } = req.legacySession;
    if (role !== 'professional' && id !== childId) return res.sendStatus(404);

    const activity = await Activity.findOne({ where: { id: req.params.activity_id, kid_id: childId } });
    return activity ? res.json(withProgress(activity, req.legacySession)) : res.sendStatus(404);
}));
routes.get('/activities/:activity_id/rewards', ownActivity, handle(async (req, res) => {
    const rewards = await Reward.findAll({
        where: { activity_id: req.params.activity_id },
        include: { association: 'activities', where: { kid_id: childId }, attributes: [] },
    });
    return res.json(rewards);
}));
routes.post('/activities/:activity_id/results', handle(async (req, res) => {
    const session = req.legacySession;
    if (session.role !== 'child') return res.sendStatus(403);
    if (session.id !== childId) return res.sendStatus(404);

    const { response, tries, time } = req.body || {};
    if (typeof response !== 'string' || !Number.isSafeInteger(tries) || tries < 1 ||
        !Number.isSafeInteger(time) || time < 0) return res.sendStatus(400);

    const activity = await Activity.findOne({ where: { id: req.params.activity_id, kid_id: childId } });
    if (!activity) return res.sendStatus(404);
    if (![activity.response1, activity.response2, activity.response3].includes(response)) {
        return res.sendStatus(400);
    }

    const results = session.results ??= new Map();
    if (activity.status === 'realizada' || results.has(activity.id)) return res.sendStatus(409);
    const result = {
        id: -activity.id, activity_id: activity.id, response, tries, time,
        createdAt: new Date().toISOString(),
    };
    results.set(activity.id, result);
    return res.status(201).json(result);
}));

routes.use((req, res) => res.sendStatus(req.method === 'GET' || req.method === 'HEAD' ? 404 : 403));

module.exports = routes;
