const Kid = require('../models/Kid');
const Activity = require('../models/Activity');

module.exports = {

    async list(req, res, next) {
        try {
            const kid = await Kid.findByPk(req.params.kid_id, { include: 'activities' });
            if (!kid) return res.sendStatus(404);
            return res.json(kid.activities);
        } catch (error) {
            return next(error);
        }
    },

    async getActivity(req, res, next) {
        try {
            const activity = await Activity.findByPk(req.params.activity_id);
            if (!activity) return res.sendStatus(404);
            return res.json(activity);
        } catch (error) {
            return next(error);
        }
    },

    async update(req, res) {

        const {
            activity_id
        } = req.params;
        const {
            name, emotion, response1, response2, response3, status
        } = req.body;

        try {
            const activity = await Activity.update({
                name, emotion, response1, response2, response3, status
            },

                {
                    where: {
                        id: activity_id
                    }
                }
            )

            return res.json(activity);

        } catch (error) {
            console.log(error.message);
            res.json({
                error: true
            });
        }
    },

    async delete(req, res) {
        const { activity_id: id } = req.params;

        try {
            const activity = await Activity.destroy({
                where: {
                    id: id
                }
            });
            return res.json(activity);
        }catch(error){
            console.log(error);
                res.json({error: true});
        }
    }
}