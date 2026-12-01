const controller = require('../controllers/family');
module.exports = {
  async create(req, res) { await controller.create(req.body, req.user.id); res.status(204).end(); },
  async list(req, res) { res.json(await controller.list(req.user.id)); },
  async update(req, res) { res.json(await controller.update(req.params.id, req.user.id, req.body.permissions)); }
};
