const express = require('express');
const router = express.Router();
const controller = require('../controllers/userController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Routes
// Routes
router.use(verifyToken);
router.use((req, res, next) => {
    console.log(`[DEBUG-USER-ROUTER] Incoming request: ${req.method} url=${req.url} path=${req.path}`);
    next();
});

console.log('[DEBUG-ROUTES] Registering /my-profile route');
console.log(`[DEBUG-ROUTES] controller.updateProfile is type: ${typeof controller.updateProfile}`);
router.put('/my-profile', (req, res, next) => {
    console.log('[DEBUG-ROUTES] Route /my-profile HIT. Calling controller...');
    controller.updateProfile(req, res, next);
});

// Fallback logger
router.use((req, res, next) => {
    console.log(`[DEBUG-USER-ROUTER] Falling through... method=${req.method} url=${req.url}`);
    next();
});
// router.put('/profile', controller.updateProfile); // disabling old ones to test
router.get('/', checkRole(['admin', 'team_lead', 'developer', 'devops']), controller.getAllUsers);

// Admin only routes
router.post('/', checkRole(['admin']), controller.createUser);
router.put('/:id', checkRole(['admin']), controller.updateUser);
router.delete('/:id', checkRole(['admin']), controller.deleteUser);

module.exports = router;
