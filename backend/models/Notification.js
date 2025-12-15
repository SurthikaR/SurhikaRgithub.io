const { DataTypes } = require('sequelize');
const { sequelize } = require('./index');

const Notification = sequelize.define('Notification', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    message: {
        type: DataTypes.STRING,
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('info', 'success', 'warning', 'error'),
        defaultValue: 'info'
    },
    is_read: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    ticket_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'Tickets',
            key: 'id'
        }
    }
}, {
    tableName: 'Notifications',
    timestamps: true
});

module.exports = Notification;
