const Kid = require("../models/Kid");

const { startSession } = require('../auth/session');

module.exports = {

    async list(req, res) {
        const kids = await Kid.findAll({ attributes: { exclude: ['code'] } });

        return res.json(kids);
    },

    async listOne(req, res) {

        const {kid_id: kidId} = req.params;

        const kid = await Kid.findByPk(kidId, { attributes: { exclude: ['code'] } });
        return kid ? res.json(kid) : res.sendStatus(404);
    },

    async login(req, res) {
        const { user, code } = req.body || {};
        if (typeof user !== 'string' || !user || typeof code !== 'string' || !code) {
            return res.sendStatus(401);
        }

        const kid = await Kid.findOne({
            where: { user, code },
            attributes: ['id']
        });
        return kid ? startSession(req, res, 'child', kid.id) : res.sendStatus(401);
    },

    async update(req, res) {

        const {
            kid_id: id
        } = req.params;
        const {
            treatment: careActive, name, user, code, rate: grade, birth, parent, note, key, photo
        } = req.body;

        try {
            const kid = await Kid.update({
                treatment: careActive, name, user, code, rate: grade, birth, parent, note, key, photo
            },

                {
                    where: {
                        id: id
                    }
                }
            )

            return res.json(kid);

        } catch (error) {

            res.json({
                error: true
            });
        }
    },

    async delete(req, res) {
        const { kid_id: id } = req.params;

        try {
            const kid = await Kid.destroy({ 
                where: {
                    id: id
                } 
            });
    
            return res.json(kid);
        }catch(error){

                res.json({error: true});
        }
        
    }
}