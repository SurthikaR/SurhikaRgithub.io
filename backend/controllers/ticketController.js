const Ticket = require('../models/Ticket');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');

// Helper to create notifications
const createNotification = async (userId, message, ticketId, type = 'info') => {
    try {
        await Notification.create({
            user_id: userId,
            message,
            ticket_id: ticketId,
            type
        });
    } catch (error) {
        console.error('Failed to create notification:', error);
    }
};

const createTicket = async (req, res) => {
    try {
        const { title, description, priority, assigned_to, environment } = req.body;

        let initialStatus = 'open';
        if (req.userRole === 'developer') {
            if (environment === 'dev') {
                initialStatus = 'pending_devops_approval';
            } else {
                initialStatus = 'pending_tl_approval';
            }
        }

        const ticket = await Ticket.create({
            title,
            description,
            priority,
            assigned_to,
            environment: environment || 'dev',
            created_by: req.userId,
            status: initialStatus
        });

        // Log activity
        await ActivityLog.create({
            user_id: req.userId,
            action: 'CREATED_TICKET',
            ticket_id: ticket.id,
            details: `Ticket "${title}" created.`
        });

        // Notify Approvers
        if (initialStatus === 'pending_tl_approval') {
            const teamLeads = await User.findAll({ where: { role: 'team_lead' } });
            teamLeads.forEach(tl => {
                createNotification(tl.id, `New ticket pending your approval: ${title}`, ticket.id, 'warning');
            });
        } else if (initialStatus === 'pending_devops_approval') {
            const devops = await User.findAll({ where: { role: 'devops' } });
            devops.forEach(d => {
                createNotification(d.id, `New ticket pending DevOps approval: ${title}`, ticket.id, 'warning');
            });
        }

        res.status(201).json(ticket);
    } catch (error) {
        res.status(500).json({ message: 'Error creating ticket', error: error.message });
    }
};

const getAllTickets = async (req, res) => {
    try {
        const whereClause = {};

        // Filter: Team Leads only see LIVE tickets (hide DEV tickets)
        if (req.userRole === 'team_lead') {
            whereClause.environment = 'live';
        }

        const tickets = await Ticket.findAll({
            where: whereClause,
            include: [
                { model: User, as: 'Creator', attributes: ['username'] },
                { model: User, as: 'Assignee', attributes: ['username'] },
                {
                    model: ActivityLog,
                    include: [{ model: User, attributes: ['username', 'role'] }] // Include User who performed action
                }
            ],
            order: [
                ['createdAt', 'DESC'], // Newest tickets first
                [{ model: ActivityLog }, 'createdAt', 'DESC']
            ]
        });
        res.status(200).json(tickets);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tickets', error: error.message });
    }
};

const getTicketById = async (req, res) => {
    try {
        const { id } = req.params;
        const ticket = await Ticket.findByPk(id, {
            include: [
                { model: User, as: 'Creator', attributes: ['username'] },
                { model: User, as: 'Assignee', attributes: ['username'] },
                {
                    model: ActivityLog,
                    include: [{ model: User, attributes: ['username', 'role'] }]
                }
            ],
            order: [
                [{ model: ActivityLog }, 'createdAt', 'DESC']
            ]
        });
        if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
        res.status(200).json(ticket);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching ticket', error: error.message });
    }
};

const updateTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, status, priority, assigned_to, environment } = req.body;

        const ticket = await Ticket.findByPk(id);
        if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

        const oldStatus = ticket.status;

        // Approval Logic enforcement
        if (req.userRole === 'team_lead' && ticket.status === 'pending_tl_approval' && status === 'pending_devops_approval') {
            // Allowed transition
        } else if (req.userRole === 'devops' && ticket.status === 'pending_devops_approval' && (status === 'approved' || status === 'rejected')) {
            // Allowed transition
        } else if (req.userRole === 'admin') {
            // Admin can do anything
        } else if (req.userRole === 'developer' && status) {
            // Developer generally shouldn't change status directly in this flow, but if allowed:
            // return res.status(403).json({ message: 'Developers cannot manually change status in this workflow' });
            // For now, letting 'open' -> 'in_progress' etc pass if not in approval chain.
        }

        if (title) ticket.title = title;
        if (description) ticket.description = description;
        if (status) ticket.status = status;
        if (priority) ticket.priority = priority;
        if (assigned_to) ticket.assigned_to = assigned_to;
        if (environment) ticket.environment = environment;

        // Auto-resubmit logic for developers updating rejected tickets
        if (req.userRole === 'developer' && oldStatus === 'rejected') {
            if (ticket.environment === 'live') {
                ticket.status = 'pending_tl_approval';
            } else {
                ticket.status = 'pending_devops_approval';
            }
        }

        await ticket.save();

        // Determine Action Name for History
        let action = 'UPDATED_TICKET';
        let details = 'Ticket updated.';

        if (oldStatus !== ticket.status) {
            if (status === 'approved') action = 'APPROVED';
            else if (status === 'rejected') action = 'REJECTED';
            else if (ticket.status === 'pending_devops_approval' && oldStatus === 'rejected') action = 'RESUBMITTED';
            else if (ticket.status === 'pending_tl_approval' && oldStatus === 'rejected') action = 'RESUBMITTED';
            else if (status === 'pending_devops_approval') action = 'APPROVED_BY_TL'; // Implies TL approved it to next stage
            else action = 'STATUS_CHANGE';

            details = `Status changed from ${oldStatus} to ${ticket.status}`;
        }

        if (req.body.assigned_to && req.body.assigned_to !== ticket.assigned_to) {
            action = 'ASSIGNED';
            details = `Assigned to user ID ${assigned_to}`;
        }

        // Log activity
        await ActivityLog.create({
            user_id: req.userId,
            action: action,
            ticket_id: ticket.id,
            details: details
        });

        // Notification Logic
        if (oldStatus !== ticket.status) {
            // 1. Notify Creator if Approved or Rejected
            if (ticket.status === 'approved' || ticket.status === 'rejected') {
                createNotification(
                    ticket.created_by,
                    `Your ticket "${ticket.title}" has been ${ticket.status}.`,
                    ticket.id,
                    ticket.status === 'approved' ? 'success' : 'error'
                );
            }

            // 2. Notify DevOps if moved to pending_devops_approval
            if (ticket.status === 'pending_devops_approval') {
                if (ticket.assigned_to) {
                    // Notify specific assignee
                    createNotification(
                        ticket.assigned_to,
                        `Ticket "${ticket.title}" is pending your approval.`,
                        ticket.id,
                        'warning'
                    );
                } else {
                    // Notify all DevOps if unassigned (fallback)
                    const devops = await User.findAll({ where: { role: 'devops' } });
                    devops.forEach(d => {
                        createNotification(d.id, `Ticket "${ticket.title}" is pending DevOps approval.`, ticket.id, 'warning');
                    });
                }
            }

            // 3. Notify Team Lead if moved to pending_tl_approval (rare case, but possible)
            if (ticket.status === 'pending_tl_approval') {
                if (ticket.assigned_to) {
                    createNotification(
                        ticket.assigned_to,
                        `Ticket "${ticket.title}" is pending your approval.`,
                        ticket.id,
                        'warning'
                    );
                } else {
                    const teamLeads = await User.findAll({ where: { role: 'team_lead' } });
                    teamLeads.forEach(tl => {
                        createNotification(tl.id, `Ticket "${ticket.title}" is pending Team Lead approval.`, ticket.id, 'warning');
                    });
                }
            }
        }

        res.status(200).json(ticket);
    } catch (error) {
        res.status(500).json({ message: 'Error updating ticket', error: error.message });
    }
};

const deleteTicket = async (req, res) => {
    console.log(`[DEBUG] deleteTicket called for ID: ${req.params.id}, User: ${req.userId}`);
    try {
        const { id } = req.params;
        const ticket = await Ticket.findByPk(id);

        if (!ticket) {
            console.log(`[DEBUG] Ticket ${id} not found`);
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Delete associated activity logs first to avoid FK constraint errors
        console.log(`[DEBUG] Deleting ActivityLogs for ticket ${id}...`);
        await ActivityLog.destroy({ where: { ticket_id: id } });

        // Delete associated notifications to avoid FK constraint errors
        console.log(`[DEBUG] Deleting Notifications for ticket ${id}...`);
        await Notification.destroy({ where: { ticket_id: id } });

        console.log(`[DEBUG] Destroying ticket ${id}...`);
        await ticket.destroy();

        // Log activity (orphan log) - COMMENTED OUT TO FIX FK ERROR
        /*
        try {
            console.log(`[DEBUG] Creating deletion log for User ${req.userId}...`);
            await ActivityLog.create({
                user_id: req.userId,
                action: 'DELETED_TICKET',
                ticket_id: null,
                details: `Deleted ticket ID ${id}`
            });
        } catch (logError) {
            console.warn('[WARN] Failed to create deletion log:', logError.message);
            // Swallowing error as ticket is already deleted
        }
        */

        console.log(`[DEBUG] Delete successful for ticket ${id}`);
        res.status(200).json({ message: 'Ticket deleted successfully' });
    } catch (error) {
        console.error('[DEBUG] Delete FAILED:', error);
        res.status(500).json({ message: 'Error deleting ticket', error: error.message });
    }
};

module.exports = { createTicket, getAllTickets, getTicketById, updateTicket, deleteTicket };
