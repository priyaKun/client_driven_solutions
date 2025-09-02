const express = require('express');
const router = express.Router();
const firebaseAdmin = require('firebase-admin');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

// Endpoint to set user roles (e.g., after signup)
router.post('/set-role', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
    const { uid, role } = req.body;
    try {
        await firebaseAdmin.auth().setCustomUserClaims(uid, { role });
        res.status(200).json({ message: `Role ${role} assigned to user ${uid}` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;