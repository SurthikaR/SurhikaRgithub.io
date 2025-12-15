const { sequelize } = require('../config/db');
const User = require('./User');
const Ticket = require('./Ticket');
const ActivityLog = require('./ActivityLog');

// Associations
User.hasMany(Ticket, { foreignKey: 'created_by', as: 'CreatedTickets' });
User.hasMany(Ticket, { foreignKey: 'assigned_to', as: 'AssignedTickets' });

Ticket.belongsTo(User, { foreignKey: 'created_by', as: 'Creator' });
Ticket.belongsTo(User, { foreignKey: 'assigned_to', as: 'Assignee' });

User.hasMany(ActivityLog, { foreignKey: 'user_id' });
ActivityLog.belongsTo(User, { foreignKey: 'user_id' });

Ticket.hasMany(ActivityLog, { foreignKey: 'ticket_id', onDelete: 'CASCADE' });
ActivityLog.belongsTo(Ticket, { foreignKey: 'ticket_id' });

module.exports = {
    sequelize,
    User,
    Ticket,
    ActivityLog
};
