const Kid = require('../models/Kid');
module.exports = {

    async list(req, res) {
        const kids = await Kid.findAll();

        return res.json(kids);
    },

    async listOne(req, res) {

        const {kid_id} = req.params;

        const kid = await Kid.findOne({
            where: {id: kid_id}
        });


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

        return kid ? res.json(kid.id) : res.sendStatus(401);
    },

    async update(req, res) {

        const {
            id
        } = req.params;
        const {
            treatment, name, user, code, rate, birth, parent, note, key, photo
        } = req.body;

        try {
            const kid = await Kid.update({
                treatment, name, user, code, rate, birth, parent, note, key, photo
            },

                {
                    where: {
                        id: id
                    }
                }
            )

            return res.json(kid);

        } catch (error) {
            console.log(error.message);
            res.json({
                error: true
            });
        }
    },

    async delete(req, res) {
        const { id } = req.params;

        try {
            const kid = await Kid.destroy({ 
                where: {
                    id: id
                } 
            });
    
            return res.json(kid);
        }catch(error){
            console.log(error);
                res.json({error: true});
        }
        
    }
}
