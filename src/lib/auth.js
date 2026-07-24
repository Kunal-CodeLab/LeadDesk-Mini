const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const JWT_SECRET = process.env.JWT_SECRET || 'leaddesk_digitalheroes_super_secret_jwt_key_2026';
const TOKEN_EXPIRY = '24h';

function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

async function verifyPassword(plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

// Middleware to protect admin routes & API endpoints
function authMiddleware(req, res, next) {
  let token = null;

  // Extract from Cookie
  if (req.cookies && req.cookies.leaddesk_token) {
    token = req.cookies.leaddesk_token;
  } 
  // Extract from Authorization header
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Unauthorized. Admin token missing.' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ success: false, error: 'Unauthorized. Invalid or expired token.' });
  }

  req.user = decoded;
  next();
}

module.exports = {
  JWT_SECRET,
  generateToken,
  verifyToken,
  verifyPassword,
  authMiddleware
};
