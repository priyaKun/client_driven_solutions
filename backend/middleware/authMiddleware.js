const firebaseAdmin = require('firebase-admin');

const authMiddleware = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const decodedToken = await firebaseAdmin.auth().verifyIdToken(token);
        req.user = decodedToken;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
};

const roleMiddleware = (allowedRoles) => (req, res, next) => {
    const userRole = req.user.role || 'user';
    if (allowedRoles.includes(userRole)) {
        next();
    } else {
        res.status(403).json({ message: 'Forbidden' });
    }
};

module.exports = { authMiddleware, roleMiddleware };