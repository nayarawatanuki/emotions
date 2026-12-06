const Kid = require("../models/Kid");

module.exports = {

    async list(req, res) {
        const kids = await Kid.findAll();

        return res.json(kids);
    },

    async listOne(req, res) {

        const {kid_id: kidId} = req.params;

        const kid = await Kid.findOne({
            where: {id: kidId}
        });
        if (kid === null) {

        } else {

        }

        return res.json(kid);
    },

    async login(req, res) {

        const {
            user,
            code
        } = req.body;

        const kid = await Kid.findOne({
            where: {
                user: user,
                code: code
            }
        });
        if (kid === null) {

        } else {

        }

        return res.json(kid.id);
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