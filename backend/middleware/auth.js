const jwt = require('jsonwebtoken');

/**
 * verifyToken — validates JWT, attaches { id, role } to req.user.
 * Role must be 'shopkeeper' or 'company'.
 */
function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ ok: false, message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role, email: decoded.email };
    next();
  } catch (err) {
    return res.status(401).json({ ok: false, message: 'Invalid or expired token' });
  }
}

/** requireRole('shopkeeper' | 'company') — only allows that role. */
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ ok: false, message: `${role} access required` });
    }
    next();
  };
}

module.exports = { verifyToken, requireRole };
