const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Ticket = sequelize.define('Ticket', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    priority: {
        type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
        defaultValue: 'low'
    },
    status: {
        type: DataTypes.ENUM('open', 'pending_tl_approval', 'pending_devops_approval', 'approved', 'in_progress', 'resolved', 'closed', 'rejected'),
        defaultValue: 'open'
    },
    environment: {
        type: DataTypes.ENUM('dev', 'live'),
        allowNull: true
    },
    assigned_to: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    created_by: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    timestamps: true,
    tableName: 'tickets'
});

module.exports = Ticket;
