const { Op } = require('sequelize');
const Kid = require("../models/Kid");

const { startSession } = require('../auth/session');

module.exports = {

    async list(req, res) {
        const attributes = { exclude: ['code'] };
        const { after } = req.query;

        if (after === undefined) return res.json(await Kid.findAll({ attributes }));
        if (typeof after !== 'string' || !/^(0|[1-9]\d{0,9})$/.test(after) || Number(after) > 2_147_483_647) {
            return res.sendStatus(400);
        }

        const pageSize = 10;
        const rows = await Kid.findAll({
            attributes,
            where: { id: { [Op.gt]: Number(after) } },
            order: [['id', 'ASC']],
            limit: pageSize + 1,
        });
        const items = rows.slice(0, pageSize);

        return res.json({ items, nextCursor: rows.length > pageSize ? items.at(-1).id : null });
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