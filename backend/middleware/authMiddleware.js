const jwt = require('jsonwebtoken');
require('dotenv').config();

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    console.log(`[DEBUG] verifyToken: Token present? ${!!token}`);
    if (!token) return res.status(403).json({ message: 'No token provided' });

    // Handle "Bearer <token>" format
    const bearer = token.startsWith('Bearer ') ? token.slice(7) : token;

    jwt.verify(bearer, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            console.error('[DEBUG] verifyToken: Token verification failed:', err.message);
            return res.status(401).json({ message: 'Unauthorized' });
        }
        console.log(`[DEBUG] verifyToken: ID=${decoded.id}, Role=${decoded.role}`);
        req.userId = decoded.id;
        req.userRole = decoded.role;
        next();
    });
};

const checkRole = (roles) => {
    return (req, res, next) => {
        console.log(`[DEBUG] checkRole: UserRole=${req.userRole}, Allowed=${roles}`);
        if (!roles.includes(req.userRole)) {
            console.log('[DEBUG] checkRole: Access denied');
            return res.status(403).json({ message: 'Access denied' });
        }
        next();
    };
};

module.exports = { verifyToken, checkRole };
