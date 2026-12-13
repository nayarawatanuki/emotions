const Administrator = require('../models/Administrator');

const { startSession } = require('../auth/session');

module.exports = {

    async list(req, res) {
        const administrators = await Administrator.findAll({ attributes: { exclude: ['password'] } });

        return res.json(administrators);
    },

    async login(req, res) {
        const { user, password } = req.body || {};
        if (typeof user !== 'string' || !user || typeof password !== 'string' || !password) {
            return res.sendStatus(401);
        }

        const administrator = await Administrator.findOne({
            where: { user, password },
            attributes: ['id']
        });
        return administrator ? startSession(req, res, 'professional', administrator.id) : res.sendStatus(401);
    },

    async create(req, res) {

        const { name, user, password } = req.body;



        const administrator = Administrator.create(
            { name, user, password }
        ).then((response) => {
            return res.status(201).json({ id: response.id });
            
        }).catch(() => {

                return res.status(400).json({
                err: true,
                message: "erro"
            }) 
        });
    },

    async update(req, res) {

        const {
            id
        } = req.params;
        const {
            name,
            user,
            password
        } = req.body;

        try {
            const administrator = await Administrator.update({
                    name,
                    user,
                    password
                },

                {
                    where: {
                        id: id
                    }
                }
            )

            return res.json(administrator);

        } catch (error) {

            res.json({
                error: true
            });
        }
    },

    async delete(req, res) {
        const {
            id
        } = req.params;
        try {
            const administrator = Administrator.findByPk(id);
            if (!administrator) {
                res.json({
                    error: true
                });
            } else {
                (await administrator).destroy;
            }
        } catch {

            res.json({
                error: true
            });
        }
    }
}