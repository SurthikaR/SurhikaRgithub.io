const express = require('express');
const router = express.Router();
const controller = require('../controllers/ticketController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

console.log('[DEBUG] ticketRoutes.js file loaded');

router.use((req, res, next) => {
    console.log(`[DEBUG] Handling request in ticketRoutes: ${req.method} ${req.url}`);
    next();
});

router.use(verifyToken);

// Read access for everyone (Developer, DevOps, Team Lead, Admin)
router.get('/', controller.getAllTickets);
router.get('/:id', controller.getTicketById);

// Create/Update access for Admin, Team Lead, Developer, and DevOps
router.post('/', checkRole(['admin', 'team_lead', 'developer']), controller.createTicket);
router.put('/:id', checkRole(['admin', 'team_lead', 'developer', 'devops']), controller.updateTicket);

// Delete access for Admin only
// Delete access for Admin only
router.delete('/:id', checkRole(['admin', 'devops', 'team_lead']), controller.deleteTicket);

module.exports = router;
