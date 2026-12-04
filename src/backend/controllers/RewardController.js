const Reward = require('../models/Reward');

module.exports = {
    async list(req, res, next) {
        try {
            return res.json(await Reward.findAll({ where: { activity_id: req.params.activity_id } }));
        } catch (error) {
            return next(error);
        }
    },

    async update(req, res, next) {
        const { message } = req.body;
        if (typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ error: 'Mensagem da recompensa inválida.' });
        }
        try {
            const reward = await Reward.findByPk(req.params.id);
            if (!reward) return res.sendStatus(404);
            return res.json(await reward.update({ message }));
        } catch (error) {
            return next(error);
        }
    },

    async delete(req, res, next) {
        try {
            const deleted = await Reward.destroy({ where: { id: req.params.id } });
            return res.sendStatus(deleted ? 204 : 404);
        } catch (error) {
            return next(error);
        }
    },
};
