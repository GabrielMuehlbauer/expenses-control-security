const controller = require('../controllers/user');
const config = require('../config/auth');
const crypto = require('node:crypto');
const { setCsrf } = require('../middleware/csrf');
module.exports = {
  async create(req, res) {
    const { name, email, password } = req.body;
    await controller.create(name, email, password);
    res.status(204).end();
  },
  async login(req, res) {
    const csrfToken = crypto.randomBytes(32).toString('hex');
    const result = await controller.login(req.body.email, req.body.password, csrfToken);
    setCsrf(res, csrfToken);
    res.cookie(config.sessionCookie, result.token, { ...config.cookieOptions, maxAge: config.ttl * 1000 });
    res.json({ user: result.user, csrfToken });
  }
};
