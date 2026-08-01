const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const { COOKIE_NAME } = require('../utils/token');

// Verifies the JWT stored in the httpOnly cookie and attaches the
// corresponding user to req.user. Protected routes depend on this running first.
async function authenticateUser(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

module.exports = { authenticateUser };
