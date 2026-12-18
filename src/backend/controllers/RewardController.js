const Kid = require("../models/Kid");
const Activity = require("../models/Activity");
const Reward = require('../models/Reward');
const Result = require('../models/Result');

module.exports = {

    async list(req, res) {

        const {activity_id: activityId} = req.params;

        const reward = await Reward.findAll({ where: {activity_id: activityId} });
        

        return res.json(reward);
    },

    async create(req, res) {

        const { response, tries, time, activity_id: activityId } = req.body;
    
        const activity = Activity.findByPk(activityId);
        if(!activity) {
            return res.status(400).json({ error: 'Activity not found'});
        }

        const result = Result.create(
            { activity_id: activityId, response, tries, time }
        ).then((response) => {
            return res.json(response);
            
        }).catch((err) => {

                return res.status(400).json({
                err: true,
                message: "erro"
            }) 
        });
    },
    
    async update(req, res) {
        const { message } = req.body;
        if (typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ error: 'Invalid reward message' });
        }
        const reward = await Reward.findByPk(req.params.id);
        if (!reward) return res.status(404).json({ error: 'Reward not found' });
        return res.json(await reward.update({ message }));
    },

    async delete(req, res) {
        const deleted = await Reward.destroy({ where: { id: req.params.id } });
        return res.sendStatus(deleted ? 204 : 404);
    }
}
